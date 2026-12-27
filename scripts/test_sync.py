"""Offline integration tests for the upstream synchroniser."""
import json
import subprocess
import tempfile
import unittest
from pathlib import Path

from sync import SOURCES, SKILLS, stage


def write(path, text):
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_text(text)


def commit(repo):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(repo), *args])
    git("add", ".")
    git("-c", "user.name=Test", "-c", "user.email=test@example.org", "commit", "-qm", "fixture")
    return git("rev-parse", "HEAD").decode().strip()


class SyncTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.repos = {name: self.root / name for name in SOURCES}
        self.design, self.flow = self.repos.values()
        self.path = Path("skills/build/auis-setup/SKILL.md")
        self.flow_path = Path("skills/auis-ux-flow/assets/viewer.html")
        self.target = self.root / SKILLS / "auis-setup/SKILL.md"
        self.viewer = self.root / SKILLS / "auis-ux-flow-golden-eye/assets/viewer.html"
        self.pending = self.root / "sync/REVIEW.md"
        self.lock = self.root / "sync/sources.json"
        for repo in self.repos.values():
            subprocess.run(["git", "init", "-q", str(repo)], check=True)
        write(self.design / self.path, "Auis\nOne\nTwo\nThree\nOld\n")
        write(self.target, "Codex\nOne\nTwo\nThree\nOld\n")
        write(self.flow / self.flow_path, "<html>old</html>")
        write(self.viewer, "<html>old</html>")
        write(self.lock, json.dumps({name: commit(repo) for name, repo in self.repos.items()}))

    def test_unrelated_changes_do_not_create_updates(self):
        initial = self.lock.read_bytes()
        write(self.design / "README.md", "docs")
        write(self.design / "skills/support/design-system-new-page/SKILL.md", "inactive")
        commit(self.design)
        self.assertIsNone(stage(self.root, self.repos))
        self.assertEqual(initial, self.lock.read_bytes())

    def test_clean_port_and_viewer_refresh_are_idempotent(self):
        write(self.design / self.path, "Auis\nOne\nTwo\nThree\nNew\n")
        write(self.flow / self.flow_path, "<html>new</html>")
        commit(self.design)
        commit(self.flow)
        self.assertIsNotNone(stage(self.root, self.repos))
        self.assertEqual(self.target.read_text(), "Codex\nOne\nTwo\nThree\nNew\n")
        self.assertEqual(self.viewer.read_text(), "<html>new</html>")
        self.assertFalse(self.pending.exists())
        self.assertIsNone(stage(self.root, self.repos))

    def test_conflict_addition_and_removal_leave_plugin_intact(self):
        initial = self.target.read_bytes()
        write(self.design / self.path, "Different\nOne\nTwo\nThree\nOld\n")
        write(self.design / "skills/build/auis-other/SKILL.md", "new")
        (self.flow / self.flow_path).unlink()
        write(self.flow / "LICENSE", "new")
        commit(self.design)
        commit(self.flow)
        stage(self.root, self.repos)
        self.assertEqual(initial, self.target.read_bytes())
        self.assertEqual(self.viewer.read_text(), "<html>old</html>")
        self.assertFalse((self.root / SKILLS / "auis-other").exists())
        self.assertIn("conflicting edits", self.pending.read_text())
        self.assertIn("removed source", self.pending.read_text())
        self.assertIn("auis-other", self.pending.read_text())
        with self.assertRaises(ValueError):
            stage(self.root, self.repos)

    def test_codex_variant_wins_and_combined_skills_are_flagged(self):
        variant = self.path.with_name("SKILL.codex.md")
        write(self.design / variant, "Original\n")
        head = commit(self.design)
        write(self.lock, json.dumps({**json.loads(self.lock.read_text()), "AuisDesign": head}))
        write(self.design / self.path, "Different host")
        commit(self.design)
        self.assertIsNone(stage(self.root, self.repos))
        write(self.design / "skills/design-system/auis-new-page/SKILL.md", "New page")
        write(self.design / "packages/auis/src/cli.mjs", "change")
        commit(self.design)
        stage(self.root, self.repos)
        self.assertIn("**auis-page**", self.pending.read_text())
        self.assertIn("**auis-cli**", self.pending.read_text())

    def test_fail_closed_on_missing_source_revision(self):
        write(self.lock, json.dumps({**json.loads(self.lock.read_text()), "auis-ux-flow": "bad"}))
        write(self.design / self.path, "Auis\nOne\nTwo\nThree\nNew\n")
        commit(self.design)
        with self.assertRaises(ValueError):
            stage(self.root, self.repos)
        self.assertTrue(self.target.read_text().endswith("Old\n"))


if __name__ == "__main__":
    unittest.main()
