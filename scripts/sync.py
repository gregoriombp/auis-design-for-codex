"""Prepare a reviewable update from the two public Auis repositories."""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ("AuisDesign", "auis-ux-flow")
SKILLS = Path("plugins/auis-design/skills")
INACTIVE = {"design-system-new-component", "design-system-new-page",
            "setup-design-system-from-cla-design", "setup-design-system-from-reference"}
MERGED = {
    "auis-design-system-audit": "auis-audit",
    "auis-design-system-foundation": "auis-foundation",
    "auis-new-component": "auis-component", "auis-new-page": "auis-page",
    "figma-code-library-import": "auis-handoff", "shadcn": "auis-component",
}
RENAMED = {"auis-ux-flow": "auis-ux-flow-golden-eye"}
# Only these installed resources have a one-to-one source. Other files are inputs
# to a curated workflow, including helper scripts which were deliberately removed.
RESOURCES = {
    "auis-ux-flow": {"assets/viewer.html", "references/layout.md",
                     "references/flow-format.md", "scripts/validate.mjs", "scripts/flow-rules.mjs"},
    "prose-sweep": {"scripts/rank.mjs"},
    "auis-critique": {"critique-probe.js"},
    "auis-deslop": {"slop-probe.js"},
}


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])


def read_tree(repo, revision):
    if not re.fullmatch("[0-9a-f]{40}", revision):
        raise ValueError("Expected an immutable Git revision")
    tree = {}
    for entry in git(repo, "ls-tree", "-rz", revision).split(b"\0"):
        if not entry:
            continue
        meta, path = entry.decode().split("\t", 1)
        mode, kind, sha = meta.split()
        if kind == "blob" and mode in ("100644", "100755"):
            tree[path] = sha
    return tree


def index(source, tree):
    """Map source paths to (Git blob, affected skill, mergeable target)."""
    result = {}
    for path, blob in tree.items():
        if path == "LICENSE" or (source == "auis-ux-flow" and path == "viewer/package-lock.json"):
            result[path] = (blob, "licences", None)
            continue
        if source == "AuisDesign":
            if path.startswith(("packages/auis/src/", "packages/auis/bin/")) or path == "packages/auis/package.json":
                result[path] = (blob, "auis-cli", None)
                continue
            if path in ("AGENTS.md", "docs/component-map.md", "PRODUCT_CONTEXT.md"):
                result[path] = (blob, "project conventions", None)
                continue
            match = re.fullmatch(r"skills/(?!_legacy/)[^/]+/([a-z0-9-]+)/(.+)", path)
        else:
            match = re.fullmatch(r"skills/(auis-ux-flow)/(.+)", path)
        if not match:
            continue
        name, filename = match.groups()
        if name in INACTIVE:
            continue
        dest = MERGED.get(name) or RENAMED.get(name, name)
        target = None
        if filename in ("SKILL.md", "SKILL.codex.md"):
            if filename == "SKILL.md" and path[:-8] + "SKILL.codex.md" in tree:
                continue
            if name not in MERGED:
                target = SKILLS / dest / "SKILL.md"
        elif filename in RESOURCES.get(name, set()):
            if filename in ("slop-probe.js", "critique-probe.js"):
                filename = "scripts/" + filename
            target = SKILLS / dest / filename
        result[path] = (blob, dest, target)
    return result


def merge(local, old, new):
    """Keep independent edits, leave conflicting or binary edits to the reviewer."""
    if local == new or old == new:
        return local
    if local == old:
        return new
    if any(b"\0" in data for data in (local, old, new)):
        return None
    with tempfile.TemporaryDirectory() as directory:
        files = [Path(directory) / name for name in ("codex", "base", "incoming")]
        for path, data in zip(files, (local, old, new)):
            path.write_bytes(data)
        result = subprocess.run(["git", "merge-file", "-p", *files], stdout=subprocess.PIPE)
        if result.returncode == 0:
            return result.stdout
        if 1 <= result.returncode <= 127:
            return None
        raise RuntimeError("git merge-file failed")


