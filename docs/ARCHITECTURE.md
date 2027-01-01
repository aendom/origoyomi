# Architecture

## Flow

```
user event -> actions / events -> change(fn) -> state -> render() -> innerHTML of the visible tab
                                                   \-> save() -> localStorage
```

There is one mutable object, `state`. `change(fn)` stores an undo snapshot, runs `fn`, then calls `render()`.
`render()` saves, redraws the visible tab from scratch, and puts focus, caret and scroll back.
Drawings are the exception: strokes go to `ink` and IndexedDB, and have their own undo.

## Files, in load order

| File | Holds |
|---|---|
| `icons.js` | `$`, `escapeHtml`, SVG icons |
| `i18n.js` | `tr`, current language, date order |
| `dates.js` | Week and month arithmetic across years |
| `sample.js` | Example planner and its translation, `normalize`, `migrate` from old shapes |
| `state.js` | Loading, `save`, `snapshot`, `change`, `emptyData`, lookups |
| `look.js` | Palettes, papers, light and dark, the settings panel |
| `ink.js` | Drawings: stroke shapes and IndexedDB |
| `paper.js` | The square that rows, columns and paper share, and fitting the columns to it |
| `pieces.js` | Small HTML pieces shared by views, goal and project status |
| `calendar.js` | Month, week, day and the strip of hours; the narrow year beside them and on phones |
| `projects.js` | Project list, kanban, task dialog |
| `pick-day.js` | The small month that chooses a day: `pickDay(button, date, done)` |
| `habits.js` | Habits: month, year and editing |
| `about.js` | About page and its folded strip |
| `today.js` | Today's date, the name, how hours are written, and the settings for all three |
| `logo.js` | The compact logo, in the colours of the palette |
| `day.js` | The full day: its date, the way out, tasks, notes, the small month, the sheet and its tools |
| `zoom.js` | The year on wide screens: year, open month and open week |
| `cover.js` | The cover: year, month, week and today |
| `tasks.js` | Moving and scheduling tasks: `setStatus`, `schedule`, `moveTo` |
| `help.js` | The help of each area: what is drawn. Its words are the lists `help...` in `src/lang` |
| `map.js` | Map nodes, links, effects of possibilities |
| `render.js` | `render()` |
| `map-view.js` | Fit, new nodes, linking two loose ideas |
| `actions.js` | `actions`: one function for each `data-a` value |
| `events.js` | Click, input, change, keyboard |
| `drag.js` | Dragging tasks, hours and project ends |
| `order.js` | The three lines that change the order of the projects |
| `pen.js` | Pen, touch and mouse drawing |
| `map-pointer.js` | Pan, zoom and move on the map |
| `files.js` | Backups, `readBackup`, calendar export |
| `names.js` | The icons beside a name: change it, copy, delete. The same for every kind of thing |
| `main.js` | Start |

## Conventions in the HTML

- `data-a="name" data-v="value"`: a click calls `actions[name](value, dataset)`.
- `data-drop="kind:value"`: where a task can be dropped. Kinds: `m` month, `w` week, `d` day, `h` hour strip,
  `k` kanban column, `c` card, `p` project. All but `c`, `p` and `h` are handled by `moveTo`.
- `data-sc`: a scroll area whose position survives a redraw.
- `state.tab`: `cover`, `time`, `proj`, `map` or `hab`. The cover always stands on today, wherever `state` is.
- `body[data-area]` repeats the tab for the styles. It cannot be `data-tab`: a click looks for that name to change tab.
- `state.depth`: 0 year, 1 month, 2 week, 3 day, 4 full day sheet.

## Adding things

- **A palette:** one entry in `PALETTES` in `look.js`. Check that ink, muted text and the six project colours
  reach 4.5:1 on the background.
- **A language:** copy `src/lang/en.json`, translate the values, and add its code to `LANGS` in `build.py`.
  Words in `{braces}` are filled in by the code and may move. Keep every list at the same length.
- **A setting:** a default in `settings` in `look.js`, its choices in the page it belongs to, and its name in both lists of
  `files.js`, or backups will lose it. Describe it in `DATA.md`.
- **A button:** add `data-a="thing"` to the HTML and `thing` to `actions`.
- **A field on tasks:** make it optional, so old data still loads, and describe it in `DATA.md`.

## The online page

GitHub Pages serves the `main` branch as it is. `index.html` at the root only sends visitors to `dist/`, so every push to
`main` with a fresh build updates the page. `.nojekyll` stops GitHub from processing the files.

## Pictures of the README

`tools/pictures.py` remakes everything in `docs/images` except the review designs, which belong to a proposal. Run it after a
visible change, and look at the result before committing.
