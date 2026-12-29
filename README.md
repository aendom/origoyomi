# Origoyomi

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-wide-dark.svg">
  <img src="assets/brand/logo-wide.svg" alt="Origoyomi" width="360">
</picture>

An *origoyomi* (折暦) is a traditional Japanese calendar folded like an accordion. This one unfolds on screen.

A minimal digital planner inspired by Hobonichi and other paper planners. Year, month, week and day stay on
screen together, so you always see what is coming at every scale.

Available in Spanish, English, French, German, Italian and Japanese.

It began as the personal planner of [Alejandro Treviño (AENDOM)](https://aendom.com), a digital artist working across
design, programming and art, and is open source so that anyone can use it and make it their own.

![The year opens into a month, a week and a day, and folds back](docs/images/unfold.gif)

**[Open it in your browser](https://aendom.github.io/origoyomi/)**. There is nothing to install and no account.

**Work in progress.** It works, but it is not final. See [where it stands](docs/STATUS.md).

## Calendar

Pick a month and it opens beside the year; pick a week, then a day. Nothing you came from leaves the screen. Each project
is a band of colour with its name, and its tasks keep that colour at every scale.

![A day open beside its week, its month and the year](docs/images/day.png)

Each day has its tasks, a 24-hour strip and notes. *Full day* gives it the whole screen, with a page to draw on: pen
pressure, three colours, three widths, and the drawing can be saved as a picture.

![The full day, with its hours, its tasks and notes, and a drawing](docs/images/day-page.png)

## Projects

Projects have goals, goals have tasks, and tasks move through *Next*, *Doing* and *Done*. Shapes show progress; colour
always means the project.

![Projects with their goals, beside a kanban of every project](docs/images/projects.png)

## Map

Ideas, concepts and possibilities linked to projects, with the effect each possibility would have.

![Ideas and possibilities linked to three projects](docs/images/map.png)

## Habits

Mark each day and see the month as bands, or the year week by week.

![Six habits through a month](docs/images/habits.png)

## Make it yours

Ten palettes, each in light and dark, and four papers: dots, grid, lines or blank. You also choose the width of the lines
between areas, how today and the weekend are marked, and how the date and the name are written.

![The ten palettes, half in light and half in dark](docs/images/palettes.png)

![The same day in Kon, dark](docs/images/day-dark.png)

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