def stage(root, repos):
    root = root.resolve()
    lock = root / "sync/sources.json"
    pending = root / "sync/REVIEW.md"
    if pending.exists():
        raise ValueError("Finish the outstanding review before starting another sync")
    pins = json.loads(lock.read_text())
    report, reviews, changes, digest = [], [], {}, hashlib.sha256()
    for source in SOURCES:
        repo = repos[source]
        base = pins[source]
        head = git(repo, "rev-parse", "HEAD").decode().strip()
        before = index(source, read_tree(repo, base))
        after = index(source, read_tree(repo, head))
        if not before or not after:
            raise ValueError(f"Missing source files in {source}")
        paths = [p for p in sorted(before.keys() | after.keys()) if before.get(p) != after.get(p)]
        if not paths:
            continue
        pins[source] = head
        compare = f"https://github.com/gregoriombp/{source}/compare/{base}...{head}"
        report.append(f"\n### [{source} changes]({compare})\n")
        for path in paths:
            if not re.fullmatch(r"[a-zA-Z0-9_./@+ -]+", path):
                raise ValueError("Unexpected source filename. Inspect the upstream diff.")
            old, new = before.get(path), after.get(path)
            _, skill, target = new or old
            digest.update(json.dumps([source, base, path, new[0] if new else None]).encode())
            reason = "new source" if not old else "removed source" if not new else "curated mapping"
            if old and new and target and (root / target).is_file():
                out = root / target
                if out.resolve() != out.absolute() or target in changes:
                    raise ValueError(f"Unsafe or ambiguous target {target}")
                local = out.read_bytes()
                merged = merge(local, git(repo, "cat-file", "blob", old[0]),
                               git(repo, "cat-file", "blob", new[0]))
                if merged is not None and merged.strip():
                    if merged != local:
                        changes[target] = merged
                    report.append(f"- {'Updated' if merged != local else 'Already present'}: `{target}`")
                    continue
                reason = "conflicting edits"
            link = f"https://github.com/gregoriombp/{source}/blob/{head if new else base}/{path.replace(' ', '%20')}"
            item = f"**{skill}** ({reason}) [{path}]({link})"
            report.append("- Review " + item)
            reviews.append(f"- [ ] {item} · [diff]({compare})")
    if not report:
        return None
    for target, contents in changes.items():
        (root / target).write_bytes(contents)
    if reviews:
        pending.write_text("# Codex adaptation review\n\nCompare each source change with the indicated workflow. "
                           "Port relevant changes, preserve local safeguards and explain any omissions in the PR. "
                           "Remove this file once reviewed, then validate the package.\n\n" + "\n".join(reviews) + "\n")
    lock.write_text(json.dumps(pins, indent=2) + "\n")
    summary = f"Updated {len(changes)} plugin files. {len(reviews)} changes need adaptation review."
    if reviews:
        summary += " Resolve `sync/REVIEW.md` before merging."
    summary += " Check the version and release notes before publishing a new build."
    return digest.hexdigest()[:16], summary + "\n" + "\n".join(report) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, help="Directory containing both local Git repositories")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        repos = {}
        for name in SOURCES:
            if args.sources:
                repos[name] = args.sources / name
            else:
                repos[name] = Path(tmp) / name
                subprocess.run(["git", "clone", "--quiet", "--no-checkout", "--single-branch",
                                "--branch", "main", f"https://github.com/gregoriombp/{name}.git",
                                str(repos[name])], check=True)
        result = stage(ROOT, repos)
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    (dist / "sync-id").write_text(result[0] if result else "")
    text = result[1] if result else "Auis Design and Auis UX Flow are up to date.\n"
    (dist / "sync-summary.md").write_text(text)
    print(text)


if __name__ == "__main__":
    main()
