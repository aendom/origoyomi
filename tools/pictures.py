"""Remake the pictures and the animations of the README in docs/images. Run build.py first.

Needs playwright, Pillow and ffmpeg. The example content and a fixed date keep them the same each time.
"""
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = (ROOT / "dist" / "index.html").as_uri()
OUT = ROOT / "docs" / "images"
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
        "cover": ["#tab-cover"],
        "year": ["#tab-time", "#now button >> nth=0"],
        "map": ["#tab-map"],
        "habits": ["#tab-hab"],
    }
    for name, clicks in shots.items():
        for c in clicks:
            page.click(c)
            page.wait_for_timeout(700)
        page.mouse.move(700, 20)
        page.wait_for_timeout(300)
        page.screenshot(path=tmp / "s.png")
        save(Image.open(tmp / "s.png"), name + ".png")
    page = open_page(browser, prepare=prepare)
    page.click("#now button >> nth=3")
    page.mouse.move(700, 20)
    page.wait_for_timeout(700)
    page.screenshot(path=tmp / "s.png")
    save(Image.open(tmp / "s.png"), "day.png")
    for c in ("#tab-proj", "#gear", "#set-help"):
        page.click(c)
    page.mouse.move(700, 20)
    page.wait_for_timeout(400)
    page.screenshot(path=tmp / "s.png")
    save(Image.open(tmp / "s.png"), "help.png")


class Film:
    """Records the page frame by frame, with a cursor of its own."""

    def __init__(self, page, tmp, name, at):
        self.page, self.name, self.count = page, name, 0
        self.frames = tmp / name
        self.frames.mkdir()
        page.evaluate(CURSOR)
        self.place(*at)

    def frame(self, times=1):
        first = self.frames / f"{self.count:04}.png"
        self.page.screenshot(path=first)
        for i in range(1, times):
            shutil.copy(first, self.frames / f"{self.count + i:04}.png")
        self.count += times

    def place(self, x, y):
        self.at = (x, y)
        self.page.evaluate(
            "([x, y]) => { document.getElementById('cursor').style.transform = `translate(${x}px,${y}px)` }", [x, y]
        )

    def move(self, to, steps=9, each=None):
        start = self.at
        for i in range(1, steps + 1):
            t = i / steps
            t = t * t * (3 - 2 * t)
            self.place(*[a + (b - a) * t for a, b in zip(start, to)])
            if each:
                each(*self.at)
            self.frame()

    def click(self, selector, hold, steps=9):
        box = self.page.locator(selector).first.bounding_box()
        self.move((box["x"] + box["width"] / 2, box["y"] + box["height"] / 2), steps)
        self.frame(2)
        self.page.evaluate("s => document.querySelector(s).click()", selector)
        self.page.wait_for_timeout(350)
        self.frame(max(1, int(hold * FPS)))

    def save(self, colours=96):
        scale = (
            f"fps={FPS},scale=1000:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors={colours}:stats_mode=full[p];"
            "[b][p]paletteuse=dither=none:diff_mode=rectangle"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", self.frames / "%04d.png", "-vf", scale]
            + [OUT / f"{self.name}.gif"],
            check=True,
        )


def unfolding(browser, tmp, prepare):
    """From the cover to the year, another month and back, and then month, week and day."""
    page = open_page(browser, prepare=prepare)
    page.click("#tab-cover")
    page.wait_for_timeout(300)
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
    click(".ch1", 1.4)
    click("#year .ym:nth-of-type(8) b", 1.2)
    click("#year .ym:nth-of-type(3) b", 1)
    click(".zt > button", 1.2)
    click('.wb[data-v="12"] b', 1.2)
    click('.dn7[data-v="1"]', 2.6)
    click("#tab-cover", 1)
    scale = f"fps={FPS},scale=1000:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", frames / "%04d.png", "-vf", scale, OUT / "unfold.gif"],
        check=True,
    )


def kanban(browser, tmp, prepare):
    """Two tasks reach Done, and a click marks the goal they belong to as reached."""
    page = open_page(browser, prepare=prepare)
    page.click("#tab-proj")
    page.wait_for_timeout(400)
    film = Film(page, tmp, "kanban", (700, 500))
    film.frame(14)

    def drag(title, column):
        box = page.locator(".cd", has_text=title).first.bounding_box()
        film.move((box["x"] + 90, box["y"] + 30))
        film.frame(2)
        # The picture that a browser draws while dragging is not in a screenshot: a copy of the card takes its place
        page.evaluate(
            """t => {
            const card = [...document.querySelectorAll('.cd')].find(e => e.textContent.includes(t)),
              b = card.getBoundingClientRect(), copy = card.cloneNode(true);
            copy.id = 'dragged';
            copy.style.cssText += `;position:fixed;left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;
              margin:0;z-index:9;box-sizing:border-box;box-shadow:0 6px 18px #1f3a6633;transform:rotate(1.5deg)`;
            document.querySelector('#proj').append(copy);
            card.style.opacity = 0.25 }""",
            title,
        )
        to = page.evaluate(
            """i => { const c = document.querySelectorAll('#proj > .col')[i].querySelector('.cd').getBoundingClientRect();
            return [c.x + 90, c.y + 30] }""",
            column,
        )
        follow = """([x, y]) => { const s = document.getElementById('dragged').style;
            s.left = x + 'px'; s.top = y + 'px' }"""
        film.move(to, 14, lambda x, y: page.evaluate(follow, [x - 90, y - 30]))
        page.evaluate(
            """t => { document.getElementById('dragged').remove();
            [...document.querySelectorAll('.cd')].find(e => e.textContent.includes(t)).querySelector('[data-a=adv]').click() }""",
            title,
        )
        page.wait_for_timeout(350)
        film.frame(16)

    drag("Hide the treasure", 2)
    drag("Build the forest", 3)
    drag("Hide the treasure", 3)
    film.click('#pj .gb[data-v="g2"]', 2)
    film.save()


