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

![From the cover to the year, and then to a month, a week and a day](docs/images/unfold.gif)

**[Open it in your browser](https://aendom.github.io/origoyomi/)**. There is nothing to install and no account.

**Work in progress.** It works, but it is not final. See [where it stands](docs/STATUS.md).

## Cover

The first page answers one question: what do I have? The projects of the year, the goals and pending tasks of the month,
the week, and today. Every part leads to its place in the calendar.

![Year, month and week in three columns, and today in red](docs/images/cover.png)

## Calendar

The year opens into a month, and the month into a week, on one page. Click on another month to look into it, and once more to
go there. A goal stands on its day, before the tasks.

![The bands of the projects over the year, the days of March and the seven days of week 12](docs/images/year.png)

From there a month, a week and a day open side by side, and nothing you came from leaves the screen. Each project keeps its
colour at every scale, and a click on one opens it with its goals and its own kanban.

Pass over a task, here or anywhere else, to change its name where it is written, copy it or delete it.

![A day open beside its week, its month and the year](docs/images/day.png)

## Full day

Each day has its tasks, a strip of 24 hours and notes. *Full day* gives it the whole screen, with two small months to move
between days and a page to draw on: pen pressure, three colours, three widths, and the drawing can be saved as a picture.

![A day opens, an island is drawn on its page, and the drawing stays in the day](docs/images/full-day.gif)

## Projects

A project lasts months, a goal is a result with its day, and tasks are the steps to it. A project keeps everything, also
what can wait; an arrow sends a task to the kanban when its time comes, and another brings it back. There it moves through
*Next*, *Doing* and *Done*. You decide when a goal is reached. Tasks without a project wait in *General*.

Shapes show progress; colour always means the project.

![Two tasks are dragged to Done, and then a click on the diamond of their goal marks it as reached](docs/images/kanban.gif)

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
| **Name of the app** | At the foot, on the spine or in the bar, plain or in ink |
| **Title** | Your own |
| **Opens on** | The cover or today |
| **Dates** | Year, day or month first, with or without the week |
| **Date at the top** | Folded strip, text, day or hidden |
| **Date of the full day** | Title, folded strip or box |
| **Hours** | 24, 12 with AM and PM, or 12 with a sun and a moon |
| **Today** | The number or the whole row |
| **Weekend** | No shade, soft Saturday or both days |

## Help

Settings has a short guide to each part, drawn with its own symbols: what they mean, and why it works that way.

![The help of the projects, beside the projects themselves](docs/images/help.png)

## On a phone

One scale at a time, and the cover starts with today.

![Cover, year, month, week and day on a phone](docs/images/phone.png)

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
- [docs/DECISIONS.md](docs/DECISIONS.md): what was decided and why
- [CHANGELOG.md](CHANGELOG.md): versions

## Translations

Each language is one file in `src/lang`. Corrections from native speakers are welcome, above all in Japanese.

## License

The code is under the [MIT license](LICENSE). The name Origoyomi and the logos in `assets/brand` are not part of it:
they identify this project. If you publish your own version, give it another name and another logo. See the
[brand guide](docs/BRAND.md).

This is an independent project, not affiliated with or endorsed by Hobonichi Co., Ltd.
