"""Build dist/index.html, one self-contained page, from src/. Needs only Python 3.

    python build.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CSS = ["base.css", "calendar.css", "projects-map.css", "habits.css", "about.css", "today.css", "day.css", "zoom.css", "cover.css", "help.css"]
# The scripts share one scope, in this order. A file may use anything from an earlier one while loading,
# and anything at all inside functions that run later.
LANGS = ["es", "en", "fr", "de", "it", "ja"]
JS = [
    "icons.js", "i18n.js", "dates.js", "sample.js", "state.js", "look.js", "ink.js", "paper.js", "pieces.js", "calendar.js",
    "projects.js", "pick-day.js", "habits.js", "about.js", "today.js", "logo.js", "day.js", "zoom.js", "cover.js", "tasks.js", "help.js", "map.js", "render.js", "map-view.js", "actions.js", "events.js", "drag.js", "order.js",
    "pen.js", "map-pointer.js", "files.js", "names.js", "main.js",
]


def joined(folder, names):
    found = {p.name for p in (ROOT / "src" / folder).iterdir()}
    if found != set(names):
        raise SystemExit(f"src/{folder}: list and folder differ: {sorted(found ^ set(names))}")
    return "\n".join((ROOT / "src" / folder / n).read_text("utf-8") for n in names)


def languages():
    """All the interface text. Every language must have the same keys and list lengths as English."""
    files = {p.stem for p in (ROOT / "src" / "lang").glob("*.json")}
    if files != set(LANGS):
        raise SystemExit(f"src/lang: list and folder differ: {sorted(files ^ set(LANGS))}")
    texts = {n: json.loads((ROOT / "src" / "lang" / f"{n}.json").read_text("utf-8")) for n in LANGS}
    for name, text in texts.items():
        for key, value in texts["en"].items():
            if name == "es" and key == "sampleText":
                continue  # the example is written in Spanish
            if key not in text or type(text[key]) is not type(value) or (isinstance(value, (list, dict)) and len(value) != len(text[key])):
                raise SystemExit(f"src/lang/{name}.json: check {key!r}")
        if extra := set(text) - set(texts["en"]):
            raise SystemExit(f"src/lang/{name}.json: unknown keys {sorted(extra)}")
    return json.dumps(texts, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def version():
    """The newest version in the changelog, so it is written in one place only."""
    return re.search(r"^## (\S+)", (ROOT / "CHANGELOG.md").read_text("utf-8"), re.M)[1]


def build():
    page = (ROOT / "src" / "index.html").read_text("utf-8")
    page = page.replace("/* build:css */", joined("css", CSS))
    page = page.replace("/* build:js */", "{\n" + joined("js", JS).replace("/* build:langs */ {}", languages()).replace("/* build:version */", version()) + "\n}")
    out = ROOT / "dist" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, "utf-8", newline="\n")
    return out


if __name__ == "__main__":
    out = build()
    print(f"{out.relative_to(ROOT)}: {out.stat().st_size / 1024:.0f} KB")
