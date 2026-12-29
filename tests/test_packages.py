"""Check the full packages, Claude directory files and links."""

import json
import re
import struct
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

import yaml

from tools.package import BUNDLES, PLUGIN, ROOT, SHARED, SKILLS, build

DIRECTORY = ROOT / "plugins" / "claude-directory"
TOPICS = set(SKILLS) - {"bulgaria", "profile", "follow-up"}


def read(name, root=PLUGIN):
    return json.loads((root / name).read_text(encoding="utf-8"))


class Packages(unittest.TestCase):
    def test_manifests_track_the_same_plugin(self):
        manifest = read("plugin.json")
        schema = "https://agent-plugins.org/schemas/1.0.0/"
        self.assertEqual(manifest["$schema"], schema + "plugin.schema.json")
        self.assertEqual(read("mcp.json")["$schema"], schema + "mcp.schema.json")
        self.assertEqual(manifest["version"], read("web/package.json", ROOT)["version"])
        self.assertEqual(manifest["name"], "esignal-bg")
        self.assertEqual(manifest["author"]["name"], "DYanis")
        self.assertEqual(manifest["license"], "MIT")
        self.assertNotIn("apps", manifest)
        self.assertFalse((PLUGIN / ".app.json").exists())
        openai = manifest["extensions"]["com.openai"]
        self.assertNotIn("apps", openai)
        codex = read(".codex-plugin/plugin.json")
        claude = read(".claude-plugin/plugin.json")
        for other in (codex, claude):
            for field in ("version", "name", "description", "license", "author", "repository", "homepage"):
                self.assertEqual(other[field], manifest[field], field)
            self.assertNotIn("apps", other)
        self.assertEqual(codex["interface"], openai["interface"])
        self.assertEqual(openai["interface"]["displayName"], "eSignal.bg")
        self.assertEqual(openai["interface"]["longDescription"], manifest["description"])
        self.assertEqual(claude["displayName"], openai["interface"]["displayName"])
        self.assertEqual(claude["privacyPolicyUrl"], openai["interface"]["privacyPolicyURL"])
        for path in (".claude-plugin/marketplace.json", ".agents/plugins/marketplace.json"):
            market = read(path, ROOT)
            self.assertEqual(market["name"], "esignal")
            item, = market["plugins"]
            self.assertEqual(item["name"], manifest["name"])
            source = item["source"]
            if isinstance(source, dict):
                self.assertEqual(market["interface"]["displayName"], openai["interface"]["displayName"])
                source = source["path"]
            else:
                self.assertEqual(item["version"], manifest["version"])
                self.assertEqual(item["description"], manifest["description"])
                self.assertEqual(market["metadata"]["description"], manifest["description"])
            self.assertEqual(source, "./plugins/esignal-bg")
        servers = read("mcp.json")["mcpServers"]
        self.assertEqual(list(servers), [manifest["name"]])
        remote = servers[manifest["name"]]
        self.assertEqual(remote["type"], "streamable-http")
        self.assertEqual(set(remote), {"type", "url"})
        self.assertEqual(remote["url"], manifest["homepage"].removesuffix("/en/") + "/mcp")
        self.assertEqual(read(".mcp.json")["mcpServers"],
                         {"esignal-bg": {"type": "http", "url": remote["url"]}})

    def test_public_links_use_the_project_domain(self):
        manifest = read("plugin.json")
        home = "https://esignal.bg/en/"
        self.assertEqual(manifest["homepage"], home)
        ui = manifest["extensions"]["com.openai"]["interface"]
        self.assertEqual(ui["websiteURL"], home)
        self.assertEqual(ui["supportURL"], home + "support")
        self.assertEqual(ui["privacyPolicyURL"], home + "privacy")
        self.assertEqual(ui["termsOfServiceURL"], home + "terms")
        readme = (PLUGIN / "README.md").read_text(encoding="utf-8")
        for page in ("install", "privacy", "support", "terms"):
            self.assertIn(f"]({home}{page})", readme)

    def test_listing_and_review_metadata(self):
        info = read("plugin.json")["extensions"]["com.openai"]
        ui = info["interface"]
        self.assertEqual(ui["category"], "Productivity")
        for field, limit in (("displayName", 30), ("shortDescription", 30),
                             ("longDescription", 4000), ("developerName", 80)):
            self.assertTrue(0 < len(ui[field].strip()) <= limit)
        self.assertEqual(len(set(ui["defaultPrompt"])), 3)
        self.assertTrue(all(0 < len(item) <= 128 for item in ui["defaultPrompt"]))
        cases = info["review"]["test_cases"]
        self.assertEqual(len(cases["positive"]), 5)
        self.assertEqual(len(cases["negative"]), 3)
        all_cases = cases["positive"] + cases["negative"]
        self.assertEqual(len({case["prompt"] for case in all_cases}), 8)
        for case in cases["positive"]:
            self.assertIn(case["tools_triggered"], ["get_reporting_guide", "get_report_statistics"])
            self.assertTrue(case["expected_behavior"])
        for case in cases["negative"]:
            self.assertEqual(set(case), {"description", "prompt"})

    def test_filing_has_one_send_action_and_no_statistics_step(self):
        for folder in (PLUGIN, DIRECTORY):
            with self.subTest(edition=folder.name):
                skills = folder / "skills"
                common = (skills / "report-bulgaria/SKILL.md").read_text(encoding="utf-8")
                self.assertIn("`Изпрати`", common)
                self.assertIn("`Send`", common)
                self.assertIn("Never offer, mention or call statistics tools", common)
                for file in skills.rglob("*.md"):
                    text = file.read_text(encoding="utf-8")
                    for action in ("share_report_count", "prepare_count", "confirm_count"):
                        self.assertNotIn(action, text, file)

    def test_both_listings_use_the_same_swallow(self):
        icon = (PLUGIN / "assets/icon.png").read_bytes()
        self.assertTrue(icon.startswith(b"\x89PNG\r\n\x1a\n"))
        self.assertLess(len(icon), 5 * 1024 * 1024)
        self.assertEqual(struct.unpack(">II", icon[16:24]), (512, 512))
        self.assertEqual(icon[25], 6, "The swallow uses RGBA for a transparent background")
        self.assertFalse(any(tag in icon for tag in (b"iTXt", b"eXIf", b"caBX")))
        ui = read("plugin.json")["extensions"]["com.openai"]["interface"]
        for key in ("composerIcon", "logo", "composerIconDark", "logoDark"):
            self.assertEqual(ui[key], "./assets/icon.png", key)
        self.assertEqual(read(".claude-plugin/plugin.json")["icon"], "./assets/icon.png")
        claude = read(".claude-plugin/plugin.json", DIRECTORY)
        self.assertEqual(claude["icon"], "./.claude-plugin/icon.png")
        self.assertEqual((DIRECTORY / claude["icon"]).read_bytes(), icon)
        self.assertIn('src="./assets/icon.png"', (PLUGIN / "README.md").read_text(encoding="utf-8"))

    def test_skills_have_unique_triggers_and_reachable_references(self):
        self.check_skills(PLUGIN, set(SHARED))

    def test_claude_directory_contains_only_the_script_free_edition(self):
        folder = DIRECTORY
        shared = {"agents/office-check.md", "agents/evidence-check.md"}
        allowed = shared | {
            ".claude-plugin/plugin.json", ".claude-plugin/icon.png", "README.md", "LICENSE",
            *(f"skills/report-{name}/SKILL.md" for name in TOPICS),
            "skills/report-bulgaria/SKILL.md", "skills/report-bulgaria/references/filing.md",
            "skills/report-profile/SKILL.md", "skills/report-follow-up/SKILL.md",
        }
        files = set()
        for path in folder.rglob("*"):
            self.assertFalse(path.is_symlink(), path)
            if path.is_file():
                files.add(path.relative_to(folder).as_posix())
        self.assertEqual(files, allowed)
        for name in shared:
            self.assertEqual((folder / name).read_bytes(), (PLUGIN / name).read_bytes(), name)
        self.assertEqual((folder / "LICENSE").read_bytes(), (ROOT / "LICENSE").read_bytes())
        self.check_skills(folder, allowed)

    def test_claude_directory_listing_keeps_the_same_identity(self):
        name = ".claude-plugin/plugin.json"
        manifest = read(name, DIRECTORY)
        self.assertRegex(manifest["version"], r"^\d+\.\d+\.\d+$")
        full = read(name)
        expected = {key: full[key] for key in ("name", "version", "displayName", "description", "license", "keywords")}
        expected["author"] = {"name": full["author"]["name"]}
        expected["icon"] = "./.claude-plugin/icon.png"
        self.assertEqual(manifest, expected)

    def test_claude_directory_uses_a_separate_connector(self):
        readme = (DIRECTORY / "README.md").read_text(encoding="utf-8")
        self.assertGreaterEqual(len(readme.split()), 40)
        self.assertIn("112", readme)
        self.assertIn("Optional connector", readme)
        self.assertGreaterEqual(sum(line.startswith("- ") and line.endswith("?")
                                    for line in readme.splitlines()), 3)
        for authority in ("Call Sofia", "Traffic Police", "KZP", "NAP", "KZK", "RZI", "BFSA"):
            self.assertIn(authority, readme)
        self.assertNotIn("](", readme)
        self.assertNotIn("<", readme)
        for file in DIRECTORY.rglob("*"):
            if file.suffix in {".md", ".json"}:
                self.assertNotIn("://", file.read_text(encoding="utf-8"), file)
        common = DIRECTORY / "skills/report-bulgaria"
        steps = (common / "SKILL.md").read_text(encoding="utf-8")
        self.assertIn("Never connect on their behalf", steps)
        self.assertIn("Without a guide", steps)
        self.assertNotIn("links in the README", steps)
        filing = (common / "references/filing.md").read_text(encoding="utf-8")
        self.assertIn("separate connector", filing)
        self.assertIn("open_signature_pad", filing)

    def test_claude_directory_keeps_the_same_topic_rules_without_web_addresses(self):
        link = re.compile(r"\[([^\]\n]+)\]\((https://[^)\n]+)\)")
        for topic in TOPICS:
            path = f"skills/report-{topic}/SKILL.md"
            original = (PLUGIN / path).read_text(encoding="utf-8")
            self.assertTrue(link.search(original), topic)
            expected = link.sub(r"\1", original).replace("any eSignal.bg tool", "the public connector")
            self.assertEqual((DIRECTORY / path).read_text(encoding="utf-8"), expected, topic)
        for folder in ("skills", "agents"):
            for file in (DIRECTORY / folder).rglob("*.md"):
                text = file.read_text(encoding="utf-8")
                for address in ("http://", "https://", "eSignal.bg"):
                    self.assertNotIn(address, text, file)

    def check_skills(self, root, allowed):
        actual = set((root / "skills").glob("*/SKILL.md"))
        self.assertEqual(actual, {root / "skills" / ("report-" + name) / "SKILL.md" for name in SKILLS})
        descriptions = set()
        for file in actual | set((root / "agents").glob("*.md")):
            before, header, body = file.read_text(encoding="utf-8").split("---", 2)
            self.assertEqual(before, "")
            meta = yaml.safe_load(header)
            self.assertEqual(meta["name"], file.parent.name if file.name == "SKILL.md" else file.stem)
            self.assertTrue(meta["description"].strip())
            self.assertNotIn(meta["description"], descriptions)
            descriptions.add(meta["description"])
            self.assertTrue(body.strip())
        for file in (root / "skills").rglob("*.md"):
            content = file.read_text(encoding="utf-8")
            for link in re.findall(r"\]\(([^)]+)\)", content):
                if link.startswith("https://"):
                    continue
                path, _, anchor = link.partition("#")
                target = (file.parent / path).resolve()
                self.assertIn(target.relative_to(root).as_posix(), allowed)
                if anchor:
                    headings = re.findall(r"^#{1,6} (.+)$", target.read_text(encoding="utf-8"), re.M)
                    self.assertIn(anchor, [h.lower().replace(" ", "-") for h in headings], link)
            for block in re.findall(r"^" + chr(96) * 3 + r"json\n(.*?)\n" + chr(96) * 3, content, re.M | re.S):
                self.assertIn("op", json.loads(block))

    def test_verified_demo_applies_to_the_openai_upload_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            url = read("plugin.json")["homepage"].removesuffix("/en/") + "/demo.webm"
            with ZipFile(build("openai", Path(tmp), url)) as archive:
                info = json.loads(archive.read("plugin.json"))["extensions"]["com.openai"]
                self.assertEqual(info["review"]["demo_recording_url"], url)
                self.assertFalse(info["review"]["commerce"])
                self.assertEqual(info["publication"]["countries"], [])
            with ZipFile(build("claude", Path(tmp), url)) as archive:
                self.assertNotIn(url.encode(), archive.read(".claude-plugin/plugin.json"))
            with self.assertRaises(ValueError):
                build("openai", Path(tmp), "https://example.invalid/video")

    def test_reproducible_archives_only_have_public_components(self):
        with tempfile.TemporaryDirectory() as tmp:
            for target, selected in BUNDLES.items():
                file = build(target, Path(tmp))
                original = file.read_bytes()
                self.assertEqual(build(target, Path(tmp)).read_bytes(), original)
                with ZipFile(file) as archive:
                    self.assertEqual(set(archive.namelist()), set(SHARED + selected + ["LICENSE"]))
                    for name in archive.namelist():
                        root = ROOT if name == "LICENSE" else PLUGIN
                        if name == "mcp.json":
                            doc = json.loads(archive.read(name))
                            remote = doc["mcpServers"]["esignal-bg"]
                            self.assertEqual(remote.pop("extensions"), {"com.openai": {"auth": {"type": "none"}}})
                            self.assertEqual(doc, read(name))
                        else:
                            self.assertEqual(archive.read(name), (root / name).read_bytes())
                        if name.endswith(".json"):
                            json.loads(archive.read(name))
