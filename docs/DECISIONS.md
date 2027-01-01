# Decisions

What has been decided and why, so that it is not discussed again without something new. What comes next is in [ROADMAP.md](ROADMAP.md).

- **Everything visible at once.** Other calendars show a year, a month or a week. This one keeps the wider
  views beside the narrower one. It is the main reason the app exists.
- **The bands of the year show projects only.** Tasks begin in the month, as dots, and have names from the week on.
- **A colour never appears without its name nearby.** In the narrow year the name goes inside the bar, as in the full
  year. A separate legend and the name on every task were designed and refused: one sends the eyes away, the other
  repeats itself.
- **One square for everything.** Rows, columns and paper share a 20 px square, as in a Hobonichi. A 24 px square was
  designed and refused because the month no longer fits a screen, and so was paper only behind notes and drawings
  because the planner stops feeling like a notebook.
- **Today is coloured, the chosen day is ink.** Today wins when both are the same day, which is how the planner opens.
  Ink for today with an outline for the chosen day was refused. The box along the whole row is a choice, for people who
  need more help to find the day.
- **Today is in colour at every scale**, not only in the day: a filled box for its month, week and day, and the headings of
  the columns that hold it. Away from today, its month stays marked in the year, which shows the way back.
- **What opens and what closes the full day share one place.** On the other side of the page it was looked for and not found.
- **Ink covers the whole edge or only the name.** On the spine and in the bar it covers the edge, like the cover of a
  notebook. At the foot a whole band was refused: there it is a label.
- **Weekends are shaded, not patterned.** Diagonal lines compete with the text and fine dots mix with dotted paper.
- **The full day has one job for each column:** hours, writing, drawing. One sheet for text and drawing was refused because
  it was not clear where to do each thing, and a fold that hides tasks and notes because they must always be seen.
- **The date of the full day stands in the first row**, written like the headings of the columns, folded or with
  its number in a box, so that hours, tasks and drawing start together. Three large folds and the seven days of the week
  beside it were refused. Its look is chosen in the settings, not by clicking on it: a click on a date always takes you somewhere.
- **Settings answer one question for each page:** how the planner looks (Appearance) and how days look (Dates).
- **One general kanban.** Each card carries its project's colour.
- **Tasks can wait inside a project.** They reach the kanban only when sent there.
- **Status by shape, not colour.** Colour already identifies the project.
- **Pending days are marked by hand.** Marking ⊙ is a choice, so nothing rolls over by itself.
- **Possibilities live on the map.** They affect ideas and projects instead of having their own section.
- **Calendars receive a copy.** The `.ics` file has tasks with an hour and goals as whole-day events. Other tasks
  stay out, and the kanban, map and drawings have no place in a calendar.
- **The name is Origoyomi,** after 折暦, the folded calendars of old Japan, because the year unfolds into months,
  weeks and days. It does not use the Hobonichi name, a registered trademark.
- **MIT license, public repository.**
- **The example belongs to an invented person,** Mika, a programmer. It must not show the owner's own projects, in the app or
  in the README.
- **The example follows the language; a person's own text is never translated.**
- **Plain web page first.** Works on Windows and Android with no installation.
- **Habits show one scale at a time,** month or year, large and calm. A version with every scale in one row was
  designed and set aside. There are no streaks, trophies or reminders.
- **The date matters more than the name.** The date is always in view as a folded strip; the name is small, at the
  foot, like a signature. The strip already makes the planner recognisable.
- **Minimal by default, personal by choice.** The default needs no settings. A setting changes how something looks or
  reads, never how it works; it offers a few finished choices, and every one works in all palettes, languages and sizes.
- **It opens on a cover** (2026-12-30; before, it opened on today). The owner's question on opening is "what do I have?":
  someone who remembers nothing should see it all at once, from the largest to the smallest. The cover is a page of
  information, not a decoration, and opening on today stays as a setting.
- **The cover answers "what", the year answers "when".** The year opens into a month and a week, so the two do not repeat
  each other. Other covers and years that were drawn are kept in the design file. The owner is
  trying these first and may change them.
- **AM and PM only where each half of the day starts.** On every number they were noise. The sun and the moon are offered too,
  but someone new would have to guess them, so 24 hours stays as the first choice.
- **AM and PM are capitals,** as the owner prefers.
- **Pencil, copy and bin, and nothing else.** Moving to the next day was drawn and left out, because the symbol of what is left
  pending already does it. Deleting uses the bin of the rest of the planner and not an X, which in the day means achieved.
- **The pencil changes the name, and the name opens the task.** Writing straight on the name was drawn too, with the details
  behind an icon, but it would have changed what a click does everywhere else.
- **Two small months, not three.** The owner's rule: near the end of a month the next one matters, and near its start the one
  before. They go in order, so nothing moves when a month ends; the change falls on the 16th. Three months, as in Franklin
  planners, took room from the notes. One month stays as a setting.
- **The small month stands below the hours,** where the full day was empty. Its week is lit softly, so that the day stays the
  strongest mark: a week in full red was drawn and refused.
- **The logo appears on the cover,** in the middle and only there, in the place of the name at the foot.
- **Weeks are divided in the year,** with the short name where each one starts. The full name, the name in the middle and only
  the line were drawn too; the short one at the left weighs the least and still says which week a day is in.
- **In the year, the first click on a month looks and the second one goes.**
- **A project opens its project** (2027-01-01). For one version, a click on a band reached the month under it, because someone
  new expected the calendar. The owner found it simpler that a project is always a project and a month always a month, and now
  it arrives with the kanban of that project only.
- **Project, goal, task** (2027-01-01). A project lasts months, a goal is a result with a day, and tasks are the steps to it.
  Only tasks go to the kanban: sending a goal there made a task with its name, which nobody understood.
- **The owner closes a goal.** It used to close with its last task, but more tasks may come up.
- **General is not a project.** It holds tasks without one, and it is called so because nobody should have to sort everything.
  A goal called General in each project was considered: it would be a goal that is never reached.
- **The way back is in both places,** the card and the list, because it is the same act seen from two sides.
- **A goal has a day, chosen in a month with arrows.** Twelve months at once were drawn too, for goals far away; the owner
  preferred the simpler one.
- **Help is one line of the settings,** near the end and without an icon, as the owner prefers it discreet. An icon in the bar, the
  foot and beside the name of each area were drawn and left out. It opens at the side, because a symbol is easier to learn
  next to one's own projects than on a page of its own.
- **What is touched is what is chosen.** The date of a task was a list of months, one of weeks and one of days, and nobody knows
  a week by its number. One small month holds the three scales.
- **A goal goes first on its day,** because missing it costs more than missing a task.
- **Three lines move a project, open or closed** (2027-01-01). Only on closed projects, people would have to close one to find
  out. At the left they stood apart from the other icons, without an icon nobody would find it, and six dots were lost on the
  dotted papers.
- **One app icon, red.** Letting people choose it was considered and refused: one icon is easier to recognise.
- **Settings are short pages.** The first page keeps what is used once or must be easy to find: title, language,
  what it opens on, and About. The rest goes in pages of its own, one level deep.
- **About lives in the settings,** not in a tab, because it is read once.
- **Language is offered in six versions,** Japanese included because the idea comes from Japanese planners.
- **The browser holds the data for now,** with a backup file to move it. Google Calendar cannot be the store: it
  only understands events.
