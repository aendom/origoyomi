# Data

## Where it is

| Place | Key | Holds |
|---|---|---|
| localStorage | `agenda27` | The whole `state` as JSON |
| localStorage | `agendaLook` | Title, language, palette, paper, light or dark; `date`, `order`, `week` and `mark` (`foot`, `spine`, `bar`, `footink`, `ink` for the spine in ink, `barink`) for the date and the name; `today` (`box`, `row`) and `weekend` (`none`, `step`, `full`); `dayDate` (`title`, `strip`, `box`) and `lines` (`thin`, `medium`, `thick`); `opens` (`cover`, `day`), what the planner opens on; `hours` (`24`, `ampm`, `sun`), how hours are written, though they are always kept from 0 to 24; `months` (`1`, `2`), small months of the full day; `saved`, the day of the last backup |
| IndexedDB | database `agenda-ink`, store `ink` | Drawings, one entry per day |

Tabs of the same browser follow each other through the `storage` event; drawings do not until the page is reloaded.
The key names are historical. Changing them loses people's data unless you migrate.
The data belongs to the page's address: the same file opened from another address starts empty.

## Dates

Weeks are counted without a break. Week 1 starts on Monday 4 January 2027 (ISO week 1), week 0 is the one
before, and week 53 is the first of 2028. Days run from 0 (Monday) to 6. So `"53-0"` is one real day in any
year. Months work the same way: 0 is January 2027, 12 is January 2028. Use the functions in `dates.js` to
convert, and `weekLabel` or `weekNumber` to show a week. The planner cannot go before week 0.

## `state`

| Field | Meaning |
|---|---|
| `v`, `v5`, `vg`, `vo` | Version flags used by migrations |
| `tab`, `depth`, `y`, `month`, `week`, `day` | What is on screen |
| `N` | Map nodes, projects included |
| `L` | Links `[from, to, effect]`: 1 helps, -1 hinders, 0 neutral |
| `T` | Tasks |
| `H` | Habits |
| `hy` | 1 while Habits shows the year |
| `F` | Focus text by week. No longer shown since 0.23; kept so that nobody loses what they wrote |
| `J` | Log text by day |
| `open`, `fo`, `flt`, `lp`, `sel` | Open projects (`-` is General), folded goals, filter, last project used, selected node |

### Task

| Field | Meaning |
|---|---|
| `id`, `t` | Id and text |
| `r`, `g` | Project id (`''` for none, listed under General) and goal id |
| `st` | Kanban: 0 next, 1 doing, 2 done |
| `m`, `w` | Month and week, or `null` |
| `s` | State on each day, `{"week-day": 0 open, 1 left pending, 2 done}` |
| `hr` | Hours, `{"week-day": [start, length]}` |
| `ev` | 1 for an event, which has no kanban state |
| `bk` | 1 while it is only in the project and not yet in the kanban |
| `n` | Map node it came from |

### Node

`id`, `k` (`project`, `idea`, `concept`, `action`, `maybe`, `text`), `t` text, `x`, `y`.
Projects add `c` colour 0 to 5, `a` and `b` first and last month, and `g`, a list of goals:
`{id, t, w: week, d: day 0 to 6, ok: 1 when reached}`. A goal without `d`, from before they had a day, stands on Friday.
Possibilities (`maybe`) add `d` direction 1, 0 or -1, `h` time frame, `rw` review week and `ok` result.
Texts add `z`, their size.

### Habit

`id`, `t` name, `k` kind, `n` number, `u` unit, and `d`, the marks: `{"week-day": amount}`. Unmarked days are absent.

| `k` | Meaning | `n` |
|---|---|---|
| `day` | Every day | 1 |
| `week` | Some times a week | Times, 1 to 7 |
| `amount` | A quantity each day | Units a day; the day is met when the mark reaches it |

### Backup file

`{app: "origoyomi", format: 1, saved, look, state, ink}`. Opening one goes through `readBackup`, which
rebuilds every field with its expected type, because ids and numbers end up in the page. Language is not part
of a backup. Files made before the name was chosen say `digital-agenda` and still open.

### Drawing

Key `"week-day"`, value `[{i: ink 0 to 2, p: [[x, y, pressure], ...], w: width}]`. `w` is 0.5, 2.2 or 5; a
stroke without it, from before the three widths, counts as 1. The page is 960 wide and at least 640 high: it grows with the window and the drawing.
