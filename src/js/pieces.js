// --- pieces
let adderKey = null,
  adderColumn = null,
  renderingColumn = null,
  rendering = false,
  redrawPending = false,
  pointerIsDown = false;

const adderHtml = (key, p = '') =>
  adderKey !== key || (renderingColumn && adderColumn && renderingColumn !== adderColumn)
    ? ''
    : `<div class="ad" style="${colorVar(projectById(state.lp))}${p}"><button data-a="cyc" aria-label="${tr('projectChange', { x: escapeHtml(projectById(state.lp)?.t || tr('none')) })}" title="${escapeHtml(projectById(state.lp)?.t || tr('noProject'))}"></button><input id="adder" data-add="${key}" aria-label="${tr('writeTask')}" autocomplete="off"></div>`;

const addButton = (key, t) =>
  `<button class="ib hv" data-a="plus" data-v="${key}" aria-label="${t}" title="${t}">${ICONS.plus}</button>`;

const columnIcon = s => (s === 1 ? HALF_ICON : statusIcon(s));

const HALF_ICON = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 3a7 7 0 010 14z" fill="currentColor"/></svg>`;

const taskRow = (t, k) => {
  const s = k ? t.s[k] : t.st === 2 ? 2 : 0;
  return `<button class="cr" data-a="state" data-v="${t.id}" data-k="${k || ''}" aria-label="${t.ev ? tr('event') : tr('dayStates')[s]}" title="${t.ev ? tr('event') : tr('dayStates')[s]}">${statusIcon(s, t.ev)}</button><button class="tx" data-a="edit" data-v="${t.id}" ${nameOf('task', t.id)}>${escapeHtml(t.t)}</button>`;
};

const nextDay = k => {
  const [w, d] = k.split('-').map(Number);
  return d < 6 ? w + '-' + (d + 1) : w + 1 + '-0';
};

const taskLine = (t, k) =>
  `<div class="tk hh ${(k ? t.s[k] : t.st) === 2 ? 'dn' : ''}" style="${colorVar(projectById(t.r))}" draggable="true" data-tk="${t.id}">${taskRow(t, k)}</div>`;

const taskFlat = t =>
  `<div class="tk ${t.st === 2 ? 'dn' : ''}" style="${colorVar(projectById(t.r))}" draggable="true" data-tk="${t.id}" title="${escapeHtml(projectById(t.r)?.t || '')}"><i></i><button class="tx" data-a="edit" data-v="${t.id}" ${nameOf('task', t.id)}>${escapeHtml(t.t)}</button></div>`;

// Status by shape: a goal is empty at 0, half at 1 once a task has been started, and full at 2, which only its owner
// decides. A project is finished when all of it is.
const goalStatus = g => (g.ok ? 2 : state.T.some(t => t.g === g.id && !t.ev && t.st) ? 1 : 0);

const projectDone = p => {
  const X = state.T.filter(t => t.r === p.id && !t.ev);
  return X.length + p.g.length > 0 && X.every(t => t.st === 2) && p.g.every(g => goalStatus(g) === 2);
};

const yearNav = () =>
  `<span class="yn"><button data-a="year" data-v="-1" aria-label="${tr('prevYear')}" ${state.y < 2028 ? 'disabled' : ''}>‹</button>${state.y}<button data-a="year" data-v="1" aria-label="${tr('nextYear')}">›</button></span>`;

// A goal on its day. As in the projects, its diamond says that it is reached; its name opens its project.
const goalLine = o =>
  `<div class="tk go ${o.g.ok ? 'dn' : ''}" data-of="${o.p.id}" style="${colorVar(o.p)}"><button class="gb" data-a="reach" data-v="${o.g.id}" aria-pressed="${!!o.g.ok}" aria-label="${tr(o.g.ok ? 'goalReopen' : 'goalReach')}: ${escapeHtml(o.g.t)}" title="${tr(o.g.ok ? 'goalReopen' : 'goalReach')}"><i class="q${goalStatus(o.g)}"></i></button><button class="b" data-a="see" data-v="${o.p.id}" title="${tr('goalOf', { x: escapeHtml(o.p.t) })}">${escapeHtml(o.g.t)}</button></div>`;

// The goals of a day go before its tasks
const goalsOn = k => goalsWhere(g => keyOfDate(goalDate(g)) === k);

const goalLines = k => goalsOn(k).map(goalLine).join('');

// In the order of the projects, and last what belongs to none
const byProject = (a, b) => {
  const place = t => projectNodes().findIndex(p => p.id === t.r) >>> 0;
  return place(a) - place(b);
};
