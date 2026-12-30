# Origoyomi

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-wide-dark.svg">
  <img src="assets/brand/logo-wide.svg" alt="Origoyomi" width="360">
</picture>

Origoyomi is a digital planner that shows the year, the month, the week and the day on one screen.

It includes projects with a kanban board, a map of ideas, a habit tracker and a page to draw on for each day. It runs in
the browser, needs no account and keeps the data on your computer.

Six languages: Spanish, English, French, German, Italian and Japanese. Open source, [MIT license](#license).

The name comes from *origoyomi* (折暦), a Japanese calendar folded like an accordion.

![The year opens into a month, a week and a day, and folds back](docs/images/unfold.gif)

**[Open it in your browser](https://aendom.github.io/origoyomi/)**. There is nothing to install and no account.

**Work in progress.** It works, but it is not final. See [where it stands](docs/STATUS.md).

## Calendar

Pick a month and it opens beside the year; pick a week, then a day. Nothing you came from leaves the screen. Each project
is a band of colour with its name, and its tasks keep that colour at every scale.

![A day open beside its week, its month and the year](docs/images/day.png)

## Full day

Each day has its tasks, a 24-hour strip and notes. *Full day* gives it the whole screen, with a page to draw on: pen
pressure, three colours, three widths, and the drawing can be saved as a picture.

![A day opens, an island is drawn on its page, and the drawing stays in the day](docs/images/full-day.gif)

## Projects

Projects have goals, goals have tasks, and tasks move through *Next*, *Doing* and *Done*. When the tasks of a goal are
done, the goal completes itself. Shapes show progress; colour always means the project.

![Two tasks are dragged to Done and the goal of the project completes itself](docs/images/kanban.gif)

## Map

Ideas, concepts and possibilities linked to projects, with the effect each possibility would have.

![Ideas and possibilities linked to three projects](docs/images/map.png)

## Habits

Mark each day and see the month as bands, or the year week by week.

![Six habits through a month](docs/images/habits.png)

## Make it yours

![The same day while its colours, paper, lines, name and weekend change](docs/images/settings.gif)

| | |
|---|---|
| **Light** | Light or dark |
| **Colour** | Ten palettes |
| **Paper** | Dots, dotted grid, grid, dotted lines, lines or blank |
| **Dividing lines** | Thin, medium or thick |
| **Name of the app** | At the foot, on a spine, on a spine of ink, in the bar or hidden |
| **Title** | Your own |
| **Dates** | Year, day or month first, with or without the week |
| **Date at the top** | Folded strip, text, day or hidden |
| **Date of the full day** | Folded strip, box or three folds |
| **Today** | The number or the whole row |
| **Weekend** | No shade, soft Saturday or both days |

## On a phone

One scale at a time.

![Year, month, week and day on a phone](docs/images/phone.png)

## Run it

Use it [online](https://aendom.github.io/origoyomi/), or download the project and open `dist/index.html` in a browser.

To change it, edit `src/` and rebuild. This needs Python 3 and no packages:

```
python build.py
```

## Your data

Everything stays in the browser you use: nothing is sent anywhere and nothing syncs. Clearing the
browser's site data erases it, so save a backup from Settings now and then. A backup also moves the planner
to another browser or computer. See [docs/DATA.md](docs/DATA.md).

A year can also be exported as an `.ics` file for Google Calendar and others.

## Tests

```
pip install playwright
playwright install chromium
python tests/test_app.py
python tests/test_docs.py
```

## Documentation

- [AGENTS.md](AGENTS.md): start here if you are an AI agent or a new contributor
- [docs/PRODUCT.md](docs/PRODUCT.md): what it is, who it is for and what it will not become
- [docs/BRAND.md](docs/BRAND.md): the logo, its colours and how to use the name
- [docs/STATUS.md](docs/STATUS.md): where the work stands today
- [docs/ROADMAP.md](docs/ROADMAP.md): what comes next, in order
- [docs/proposals](docs/proposals/README.md): ideas waiting for a decision, and how to add one
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code is put together
- [docs/DATA.md](docs/DATA.md): what is stored and in what shape
- [docs/DESIGN.md](docs/DESIGN.md): the visual rules
- [docs/DECISIONS.md](docs/DECISIONS.md): what was decided, why, and what is still open
- [CHANGELOG.md](CHANGELOG.md): versions

## Translations

Each language is one file in `src/lang`. Corrections from native speakers are welcome, above all in Japanese.

## License

The code is under the [MIT license](LICENSE). The name Origoyomi and the logos in `assets/brand` are not part of it:
they identify this project. If you publish your own version, give it another name and another logo. See the
[brand guide](docs/BRAND.md).

This is an independent project, not affiliated with or endorsed by Hobonichi Co., Ltd.
