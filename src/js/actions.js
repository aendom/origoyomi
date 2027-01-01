const commitAdder = x => {
  const v = x.value.trim(),
    d = x.dataset.add;
  if (!v) return;
  snapshot();
  const t = newTask(v, state.lp, 0, {}),
    [a, h] = d.split('@');
  moveTo(t, a[0] === 'h' ? 'd:' + a.slice(2) : a);
  if (h != null)
    t.hr = {
      [a.slice(2)]: [+h, 1],
    };
  d[0] === 'k' ? state.T.unshift(t) : state.T.push(t);
  x.value = '';
};

const scrollToWeek = () => {
  const f = () => {
    const week = document.querySelector('.wb .on')?.closest('.wm'),
      area = week?.closest('.sc');
    if (!area) return;
    week.scrollIntoView({ block: 'nearest' });
    area.scrollTop = Math.ceil(area.scrollTop / SQUARE) * SQUARE;
  };
  f();
  setTimeout(f, 340);
};

const dayOfGoal = date => ({ w: weekOfDate(date), d: weekday(date) });

const sortGoals = p => p.g.sort((a, b) => goalDate(a) - goalDate(b));

// The day offered for a new goal: the last one of the project, or today if that has passed
const lastDayOf = p =>
  dayOfGoal(new Date(Math.max(new Date(2027, p.b + 1, 0), new Date().setHours(0, 0, 0, 0))));

const openAdder = k => {
  adderKey = k;
  render();
  $('adder')?.focus();
};

