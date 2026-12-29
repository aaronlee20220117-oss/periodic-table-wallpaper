"""Build the import ZIP and standalone browser edition with Python 3.9+."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
NAME = "Periodic-Table-Mac-Smooth"


def read(filename):
    return (ROOT / filename).read_text(encoding="utf-8")


def inline_page():
    page = read("index.html")
    replacements = {
        "<!-- The original MIT notice is included in LICENSE. -->":
            "<!--\n" + read("LICENSE").strip() + "\n-->",
        '<link rel="stylesheet" href="wallpaper.css" />':
            "<style>\n" + read("wallpaper.css") + "</style>",
    }
    for filename in ("elements.js", "wallpaper.js"):
        script = read(filename)
        if "</script" in script.lower():
            raise ValueError(f"Cannot inline a script end tag in {filename}")
        replacements[f'<script src="{filename}"></script>'] = "<script>\n" + script + "</script>"
    for marker, source in replacements.items():
        if page.count(marker) != 1:
            raise ValueError(f"Expected one occurrence of {marker} in index.html")
        page = page.replace(marker, source)
    return page.encode("utf-8")


def main():
    project = json.loads(read("project.json"))
    if project["type"] != "web" or project["file"] != "index.html" or project["preview"] != "preview.jpg":
        raise ValueError("Update the package manifest to match project.json")
    DIST.mkdir(exist_ok=True)
    page = inline_page()
    standalone = DIST / "Periodic-Table-Smooth.html"
    standalone.write_bytes(page)

    # Explicit manifest keeps local settings, videos, and dev dependencies out of the wallpaper.
    files = {
        "index.html": page,
        "preview.jpg": (ROOT / "preview.jpg").read_bytes(),
        **{name: read(name).encode("utf-8") for name in
           ("project.json", "README.md", "README.zh-CN.md", "LICENSE", "DATA.md")},
    }
    package = DIST / f"{NAME}.zip"
    with ZipFile(package, "w") as archive:
        for filename, content in files.items():
            info = ZipInfo(f"{NAME}/{filename}", date_time=(1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(package) as archive:
        for filename, content in files.items():
            if archive.read(f"{NAME}/{filename}") != content:
                raise ValueError(f"Failed to verify {filename}")
    print(f"Built {standalone.name} and {package.name} in dist/")


if __name__ == "__main__":
    main()
