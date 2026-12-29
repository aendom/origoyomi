# 0001 About page

**State:** done

## Problem

Someone who opens the planner for the first time cannot tell what it is for, who made it or where the data goes.

## Idea

A quiet last line in Settings, "About Origoyomi". It opens a full page on the same paper, with one short answer to
each question: Why, What, Who, How, Where is my data, and What the name means. The foot has the version, the
license and the repository. Escape or a back link closes it.

## Effect on calm

One line in Settings. No new tab, no welcome screen.

## Effect on data

None. The text lives in `src/lang`, in the six languages.

## Alternatives

- A fifth tab: always visible for something read once.
- Only in the README: people who use the demo never see it.
- A welcome screen: in the way of the owner's daily use.

## Decision

The owner approved the place, the content and the credit, "Alejandro Treviño (AENDOM)", on 2026-12-28, and the design
the same day with these changes: week and day are written "S 12" and "D 23", the strip shows today's date, and
"Who" says that it is open source and links to aendom.com. Built in 0.12.0.
