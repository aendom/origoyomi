"""Keep the documents in step with the code. Needs only Python 3."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.dont_write_bytecode = True
import build  # noqa: E402


def text(path):
    return (ROOT / path).read_text("utf-8")


def test_every_script_is_described():
    listed = re.findall(r"^\| `([\w-]+\.js)` \|", text("docs/ARCHITECTURE.md"), re.M)
    assert listed == build.JS, f"docs/ARCHITECTURE.md and build.py differ: {set(listed) ^ set(build.JS) or 'order'}"


def test_every_field_is_described():
    state = text("src/js/state.js")
    place = re.search(r"return \{ (y: .*?) \};", state)[1]
    empty = re.search(r"const emptyData = .*?\n};", state, re.S)[0]
    fields = {
        f
        for line in re.findall(r"\.\.\.\{(.*)\},", empty)
        for f in re.findall(r"(?:^|, )(\w+)(?=:|,|$)", line.strip())
    }
    fields |= set(re.findall(r"(?:^|, )(\w+):", place))
    assert {"N", "H", "tab", "day"} <= fields, "emptyData has changed shape; update this test"
    table = text("docs/DATA.md").split("## `state`")[1].split("### Task")[0]
    missing = [f for f in sorted(fields) if f"`{f}`" not in table]
    assert not missing, f"docs/DATA.md does not describe {missing}"


def test_links_work():
    for page in [ROOT / "README.md", ROOT / "AGENTS.md", *(ROOT / "docs").rglob("*.md")]:
        for link in re.findall(r"\]\(([^)#]+)\)", re.sub(r"`[^`]*`", "", page.read_text("utf-8"))):
            if not link.startswith("http"):
                assert (page.parent / link).exists(), f"{page.relative_to(ROOT)} links to {link}"


def test_status_is_current_and_short():
    status = text("docs/STATUS.md")
    version = re.search(r"^## \[?([\d.]+)", text("CHANGELOG.md"), re.M)[1]
    assert f"**Version:** {version}" in status, f"docs/STATUS.md is not at {version}"
    assert len(status.splitlines()) <= 60, "docs/STATUS.md is over one page"


def test_proposals_are_listed():
    folder = ROOT / "docs" / "proposals"
    listed = (folder / "README.md").read_text("utf-8")
    for p in folder.glob("[0-9]*.md"):
        state = re.search(r"\*\*State:\*\* (\w+)", p.read_text("utf-8"))[1]
        assert re.search(rf"\({p.name}\) \| {state}", listed, re.I), f"{p.name} is missing or has another state"


def test_build_is_current():
    before = text("dist/index.html")
    build.build()
    assert text("dist/index.html") == before, "dist was out of date; it has been rebuilt"


if __name__ == "__main__":
    failed = 0
    for name, fn in [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]:
        try:
            fn()
            print("ok  ", name)
        except AssertionError as e:
            failed += 1
            print("FAIL", name, e)
    raise SystemExit(failed)
