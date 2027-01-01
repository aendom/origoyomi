// The three lines at the end of a row change its place in the list. They work with a mouse, a finger or a pen, and with the
// arrow keys. To give them to something new, add `moveButton` to its row and, in ORDERED, how to find its rows and its list.
const ORDERED = {
  project: { row: '.pj:not(.gen)', list: () => state.N, mine: n => n.k === 'project' },
};

const moveButton = (kind, item) =>
  ORDERED[kind].list().filter(ORDERED[kind].mine).length < 2
    ? ''
    : `<button class="ib hv mv" id="mv-${item.id}" data-mv="${kind}:${item.id}" aria-label="${tr('move')}: ${escapeHtml(item.t)}" aria-keyshortcuts="ArrowUp ArrowDown" title="${tr('move')}">${ICONS.move}</button>`;

// Puts an item in a place among its own kind. What else lives in the same list keeps its order.
function placeAt(kind, id, place) {
  const { list, mine } = ORDERED[kind],
    all = list(),
    own = all.filter(mine),
    from = own.findIndex(n => n.id === id),
    to = Math.max(0, Math.min(own.length - 1, place));
  if (from < 0 || from === to) return;
  change(() => {
    const [item] = all.splice(all.indexOf(own[from]), 1);
    all.splice(all.indexOf(own[to]) + (to > from ? 1 : 0), 0, item);
  });
}

let moving = null;

const scrollerOf = el => {
  for (let e = el.parentElement; e; e = e.parentElement)
    if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e;
  return null;
};

function liftRow() {
  const r = moving.row.getBoundingClientRect(),
    head = moving.row.firstElementChild,
    lifted = document.createElement('div'),
    mark = document.createElement('div');
  lifted.className = 'lifted';
  lifted.style.cssText = `${moving.row.getAttribute('style')};left:${r.left}px;width:${r.width}px`;
  lifted.innerHTML = head.outerHTML.replace(/ id="[^"]*"/g, '');
  lifted.setAttribute('aria-hidden', 'true');
  mark.className = 'lands';
  mark.style.cssText = `left:${r.left}px;width:${r.width}px`;
  document.body.append(lifted, mark);
  document.body.classList.add('moving');
  moving.row.classList.add('leaving');
  Object.assign(moving, { lifted, mark, grip: moving.y - head.getBoundingClientRect().top });
  followPointer();
}

// Runs on every frame while a row is in the air, so that the list also scrolls with the pointer still at its edge
function followPointer() {
  if (!moving?.lifted) return;
  const { rows, row, y, scroller } = moving,
    from = rows.indexOf(row),
    boxes = rows.map(e => e.getBoundingClientRect()),
    others = boxes.filter((_, i) => i !== from),
    view = scroller?.getBoundingClientRect() || { top: 0, bottom: innerHeight },
    top = Math.max(0, view.top),
    bottom = Math.min(innerHeight, view.bottom);
  moving.place = others.filter(b => (b.top + b.bottom) / 2 < y).length;
  const line = moving.place < others.length ? others[moving.place].top : others.at(-1).bottom;
  moving.lifted.style.top = y - moving.grip + 'px';
  moving.mark.style.top = Math.max(top, Math.min(bottom - 3, line - 1)) + 'px';
  moving.mark.hidden = moving.place === from;
  if (scroller) scroller.scrollTop += y < top + 30 ? -8 : y > bottom - 30 ? 8 : 0;
  requestAnimationFrame(followPointer);
}

function dropRow(keep) {
  if (!moving) return;
  const { kind, id, lifted, mark, row, place } = moving;
  moving = null;
  if (!lifted) return;
  lifted.remove();
  mark.remove();
  row.classList.remove('leaving');
  document.body.classList.remove('moving');
  if (keep) placeAt(kind, id, place);
}

document.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-mv]');
  if (!b || e.button || moving) return;
  const [kind, id] = b.dataset.mv.split(':'),
    row = b.closest(ORDERED[kind].row);
  moving = {
    ...{ kind, id, row, y: e.clientY, y0: e.clientY, pointer: e.pointerId },
    rows: [...row.parentElement.querySelectorAll(ORDERED[kind].row)],
    scroller: scrollerOf(row),
  };
  b.setPointerCapture(e.pointerId);
});

document.addEventListener('pointermove', e => {
  if (!moving || e.pointerId !== moving.pointer) return;
  moving.y = e.clientY;
  if (!moving.lifted && Math.abs(moving.y - moving.y0) > 4) liftRow();
});

document.addEventListener('pointerup', e => e.pointerId === moving?.pointer && dropRow(true));
document.addEventListener('pointercancel', e => e.pointerId === moving?.pointer && dropRow(false));

document.addEventListener(
  'keydown',
  e => {
    if (moving) {
      // Nothing else happens with a row in the air, and Escape leaves it where it was
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') dropRow(false);
      return;
    }
    const b = e.target.closest?.('[data-mv]'),
      step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!b || !step) return;
    e.preventDefault();
    const [kind, id] = b.dataset.mv.split(':'),
      { list, mine } = ORDERED[kind],
      place = list()
        .filter(mine)
        .findIndex(n => n.id === id);
    placeAt(kind, id, place + step);
    $('mv-' + id)?.focus();
    $('mv-' + id)?.scrollIntoView({ block: 'nearest' });
  },
  true,
);
