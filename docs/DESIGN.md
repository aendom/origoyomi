# Design

The reference is a Japanese paper planner: quiet, precise, one ink, plenty of paper.

- **Type:** Zen Kaku Gothic New. Body 16 px on a 20 px line, which matches the 20 px paper grid.
- **Shape:** square corners and 1 px rules. No shadows, gradients or cards inside cards.
- **Paper:** dots by default. They sit where rows meet, so they never touch letters. See [the square](#the-square).
- **Colour:** each project keeps one of six palette colours. Nothing else uses them, except the pens, the
  current day and warnings.
- **In the list of projects, what is left to do is bold.** Done items are regular and muted.
- **Habits use the ink,** not a colour, because colour means project. A missed day is simply empty.
- **Contrast:** at least 4.5:1 for text, in both light and dark.
- **Text:** as little as possible. Reading mode shows names; the pencil edits. No help text.
- **Settings:** a label and its value share one line.
- **One screen:** on a computer the page itself does not scroll; columns do. The cover on a phone and a year with many
  projects are the exceptions.
- **Light joins two scales.** In the year, the open month and the open week are lit and open into the next row: in the colour
  of today if today is there, in ink if not.

## Changing things

One rule for the whole planner, so that what is learned in one place works in the others:

- **A click on a thing opens it.** On a task, its details; on a project, its goals and its own kanban; on a
  month, a week or a day, its page.
- **The pencil changes it where it is,** without a window. On a task it changes the name; on a project or a habit, what that
  row holds. It is always the same drawing, and shows on passing over the row.
- **The bin deletes, without asking.** Undo brings it back. An X never deletes a task: in the day it means achieved.
- **A plus makes what goes inside:** in a project, a goal; in a goal, a task.
- **A date opens a small month under it,** where it is, and a click on a day keeps it and closes it. A task can also take a whole
  week or a whole month, with a click on its name.
- **Two squares make a copy:** new work, on the same day and, if it had an hour, right after the first one.
- **Three icons at most** beside a name, always in this order: pencil, copy, bin.
- **The line under the text says that it can be written.**
- **Enter or a click outside keeps it. Escape leaves it as it was.** An empty name is not kept. Undo brings the last one back.
- **Three lines move a row** up or down its list. They are always the last thing at the right, whether the row is open or closed.
  A thick line in ink shows where it will land, and Escape leaves it where it was. The arrow keys do the same.
- **F2** is the pencil of the keyboard.
- **Touch screens do not show these icons on tasks:** a tap opens the details, with the name at the top and the bin below.

These icons are one piece, in `names.js`. Its first lines say how to give it to something new.

## Symbols

| Symbol | Where | Meaning |
|---|---|---|
| ○ | Day | Needs attention |
| ⊗ | Day | Achieved |
| ⊙ | Day | Left pending; an open one appears on the next day |
| ○ ◐ ⊗ | Kanban and project tasks | Next, doing, done |
| ◇ half ◆ | Goals | Not started, some task started, reached. Only the owner fills it, with a click |
| □ | Projects | General: tasks without a project, so without a colour |
| → ← | Projects, kanban | To the kanban, and back to wait in the project |
| Outlined band | Year | Project finished |
| Vertical bar | Year beside the month | A project, with its name; those that do not coincide share a lane |
| Joined band | Habits, month | Days in a row; its height is the share of the daily amount |
| Column | Habits, year | A week; full height means the target was met |

A click on a day symbol goes ○, ⊗, ⊙, ○. This order is deliberate.

## Today and weekends

Today takes the second colour of the palette as a filled box with the text in the colour of the paper. It is the only use
of a project's colour for something else; the box with a number keeps them apart. Weekends are 5 % or 10 % of ink over
the paper: more than that and the muted text of finished tasks loses contrast.

## The square

Every row is a whole number of 20 px squares: 1 for a day of the month, a task or an hour, 2 for the number of a day,
3 for a heading or a card. Draw lines between rows with `box-shadow: inset`, which takes no space, and never with a
border. Text sits between the lines of the paper, so it needs no background. Widths of columns come from `paper.js`.
Exceptions: the months of the year and the days of Habits may use half squares, and the map moves freely.
