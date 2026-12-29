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

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/day-dark.png">
  <img src="docs/images/day.png" alt="A day open beside its week, its month and the year">
</picture>

**[Open it in your browser](https://aendom.github.io/origoyomi/)**

**Work in progress.** It works, but it is not final. See [where it stands](docs/STATUS.md).

## What it does

- **Calendar:** the year shows each project as a colour band. Months, weeks and days open to the right.
  Each day has a 24-hour strip, a log and a drawing page with pen pressure.
- **Projects and kanban:** projects have goals, goals have tasks, and tasks move through *Next*,
  *Doing* and *Done*. Shapes show progress; colour always means the project.
- **Map:** ideas, concepts and possibilities linked to projects, with the effect each possibility has.
- **Habits:** mark each day and see the month as bands, or the year week by week.
- **Look:** four papers, ten palettes, light and dark.
- **Files:** save and open a backup, or export a year as an `.ics` file for Google Calendar and others.

![The year, with one band for each project](docs/images/year.png)

## Run it

Use it [online](https://aendom.github.io/origoyomi/), or download the project and open `dist/index.html` in a browser. There is no server and nothing to install.

To change it, edit `src/` and rebuild. This needs Python 3 and no packages:

```
python build.py
```

## Your data

Everything stays in the browser you use: nothing is sent anywhere and nothing syncs. Clearing the
browser's site data erases it, so save a backup from Settings now and then. A backup also moves the planner
to another browser or computer. See [docs/DATA.md](docs/DATA.md).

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