def settings(browser, tmp, prepare):
    """One day, while its look changes."""
    page = open_page(browser, prepare=prepare)
    page.click("#now button >> nth=3")
    page.wait_for_timeout(600)
    film = Film(page, tmp, "settings", (1000, 500))
    film.frame(12)
    film.click("#gear", 0.4)
    film.click("#set-look", 0.4)
    for look in ("kon", "sakura", "matcha"):
        film.click(f"#l-{look}", 0.7, 7)
    film.click("#l-grid", 0.7)
    film.click("#l-lines-thick", 0.8)
    film.click("#l-mark-ink", 0.8)
    film.click("#set-back", 0.2)
    film.click("#set-date", 0.3)
    film.click("#l-today-row", 0.8)
    film.click("#l-weekend-full", 1)
    film.click("#gear", 1.6)
    film.save(160)


def full_day(browser, tmp, prepare):
    """The day opens, the island is drawn, and the drawing stays in its day."""
    page = open_page(browser, prepare=prepare)
    page.click("#now button >> nth=3")
    page.click("#day .go-full")
    # Erasing and undoing leaves the example drawing in the browser's database, where it can be read
    for button in ("#inkclear", "#inkclear", "[data-a=inkback]"):
        page.click(button)
    page.wait_for_timeout(200)
    strokes = page.evaluate(
        """() => new Promise(done => { indexedDB.open('agenda-ink').onsuccess = e =>
        e.target.result.transaction('ink').objectStore('ink').get('12-1').onsuccess = r => done(r.target.result) })"""
    )
    page.click("#inkclear")
    page.click("#inkclear")
    page.click(".shut")
    page.wait_for_timeout(500)
    film = Film(page, tmp, "full-day", (900, 500))
    film.frame(12)
    film.click("#day .go-full", 0.5)
    sheet = page.locator("#sheet").bounding_box()
    unit = sheet["width"] / 960
    colour, width = 0, 0.5
    for s in strokes:
        if s["i"] != colour:
            colour = s["i"]
            film.click(f"#tl{colour}", 0.1, 6)
        if s["w"] != width:
            width = s["w"]
            film.click(f"#wd{[0.5, 2.2, 5].index(width)}", 0.1, 6)
        points = [(sheet["x"] + x * unit, sheet["y"] + y * unit) for x, y, _ in s["p"]]
        film.move(points[0], 4)
        page.mouse.move(*points[0])
        page.mouse.down()
        step = 3 if len(points) > 45 else 2
        for i, point in enumerate(points[1:]):
            page.mouse.move(*point)
            film.place(*point)
            if i % step == 0:
                film.frame()
        page.mouse.up()
        film.frame()
    film.frame(14)
    film.click(".shut", 1.6)
    film.save()


def phone(browser, tmp, prepare):
    """Five screens side by side. What is not a screen is transparent, so that each one stands on the page of its own."""
    page = open_page(browser, 390, 780, prepare=prepare, device_scale_factor=2)
    steps = ["#tab-cover"] + [f"#now button >> nth={i}" for i in range(4)]
    width, height, gap, edge = 400, 800, 50, (169, 183, 200)
    sheet = Image.new("RGB", (len(steps) * (width + gap) - gap, height))
    screens = Image.new("L", sheet.size, 0)
    for i, step in enumerate(steps):
        page.click(step)
        page.wait_for_timeout(600)
        page.screenshot(path=tmp / "phone.png")
        framed = Image.new("RGB", (width, height), edge)
        framed.paste(Image.open(tmp / "phone.png").convert("RGB").resize((width - 4, height - 4), Image.LANCZOS), (2, 2))
        sheet.paste(framed, (i * (width + gap), 0))
        screens.paste(255, (i * (width + gap), 0, i * (width + gap) + width, height))
    # One colour of the 256 is kept for the transparent part
    picture = sheet.quantize(255, dither=Image.Dither.NONE)
    picture.putpalette((picture.getpalette() + [255] * 768)[:768])
    picture.paste(255, mask=screens.point(lambda v: 255 - v))
    picture.save(OUT / "phone.png", optimize=True, transparency=255)
    saved = Image.open(OUT / "phone.png").convert("RGBA")
    assert saved.getpixel((width + gap // 2, 9))[3] == 0 and saved.getpixel((9, 9))[3] == 255


def main(prepare=None):
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        browser = p.chromium.launch()
        for part in (screens, unfolding, kanban, settings, full_day, phone):
            part(browser, Path(folder), prepare)


if __name__ == "__main__":
    main()
