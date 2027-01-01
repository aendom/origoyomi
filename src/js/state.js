function migrate(o) {
  if (o.v === 2) return o;
  const base = sampleData(),
    ids = new Set([...base.N.map(n => n.id)]);
  if (o.N.every(n => ids.has(n.id)) && o.T.length === 5 && o.N.length === base.N.length) return base;
  o.N.forEach(n => {
    if (n.k === 'premise') n.k = 'maybe';
  });
  o.T = o.T.map(t => {
    const k = Object.keys(t.s).sort(
        (a, b) => a.split('-')[0] - b.split('-')[0] || a.split('-')[1] - b.split('-')[1],
      ),
      v = k.map(i => t.s[i]),
      ev = v.includes(3);
    const s = {};
    k.forEach(i => (s[i] = t.s[i] === 3 ? 0 : t.s[i]));
    return newTask(t.t, t.r || '', v.includes(2) ? 2 : v.includes(1) ? 1 : 0, {
      w: k.length ? +k[k.length - 1].split('-')[0] : null,
      s,
      ...(ev
        ? {
            ev: 1,
          }
        : {}),
    });
  });
  const p = o.N.find(n => n.k === 'project');
  return {
    ...o,
    v: 2,
    tab: 'time',
    depth: Math.min(o.depth, 2),
    day: 0,
    J: {},
    flt: '',
    lp: p ? p.id : '',
    open: p
      ? {
          [p.id]: 1,
        }
      : {},
  };
}

let state,
  undoStack = [],
  mapMode = null,
  sparkPair = null,
  mapView = {
    x: 0,
    y: 0,
    z: 1,
    auto: true,
  },
  openTaskId = null;

try {
  state = JSON.parse(localStorage.agenda27);
} catch {}

// The example has its own place in March; a planner that has been opened before starts on today
const openedBefore = !!state?.N;

try {
  state = state?.N ? normalize(migrate(state)) : sampleIn(lang());
} catch {
  state = sampleIn(lang());
}

state.sel = null;

state.depth = Math.min(4, state.depth | 0);

state.y = state.y || 2027;

state.fo = state.fo || {};

// Planners from before there were habits: the example gets example habits, a real one starts with none
if (!Array.isArray(state.H))
  state.H = isSample(state, lang())
    ? translateSample({ N: [], T: [], J: {}, H: sampleHabits() }, 'es', lang()).H
    : [];

if (!state.v5) {
  state.v5 = 1;
  state.tab =
    {
      ideas: 'proj',
    }[state.tab] || state.tab;
  for (const t of state.T)
    if (t.t === 'Llamada con productor 10 am' && t.s['12-0'] != null && !t.hr)
      t.hr = {
        '12-0': [10, 1],
      };
}

// True while this tab only repeats what another tab has saved
let following = false;

const save = () => {
  if (following) return;
  try {
    localStorage.agenda27 = JSON.stringify(state);
  } catch {}
};

// What was touched last, so that Ctrl+Z in the full day knows whether to undo a stroke or a change
let lastTouched = 'plan';

const snapshot = () => {
  lastTouched = 'plan';
  undoStack.push(JSON.stringify(state));
  if (undoStack.length > 60) undoStack.shift();
};

const change = f => {
  snapshot();
  f();
  render();
};

// Where the calendar stands today. The first day it can show is 28 December 2026.
const todayPlace = () => {
  const n = new Date(Math.max(Date.now(), dateOf(0))),
    m = Math.max(0, monthOf(n));
  return { y: yearOfMonth(m), month: m, week: weekOfDate(n), day: (n.getDay() + 6) % 7 };
};

// A planner with nothing in it, opened on today
const emptyData = () => {
  return {
    ...{ v: 2, v5: 1, vg: 1, tab: 'time', depth: 0, sel: null, lp: '', flt: '', open: {}, fo: {} },
    ...todayPlace(),
    ...{ N: [], L: [], T: [], F: {}, J: {}, H: [] },
  };
};

const nodeById = i => state.N.find(n => n.id === i);

const taskById = i => state.T.find(t => t.id === i);

const projectNodes = () => state.N.filter(n => n.k === 'project');

const projectById = i => {
  const n = nodeById(i);
  return n?.k === 'project' ? n : null;
};

const colorVar = n => (n ? `--c:var(--p${n.c % 6})` : '');

// "23 mar" in the current language, or "mar 23" for those who write the month first
const dayMonth = d => {
  const m = tr('monthsShort')[d.getMonth()];
  return tr(settings.order === 'mdy' ? 'monthDay' : 'dayMonth', {
    n: d.getDate(),
    m: LOWER_MONTHS.includes(lang()) ? m.toLowerCase() : m,
  });
};

const weekRange = w => {
  const a = dateOf(w),
    b = dateOf(w, 6);
  return tr('range', {
    a: a.getMonth() === b.getMonth() ? a.getDate() : dayMonth(a),
    b: a.getMonth() === b.getMonth() ? b.getDate() : dayMonth(b),
  });
};

const weekOfKey = k => +k.split('-')[0];

const goalsWhere = f =>
  projectNodes().flatMap(p =>
    p.g
      .filter(g => f(g.w))
      .map(g => ({
        p,
        g,
      })),
  );

const statusIcon = (s, ev) =>
  `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${ev ? '' : '<circle cx="10" cy="10" r="7"/>'}${s === 1 && !ev ? '<circle cx="10" cy="10" r="2" fill="currentColor"/>' : ''}${s === 2 || ev ? '<path d="M4 4l12 12M16 4L4 16"/>' : ''}</svg>`;
