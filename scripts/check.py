"""Validate the Auis marketplace and optionally build the public plugin ZIP."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

import yaml


ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins/auis-design"


def check(condition, message):
    if not condition:
        raise ValueError(message)


def obj(file):
    return json.loads(file.read_text(encoding="utf-8"))


def validate():
    market = obj(ROOT / ".agents/plugins/marketplace.json")
    entry, = market["plugins"]
    main = obj(PLUGIN / "plugin.json")
    compat = obj(PLUGIN / ".codex-plugin/plugin.json")
    check(market["name"] == "auis" and entry["name"] == PLUGIN.name, "Marketplace name")
    check((ROOT / entry["source"]["path"]).resolve() == PLUGIN, "Plugin path")
    check(main["$schema"] == "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json", "Schema")
    check(re.fullmatch(r"\d+\.\d+\.\d+", main["version"]), "Release version")
    check(compat["skills"] == "./skills/", "Discovery path")
    for key in ("name", "version", "author", "description", "license", "repository"):
        check(main[key] == compat[key], key)
    meta = main["extensions"]["com.openai"]
    ui = meta["interface"]
    check(ui == compat["interface"] and main["name"] == PLUGIN.name, "Manifest drift")
    for manifest in (main, compat, meta):
        check(not {"apps", "hooks"}.intersection(manifest), "Unexpected integration")
    check(compat["mcpServers"] == "./.mcp.json", "Codex MCP path")
    remote = obj(PLUGIN / "mcp.json")["mcpServers"]["auis"]
    client = obj(PLUGIN / ".mcp.json")["mcpServers"]["auis"]
    check(remote == dict(client, type="streamable-http"), "MCP config parity")
    check(client["url"] == "https://auis-design-mcp.vercel.app/mcp", "MCP URL")
    check(set(client) == {"url"}, "Unsupported CLI transport field")
    review = meta["review"]
    cases = review["test_cases"]
    check(len(cases["positive"]) == 5 and len(cases["negative"]) == 3, "Review cases")
    check(all(t["description"] and t["prompt"] for group in cases.values() for t in group), "Case details")
    check(all(t["tools_triggered"] and t["expected_behavior"] for t in cases["positive"]), "Expected outcomes")
    check(review["demo_recording_url"].endswith("/walkthrough.mp4"), "Walkthrough URL")
    check(len(meta["publication"]["translations"]["pt-BR"]["subtitle"]) <= 30, "Translated subtitle")
    check(ui["category"] == entry["category"] == "Developer Tools", "Category")
    for key, limit in (("displayName", 30), ("shortDescription", 30),
                       ("developerName", 80), ("longDescription", 4000)):
        check(0 < len(ui[key].strip()) <= limit, key)
    check(ui["websiteURL"] == main["homepage"] == "https://www.auis.design/", "Website")
    for key in ("websiteURL", "supportURL", "termsOfServiceURL", "privacyPolicyURL"):
        check(ui[key].startswith("https://"), key)
    prompts = ui["defaultPrompt"]
    check(0 < len(prompts) <= 3 and len(set(prompts)) == len(prompts), "Starter prompts")
    check(all(0 < len(s.strip()) <= 128 and "\n" not in s and "@" not in s for s in prompts), "Prompt text")
    for key in ("logo", "composerIcon", "logoDark", "composerIconDark"):
        icon = (PLUGIN / ui[key]).resolve()
        check(PLUGIN in icon.parents and icon.stat().st_size <= 5 * 1024**2, key)
        svg = ElementTree.parse(icon).getroot()
        _, _, w, h = map(float, svg.attrib["viewBox"].split())
        check(w == h and w >= 48 and svg.find("{http://www.w3.org/2000/svg}path") is not None, key)
    docs = list((PLUGIN / "skills").glob("*/SKILL.md"))
    check(len(docs) == len(list((PLUGIN / "skills").iterdir())) == 31, "Skill count")
    for doc in docs:
        name = doc.parent.name
        check(re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", name) and len(PLUGIN.name + ":" + name) <= 64, name)
        before, header, body = doc.read_text(encoding="utf-8").split("---", 2)
        fields = yaml.safe_load(header)
        check(not before and fields["name"] == name and body.strip(), name)
        check(isinstance(fields["description"], str) and 1 <= len(fields["description"]) <= 1024, name)
        agent = yaml.safe_load((doc.parent / "agents/openai.yaml").read_text(encoding="utf-8"))["interface"]
        check(agent["display_name"] and 25 <= len(agent["short_description"]) <= 64, name)
        check("$" + name + " " in agent["default_prompt"], name)
    for md in PLUGIN.rglob("*.md"):
        for link in re.findall(r"\]\(([^)\s]+)\)", md.read_text(encoding="utf-8")):
            if link.startswith(("https://", "http://", "#")):
                continue
            target = (md.parent / link.split("#")[0]).resolve()
            check(PLUGIN in target.parents and target.is_file(), f"{md.name}: {link}")
    for f in PLUGIN.rglob("*"):
        check(not f.is_symlink() and f.name not in (".app.json", ".env", ".git", ".DS_Store", "node_modules"), str(f))
    print(f"Validated {len(docs)} skills, both manifests, marketplace, links and icons.")
    return main["version"]


def package(version, directory=False):
    check(not (ROOT / "sync/REVIEW.md").exists(), "Resolve sync/REVIEW.md before packaging")
    dest = ROOT / "dist" / f"auis-design-{version}.zip"
    dest.parent.mkdir(exist_ok=True)
    files = {f.relative_to(PLUGIN).as_posix(): f.read_bytes() for f in sorted(PLUGIN.rglob("*")) if f.is_file()}
    if directory:
        # A skills-only draft cannot gain a remote MCP. Use a distinct public package ID.
        dest = ROOT / "dist" / f"auis-design-{version}-directory.zip"
        files.pop(".codex-plugin/plugin.json")
        files.pop(".mcp.json")
        transport = json.loads(files["mcp.json"])
        transport["mcpServers"]["auis"]["extensions"] = {"com.openai": {"auth": {"type": "none"}}}
        files["mcp.json"] = (json.dumps(transport, ensure_ascii=False, indent=2) + "\n").encode()
        data = json.loads(files["plugin.json"])
        data["name"] = "auis-design-canvas"
        files["plugin.json"] = (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()
    with ZipFile(dest, "w") as archive:
        for name, data in files.items():
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(dest) as archive:
        check(archive.testzip() is None and archive.namelist() == list(files), "ZIP inventory")
        check(all(archive.read(k) == data for k, data in files.items()), "ZIP contents")
    print(f"{len(files)} files. SHA-256 {hashlib.sha256(dest.read_bytes()).hexdigest()}  {dest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", action="store_true", help="Create a reproducible upload archive in dist/")
    args = parser.parse_args()
    release = validate()
    if args.zip:
        package(release)
        package(release, directory=True)