const actions = {
  up: v => {
    state.depth = innerWidth <= 640 ? Math.max(0, state.depth - 1) : +v;
    if (state.depth > 3) state.depth = 3;
    render();
  },
  year: v => {
    state.y = Math.max(2027, state.y + +v);
    state.month = (state.month % 12) + yearStart();
    state.week = openWeek();
    render();
  },
  habitMonth: v => {
    state.month = +v;
    state.y = yearOfMonth(state.month);
    state.hy = 0;
    render();
  },
  habitYear: () => {
    state.hy = 1;
    render();
  },
  habitMark: (v, d) => change(() => markHabit(habitById(v), d.k)),
  habitEdit: v => {
    editingHabit = editingHabit === v ? null : v;
    render();
  },
  habitKind: (v, d) =>
    change(() => {
      const h = habitById(v);
      if (h.k === d.k) return;
      h.k = d.k;
      h.n = { day: 1, week: 3, amount: 8 }[d.k];
    }),
  habitStep: (v, d) =>
    change(() => {
      const h = habitById(v);
      h.n = Math.max(1, Math.min(h.k === 'week' ? 7 : 999, h.n + +d.n));
    }),
  habitRemove: v =>
    change(() => {
      state.H = state.H.filter(h => h.id !== v);
      editingHabit = null;
    }),
  fold: (v, d) => {
    state.fo[v] = !d.o;
    render();
  },
  today: v => {
    Object.assign(state, todayPlace(), { tab: 'time', depth: +v });
    render();
    scrollToWeek();
  },
  setPage: v => {
    const from = settingsPage;
    settingsPage = v;
    helpArea = state.tab;
    wipeAsked = restoring = null;
    note = '';
    applyLook();
    $(v ? 'set-back' : 'set-' + from).focus();
  },
  helpFor: v => {
    helpArea = v;
    applyLook();
    $('set').scrollTop = 0;
  },
  look: (v, d) => {
    settings[d.k] = d.k === 'week' ? !!v : v;
    applyLook();
    render();
  },
  month: v => {
    state.month = +v;
    state.y = yearOfMonth(state.month);
    state.depth = 1;
    render();
  },
  week: v => {
    state.week = +v;
    state.depth = Math.max(2, Math.min(3, state.depth));
    render();
    scrollToWeek();
  },
  // In the year: open another month or week in the page, or go to the one that is open
  zoomMonth: v => {
    if (state.month === +v) return actions.month(v);
    state.month = +v;
    state.week = openWeek();
    render();
  },
  zoomWeek: v => {
    if (openWeek() === +v) return actions.week(v);
    state.week = +v;
    render();
  },
  zoomDay: v => {
    if (weekOfKey(v) === openWeek()) return actions.mday(v);
    state.week = weekOfKey(v);
    render();
  },
  zoomGoal: v => {
    state.month = monthOfWeek(+v);
    state.week = +v;
    render();
  },
  openDay: v => {
    state.tab = 'time';
    state.month = Math.max(0, monthOf(dateOf(...v.split('-').map(Number))));
    state.y = yearOfMonth(state.month);
    actions.mday(v);
  },
  // Another day of the small month: the full day stays open, and the month under the pointer
  fullDayOf: v => {
    const top = document.querySelector('.fa').scrollTop;
    heldMonths = monthsBelow();
    [state.week, state.day] = v.split('-').map(Number);
    state.month = Math.max(0, monthOf(dateOf(state.week, state.day)));
    state.y = yearOfMonth(state.month);
    render();
    document.querySelector('.fa').scrollTop = top;
  },
  openYear: v => {
    state.y = Math.max(2027, +v);
    state.depth = 0;
    render();
  },
  day: v => {
    state.day = +v;
    // The full day stays open
    state.depth = Math.max(3, state.depth);
    render();
  },
  sheet: () => {
    state.depth = 4;
    render();
  },
  go: v => {
    state.week = +v;
    state.month = monthOfWeek(+v);
    state.y = yearOfMonth(state.month);
    state.depth = 2;
    state.tab = 'time';
    render();
    scrollToWeek();
  },
  plus: openAdder,
  tool: v => {
    penTool = +v;
    document
      .querySelectorAll('.tl [data-a=tool]')
      .forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    $('lv').setAttribute('fill', INK_COLORS[penTool] || 'transparent');
  },
  width: v => {
    penWidth = +v;
    document
      .querySelectorAll('.tl [data-a=width]')
      .forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  },
  inkback: undoInk,
  inksave: () => saveDrawing(),
  // The first tap asks; undo brings the drawing back
  inkclear: () => {
    if (!ink[dayKey()]?.length) return;
    if (clearAsked) setInk(dayKey(), []);
    askClear(!clearAsked);
  },
  // open -> done -> left pending (adds the next day) -> open
  state: (v, d) => {
    const t = taskById(v);
    if (t.ev) return actions.edit(v);
    change(() => {
      if (!d.k) return setStatus(t, t.st === 2 ? 0 : 2);
      const at = x => x.split('-')[0] * 7 + +x.split('-')[1],
        n = (t.s[d.k] = {
          0: 2,
          2: 1,
          1: 0,
        }[t.s[d.k]]),
        q = nextDay(d.k);
      if (n !== 1)
        for (const x in t.s)
          if (!t.s[x] && at(x) > at(d.k)) {
            delete t.s[x];
            delete t.hr?.[x];
          }
      if (n === 1 && q && !Object.keys(t.s).some(x => at(x) > at(d.k))) t.s[q] = 0;
      t.w = Math.max(...Object.keys(t.s).map(weekOfKey));
      t.m = monthOfWeek(t.w);
      t.st = n === 2 ? 2 : Object.values(t.s).some(x => x) ? 1 : 0;
    });
  },
  mday: v => {
    const [w, d] = v.split('-').map(Number);
    state.week = w;
    state.day = d;
    state.depth = 3;
    render();
    scrollToWeek();
  },
  tok: v => change(() => setStatus(taskById(v), 0)),
  // Back to its project, as when it is dragged there: the days it was planned for go, and what was done on them stays
  back: v =>
    change(() => {
      const t = taskById(v);
      schedule(t, null, null);
      t.st = 0;
      t.bk = 1;
    }),
  // Only the owner says when a goal is reached, and can think again
  reach: v =>
    change(() => {
      const { g } = goalById(v);
      if (g.ok) delete g.ok;
      else g.ok = 1;
      delete state.fo[v];
    }),
  edit: v => {
    openTaskId = v;
    renderDialog();
    if (!$('dlg').open) $('dlg').showModal();
  },
  close: () => $('dlg').close(),
  about: () => {
    $('about').innerHTML = aboutHtml();
    $('about').showModal();
    $('about').scrollTop = 0;
  },
  aboutClose: () => $('about').close(),
  dt: () => {
    const i = openTaskId;
    $('dlg').close();
    change(() => removeTask(i));
  },
  cyc: () => {
    const o = [...projectNodes().map(p => p.id), ''];
    state.lp = o[(o.indexOf(state.lp) + 1) % o.length];
    render();
  },
  ok: (v, d) => change(() => (nodeById(v).ok = d.d === '1')),
  tomap: () => {
    const e = $('log'),
      a = e.selectionStart,
      b = e.selectionEnd,
      x =
        (a < b
          ? e.value.slice(a, b)
          : e.value.slice(e.value.lastIndexOf('\n', a - 1) + 1).split('\n')[0]
        ).trim() || e.value.trim().split('\n').pop();
    if (!x) return e.focus();
    change(() => {
      addNode('idea', x.slice(0, 90));
      state.tab = 'map';
      mapMode = null;
    });
    if (mapView.auto) fitMap();
  },
  newp: () => {
    state.tab = 'proj';
    change(() => {
      const n = addNode('project', tr('newProject'));
      state.sel = null;
      return n;
    });
    const p = $('t-' + editingProject);
    p?.focus();
    p?.select();
  },
  edp: v => {
    editingProject = editingProject === v ? null : v;
    taskAdderId = null;
    render();
  },
  daysOf: v => {
    picking.month = +v;
    showDays();
  },
  dayPicked: v => choseDay(new Date(2027, picking.month, +v)),
  weekPicked: v => choseDay(+v, 'w'),
  monthPicked: v => choseDay(+v, 'm'),
  noDay: () => choseDay(null, ''),
  taskDay: v => {
    const { scale, at } = taskDate(taskById(v)),
      [w, d] = scale === 'd' ? at.split('-').map(Number) : [],
      value = scale === 'd' ? dateOf(w, d) : at;
    const done = (to, by) =>
      change(() => {
        const t = taskById(v),
          waits = t.bk,
          hour = scale === 'd' && t.hr?.[at];
        if (by === 'w' || by === 'm') moveTo(t, by + ':' + to);
        else if (!to) {
          schedule(t, null, null);
          if (waits) t.bk = 1;
        } else {
          const k = keyOfDate(to);
          moveTo(t, 'd:' + k);
          // On another day, at the same hour
          if (hour && !t.hr?.[k]) (t.hr ??= {})[k] = hour;
        }
      });
    pickDay($('e-date'), value, done, scale || '');
  },
  goalDay: v => {
    const o = goalById(v);
    pickDay($('gw-' + v), goalDate(o?.g || newGoalDay), date => {
      if (o)
        return change(() => {
          Object.assign(goalById(v).g, dayOfGoal(date));
          sortGoals(goalById(v).p);
        });
      newGoalDay = dayOfGoal(date);
      $('gw-new').textContent = goalDayText(newGoalDay);
    });
  },
  setc: (v, d) => change(() => (nodeById(v).c = +d.c)),
  step: v => {
    taskAdderId = taskAdderId === v ? null : v;
    if (projectById(v)) newGoalDay = lastDayOf(projectById(v));
    render();
    $('gs')?.focus();
  },
  open: v => {
    state.open[v] = state.open[v] ? 0 : 1;
    editingProject = taskAdderId = null;
    render();
  },
  span: (v, d) =>
    change(() => {
      const p = nodeById(v),
        m = +d.m;
      if (m < p.a || (m <= p.b && m - p.a < p.b - m)) p.a = m;
      else p.b = m;
    }),
  dg: (v, d) =>
    change(() => {
      const [g] = nodeById(v).g.splice(+d.i, 1);
      state.T.forEach(t => {
        if (t.g === g.id) delete t.g;
      });
    }),
  dp: v => change(() => removeNode(v)),
  flt: v => {
    state.flt = state.flt === v ? '' : v;
    if (state.flt) state.lp = v === GENERAL ? '' : v;
    render();
  },
  adv: v =>
    change(() => {
      const t = taskById(v);
      setStatus(t, (t.st + 1) % 3);
    }),
  dir: (v, d) =>
    change(() => {
      const n = nodeById(v);
      n.d = n.d === +d.d ? null : +d.d;
      mapMode = null;
    }),
  sign: v =>
    change(() => {
      const l = state.L[v];
      l[2] = l[2] === 0 ? 1 : l[2] === 1 ? -1 : 0;
    }),
  link: () => {
    mapMode = 'link';
    renderMap();
  },
  cancel: () => {
    mapMode = null;
    renderMap();
  },
  again: spark,
  bridge,
  del: removeSelected,
  // A click on a project, anywhere, opens it: its goals and the kanban with its tasks only. The others close.
  see: v => {
    const p = nodeById(v);
    state.open = { [v]: 1 };
    state.flt = state.lp = v;
    state.tab = 'proj';
    // The list shows one year: the one at hand if the project is in it
    const y = Math.max(yearOfMonth(p.a), Math.min(yearOfMonth(p.b), state.y));
    state.month += (y - state.y) * 12;
    state.y = y;
    editingProject = null;
    render();
    $('o-' + v)?.scrollIntoView({
      block: 'nearest',
    });
  },
  send: () =>
    change(() => {
      const n = nodeById(state.sel);
      state.T.unshift(
        newTask(
          n.t,
          state.L.filter(l => l.includes(n.id))
            .flat()
            .find(i => projectById(i)) || '',
          0,
          {
            n: n.id,
          },
        ),
      );
    }),
  paper: v => {
    settings.paper = v;
    applyLook();
    $('l-' + v)?.focus();
  },
  pal: v => {
    settings.pal = v;
    applyLook();
    $('l-' + v)?.focus();
  },
  light: v => {
    settings.dark = v === '1';
    applyLook();
    $('l-d' + v)?.focus();
  },
  empty: () => askFirst('empty') && replaceAll(emptyData()),
  reset: () => askFirst('reset') && replaceAll(sampleIn(language)),
  backup: () => saveBackup(),
  restore: () => (restoring ? askFirst('restore') && replaceAll(restoring.state, restoring) : chooseBackup()),
  ics: () => saveCalendar(),
};

// The first tap turns the button into a question; the second one goes ahead
const askFirst = kind => {
  if (wipeAsked === kind) return true;
  wipeAsked = kind;
  note = '';
  applyLook();
  $('w-' + kind)?.focus();
  return false;
};

// Replace the whole planner. Undo brings back the data and the drawings, but not the look.
const replaceAll = (next, { ink: nextInk = {}, look } = {}) => {
  wipeAsked = restoring = null;
  note = '';
  const { tab } = state;
  snapshot();
  wipedInk = { before: undoStack.at(-1), ink };
  ink = nextInk;
  inkUndo = [];
  state = next;
  state.tab = tab;
  if (look) Object.assign(settings, look);
  mapMode = null;
  mapView.auto = true;
  addSampleDrawing();
  saveAllInk();
  settingsOpen = false;
  applyLook();
  render();
  fitMap();
};

const setLanguage = l => {
  if (!LANGS[l]) return;
  if (isSample(state, language)) translateSample(state, language, l);
  language = settings.lang = l;
  translatePage();
  applyLook();
  render();
  $('lng')?.focus();
};
