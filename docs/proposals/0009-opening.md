# 0009 What the planner shows when it opens

**State:** done, and changed two days later by [0010](0010-cover-and-year.md): the planner now opens on a cover, and opening on
today is a setting.

## Problem

The planner opens where it was left: any tab, and the calendar with one to four columns. The owner finds it confusing,
because the first screen is different each time.

## Idea

A new visit opens on today: the calendar with the day beside its week, month and year.

- Reloading the page keeps the place.
- Left open overnight, it moves on to the new day if it was showing today. Any other date stays.
- The example keeps its own place in March the first time, because that is where its content is.

## Effect on calm

The same first screen every day. No cover, no animation.

## Effect on data

None. A mark in `sessionStorage` tells a reload from a new visit.

## Alternatives

- Always the whole year: predictable, but today is one more tap away.
- Where it was left: keeps the place, but the week on screen gets old.
- The logo unfolding once a day: considered and set aside by the owner, because it adds nothing for the person.
- A cover with the four areas every time: one more click each day for the same result.

## Decision

On 2026-12-28 the owner chose to open with the day open on today, after thinking through the other ways. He also asked
for the name in capitals on the About page, as in the logo; the wide logo is not used there. Built in 0.17.0. A cover for
an empty planner is left for the [tutorial](0006-tutorial.md).
