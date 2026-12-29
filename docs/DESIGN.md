# Design

The reference is a Japanese paper planner: quiet, precise, one ink, plenty of paper.

- **Type:** Zen Kaku Gothic New. Body 16 px on a 20 px line, which matches the 20 px paper grid.
- **Shape:** square corners and 1 px rules. No shadows, gradients or cards inside cards.
- **Paper:** dots by default. Text sits on a paper-coloured backing so that dots never touch letters.
- **Colour:** each project keeps one of six palette colours. Nothing else uses them, except the pens, the
  current day and warnings.
- **In the list of projects, what is left to do is bold.** Done items are regular and muted.
- **Habits use the ink,** not a colour, because colour means project. A missed day is simply empty.
- **Contrast:** at least 4.5:1 for text, in both light and dark.
- **Text:** as little as possible. Reading mode shows names; the pencil opens editing. No help text.
- **Settings:** a label and its value share one line.
- **One screen:** the page itself never scrolls; only columns do.

## Symbols

| Symbol | Where | Meaning |
|---|---|---|
| ○ | Day | Needs attention |
| ⊗ | Day | Achieved |
| ⊙ | Day | Left pending; an open one appears on the next day |
| ○ ◐ ⊗ | Kanban and project tasks | Next, doing, done |
| ◇ half ◆ | Goals | Not started, in progress, reached |
| Outlined band | Year | Project finished |
| Vertical bar | Year beside the month | A project, with its name; those that do not coincide share a lane |
| Joined band | Habits, month | Days in a row; its height is the share of the daily amount |
| Column | Habits, year | A week; full height means the target was met |

A click on a day symbol goes ○, ⊗, ⊙, ○. This order is deliberate.
