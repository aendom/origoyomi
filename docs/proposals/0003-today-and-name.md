# 0003 Today's date and the name on screen

**State:** done

## Problem

The planner does not say what day it is unless the current week is open, and its name appears only on the About page.

## Idea

Show today as year, month, week and day between the title and the settings icon, on every tab. Each part opens that
scale at today. Show the name, Origoyomi 折暦, once; it opens the About page. Four designs are waiting for review:

- **A.** Name at the start of the bar, date as text.
- **B.** A small seal with 折暦, date as a folded strip like the one on the About page.
- **C.** Name at the foot of the page, date with a large day number.
- **D.** Name and date on a vertical spine at the left.

## Effect on calm

The bar gets fuller. On phones A and B need a second row of 44 px, C uses the empty side of the year and D a bar at
the foot.

## Effect on data

None.

## Alternatives

- Only the date, with the name left on the About page.

## Decision

On 2026-12-28 the owner approved the folded strip with the weekday and the name small at the foot. Built in 0.13.0.
