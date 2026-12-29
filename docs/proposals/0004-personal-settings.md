# 0004 Settings for the date and the name

**State:** done

## Problem

People read dates in different orders, and not everyone wants the same things on screen. The owner wants the planner
to stay minimal and still be personal.

## Idea

One line in Settings, "Date and name", opens a second page of the same panel with a live preview.

- **Date:** folded strip, text, large day, or hidden.
- **Order:** year first (default), day first, or month first. Showing the week is optional.
- **Name:** at the foot (default), on the spine, in the bar, or hidden.

The order applies to every written date in the planner, not only to the strip. The weekday follows the language.

## Effect on calm

Nothing new on screen for someone who never opens it. To keep it that way:

1. The default must be good enough to need no settings.
2. A setting changes how something looks or reads, never how the planner works.
3. Offer a few finished choices, not free controls.
4. Every choice must work in the ten palettes, in light and dark, in six languages and on a phone.

On phones the layout does not change: only the order and the week apply.

## Effect on data

A few fields in the look settings, and in backups.

## Alternatives

- One fixed design: simplest, but wrong for people who read month first.
- Free placement by dragging: too many broken combinations.

## Decision

On 2026-12-28 the owner asked for the settings to be built so that he can judge them; some may be removed. Built in 0.13.0.
