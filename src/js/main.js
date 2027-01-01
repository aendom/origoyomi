for (const [i, n] of Object.entries({
  undo: 'undo',
  gear: 'gear',
  addn: 'plus',
  addt: 'text',
  spark: 'spark',
  loose: 'loose',
  fit: 'fit',
}))
  $(i).innerHTML = ICONS[n];

// It opens on the cover or, by choice, on today with its week, month and year. Reloading the page keeps the place.
const openOnToday = () => {
  try {
    if (sessionStorage.agendaOpen) return;
    sessionStorage.agendaOpen = 1;
  } catch {}
  if (openedBefore)
    Object.assign(state, todayPlace(), {
      tab: settings.opens === 'cover' ? 'cover' : 'time',
      depth: 3,
    });
};

openOnToday();

translatePage();

applyLook();

render();

if (state.tab === 'time') scrollToWeek();

new MutationObserver(() => settings.dark == null && applyLook()).observe(root, {
  attributes: true,
  attributeFilter: ['data-theme'],
});

darkQuery.addEventListener('change', () => settings.dark == null && applyLook());

// A planner left open overnight moves on to the new day, unless another date was on screen
let shownDay = new Date().toDateString(),
  shownPlace = todayPlace();

setInterval(() => {
  if (shownDay === new Date().toDateString()) return;
  shownDay = new Date().toDateString();
  const next = todayPlace(),
    onToday = ['month', 'week', 'day'].every(k => state[k] === shownPlace[k]);
  if (onToday) Object.assign(state, next);
  shownPlace = next;
  showToday();
  render();
}, 30000);

// The same planner in two tabs: take what the other one saved, and keep the place of this one.
// Without this, an old tab would save its old data over the new.
addEventListener('storage', e => {
  if (e.key !== 'agenda27' || !e.newValue) return;
  try {
    const { tab, depth, y, month, week, day } = state,
      theirs = JSON.parse(e.newValue);
    if (!theirs?.N) return;
    state = { ...normalize(theirs), tab, depth, y, month, week, day, sel: null };
    undoStack.length = 0;
    following = true;
    render();
  } finally {
    following = false;
  }
});

const ro = new ResizeObserver(() => {
  if (mapView.auto) fitMap();
});

ro.observe(mapCanvas);

new ResizeObserver(fitPaper).observe(document.querySelector('main'));

let lastSize = innerWidth + 'x' + innerHeight;

addEventListener('resize', () => {
  const n = innerWidth + 'x' + innerHeight;
  if (state.tab === 'time' && n !== lastSize && !stroke) {
    lastSize = n;
    render();
  }
});
