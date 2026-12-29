# Guide for agents

This file is for any coding agent (Claude Code, Codex, OpenCode or others) and for new contributors.

## The project in one paragraph

A personal planner that runs as one HTML page. Plain JavaScript and CSS, no framework, no runtime
dependencies. `build.py` joins the files in `src/` into `dist/index.html`. Data lives in the browser.

## Work loop

1. Edit files in `src/`. Never edit `dist/index.html` by hand.
2. `python build.py`
3. `python tests/test_app.py`
4. `python tests/test_docs.py`
5. Look at the result at 1360, 720 and 390 px wide, in light and dark.
6. Add a line to `CHANGELOG.md` and bring `docs/STATUS.md` up to date. If you changed the data shape, update
   `docs/DATA.md`. If the owner made or reversed a decision, update `docs/DECISIONS.md`.

Format with `npx prettier --config .prettierrc --write src/js src/css`.

Commit in English, one change per commit. The owner speaks Spanish: talk to him in Spanish, in plain words.

## Read first

Start with `docs/STATUS.md`: it is one page and says where things stand. Then read only what the task needs.

| To change | Read |
|---|---|
| Anything with the name or the logo | `docs/BRAND.md` |
| What the product is or does | `docs/PRODUCT.md`, then write a proposal |
| Anything | `docs/ARCHITECTURE.md` |
| Dates, tasks, storage | `docs/DATA.md` |
| Colours, spacing, icons, wording | `docs/DESIGN.md` |
| A feature's behaviour | `docs/DECISIONS.md` |

## Where each thing is written

Each fact has one home. Link to it instead of repeating it.

| Document | Question it answers | Changes |
|---|---|---|
| `docs/PRODUCT.md` | What is this, who is it for, what does the owner like and refuse? | Rarely, by the owner |
| `docs/STATUS.md` | Where are we today? | With every change; one page at most |
| `docs/ROADMAP.md` | What comes next, in what order? | When the owner decides |
| `docs/proposals/` | How would one idea work? | One file for each idea |
| `docs/DECISIONS.md` | What was decided and why? | When something is decided |
| `CHANGELOG.md` | What changed in each version? | With every version |

## Before you build something new

Fixes and small adjustments need no permission. For a new feature, a change in how something behaves or a change
in the data, write a proposal from `docs/proposals/TEMPLATE.md` and wait for the owner to approve it.
New visuals are shown as a design first and built after approval.

## Rules

- **Do not break saved data.** People have real plans stored under the current keys. A change of shape needs
  a migration in `src/js/sample.js` or `src/js/state.js`, and a test that loads old data.
- **Minimalism comes first.** The owner prefers less text and fewer controls. Do not add labels, badges,
  counters or help text without asking.
- **Colour means project.** Show state with shape or muted text, never by changing a project's colour.
- **The day symbols are the owner's own system.** Do not change them or make them automatic.
- **No runtime dependencies**, no trackers, no network calls. The web font is the only outside request.
- No interface text in the code: use `tr('key')` and add the key to every file in `src/lang`. The build stops
  if a language is missing one. Code, comments, commits and docs are English.
- Escape user text with `escapeHtml` before it goes into HTML.
- A new field in the data must also be added to `readBackup` in `files.js`, or backups will lose it.

## Known limits

- Property names in the saved data are one or two letters long. `docs/DATA.md` is the glossary.
- The scripts share one scope instead of being ES modules, so load order in `build.py` matters.
- Dragging tasks uses HTML5 drag and drop, which most touch browsers do not support.
- Drawing has been tested with a simulated pen only.
- The translations were written by an AI and have not been reviewed by native speakers.
