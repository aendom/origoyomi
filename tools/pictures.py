"""Remake the pictures of the README in docs/images. Run build.py first.

Needs playwright, Pillow and ffmpeg. The example content and a fixed date keep them the same each time.
"""
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = (ROOT / "dist" / "index.html").as_uri()
OUT = ROOT / "docs" / "images"
PALETTES = re.findall(r"^  (\w+): \[\s+'(.+?)',\s+'(.+?)'", (ROOT / "src/js/look.js").read_text(encoding="utf-8"), re.M)
FONT = "https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap"
FPS = 20

CURSOR = """() => {
  const c = document.createElement('div');
  c.id = 'cursor';
  c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none;filter:drop-shadow(0 1px 2px #0005)';
  c.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2v17l4.6-4.2 2.8 6.4 2.9-1.3-2.8-6.2H18z" fill="#fff" stroke="#111" stroke-width="1.4"/></svg>';
  document.body.append(c);
}"""


def open_page(browser, width=1360, height=860, look=None, prepare=None, **options):
    page = browser.new_context(viewport={"width": width, "height": height}, locale="en-US", **options).new_page()
    if prepare:
        prepare(page)
    page.clock.set_fixed_time("2027-03-23T12:00:00")
    page.goto(PAGE)
    page.wait_for_timeout(300)
    if look:
        page.evaluate("l => { localStorage.agendaLook = JSON.stringify({ ...JSON.parse(localStorage.agendaLook), ...l }) }", look)
        page.reload()
    page.click("#now button >> nth=0")
    page.wait_for_timeout(500)
    return page


def save(image, name, width=None):
    if width:
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    image.convert("RGB").quantize(256, dither=Image.Dither.NONE).save(OUT / name, optimize=True)


def screens(browser, tmp, prepare):
    page = open_page(browser, prepare=prepare)
    shots = {
        "projects": ["#tab-proj"],
        "map": ["#tab-map"],
        "habits": ["#tab-hab"],
        "day-page": ["#now button >> nth=3", "#day [data-a=sheet] >> nth=0"],
    }
    for name, clicks in shots.items():
        for c in clicks:
            page.click(c)
            page.wait_for_timeout(700)
        page.mouse.move(700, 20)
        page.wait_for_timeout(300)
        page.screenshot(path=tmp / "s.png")
        save(Image.open(tmp / "s.png"), name + ".png")
    for name, look in (("day", None), ("day-dark", {"pal": "kon", "dark": True})):
        page = open_page(browser, look=look, prepare=prepare)
        page.click("#now button >> nth=3")
        page.mouse.move(700, 20)
        page.wait_for_timeout(700)
        page.screenshot(path=tmp / "s.png")
        save(Image.open(tmp / "s.png"), name + ".png")


def unfolding(browser, tmp, prepare):
    """The year opens into a month, a week and a day, and folds back."""
    page = open_page(browser, prepare=prepare)
    page.evaluate(CURSOR)
    frames = tmp / "frames"
    frames.mkdir()
    count = 0
    at = [760, 640]

    def frame(times=1):
        nonlocal count
        page.screenshot(path=frames / f"{count:04}.png")
        for i in range(1, times):
            (frames / f"{count + i:04}.png").write_bytes((frames / f"{count:04}.png").read_bytes())
        count += times

    def place(x, y):
        page.evaluate("([x, y]) => { document.getElementById('cursor').style.transform = `translate(${x}px,${y}px)` }", [x, y])

    def click(selector, hold):
        nonlocal at
        box = page.locator(selector).first.bounding_box()
        to = [box["x"] + box["width"] / 2, box["y"] + box["height"] / 2]
        for i in range(1, 13):
            t = i / 12
            t = t * t * (3 - 2 * t)
            place(*[a + (b - a) * t for a, b in zip(at, to)])
            frame()
        at = to
        frame(4)
        # Step the transition by hand, so that every frame lands where it should
        running = page.evaluate(
            """s => { document.querySelector(s).click();
            window.moving = document.getAnimations(); moving.forEach(a => a.pause()); return moving.length }""",
            selector,
        )
        if running:
            for i in range(1, 10):
                page.evaluate("t => moving.forEach(a => { a.currentTime = t })", i * 30)
                frame()
            page.evaluate("moving.forEach(a => a.finish())")
        frame(int(hold * FPS))

    place(*at)
    frame(24)
    click("#year .ym:nth-of-type(3) b", 1.2)
    click('.wb[data-v="12"] b', 1.2)
    click('.dn7[data-v="1"]', 2.6)
    click("#now button", 0.6)
    scale = f"fps={FPS},scale=1000:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", frames / "%04d.png", "-vf", scale, OUT / "unfold.gif"],
        check=True,
    )


def sheet(browser, tmp, name, width, body, prepare):
    """Lay pictures out on one sheet."""
    file = tmp / "sheet.html"
    file.write_text(
        f"""<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="{FONT}"><style>
        body{{margin:0;padding:40px;background:#fdfefd;color:#1f3a66;font:500 22px 'Zen Kaku Gothic New';width:{width - 80}px}}
        img{{display:block;width:100%}}</style>{body}""",
        encoding="utf-8",
    )
    page = browser.new_page(viewport={"width": width, "height": 600})
    if prepare:
        prepare(page)
    page.goto(file.as_uri())
    page.wait_for_timeout(400)
    page.screenshot(path=tmp / "s.png", full_page=True)
    save(Image.open(tmp / "s.png"), name)


def palettes(browser, tmp, prepare):
    """Every palette on the year, light on one side of the fold and dark on the other."""
    tiles = ""
    for p, latin, kanji in PALETTES:
        for dark in (False, True):
            page = open_page(browser, 960, 620, {"pal": p, "dark": dark}, prepare)
            page.screenshot(path=tmp / f"{p}{int(dark)}.png")
        tiles += (
            f'<div><div style="position:relative;border:1px solid #a9b7c8"><img src="{p}0.png">'
            f'<img src="{p}1.png" style="position:absolute;inset:0;clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%)"></div>'
            f'<div style="margin-top:10px">{latin} <span lang="ja" style="color:#56698a">{kanji}</span></div></div>'
        )
    body = f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:32px 40px">{tiles}</div>'
    sheet(browser, tmp, "palettes.png", 1600, body, prepare)


def phone(browser, tmp, prepare):
    page = open_page(browser, 390, 780, prepare=prepare, device_scale_factor=2)
    tiles = ""
    steps = [None, "#now button >> nth=1", "#now button >> nth=2", "#now button >> nth=3"]
    for i, step in enumerate(steps):
        if step:
            page.click(step)
            page.wait_for_timeout(600)
        page.screenshot(path=tmp / f"phone{i}.png")
        tiles += f'<img src="phone{i}.png" style="border:1px solid #a9b7c8;box-sizing:border-box">'
    sheet(browser, tmp, "phone.png", 1600, f'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:32px">{tiles}</div>', prepare)


def main(prepare=None):
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        browser = p.chromium.launch()
        for part in (screens, unfolding, palettes, phone):
            part(browser, Path(folder), prepare)


if __name__ == "__main__":
    main()
