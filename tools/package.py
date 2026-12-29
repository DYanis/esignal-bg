"""Build the two plugin bundles from an explicit list of public files."""

import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins" / "esignal-bg"
SKILLS = ("bulgaria", "competition", "consumer", "driving", "follow-up", "food",
          "health", "parking", "profile", "tax")
SHARED = [
    *[f"skills/report-{name}/SKILL.md" for name in SKILLS],
    "skills/report-bulgaria/scripts/local.py",
    "skills/report-bulgaria/scripts/private_files.py",
    "skills/report-bulgaria/scripts/report_pdf.py",
    "skills/report-bulgaria/references/filing.md",
    "skills/report-bulgaria/references/local-files.md",
    "skills/report-bulgaria/references/signature.md",
]
BUNDLES = {
    "openai": ["plugin.json", "mcp.json", "assets/icon.png"],
    "claude": [".claude-plugin/plugin.json", ".mcp.json", "agents/evidence-check.md",
               "agents/office-check.md", "README.md", "assets/icon.png"],
}


def public_upload(name, data, demo_url):
    doc = json.loads(data)
    if name == "mcp.json":
        # The OpenAI portal needs an auth extension outside the portable transport schema.
        server = doc["mcpServers"]["esignal-bg"]
        server["extensions"] = {"com.openai": {"auth": {"type": "none"}}}
    elif demo_url:
        if demo_url != doc["homepage"].removesuffix("/en/") + "/demo.webm":
            raise ValueError("Check the demo address")
        doc["extensions"]["com.openai"]["review"]["demo_recording_url"] = demo_url
    return (json.dumps(doc, ensure_ascii=False, indent=2) + "\n").encode()


def build(target, output, demo_url=None):
    names = sorted(SHARED + BUNDLES[target] + ["LICENSE"])
    version = json.loads((PLUGIN / "plugin.json").read_text(encoding="utf-8"))["version"]
    if len(version.split(".")) != 3 or not all(v.isdecimal() for v in version.split(".")):
        raise ValueError("Check the release version")
    output.mkdir(exist_ok=True, parents=True)
    file = output / f"esignal-bg-{target}-{version}.zip"
    with ZipFile(file, "w") as archive:
        for name in names:
            source = ROOT / name if name == "LICENSE" else PLUGIN / name
            if source.is_symlink() or source.resolve() != source or not source.is_file():
                raise ValueError(f"Expected a regular file at {name}")
            info = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            data = source.read_bytes()
            if target == "openai" and name in ("plugin.json", "mcp.json"):
                data = public_upload(name, data, demo_url)
            archive.writestr(info, data, compress_type=ZIP_DEFLATED)
    with ZipFile(file) as archive:
        if archive.namelist() != names or archive.testzip() is not None:
            raise ValueError("Check the archive")
    return file


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--demo-url", help="The public recording URL after checking playback")
    args = parser.parse_args()
    for bundle in BUNDLES:
        print(build(bundle, ROOT / "dist", args.demo_url))
