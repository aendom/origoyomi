# 0006 Tutorial

**State:** done

## Problem

The planner explains itself little on purpose. A new person cannot know what the day symbols mean, or that a task in a
project, a card in the kanban and a line in a day are the same task.

## Idea

A line in Settings, "How it works", opens a full page like About. Four sheets, one for each area: Calendar (with the
cover), Projects, Map and Habits. Each sheet is mostly a drawing with very few words, in the manner of the folded instruction sheets
that come with Japanese products: numbered steps, one gesture in each, and the planner's own symbols.

1. **Calendar:** the year unfolds into month, week and day; the three day symbols and what one more tap does.
2. **Projects:** one task followed through its life: project, kanban, day, done.
3. **Map:** an idea, a link, a possibility and what it affects.
4. **Habits:** a tap on a day, and how days in a row become a band.

The folded strip works as the index: four folds, one for each area.

## Effect on calm

One line in Settings. It never opens by itself. An empty planner could show one quiet link to it.

## Effect on data

None. The words live in `src/lang`; the drawings use the same icons and colours as the planner, so they follow the
palette and do not go out of date when an icon changes.

## Alternatives

- Tips over the real screen: they interrupt, and break when the screen changes.
- A video: cannot be translated or recoloured, and gets old.

## Decision

Done in 0.28.0, in another form. The owner saw a full page and a panel at the side, and understood the panel better: a symbol
is read next to the real screen. It is called Help, is one line near the end of the settings, and opens on the area at hand.
