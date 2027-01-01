"""Browser checks for dist/index.html. Run build.py first."""
import json
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).resolve().parent.parent / "dist" / "index.html").as_uri()
errors = []


def open_page(browser, width=1360, height=860, locale="en-US"):
    context = browser.new_context(viewport={"width": width, "height": height}, locale=locale)
    page = context.new_page()
    page.set_default_timeout(5000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
    page.goto(PAGE)
    page.wait_for_timeout(300)
    return page


def state(page):
    return json.loads(page.evaluate("localStorage.agenda27"))


def task(page, text):
    return next(t for t in state(page)["T"] if t["t"] == text)


def add_on(page, row, text):
    row.click(position={"x": 300, "y": 8})
    page.keyboard.type(text)
    page.keyboard.press("Enter")
    page.keyboard.press("Escape")


# The name of a month in the year: the bands of the projects lie below it
MONTH = {"x": 30, "y": 10}


def open_month(page, i):
    """From the year: a click brings the month into the page, and a click on the one that is there goes to it."""
    for _ in range(2):
        if page.locator(".ym").count():
            page.click(f".ym >> nth={i}", position=MONTH)


def test_day_symbols(browser):
    p = open_page(browser)
    open_month(p, 2)
    add_on(p, p.locator(".md").nth(4), "Dentist")
    assert task(p, "Dentist")["s"] == {"9-4": 0}
    symbol = p.locator('.md .tk:has-text("Dentist") .cr').first
    for expected in ({"9-4": 2}, {"9-4": 1, "9-5": 0}, {"9-4": 0}):
        symbol.click()
        assert task(p, "Dentist")["s"] == expected


def test_years(browser):
    p = open_page(browser)
    open_month(p, 0)
    assert p.locator(".wb").all_inner_texts() == ["W53", "W1", "W2", "W3", "W4"]
    add_on(p, p.locator(".md").nth(4), "New year")  # Friday 1 January 2027
    assert task(p, "New year")["s"] == {"0-4": 0}
    p.click(".hd [data-a=up]:visible >> nth=0")
    p.click(".yh [data-a=year] >> nth=1")
    assert state(p)["y"] == 2028
    assert p.locator(".bn").count() == 0


def test_dates_match_iso(browser):
    from datetime import date, timedelta

    p = open_page(browser)
    # Same rule as dates.js, checked through labels in years with 52 and 53 weeks
    for year in range(2027, 2033):
        while state(p)["y"] < year:
            p.click(".yh [data-a=year] >> nth=1")
        open_month(p, 11)
        last = date(year, 12, 31)
        first = date(year, 12, 1)
        days = [first + timedelta(d) for d in range((last - first).days + 1)]
        weeks = list(dict.fromkeys(f"W{d.isocalendar().week}" for d in days))
        assert p.locator(".wb").all_inner_texts() == weeks, year
        p.click(".hd [data-a=up]:visible >> nth=0")


def test_project_to_kanban(browser):
    p = open_page(browser)
    p.click("#tab-proj")
    p.hover(".gl >> nth=2")
    p.click(".gl >> nth=2 >> [data-a=step]")
    p.keyboard.type("Denoise")
    p.keyboard.press("Enter")
    p.keyboard.press("Tab")
    assert task(p, "Denoise")["bk"] == 1
    assert p.locator('.cd:has-text("Denoise")').count() == 0
    p.click('.pk:has-text("Denoise") [data-a=tok]')
    assert p.locator('#k0 .cd:has-text("Denoise")').count() == 1
    assert p.locator('.pk:has-text("Denoise")').count() == 1


def test_start_empty_and_undo(browser):
    p = open_page(browser)
    before = state(p)["T"]
    p.click("#gear")
    p.click("#set-data")
    p.click("#w-empty")
    assert state(p)["T"] == before, "the first tap only asks"
    p.click("#w-empty")
    assert state(p)["T"] == [] and state(p)["N"] == []
    p.click("#undo")
    assert state(p)["T"] == before
    p.click("#gear")
    p.click("#set-data")
    p.click("#w-empty")
    p.click("#w-empty")
    p.reload()
    assert state(p)["T"] == []
    p.click(".first")
    p.keyboard.type("Film")
    p.keyboard.press("Enter")
    assert state(p)["N"][0]["t"] == "Film"


def test_look_and_title(browser):
    p = open_page(browser)
    p.click("#gear")
    p.fill("#nm", "Alex")
    p.click("#set-look")
    for name in ("sakura", "kaki", "matcha", "yuki"):
        p.click(f"#l-{name}")
    p.click("#l-d1")
    p.reload()
    assert p.inner_text("#ttl") == "Alex"
    assert p.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(22, 22, 22)"


def test_drawing_is_kept(browser):
    p = open_page(browser)
    open_month(p, 2)
    p.click(".mn >> nth=0")
    p.click("[data-a=sheet] >> nth=0")
    b = p.locator("#sheet").bounding_box()
    p.mouse.move(b["x"] + 100, b["y"] + 100)
    p.mouse.down()
    p.mouse.move(b["x"] + 260, b["y"] + 180, steps=8)
    p.mouse.up()
    assert p.locator("#ig path").count() == 1
    p.wait_for_timeout(200)
    p.reload()
    p.wait_for_timeout(400)
    assert p.locator("#ig path").count() == 1


def test_languages(browser):
    p = open_page(browser, locale="ja-JP")
    assert p.inner_text("#tab-time") == "カレンダー"
    p.click("#gear")
    for lang, tab in (("de", "Projekte"), ("fr", "Projets"), ("it", "Progetti"), ("es", "Proyectos")):
        p.select_option("#lng", lang)
        assert p.inner_text("#tab-proj") == tab
        assert p.evaluate("document.documentElement.lang") == lang
    assert any(t["t"] == "Nadar" for t in state(p)["T"]), "the example follows the language"
    p.reload()
    assert p.inner_text("#tab-proj") == "Proyectos"
    # A planner of one's own is never translated
    p.click("#tab-proj")
    p.click("#o-p1")
    p.click("#o-p1")
    p.click("#ed-p1", force=True)
    p.fill("#t-p1", "Mine")
    p.click("#gear")
    p.select_option("#lng", "en")
    assert any(t["t"] == "Nadar" for t in state(p)["T"])


def test_old_planner_stays_in_spanish(browser):
    p = open_page(browser)
    p.evaluate("localStorage.agendaLook = JSON.stringify({ pal: 'kon' })")
    p.reload()
    assert p.inner_text("#tab-time") == "Calendario"


def test_habits(browser):
    p = open_page(browser)
    p.click("#gear")
    p.click("#set-data")
    p.click("#w-empty")
    p.click("#w-empty")
    p.click("#tab-hab")
    for name in ("Read", "Water"):
        p.fill("#hnew", name)
        p.press("#hnew", "Enter")
    read, water = (h["id"] for h in state(p)["H"])
    p.click("#hm-1")
    for day in ("5-0", "5-1"):  # 1 and 2 February 2027
        p.click(f"#h-{read}-{day}")
    p.click(f"#h-{read}-5-1")
    assert state(p)["H"][0]["d"] == {"5-0": 1}, "a second tap clears the day"
    p.click(f"#hl-{water}")
    p.click("#hk-amount")
    for _ in range(6):
        p.click("#hm")
    p.fill(f"#hu-{water}", "glasses")
    p.press(f"#hu-{water}", "Enter")
    p.click(f"[data-a=habitEdit][data-v={water}] >> nth=1")
    assert p.inner_text(f"#hl-{water} small") == "2 glasses"
    seen = []
    for _ in range(3):
        p.click(f"#h-{water}-5-0")
        seen.append(state(p)["H"][1]["d"].get("5-0"))
    assert seen == [1, 2, None]
    p.click("#hy")
    assert p.locator(".hw").first.locator("i").count() == 53
    p.click(".hh1 [data-a=year] >> nth=1")
    assert state(p)["y"] == 2028
    assert p.locator(".hw").first.locator("i").count() == 52
    p.click("#hm-0")
    assert p.locator(".hc").first.locator("button").count() == 31
    p.reload()
    assert [h["t"] for h in state(p)["H"]] == ["Read", "Water"]


def test_changing_the_month_moves_nothing(browser):
    for width in (1920, 1360, 1100, 800, 390):
        p = open_page(browser, width, 860)
        p.click("#tab-hab")
        places = set()
        for month in range(12):
            p.click(f"#hm-{month}")
            places.add(
                p.evaluate(
                    """() => JSON.stringify(['.yh', '.hs', '.hd7', '.hl', '.hc'].map(s => {
                    const r = document.querySelector('#hab ' + s).getBoundingClientRect();
                    return [r.x, r.y, r.width, r.height] }))"""
                )
            )
        assert len(places) == 1, (width, places)
        # The 28 is in the same place in February as in March
        second = lambda: p.locator("#hab .hd7 > span").nth(27).bounding_box()
        p.click("#hm-1")
        february = second()
        p.click("#hm-2")
        assert second() == february


def test_dotted_grid_and_quiet_week(browser):
    p = open_page(browser)
    p.click("#gear")
    p.fill("#nm", "My year")
    assert p.eval_on_selector("#ttl", "e => getComputedStyle(e).fontWeight") == "700"
    p.click("#set-look")
    p.click("#l-dotlines")
    p.click("#l-dotgrid")
    p.reload()
    assert "svg" in p.evaluate("document.body.style.getPropertyValue('--pp')"), "the paper is kept"
    p.click('#now [data-v="2"]')
    p.hover("#week .hd")
    assert p.locator("#week .hd input").count() == 0
    assert p.locator("#week .hd button").count() == 2, "the name of the week and the plus"


def test_way_out_is_where_the_way_in_was(browser):
    for width in (1920, 1500, 1360, 900, 390):
        p = open_page(browser, width, 860)
        p.click('#now [data-v="3"]') if width > 640 else p.click("#now button >> nth=-1")
        p.wait_for_timeout(300)
        way_in = p.locator("#day .go-full").bounding_box()
        p.click("#day .go-full")
        way_out = p.locator("#day .shut").bounding_box()
        assert abs(way_in["x"] + way_in["width"] - way_out["x"] - way_out["width"]) < 1, width
        assert way_in["y"] == way_out["y"] and abs(way_in["width"] - way_out["width"]) < 30, width
        p.mouse.click(way_in["x"] + way_in["width"] - 20, way_in["y"] + way_in["height"] / 2)
        assert p.locator("#day .go-full:not(.shut)").count() == 1, "the same place opens and closes"
    p = open_page(browser, 1500, 860)
    p.click("#gear")
    p.click("#set-date")
    p.click("#l-dayDate-title")
    p.click("#gear")
    p.click('#now [data-v="3"]')
    p.click("#day .go-full")
    top = lambda s: p.locator(s).first.bounding_box()["y"] - p.locator("main").bounding_box()["y"]
    assert top(".t1") == top(".fc") == top(".full .h24") == 60, "the three columns start together, under the date"
    # Looks of the date that are gone become the strip
    p.evaluate("localStorage.agendaLook = JSON.stringify({ ...JSON.parse(localStorage.agendaLook), dayDate: 'folds' })")
    p.reload()
    p.click('#now [data-v="3"]')
    p.click("#day .go-full")
    assert p.locator("#day .folded").count() == 1


def test_today_at_every_scale(browser):
    p = open_page(browser, 1500, 860)
    p.clock.set_fixed_time("2027-03-23T12:00:00")
    p.reload()
    p.click('#now [data-v="3"]')
    p.wait_for_timeout(300)
    marked = lambda: p.eval_on_selector_all("#time .now", "a => a.map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
    red = lambda: p.eval_on_selector_all("#time .has-now", "a => a.map(e => e.parentElement.id)")
    assert marked() == ["Mar", "W12", "23 T", "23 T"], marked()
    assert red() == ["year", "month", "week", "day"]
    p.click('#year [data-a=month][data-v="3"] span')
    p.wait_for_timeout(200)
    assert marked() == ["Mar"] and red() == ["year"], "away from today, only the way back stays"


def test_name_in_ink(browser):
    p = open_page(browser, 1500, 860)
    edge = lambda s, side: p.eval_on_selector(s, f"e => e.getBoundingClientRect().{side}")
    colour = lambda s, what: p.eval_on_selector(s, f"e => getComputedStyle(e).{what}")
    ink = colour("body", "color")
    # The name hidden in older versions is now plain and at the foot
    p.evaluate("localStorage.agendaLook = JSON.stringify({ ...JSON.parse(localStorage.agendaLook), mark: 'none' })")
    p.reload()
    assert p.locator("body[data-mark=foot][data-ink=false] #mark").is_visible()
    p.click("#gear")
    p.click("#set-look")
    assert p.locator("[id^=l-mark-]").count() == 6
    p.click("#l-mark-footink")
    assert colour("#mark", "backgroundColor") == ink
    assert edge("main", "right") - edge("#mark", "right") == 20 and edge("#mark", "bottom") == 860, "one square of paper beside it"
    p.click("#l-mark-barink")
    assert colour("header", "backgroundColor") == ink != colour("header .hot", "color")
    assert colour("main", "color") == ink, "only the bar turns around"
    p.click("#l-mark-ink")
    assert colour("header", "backgroundColor") != ink == colour("#mark", "backgroundColor")


def test_the_day_about_to_be_marked(browser):
    p = open_page(browser, 1500, 900)
    p.click("#tab-hab")
    p.click("#hm-2")
    at = lambda: p.eval_on_selector_all("#hab .hd7 .at b", "a => a.map(e => e.textContent)")
    faint = lambda c: p.evaluate(
        "s => { const c = getComputedStyle(document.querySelector(s), '::after'); return c.content === 'none' ? null : parseFloat(c.height) }", c
    )
    solid = lambda c: p.eval_on_selector(c + " i", "e => getComputedStyle(e).opacity")
    cell, other = "#h-h1-12-4", "#h-h1-12-5"
    assert at() == []
    p.hover(cell)
    assert at() == ["26"] and faint(cell) == 20
    p.click(cell)
    p.wait_for_timeout(200)
    assert at() == ["26"] and faint(cell) is None and solid(cell) == "1", "a new mark shows as it is"
    p.hover(other)
    assert at() == ["27"]
    p.hover(cell)
    assert float(solid(cell)) < 1, "a mark about to go fades"
    # An amount shows its next step
    p.hover("#h-h5-12-4")
    assert abs(faint("#h-h5-12-4") - 20 / 8) < 0.2
    p.hover("#tab-map")
    p.wait_for_timeout(200)
    assert at() == []


def test_january_starts_with_december(browser):
    for when, first in (("2026-12-29T12:00:00", "28"), ("2027-01-03T12:00:00", "28"), ("2027-01-04T12:00:00", "1")):
        p = open_page(browser)
        p.clock.set_fixed_time(when)
        p.reload()
        p.click("#tab-hab")
        p.click("#hm-0")
        days = p.locator("#hab .hd7 b")
        assert (days.count(), days.first.inner_text()) == (31, first), when
        p.click("#hy")
        assert not p.locator("#hab .hs [aria-current], #hab .hs .on").count(), "the year marks no month"


def test_numbers_stand_in_their_squares(browser):
    middle = """s => [...document.querySelectorAll(s)].map(e => {
        const range = document.createRange(); range.selectNodeContents(e);
        const r = range.getBoundingClientRect(), main = document.querySelector('main').getBoundingClientRect();
        return [(r.left + r.width / 2 - main.left) % 20, (r.top + r.height / 2 - main.top) % 20] })"""
    for width in (1010, 1200, 1360, 1480, 1500, 1540, 1700, 1920, 2560):
        p = open_page(browser, width, 900)
        p.click('#now [data-v="3"]')
        p.wait_for_timeout(300)
        found = p.evaluate(middle, "#day .tc:not(:has(i))")
        p.click("#tab-hab")
        for month in (0, 1, 2):
            p.click(f"#hm-{month}")
            found += p.evaluate(middle, "#hab .hd7 b")
        assert len(found) > 90 and all(abs(x - 10) < 1.5 and abs(y - 10) < 2 for x, y in found), (width, found)
        # The name of the month does not reach the other months
        title = p.evaluate("""() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#hab .yh')); return r.getBoundingClientRect().right }""")
        assert title < p.locator("#hy").bounding_box()["x"], width


def test_old_planner_gets_habits(browser):
    p = open_page(browser)
    p.evaluate("() => { const s = JSON.parse(localStorage.agenda27); delete s.H; s.N[0].t = 'Mine'; localStorage.agenda27 = JSON.stringify(s) }")
    p.reload()
    assert state(p)["H"] == [], "a planner in use does not get example habits"


def test_opens_on_today(browser):
    context = browser.new_context(viewport={"width": 1360, "height": 860}, locale="en-US")

    def visit(when):
        page = context.new_page()  # a new tab is a new visit; reloading is not
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
        page.clock.install(time=when)
        page.goto(PAGE)
        page.wait_for_timeout(300)
        return page

    def place(page):
        return [state(page)[k] for k in ("tab", "depth", "y", "month", "week", "day")]

    p = visit("2027-09-15T12:00:00")
    assert place(p)[1] == 0, "the example opens on its own year"
    p.click("#tab-map")
    p.close()
    p = visit("2027-09-15T12:00:00")
    assert place(p) == ["cover", 3, 2027, 8, 37, 2]
    p.click("#tab-time")
    assert "15" in p.inner_text(".dn7.on")
    p.click("#tab-hab")
    p.reload()
    assert place(p)[0] == "hab", "reloading keeps the place"
    p.close()
    p = visit("2027-09-19T23:59:00")  # Sunday
    p.clock.run_for(120_000)
    assert place(p) == ["cover", 3, 2027, 8, 38, 0], "left open, it moves on to Monday"
    assert "20" in p.inner_text(".cn strong")
    p.click("#tab-time")

    p.click(".wb >> nth=0")
    p.clock.run_for(86_400_000)
    assert place(p)[4] == 35, "another date stays where it is"


def test_two_tabs(browser):
    context = browser.new_context(viewport={"width": 1360, "height": 860}, locale="en-US")
    tabs = []
    for _ in range(2):
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
        page.goto(PAGE)
        page.click("#tab-hab")
        tabs.append(page)
    old, new = tabs
    new.fill("#hnew", "Stretch")
    new.press("#hnew", "Enter")
    old.wait_for_selector(".hl:has-text('Stretch')")
    old.click("#tab-map")  # any click saves
    assert "Stretch" in [h["t"] for h in state(new)["H"]], "the old tab does not undo the new one"
    assert new.locator(".hl:has-text('Stretch')").count() == 1


def test_about(browser):
    p = open_page(browser)
    p.click("#gear")
    p.click("#abl")
    p.wait_for_selector("#about[open]")
    now = p.evaluate("() => { const d = new Date(); return [d.getFullYear(), d.getDate()] }")
    heads = p.locator(".fold b").all_inner_texts()
    assert heads[0] == str(now[0]) and heads[3].startswith(f"{now[1]} "), heads
    newest = re.search(r"^## (\S+)", (Path(__file__).parent.parent / "CHANGELOG.md").read_text("utf-8"), re.M)[1]
    assert f"Version {newest}" in p.inner_text("#about footer")
    assert p.get_attribute("#about a", "href") == "https://aendom.com"
    for width in (1360, 720, 390):
        p.set_viewport_size({"width": width, "height": 844})
        assert p.evaluate("() => about.scrollWidth <= about.clientWidth"), width
    p.keyboard.press("Escape")
    assert not p.locator("#about").is_visible()


def test_today_and_name(browser):
    context = browser.new_context(viewport={"width": 1360, "height": 860}, locale="en-US")
    p = context.new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
    p.clock.set_fixed_time("2027-09-15T12:00:00")
    p.goto(PAGE)
    parts = lambda: [t.strip() for t in p.locator("#now button").all_inner_texts()]
    assert parts() == ["2027", "September", "W 37", "15 WED"], parts()
    for i, depth in enumerate((0, 1, 2, 3)):
        p.click("#tab-map")
        p.click(f"#now button >> nth={i}")
        s = state(p)
        assert (s["tab"], s["depth"], s["month"], s["week"], s["day"]) == ("time", depth, 8, 37, 2), s
    edges = p.evaluate("() => [...document.querySelectorAll('#now button')].map(b => b.getBoundingClientRect().height)")
    assert all(abs(h - 35) < 1.5 for h in edges), f"the folds do not meet: {edges}"
    p.click("#gear")
    p.click("#set-date")
    p.click("#l-order-mdy")
    assert parts() == ["September", "WED 15", "2027", "W 37"], parts()
    p.click("#tab-hab")
    assert "Sep 1," in p.get_attribute(".hc button", "aria-label")
    p.click("#l-order-dmy")
    p.click("#l-week")
    assert parts() == ["15 WED", "September", "2027"], parts()
    for look in ("text", "day", "none", "strip"):
        p.click(f"#l-date-{look}")
        assert p.locator("#now").is_visible() == (look != "none")
    p.click("#set-back")
    p.click("#set-look")
    for mark in ("spine", "bar", "footink", "ink", "barink", "foot"):
        p.click(f"#l-mark-{mark}")
        assert p.locator("#mark").is_visible()
    p.click("#mark")
    p.wait_for_selector("#about[open]")
    p.reload()
    assert parts() == ["15 WED", "September", "2027"], "the settings are kept"


def test_backup(browser):
    p = open_page(browser)
    p.wait_for_timeout(300)
    p.evaluate("()=>{const s=JSON.parse(localStorage.agenda27),g=s.N[0].g[1];g.d=6;g.ok=1;localStorage.agenda27=JSON.stringify(s)}")
    p.reload()
    p.wait_for_timeout(300)
    before = state(p)
    p.click("#gear")
    p.fill("#nm", "Alex")
    p.click("#set-look")
    p.click("#l-kaki")
    p.click("#set-back")
    assert "No backup" in p.inner_text("#set-data")
    p.click("#set-data")
    with p.expect_download() as d:
        p.click("[data-a=backup]")
    p.click("#set-back")
    assert "Backup:" in p.inner_text("#set-data")
    saved = Path(d.value.path()).read_bytes()
    assert d.value.suggested_filename.endswith(".json")
    q = open_page(browser)
    q.click("#gear")
    q.click("#set-data")
    q.click("#w-empty")
    q.click("#w-empty")
    q.click("#gear")
    q.click("#set-data")
    with q.expect_file_chooser() as c:
        q.click("#w-restore")
    c.value.set_files({"name": "b.json", "mimeType": "application/json", "buffer": saved})
    q.wait_for_timeout(200)
    assert state(q)["T"] == [], "it asks before replacing"
    q.click("#w-restore")
    after = state(q)
    for key in ("N", "L", "T", "H", "F", "J"):
        assert after[key] == before[key], key
    assert q.inner_text("#ttl") == "Alex"
    open_month(q, 2)
    q.click(".mn >> nth=22")
    assert q.locator(".th svg path").count() > 10, "drawings come back"
    q.click("#undo")
    assert state(q)["T"] == []


def in_march(browser, **k):
    p = open_page(browser, **k)
    p.clock.set_fixed_time("2027-03-23T12:00:00")
    p.reload()
    return p


def test_cover(browser):
    p = in_march(browser)
    p.click("#tab-cover")
    heads = lambda: [t.split("\n") for t in p.locator(".ch1").all_inner_texts()]
    assert heads() == [["2027", "3 projects"], ["March", "1 goal, 1 to do"], ["Week 12", "7 to do"]], heads()
    assert p.inner_text(".cn").split() == ["Tuesday", "23"]
    assert p.locator(".cvd .tk").count() == 4 and p.locator(".cvl svg").count() == 1
    assert not p.locator("#mark").is_visible(), "the logo takes the place of the name at the foot"
    # Things are marked here, and written with a click on today
    p.click('.cvd .tk:has-text("title song") .cr')
    assert task(p, "Pick the title song")["s"]["12-1"] == 2
    assert heads()[2][1] == "6 to do"
    p.click(".cvd", position={"x": 100, "y": 560})
    p.keyboard.type("Buy paper")
    p.keyboard.press("Enter")
    p.keyboard.press("Escape")
    assert task(p, "Buy paper")["s"] == {"12-1": 0}
    # Every part goes to its scale, always on today
    for part, depth in ((".ch1 >> nth=0", 0), (".ch1 >> nth=1", 1), (".ch1 >> nth=2", 2), (".cn", 3)):
        p.click("#tab-cover")
        p.click(part)
        assert [state(p)[k] for k in ("tab", "depth", "month", "week", "day")] == ["time", depth, 2, 12, 1], part
    p.click("#tab-cover")
    p.click(".cp:has-text('Talk')")
    talk = next(n["id"] for n in state(p)["N"] if "talk" in n["t"].lower())
    assert [state(p)[k] for k in ("tab", "flt")] == ["proj", talk], "a project opens with its own kanban"
    assert set(p.locator(".cd small").all_inner_texts()) and p.locator(".pj.off:not(.gen)").count() == 2
    assert [k for k, v in state(p)["open"].items() if v] == [talk], "the others close, even if they were open"
    # They can still be opened by hand, until another project is chosen
    p.click(".pj.off .nm >> nth=0")
    assert sum(state(p)["open"].values()) == 2
    p.click("#tab-cover")
    p.click(".cp >> nth=1")
    assert list(state(p)["open"]) == [state(p)["flt"]] != [talk]
    p.click("#tab-cover")
    p.click(".cc button >> nth=8")
    assert [state(p)[k] for k in ("depth", "week", "day")] == [3, 10, 1]
    # It can open on today instead, and the choice stays
    p.click("#gear")
    p.select_option("#opn", "day")
    p.evaluate("sessionStorage.clear()")
    p.click("#tab-map")
    p.reload()
    assert [state(p)[k] for k in ("tab", "depth", "day")] == ["time", 3, 1]


def test_hours_in_12_or_24(browser):
    p = in_march(browser)
    p.click('#now [data-v="3"]')
    strip = lambda: [t.replace("\n", " ").strip() for t in p.locator("#day .tc").all_inner_texts() if t.strip()]
    assert strip() == ["6", "9", "12", "15", "18", "21", "0", "3"]
    p.click("#gear")
    p.click("#set-date")
    p.click("#l-hours-ampm")
    assert [t.split() for t in strip()] == [["6", "AM"], ["9"], ["12", "PM"], ["3"], ["6"], ["9"], ["12", "AM"], ["3"]], strip()
    # The letters stay between the number and the line
    assert p.evaluate("""() => Math.max(...[...document.querySelectorAll('.tc small')].map(e => e.getBoundingClientRect().right))
        - document.querySelector('.h24').getBoundingClientRect().left""") <= 40
    p.click('#day .el .tx:has-text("Call")')
    assert p.eval_on_selector("#e-h", "e => e.selectedOptions[0].text") == "10:00 AM"
    p.select_option("#e-h", "13.5")
    assert task(p, "Call with composer")["hr"]["12-1"][0] == 13.5
    p.click("#dlg [data-a=close]")
    p.click("#tab-cover")
    assert "1:30PM" in [t.replace("\n", "").replace(" ", "") for t in p.locator(".ct > span").all_inner_texts()]
    p.click("#l-hours-sun")
    p.click("#tab-time")
    assert strip() == ["6", "9", "3", "6", "9", "3"] and p.locator("#day .tc svg").count() == 2


def test_small_month_of_the_full_day(browser):
    p = in_march(browser)
    p.click('#now [data-v="3"]')
    p.click("#day .go-full")
    here = lambda: [state(p)[k] for k in ("depth", "month", "week", "day")]
    p.click("#gear")
    p.click("#set-date")
    p.click("#l-months-1")
    p.keyboard.press("Escape")
    assert not p.locator("#set").is_visible() and state(p)["depth"] == 4, "Escape closes the settings, not the day"
    assert p.locator(".mc .on.now").inner_text() == "23" and p.locator(".mc i.is-now").count() == 1
    p.click('.mc [data-v="9-0"]')
    assert here() == [4, 2, 9, 0] and p.locator(".mc .on").inner_text() == "1"
    assert p.locator(".mc i").count() == 1 and p.locator(".mc i.is-now").count() == 0, "another week is not in the colour of today"
    p.click(".mc button >> nth=0")
    assert here()[:2] == [1, 2]
    # It can be reached in every window
    for width, height in ((1360, 860), (1360, 700), (800, 1000), (390, 800)):
        p.set_viewport_size({"width": width, "height": height})
        p.click('#now [data-v="3"]')
        p.click("#day .go-full")
        p.locator(".mc button").last.scroll_into_view_if_needed()
        p.locator(".mc button").last.click()
        assert here() == [4, 2, 13, 2], (width, height)
        p.click(".shut")


def test_pencil_changes_a_name_in_place(browser):
    p = in_march(browser)

    def pencil(row, text):
        """The pencil of a row, a new ending for the name, and what is left there."""
        p.mouse.move(5, 300)
        p.locator(row).first.hover(position={"x": 40, "y": 10})
        p.click("#pencil")
        assert not p.locator("dialog[open]").count(), "the pencil does not open the task"
        p.keyboard.press("End")
        p.keyboard.type(text)

    def key(name):
        p.keyboard.press(name)
        p.wait_for_selector("#rename", state="detached")

    # The same in every place where a task has a name
    places = (
        (['#now [data-v="3"]', "#day .go-full"], '.fa .tk:has-text("Build the forest")'),
        ([".shut"], '#week .tk:has-text("Build the forest")'),
        (['#now [data-v="0"]'], '.zc .tk:has-text("Build the forest")'),
        (["#tab-cover"], '.cvd .tk:has-text("Build the forest")'),
        (["#tab-proj"], '.cd:has-text("Build the forest")'),
        ([], '.pk:has-text("Build the forest")'),
    )
    for clicks, row in places:
        for c in clicks:
            p.click(c)
        p.wait_for_timeout(400)
        pencil(row, " 2")
        key("Enter")
        assert task(p, "Build the forest 2"), row
        p.click("#undo")
        assert task(p, "Build the forest"), row
    # Escape leaves it as it was, an empty name is not kept, and a click outside keeps the change
    row = places[-1][1]
    before = state(p)["T"]
    pencil(row, " wrong")
    key("Escape")
    assert state(p)["T"] == before and state(p)["tab"] == "proj"
    pencil(row, "")
    p.fill("#rename", "  ")
    key("Enter")
    assert state(p)["T"] == before
    pencil(row, " again")
    p.click("#k2 h2")
    p.wait_for_selector("#rename", state="detached")
    assert task(p, "Build the forest again")
    # A click on the name still opens the task, and F2 is the pencil of the keyboard
    p.click('.pk .tx:has-text("again")')
    assert p.locator("dialog[open]").count()
    p.click("#dlg [data-a=close]")
    p.focus('.pk .tx:has-text("again")')
    p.keyboard.press("F2")
    p.fill("#rename", "Build the forest")
    key("Enter")
    assert task(p, "Build the forest")
    # Writing inside a block of the day neither moves it nor changes its hour
    p.click("#tab-time")
    p.click('#now [data-v="3"]')
    p.wait_for_timeout(400)
    hours = task(p, "Build the forest")["hr"]
    pencil('#day .el:has-text("Build the forest")', "")
    box = p.locator("#rename").bounding_box()
    p.mouse.move(box["x"] + 60, box["y"] + 10)
    p.mouse.down()
    p.mouse.move(box["x"] + 60, box["y"] + 90, steps=5)
    p.mouse.up()
    key("Escape")
    assert task(p, "Build the forest")["hr"] == hours


def test_copy_and_delete_in_place(browser):
    p = in_march(browser)
    named = lambda text: [t for t in state(p)["T"] if t["t"] == text]

    def do(row, icon):
        p.mouse.move(5, 300)
        p.locator(row).first.hover(position={"x": 40, "y": 10})
        p.click("#" + icon)
        assert not p.locator("dialog[open]").count()

    # A copy is new work of the same day, right after the first one, without its other days
    p.click('#now [data-v="3"]')
    p.click("#day .go-full")
    p.wait_for_timeout(400)
    first = task(p, "Build the forest")
    assert len(first["s"]) > 1 and first["hr"]["12-1"] == [13, 3]
    do('.fa .tk:has-text("Build the forest")', "copy")
    one, two = named("Build the forest")
    assert one == first and two["id"] != one["id"] and two["r"] == one["r"] and two.get("g") == one.get("g")
    assert two["s"] == {"12-1": 0} and two["hr"] == {"12-1": [16, 3]}
    # Delete does not ask: undo brings it back, also with the keyboard after having drawn
    do('.fa .tk:has-text("Build the forest") >> nth=1', "bin")
    assert named("Build the forest") == [first]
    strokes = lambda: p.evaluate("inkCount = document.querySelectorAll('#ig path').length")
    box = p.locator("#sheet").bounding_box()
    drawn = strokes()
    p.mouse.move(box["x"] + 60, box["y"] + 60)
    p.mouse.down()
    p.mouse.move(box["x"] + 160, box["y"] + 120, steps=8)
    p.mouse.up()
    assert strokes() == drawn + 1
    do('.fa .tk:has-text("Call with composer")', "bin")
    assert not named("Call with composer")
    p.keyboard.press("Control+z")
    assert named("Call with composer") and strokes() == drawn + 1, "the last thing done is the first one undone"
    # In the kanban a finished task is copied as one to do; a task without a day stays without one
    p.click("#tab-proj")
    do('#k2 .cd:has-text("Build the beach")', "copy")
    assert [t["st"] for t in named("Build the beach")] == [2, 0]
    do('#k0 .cd:has-text("Colours for rain")', "copy")
    a, b = named("Colours for rain")
    assert {**b, "id": a["id"]} == a
    do('#k0 .cd:has-text("Colours for rain")', "bin")
    assert len(named("Colours for rain")) == 1
    p.click("#undo")
    assert len(named("Colours for rain")) == 2
    # The icons never leave the screen nor cover the symbol of the task
    for width in (1360, 900):
        p.set_viewport_size({"width": width, "height": 860})
        p.click("#tab-time")
        p.click('#now [data-v="0"]')
        p.wait_for_timeout(300)
        for i in range(p.locator(".zc .tk.hh").count()):
            row = p.locator(".zc .tk.hh").nth(i)
            p.mouse.move(5, 300)
            row.hover(position={"x": 40, "y": 10})
            icons, symbol = p.locator("#tools").bounding_box(), row.locator(".cr").bounding_box()
            assert icons["x"] + icons["width"] <= width and icons["x"] >= symbol["x"] + symbol["width"], (width, i)


def test_escape_returns_any_name(browser):
    """Projects, goals, habits and ideas follow the rule of the pencil."""
    p = in_march(browser)
    p.click("#tab-proj")
    if not p.locator(".pj [data-a=edp]").count():
        p.click(".pj .nm >> nth=0")
    p.locator(".pj .ph").first.hover()
    p.locator("[data-a=edp]").first.click()
    before = state(p)["N"]
    for field in ("input[data-t]", "[data-gt]"):
        p.locator(field).first.focus()
        p.keyboard.type("wrong")
        p.keyboard.press("Escape")
        assert state(p)["N"] == before, field
    p.click("#tab-hab")
    p.locator(".hr").first.hover()
    p.locator("[data-a=habitEdit]").first.click()
    habits = state(p)["H"]
    p.locator("[data-ht]").first.focus()
    p.keyboard.type("wrong")
    p.keyboard.press("Escape")
    assert state(p)["H"] == habits


def test_two_small_months(browser):
    p = open_page(browser)
    names = lambda: [t.strip() for t in p.locator(".mc > :first-child").all_inner_texts()]
    ink = lambda: p.locator(".mc.here > :first-child").inner_text()
    marked = lambda: p.locator(".mc i.is-now").count()

    def on(date):
        p.clock.set_fixed_time(date + "T12:00:00")
        p.reload()
        p.click('#now [data-v="3"]')
        p.click("#day .go-full")
        return names(), ink(), marked()

    # The month before until the 15th, the month after from the 16th; nothing moves when the month ends
    assert on("2027-04-02") == (["March", "April"], "April", 2), "a week in two months is marked in both"
    assert on("2027-04-15") == (["March", "April"], "April", 1)
    assert on("2027-04-22") == (["April", "May"], "April", 1)
    assert on("2027-04-30") == (["April", "May"], "April", 2)
    assert on("2027-05-02") == (["April", "May"], "May", 2)
    # A click in them does not move them; they settle when the full day is opened again
    p.locator(".mc.here .md1").nth(19).click()
    assert names() == ["April", "May"] and p.locator(".mc .on").inner_text() == "20" and state(p)["depth"] == 4
    p.locator(".mc >> nth=0").locator(".md1").nth(8).click()
    assert names() == ["April", "May"] and ink() == "April" and state(p)["month"] == 3
    p.click(".shut")
    p.click("#day .go-full")
    assert names() == ["March", "April"]
    # The planner starts on 28 December 2026: that month is seen, but only its last four days open
    assert on("2026-12-31") == (["December", "January"], "December", 2)
    assert p.locator(".mc >> nth=0").locator(".md1:enabled").all_inner_texts() == ["28", "29", "30", "31"]
    assert on("2027-01-01") == (["December", "January"], "January", 2)
    p.locator(".mc >> nth=0").locator(".md1:enabled").first.click()
    assert [state(p)[k] for k in ("depth", "week", "day")] == [4, 0, 0] and names() == ["December", "January"]
    assert on("2027-12-31")[0] == ["December", "January"]


def test_cover_of_an_empty_planner(browser):
    p = in_march(browser)
    p.click("#gear")
    p.click("#set-data")
    p.click("#w-empty")
    p.click("#w-empty")
    p.click("#tab-cover")
    assert [t.strip() for t in p.locator(".ch1 span").all_inner_texts()] == ["", "", ""]
    p.click(".cps .first")
    assert state(p)["tab"] == "proj"


def test_year_opens_into_month_and_week(browser):
    p = in_march(browser)
    p.click('#now [data-v="0"]')
    names = lambda: [e.strip() for e in p.locator(".zt > button").all_inner_texts()]
    dates = lambda: [int(t) for t in p.locator(".zc > button b").all_inner_texts()]
    place = lambda: [state(p)[k] for k in ("tab", "depth", "month", "week")]
    assert names() == ["March", "Week 12"] and dates() == [22, 23, 24, 25, 26, 27, 28]
    p.click(".ym >> nth=7", position=MONTH)
    assert names() == ["August", "Week 30"] and dates()[-1] == 1 and p.locator(".zd").count() == 31
    p.click(".zd >> nth=11")
    assert names() == ["August", "Week 32"] and 12 in dates() and place()[1] == 0
    # The weeks of a month that starts and ends in the middle of one
    p.click(".ym >> nth=4", position=MONTH)
    assert p.locator(".zs").all_inner_texts() == ["W17", "W18", "W19", "W20", "W21", "W22"]
    edges = p.evaluate("""() => [[...document.querySelectorAll('.zs')], [...document.querySelectorAll('.zd:first-child, .zd.d0')]]
        .map(l => l.map(e => Math.round(e.getBoundingClientRect().left)))""")
    assert edges[0] == edges[1], edges
    p.click(".zs >> nth=3")
    assert names() == ["May", "Week 20"] and place()[1] == 0
    p.click(".zs >> nth=3")
    assert place() == ["time", 2, 4, 20], place()
    p.click('#now [data-v="0"]')
    # A click on a band opens its project, by its name or anywhere along it, and the calendar waits where it was
    band = p.locator(".bn").first.bounding_box()
    was = place()
    for x in (0.61, 0.02):
        p.mouse.click(band["x"] + band["width"] * x + 4, band["y"] + 20)
        assert [state(p)["tab"], state(p)["flt"]] == ["proj", state(p)["N"][0]["id"]]
        p.click("#tab-time")
        assert place() == was
    # A click on a month beside the bands opens the month, and a task can be dropped on a month through a band
    p.click(".ym >> nth=5", position=MONTH)
    assert place()[1:3] == [0, 5]
    p.click(".ym >> nth=2", position=MONTH)
    name = p.locator(".zc .tk .tx").first.inner_text()
    p.locator(".zc .tk").first.drag_to(p.locator(".bn").first, source_position={"x": 40, "y": 10}, target_position={"x": band["width"] * 0.61, "y": 20})
    assert task(p, name)["m"] == 5 and 0 not in task(p, name)["s"].values(), task(p, name)
    p.click("#undo")
    # A click on a goal opens its week
    p.locator(".dm").nth(1).click()
    assert place() == ["time", 0, 2, 12]
    p.locator(".zc").nth(5).click(position={"x": 60, "y": 90})
    p.keyboard.type("Museum")
    p.keyboard.press("Enter")
    p.keyboard.press("Escape")
    assert task(p, "Museum")["s"] == {"12-5": 0}
    p.click(".zc > button >> nth=5")
    assert [state(p)[k] for k in ("depth", "week", "day")] == [3, 12, 5]
    # The end of a band still moves its project
    p.click('#now [data-v="0"]')
    end = p.locator(".bn .eg[data-eg=b]").first.bounding_box()
    step = p.locator(".ym").first.bounding_box()["width"]
    p.mouse.move(end["x"] + 6, end["y"] + 10)
    p.mouse.down()
    p.mouse.move(end["x"] + step, end["y"] + 10, steps=5)
    p.mouse.up()
    assert state(p)["N"][0]["b"] == 9
    # Many projects: nothing goes over the month
    for count in (4, 12):
        p.evaluate(
            """n => { const s = JSON.parse(localStorage.agenda27), q = s.N.find(x => x.k === 'project');
            for (let i = 0; i < n; i++) s.N.push({ ...q, id: 'x' + n + i, t: 'Project ' + i, g: [], a: 0, b: 11 });
            localStorage.agenda27 = JSON.stringify(s); }""",
            count,
        )
        p.reload()
        p.wait_for_timeout(200)
        gap = p.evaluate(
            """() => { const box = e => e.getBoundingClientRect();
            return box(document.querySelector('.zm')).top - Math.max(...[...document.querySelectorAll('.bn')].map(b => box(b).bottom)) }"""
        )
        assert abs(gap - 40) < 1, (count, gap)


def test_space_between_projects_on_the_cover(browser):
    p = open_page(browser, 1440, 900)
    p.click("#tab-cover")
    for n, step in ((3, 100), (6, 100), (7, 80)):
        p.evaluate("""n => {const s = JSON.parse(localStorage.agenda27), P = s.N.filter(x => x.k === 'project');
            for (let i = P.length; i < n; i++) s.N.push({...P[0], id: 'zz' + i});
            localStorage.agenda27 = JSON.stringify(s)}""", n)
        p.reload()
        p.wait_for_timeout(300)
        p.click("#tab-cover")
        tops = p.eval_on_selector_all(".cp", "x => x.map(e => e.getBoundingClientRect().top)")
        assert len(tops) == n and {b - a for a, b in zip(tops, tops[1:])} == {step}, (n, tops)


def test_tasks_without_a_day_follow_the_projects(browser):
    p = in_march(browser)
    seen = lambda: p.locator("#cover .free1 .ci").all_inner_texts()
    p.click("#tab-cover")
    before = seen()
    p.click("#tab-proj")
    p.locator(".mv").nth(0).focus()
    p.keyboard.press("ArrowDown")
    p.click("#tab-cover")
    assert len(before) == 2 and seen() == before[::-1], (before, seen())


def goals(page, project=0):
    return [n for n in state(page)["N"] if n["k"] == "project"][project]["g"]


def test_goals_are_written_and_dated_in_place(browser):
    p = in_march(browser)
    p.click("#tab-proj")
    plus = p.locator(".pj [data-a=step]").first
    p.locator(".pj .ph").first.hover()
    plus.click()
    p.keyboard.type("Consoles")
    # It offers the last day of the project. Choosing another one does not lose what was written
    assert p.inner_text("#gw-new") == "30 Sep"
    p.click("#gw-new")
    assert p.inner_text("#cal b") == "September 2027"
    p.click("#cal [data-a=daysOf] >> nth=1")
    p.click("#cal [data-a=dayPicked] >> nth=11")
    assert p.inner_text("#gw-new") == "12 Oct" and p.input_value("#gs") == "Consoles"
    assert not p.locator("#cal").is_visible()
    p.keyboard.press("Enter")
    made = goals(p)[-1]
    assert made["t"] == "Consoles" and (made["w"], made["d"]) == (41, 1), made
    # No task is made with it, and nothing empty or called off is kept
    assert not [t for t in state(p)["T"] if t["t"] == "Consoles"]
    p.keyboard.type("wrong")
    p.keyboard.press("Escape")
    p.wait_for_timeout(100)
    assert len(goals(p)) == 4 and not p.locator("#gs").count()
    # A click outside keeps it, like any other name
    p.locator(".pj .ph").first.hover()
    plus.click()
    p.keyboard.type("Kept")
    p.click("#k2 h2")
    p.wait_for_timeout(100)
    assert "Kept" in [g["t"] for g in goals(p)]
    # The day of one that exists, with the keyboard. Goals stay in the order of their days, and undo brings it back
    p.click("#gw-g3")
    p.keyboard.press("ArrowLeft")
    p.keyboard.press("ArrowUp")
    p.keyboard.press("ArrowUp")
    p.keyboard.press("ArrowUp")
    assert p.inner_text("#cal b") == "July 2027"
    p.keyboard.press("Enter")
    assert p.inner_text("#gw-g3") == "29 Jul"
    p.click("#undo")
    assert p.inner_text("#gw-g3") == "20 Aug"
    p.click("#gw-g3")
    p.keyboard.press("Escape")
    assert not p.locator("#cal").is_visible() and p.evaluate("document.activeElement.id") == "gw-g3"
    # The cover and the year put it on its day
    p.click("#gw-g2")
    p.click("#cal [data-a=dayPicked] >> nth=20")
    p.click("#tab-cover")
    assert "goal" in p.get_attribute('#cover [data-a=openDay][data-v="11-6"]', "class")

def test_the_owner_says_when_a_goal_is_reached(browser):
    p = in_march(browser)
    p.click("#tab-proj")
    full = lambda g: p.get_attribute(f'#pj .gb[data-v="{g}"]', "aria-pressed") == "true"
    # Every task done is not enough
    for t in state(p)["T"]:
        if t.get("g") == "g2" and t["st"] < 2:
            p.click(f'.pk[data-tk="{t["id"]}"] .ks')
            if t["st"] == 0:
                p.click(f'.pk[data-tk="{t["id"]}"] .ks')
    assert all(t["st"] == 2 for t in state(p)["T"] if t.get("g") == "g2") and not full("g2")
    p.click('#pj .gb[data-v="g2"]')
    assert full("g2") and next(g for g in goals(p) if g["id"] == "g2")["ok"] == 1
    p.click('#pj .gb[data-v="g2"]')
    assert not full("g2")
    # Its name hides its tasks
    rows = p.locator(".pj:not(.gen) .pk").count()
    p.click('.gn[data-v="g3"]')
    assert p.locator(".pj:not(.gen) .pk").count() < rows
    # A goal is not a card
    assert not p.locator("[data-gd], [data-a=gk]").count()


def test_old_goals_keep_their_state_and_week(browser):
    p = open_page(browser)
    p.evaluate("""() => {const s = JSON.parse(localStorage.agenda27); delete s.vo;
        for (const n of s.N) for (const g of n.g || []) {delete g.ok; delete g.d}
        localStorage.agenda27 = JSON.stringify(s)}""")
    p.reload()
    p.wait_for_timeout(300)
    p.click("#tab-proj")
    reached = {g["id"] for i in range(3) for g in goals(p, i) if g.get("ok")}
    assert reached == {"g1", "g4"}, reached
    assert p.inner_text("#gw-g2") == "26 Mar"
    # Only once: one that is opened again stays open
    p.click('#pj .gb[data-v="g1"]')
    p.reload()
    p.wait_for_timeout(300)
    assert not goals(p)[0].get("ok")


def test_back_to_the_project(browser):
    p = in_march(browser)
    p.click("#tab-proj")
    wait = lambda text: task(p, text).get("bk") == 1
    # From its card, and from the list, where the arrow that sends it is
    card = p.locator("#k0 .cd", has_text="Night lighting")
    card.hover(position={"x": 200, "y": 30})
    card.locator("[data-a=back]").click()
    assert wait("Night lighting") and task(p, "Night lighting")["w"] is None and task(p, "Night lighting")["g"] == "g3"
    assert not card.count()
    row = p.locator(".pk", has_text="Night lighting")
    row.locator("[data-a=tok]").click()
    assert not wait("Night lighting") and card.count() == 1
    row.hover(position={"x": 250, "y": 10})
    row.locator("[data-a=back]").click()
    assert wait("Night lighting")
    p.click("#undo")
    assert not wait("Night lighting")
    # What has been started has no way back
    assert not p.locator("#k1 [data-a=back], #k2 [data-a=back]").count()


def test_help(browser):
    p = open_page(browser)
    p.click("#tab-proj")
    p.click("#gear")
    # Discreet: near the end, before About
    assert p.locator("#set .pages > button").evaluate_all("x => x.map(e => e.id)")[-2:] == ["set-help", "abl"]
    p.click("#set-help")
    on = lambda: p.locator(".hareas [aria-pressed=true]").all_inner_texts()
    assert on() == ["Projects"] and "How it is built" in p.inner_text("#set")
    # It follows the area, and any other is one click away
    p.click("#tab-hab")
    assert on() == ["Habits"] and "Three ways to count" in p.inner_text("#set")
    p.click("#help-map")
    assert on() == ["Map"] and state(p)["tab"] == "hab"
    p.click("#set-back")
    assert p.evaluate("document.activeElement.id") == "set-help"
    # Every area is whole in every language, and fits the panel. Their names stay in one line and in their place
    for lang in ("en", "es", "fr", "de", "it", "ja"):
        p.select_option("#lng", lang)
        p.click("#set-help")
        for area in ("cover", "time", "proj", "map", "hab"):
            p.click(f"#help-{area}")
            box = p.locator(".hareas").bounding_box()
            lefts = p.eval_on_selector_all(".hareas button", "x => x.map(e => e.getBoundingClientRect().left)")
            assert box["height"] < 30 and (area == "cover" or lefts == before), (lang, area, lefts)
            before = lefts
            html = p.inner_html(".helps")
            assert "undefined" not in html and p.locator(".helps h3").count() >= 3, (lang, area)
            assert p.evaluate("(s => s.scrollWidth - s.clientWidth)(document.querySelector('#set'))") <= 0, (lang, area)
        p.click("#set-back")


def test_goals_stand_on_their_day(browser):
    p = in_march(browser)
    p.evaluate("()=>{const s=JSON.parse(localStorage.agenda27);s.N[0].g[1].d=1;localStorage.agenda27=JSON.stringify(s)}")
    p.reload()
    p.wait_for_timeout(300)
    first = lambda where: p.locator(f"{where} .tk").first.inner_text().strip()
    p.click("#tab-cover")
    assert first(".cvd") == "First island"
    week = p.locator(".cw").all_inner_texts()
    assert sum("First island" in x for x in week) == 1 and "23" in next(x for x in week if "First island" in x)
    for page, where in ((2, "#week .dy.d1"), (3, "#day .un"), (4, "#day .un")):
        p.evaluate("d=>{const s=JSON.parse(localStorage.agenda27);Object.assign(s,{tab:'time',depth:d,month:2,week:12,day:1});localStorage.agenda27=JSON.stringify(s)}", page)
        p.reload()
        p.wait_for_timeout(300)
        p.click("#tab-time")
        p.wait_for_timeout(100)
        assert first(where) == "First island", (page, first(where))
    # Its diamond says that it is reached, and its name opens its project
    p.click("#day .go .gb")
    assert next(g for g in goals(p) if g["id"] == "g2")["ok"] == 1
    p.click("#undo")
    p.click("#day .go .b")
    assert state(p)["tab"] == "proj" and state(p)["flt"] == "p1"


def test_date_of_a_task(browser):
    p = in_march(browser)
    p.click("#tab-proj")
    now = lambda: task(p, "Pick the title song")
    p.click('#k0 .cd:has-text("Pick the title song") small')
    shown = lambda: p.inner_text("#e-date")
    assert shown() == "Tuesday 23 Mar", shown()
    assert not p.locator("#e-m, #e-w, #e-d").count()
    # A day keeps the hour it had
    p.select_option("#e-h", "9")
    p.click("#e-date")
    p.click("#cal [data-a=dayPicked] >> nth=24")
    assert now()["s"] == {"12-3": 0} and now()["hr"] == {"12-3": [9, 1]} and shown() == "Thursday 25 Mar", now()
    # The name of a week is the whole week, and the name of the month the whole month
    p.click("#e-date")
    p.click("#cal [data-a=weekPicked] >> nth=3")
    assert (now()["w"], now()["s"]) == (12, {}) and shown().startswith("Week 12"), now()
    p.click("#e-date")
    assert p.locator("#cal .pd-week.on").inner_text() == "W12" and p.locator("#cal .in").count() == 7
    p.click("#cal [data-a=daysOf] >> nth=1")
    p.click("#cal [data-a=monthPicked]")
    assert (now()["m"], now()["w"]) == (3, None) and shown() == "April", now()
    p.click("#e-date")
    p.click("#cal [data-a=noDay]")
    assert (now()["m"], now()["w"]) == (None, None) and shown() == "No date"
    # Escape closes the month and not the window behind it
    p.click("#e-date")
    assert p.inner_text("#cal .pd-month") == "March 2027"
    p.keyboard.press("Escape")
    assert p.locator("#dlg").is_visible() and not p.locator("#cal").is_visible()
    p.keyboard.press("Escape")
    assert not p.locator("#dlg").is_visible()
    # One that waits in its project keeps waiting when it has no date to lose
    p.click('.pk:has-text("Save system") .tx span')
    p.click("#e-date")
    p.click("#cal [data-a=noDay]")
    assert task(p, "Save system")["bk"] == 1


def test_general(browser):
    p = in_march(browser)
    p.click("#tab-proj")
    names = p.locator(".gen .pk")
    assert not names.count()
    p.click(".gen .nm")
    assert names.all_inner_texts() == ["Swim"], names.all_inner_texts()
    p.locator(".gen .ph").hover()
    p.click(".gen [data-a=step]")
    p.keyboard.type("Pay the bill")
    p.keyboard.press("Enter")
    p.keyboard.press("Escape")
    t = task(p, "Pay the bill")
    assert t["r"] == "" and t["bk"] == 1 and "g" not in t
    p.locator(".pk", has_text="Pay the bill").locator("[data-a=tok]").click()
    # Its square leaves only these cards
    p.click(".gen .fq")
    assert sorted(x.split("\n")[0] for x in p.locator("#k0 .cd").all_inner_texts()) == ["Pay the bill", "Swim"]
    assert p.locator(".pj.off").count() == 3
    p.click(".gen .fq")
    # It stays last, without the three lines, and what is done leaves it
    assert "gen" in p.locator(".pj").last.get_attribute("class") and not p.locator(".gen .mv").count()
    for _ in range(2):
        p.locator(".pk", has_text="Pay the bill").locator(".ks").click()
    assert names.all_inner_texts() == ["Swim"]
    p.reload()
    p.wait_for_timeout(300)
    assert names.all_inner_texts() == ["Swim"]


def test_move_projects(browser):
    p = open_page(browser)
    names = lambda: [n["t"] for n in state(p)["N"] if n["k"] == "project"]
    shown = lambda s: [n.strip() for n in p.locator(s).all_inner_texts()]
    others = lambda: [n["id"] for n in state(p)["N"] if n["k"] != "project"]
    p.click("#tab-proj")
    p.wait_for_timeout(200)
    a, b, c = names()
    rest = others()

    def grab(i, to, drop=True):
        """Takes a project by its three lines to a height of the page."""
        p.locator(".ph").nth(i).hover()
        box = p.locator(".mv").nth(i).bounding_box()
        p.mouse.move(box["x"] + 9, box["y"] + 9)
        p.mouse.down()
        p.mouse.move(box["x"] + 9, box["y"] + 20)
        p.mouse.move(box["x"] + 9, to, steps=4)
        p.wait_for_timeout(80)
        if drop:
            p.mouse.up()
            p.wait_for_timeout(150)

    top = lambda i: p.locator(".pj").nth(i).bounding_box()["y"]
    end = lambda: top(2) + p.locator(".pj").nth(2).bounding_box()["height"]
    # The last one to the top, with a line where it will land. Nothing opens, and the ideas of the map keep their order
    opened = state(p)["open"]
    grab(2, top(0) + 2, drop=False)
    assert p.locator(".lifted").count() == 1 and abs(p.locator(".lands").bounding_box()["y"] - top(0)) < 3
    p.mouse.up()
    p.wait_for_timeout(150)
    assert names() == [c, a, b] == shown(".pj:not(.gen) .nm") and others() == rest and state(p)["open"] == opened
    assert not p.locator(".lifted, .lands, .moving, .leaving").count()
    # One undo brings it back. To the end, whatever is open on the way
    p.keyboard.press("Control+z")
    assert names() == [a, b, c]
    grab(0, end() - 2)
    assert names() == [b, c, a]
    p.keyboard.press("Control+z")
    # Escape, and letting it go where it was, change nothing and leave nothing to undo
    grab(2, top(0) + 2, drop=False)
    p.keyboard.press("Escape")
    p.mouse.up()
    assert names() == [a, b, c] and not p.locator(".lifted").count()
    grab(0, top(0) + 8)
    assert names() == [a, b, c]
    # The arrows, which stop at both ends and keep the focus
    p.locator(".mv").nth(0).focus()
    p.keyboard.press("ArrowUp")
    assert names() == [a, b, c]
    p.keyboard.press("ArrowDown")
    p.keyboard.press("ArrowDown")
    p.keyboard.press("ArrowDown")
    assert names() == [b, c, a]
    assert p.evaluate("document.activeElement.dataset.mv") == p.locator(".mv").nth(2).get_attribute("data-mv")
    # The same place for the three lines, open or closed
    assert len(set(p.eval_on_selector_all(".mv", "x => x.map(e => Math.round(e.getBoundingClientRect().right))"))) == 1
    # The order reaches the cover and the year, and is kept
    p.reload()
    p.wait_for_timeout(300)
    p.click("#tab-cover")
    p.wait_for_timeout(150)
    cover = shown(".cp")
    assert [next(i for i, x in enumerate(cover) if n in x) for n in (b, c, a)] == [0, 1, 2], cover
    # One project alone has nowhere to go
    p.evaluate("()=>{const s=JSON.parse(localStorage.agenda27);let k=0;s.N=s.N.filter(n=>n.k!=='project'||!k++);localStorage.agenda27=JSON.stringify(s)}")
    p.reload()
    p.wait_for_timeout(300)
    p.click("#tab-proj")
    assert p.locator(".pj:not(.gen)").count() == 1 and not p.locator(".mv").count()


def test_move_projects_with_a_finger(browser):
    context = browser.new_context(viewport={"width": 390, "height": 800}, has_touch=True, is_mobile=True)
    p = context.new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(PAGE)
    p.wait_for_timeout(300)
    p.click("#tab-proj")
    p.wait_for_timeout(200)
    names = lambda: [n["t"] for n in state(p)["N"] if n["k"] == "project"]
    a, b, c = names()
    for o in p.locator(".nm[aria-expanded=true]").all():
        o.click()
    box = p.locator(".mv").nth(0).bounding_box()
    x, y = box["x"] + 20, box["y"] + 20
    last = p.locator(".pj").nth(1).bounding_box()
    to = last["y"] + last["height"] - 3
    cdp = context.new_cdp_session(p)
    touch = lambda kind, *at: cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": n} for n in at]})
    touch("touchStart", y)
    for i in range(1, 9):
        touch("touchMove", y + (to - y) * i / 8)
        p.wait_for_timeout(20)
    p.wait_for_timeout(80)
    touch("touchEnd")
    p.wait_for_timeout(150)
    assert names() == [b, a, c], names()


def test_bad_backups(browser):
    p = open_page(browser)
    before = state(p)["T"]
    evil = '"><img src=x onerror="window.hacked=1">'
    good = {
        "app": "digital-agenda",  # the name before 0.10.1, still accepted
        "state": {
            "N": [
                {"id": "p1", "k": "project", "t": evil, "c": evil, "a": evil, "b": 3, "x": evil, "y": 1, "g": [{"id": evil, "t": evil, "w": evil}]},
                {"id": evil, "k": "idea", "t": "x"},
                {"id": "z", "k": evil, "t": "x"},
            ],
            "T": [{"id": "t1", "t": evil, "r": "p1", "st": evil, "w": 5, "m": evil, "s": {evil: 1, "5-1": evil}, "hr": {"5-1": [evil, evil]}}],
            "H": [{"id": evil, "t": "x"}, {"id": "h1", "t": evil, "k": evil, "n": evil, "u": evil, "d": {evil: 1, "5-1": evil}}, {"id": "h2", "t": evil, "k": "amount", "n": 3, "u": evil, "d": {"5-1": 2}}],
            "J": {evil: evil, "5-1": evil},
            "month": 1,
        },
        "ink": {"5-1": [{"i": evil, "p": [[evil, 1, 1]]}]},
        "look": {"name": evil, "pal": "constructor", "paper": evil},
    }
    for body, accepted in (("nonsense", False), ('{"a":1}', False), (json.dumps(good), True)):
        p.click("#gear")
        p.click("#set-data")
        with p.expect_file_chooser() as c:
            p.click("#w-restore")
        c.value.set_files({"name": "b.json", "mimeType": "application/json", "buffer": body.encode()})
        p.wait_for_timeout(200)
        if accepted:
            p.click("#w-restore")
        else:
            assert "not a backup" in p.inner_text("#note")
            assert state(p)["T"] == before
            p.click("#gear")
    open_month(p, 1)
    p.click(".wb >> nth=0")
    p.click(".dn7 >> nth=1")
    for tab in ("proj", "map", "hab", "time"):
        p.click(f"#tab-{tab}")
    p.wait_for_timeout(200)
    assert p.evaluate("window.hacked") is None
    assert len(state(p)["N"]) == 1


def test_project_names_beside_the_month(browser):
    p = open_page(browser)
    open_month(p, 2)
    p.click('.wb:has-text("W12")')
    p.click(".dn7 >> nth=1")
    p.wait_for_timeout(400)
    bars = p.locator("#year .vb")
    first = [n["t"] for n in state(p)["N"] if n["k"] == "project"]
    assert sorted(bars.all_inner_texts()) == sorted(first)
    lanes = lambda: p.eval_on_selector_all("#year .vb", "b => new Set(b.map(x => x.style.left)).size")
    assert lanes() == 2, "projects apart in time share a lane"
    # A task keeps its project's bar, a bar keeps its tasks
    p.hover('#week .tk:has-text("forest")')
    assert p.locator("#year .vb.faint").count() == len(first) - 1
    bars.first.hover()
    assert p.locator("#year .vb.faint").count() == len(first) - 1
    assert 0 < p.locator("#week .tk.faint").count() < p.locator("#week .tk").count()
    p.mouse.move(700, 20)
    assert p.locator(".faint").count() == 0
    # Dropping a task on a month still works under a bar
    moved = p.locator("#day .tk .tx").first.inner_text()
    p.locator("#day .tk").first.drag_to(bars.first, force=True, source_position={"x": 40, "y": 10})
    assert not task(p, moved)["s"] and task(p, moved)["m"] == 4
    # Many at once: the column grows and nothing sits outside it
    for count in (6, 12):
        p.evaluate(
            """n => { const s = JSON.parse(localStorage.agenda27), q = s.N.find(x => x.k === 'project');
            for (let i = 0; i < n; i++) s.N.push({ ...q, id: 'x' + n + i, t: 'Project ' + i, g: [], a: 0, b: 11 });
            localStorage.agenda27 = JSON.stringify(s); }""",
            count,
        )
        p.reload()
        p.wait_for_timeout(600)
        edge = p.evaluate("document.querySelector('#year').getBoundingClientRect().right")
        ends = p.eval_on_selector_all("#year .vb", "b => b.map(x => x.getBoundingClientRect().right)")
        assert max(ends) < edge and edge < 300, (count, max(ends), edge)
    bars.first.click()
    assert state(p)["tab"] == "proj" and state(p)["flt"] in [n["id"] for n in state(p)["N"]]


def test_everything_sits_on_the_paper(browser):
    """Each row starts on a line of the paper and is a whole number of squares high."""
    rows = {
        "time": ".md, .wm, .dy, .tray .tk, .dy .tk, .un .tk, .mn, .dn7, .h24, .el, .ev, .st12 > button, .ask, .bn, .zm, .zc > button, .zc .tk",
        "proj": ".pj, .gl, .pk, .sp, .cd, .ph",
        "hab": ".hr, .hl, .hh1",
        "cover": ".cv, .ch1, .cp, .cc, .cc button, .ci, .ci .tk",
    }
    find = """s => { const top = document.querySelector('#app').getBoundingClientRect().top;
        return [...document.querySelectorAll(s)].filter(e => e.offsetParent).filter(e => {
          const area = e.closest('.sc'), r = e.getBoundingClientRect(),
            off = v => Math.abs(v / 20 - Math.round(v / 20)) > 0.06;
          return off(r.top - top + (area ? area.scrollTop : 0)) || off(r.height);
        }).map(e => e.className + ': ' + e.textContent.slice(0, 20)) }"""
    for width, height in ((1360, 860), (1920, 1080), (800, 1000), (390, 800)):
        p = open_page(browser)
        p.set_viewport_size({"width": width, "height": height})
        p.click("#now button >> nth=0")
        for selector in (None, ".ym >> nth=2" if width > 640 else "#year [data-a=month] >> nth=2", '.wb:has-text("W12")', ".dn7 >> nth=1"):
            if selector == ".ym >> nth=2":
                open_month(p, 2)
            elif selector:
                p.click(selector)
            p.wait_for_timeout(400)
            assert p.evaluate(find, rows["time"]) == [], (width, selector)
        for tab in ("proj", "hab", "cover"):
            p.click(f"#tab-{tab}")
            p.wait_for_timeout(200)
            assert p.evaluate(find, rows[tab]) == [], (width, tab)


def test_one_paper_behind_everything(browser):
    """Each scrolling column has its own paper: it must continue the one of the page, wherever the name goes."""
    for mark in ("foot", "spine", "ink", "bar", "none"):
        p = open_page(browser)
        p.evaluate(
            "m => { localStorage.agendaLook = JSON.stringify({ ...JSON.parse(localStorage.agendaLook), mark: m }) }", mark
        )
        p.reload()
        for tab in ("time", "proj", "hab"):
            p.click(f"#tab-{tab}")
            if tab == "time":
                p.click("#now button >> nth=3")
            p.wait_for_timeout(500)
            shifts = p.evaluate(
                """() => { const at = e => { const r = e.getBoundingClientRect(); return [r.left, r.top] },
                    [x, y] = at(document.querySelector('#app'));
                return [...document.querySelectorAll('.sc')].filter(e => e.offsetParent).map(at)
                  .map(([a, b]) => [(a - x) % 20, (b - y) % 20]) }"""
            )
            assert shifts and all(s == [0, 0] for s in shifts), (mark, tab, shifts)


def test_today_and_weekends(browser):
    p = open_page(browser)
    p.click("#now button >> nth=3")
    paint = lambda s: p.eval_on_selector(s, "e => getComputedStyle(e).backgroundColor")
    clear = "rgba(0, 0, 0, 0)"
    # Today is also the chosen day at first, and keeps its colour when another one is chosen
    for area in ("#month .mn", "#week .dn7"):
        assert p.locator(f"{area}.now.on").count() == 1
    today = paint("#week .now")
    p.locator("#week .dn7:not(.now)").first.click()
    assert paint("#week .now") == paint("#month .now") == today != paint("#week .dn7.on")
    p.click("#gear")
    p.click("#set-date")
    assert paint("#week .dy:has(> .now)") == paint("#week .d6") == clear
    p.click("#l-today-row")
    assert paint("#week .dy:has(> .now)") != clear and paint("#month .md:has(> .now)") != clear
    p.click("#l-today-box")
    p.click("#l-weekend-step")
    assert clear != paint("#month .d5:not(:has(.now))") != paint("#month .d6:not(:has(.now))") != clear
    assert paint("#month .d4:not(:has(.now))") == clear
    p.click("#l-weekend-full")
    assert paint("#month .d5:not(:has(.now))") == paint("#month .d6:not(:has(.now))") != clear
    p.reload()
    assert p.evaluate("[document.body.dataset.today, document.body.dataset.weekend]") == ["box", "full"]


def test_full_day(browser):
    p = open_page(browser)
    here = lambda: [state(p)[k] for k in ("depth", "week", "day")]
    p.click('#now [data-v="3"]')
    p.click("#day .free")
    p.fill("#adder", "Buy paper")
    p.press("#adder", "Enter")
    p.press("#adder", "Escape")
    p.wait_for_selector("#day .free", timeout=2000)
    assert p.locator("#day .un .tk").count() == 1 and p.locator("#day .free").count() == 1
    # In by the word, out by the button, by Escape and by the month and the year of the date
    p.click("#day .go-full")
    _, week, day = here()
    p.click(".shut")
    assert here() == [3, week, day]
    p.click("#day .go-full")
    p.fill("#log", "One line")
    p.press("#log", "Escape")
    assert here()[0] == 4, "the first Escape only leaves the notes"
    p.keyboard.press("Escape")
    assert here()[0] == 3
    for part, depth in (("month", 1), ("openYear", 0)):
        p.click('#now [data-v="3"]')
        p.click("#day .go-full")
        p.click(f".folded [data-a={part}]")
        assert here()[0] == depth
    # Every look of the date, today and another day
    for look, part in (("title", ".day-title"), ("strip", ".folded"), ("box", ".day-box")):
        p.click('#now [data-v="3"]')
        p.click("#day .go-full")
        p.click("#gear")
        if p.locator("#set-date").count():
            p.click("#set-date")
        p.click(f"#l-dayDate-{look}")
        assert p.locator(f"{part} .hot:not(.other)").count() == 1
        p.click("#gear")
        p.click(".shut")
        p.click(f"#week .dn7 >> nth={(day + 1) % 7}")
        assert "Full day" in p.inner_text("#day .go-full"), "the word is there on every day"
        p.click("#day .go-full")
        assert p.locator(f"{part} .hot.other").count() == 1


def test_lines_between_areas(browser):
    p = open_page(browser)
    p.click('#now [data-v="3"]')
    p.click("#gear")
    p.click("#set-look")
    side = lambda s, edge: p.eval_on_selector(s, f"e => getComputedStyle(e).border{edge}Width")
    tall = p.locator("header").bounding_box()["height"]
    for look, width in (("medium", "2px"), ("thick", "4px"), ("thin", "1px")):
        p.click(f"#l-lines-{look}")
        assert side("header", "Bottom") == side("#month", "Left") == side("#set", "Left") == width
        assert p.locator("header").bounding_box()["height"] == tall, "nothing moves"


def test_drawing_tools(browser):
    p = open_page(browser)
    p.click('#now [data-v="3"]')
    p.click("#day .go-full")
    paths = lambda: p.locator("#ig path").count()

    def line(y):
        b = p.locator("#sheet").bounding_box()
        p.mouse.move(b["x"] + 60, b["y"] + y)
        p.mouse.down()
        p.mouse.move(b["x"] + 360, b["y"] + y, steps=6)
        p.mouse.up()

    assert p.locator("#hint").is_visible()
    for i in range(3):
        p.click(f"#wd{i}")
        line(60 + 40 * i)
    p.click("#tl2")
    # The whole height of the sheet can be drawn on
    line(p.locator("#sheet").bounding_box()["height"] - 10)
    assert paths() == 4 and not p.locator("#hint").is_visible()
    tall = p.eval_on_selector_all("#ig path", "a => a.map(e => e.getBBox().height)")
    assert tall[0] < tall[1] < tall[2], tall
    with p.expect_download() as d:
        p.click("[data-a=inksave]")
    assert d.value.suggested_filename.endswith(".png")
    assert open(d.value.path(), "rb").read(8) == b"\x89PNG\r\n\x1a\n"
    # Widths survive a visit and a backup
    p.wait_for_timeout(200)
    p.reload()
    p.wait_for_timeout(500)
    kept = p.eval_on_selector_all("#ig path", "a => a.map(e => e.getBBox().height)")
    assert len(kept) == 4 and all(abs(a - b) < 0.3 for a, b in zip(kept, tall)), (kept, tall)
    p.click("#gear")
    p.click("#set-data")
    with p.expect_download() as d:
        p.click("#w-backup")
    saved = json.load(open(d.value.path()))
    assert [s.get("w") for s in next(v for v in saved["ink"].values() if len(v) == 4)] == [0.5, 2.2, 5, 5], saved["ink"].keys()
    p.click("#gear")
    # Erasing everything asks, a touch elsewhere calls it off, and undo brings it back
    p.click("#inkclear")
    assert paths() == 4
    p.click("#tl0")
    assert not p.locator("#inkclear.ask1").count()
    p.click("#inkclear")
    p.click("#inkclear")
    assert paths() == 0 and p.locator("#hint").is_visible()
    p.click("[data-a=inkback]")
    assert paths() == 4


def test_calendar_file(browser):
    p = open_page(browser)
    p.click("#gear")
    p.click("#set-data")
    with p.expect_download() as d:
        p.click("[data-a=ics]")
    raw = Path(d.value.path()).read_bytes()
    assert all(len(line) <= 75 for line in raw.split(b"\r\n"))
    text = raw.decode().replace("\r\n ", "")
    assert "DTSTART:20270323T100000\r\nDTEND:20270323T110000\r\nSUMMARY:Call with composer" in text
    assert "DTSTART;VALUE=DATE:20270326\r\nDTEND;VALUE=DATE:20270327\r\nTRANSP:TRANSPARENT\r\nSUMMARY:First island" in text
    assert text.count("BEGIN:VEVENT") == text.count("END:VEVENT") == 11


def test_fits_every_width(browser):
    for width, locale in ((1360, "en"), (720, "fr"), (390, "de"), (390, "ja"), (390, "es")):
        p = open_page(browser, width, 800, locale)
        for tab in ("cover", "time", "proj", "map", "hab"):
            p.click(f"#tab-{tab}")
            assert p.evaluate("document.documentElement.scrollWidth") <= width, (tab, width)


if __name__ == "__main__":
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]
    failed = 0
    with sync_playwright() as pw:
        chromium = pw.chromium.launch()
        for name, fn in tests:
            errors.clear()
            try:
                fn(chromium)
                assert not errors, errors
                print("ok  ", name)
            except Exception as e:
                failed += 1
                print("FAIL", name, repr(e)[:400])
    raise SystemExit(failed)
