// --- what can be done with a thing where it is written: change its name, copy it, delete it
// One set of icons for the whole planner, beside the name under the pointer. F2 is the pencil of the keyboard.
// To give them to something new: put nameOf('kind', id) on the element that holds only the name, inside a row that
// matches NAMED_ROW, and say in KINDS how to do each thing. What a kind does not have is not shown.
// They never take the place of the click on the name, which opens the thing.
const NAMED_ROW = '.tk, .pk, .cd';

const nameOf = (kind, id) => `data-name="${kind}:${id}"`;

// A copy is new work: not done, on the day it was copied from and, if it had an hour, right after it
function copyTask(id, day) {
  const t = taskById(id),
    k = day || lastDay(t),
    c = { ...structuredClone(t), id: newId(), st: t.st === 2 ? 0 : t.st, s: {} };
  delete c.hr;
  if (k) {
    const [h, long] = t.hr?.[k] || [],
      // The day runs from 5 to 5
      fits = ((h + 19) % 24) + 2 * long <= 24;
    c.s[k] = 0;
    c.w = weekOfKey(k);
    c.m = monthOfWeek(c.w);
    if (h != null) c.hr = { [k]: [fits ? (h + long) % 24 : h, long] };
  }
  state.T.splice(state.T.indexOf(t) + 1, 0, c);
}

const removeTask = id => (state.T = state.T.filter(t => t.id !== id));

const KINDS = {
  task: { rename: (id, name) => (taskById(id).t = name), copy: copyTask, remove: removeTask },
};

const TOOL_WIDTH = 24;

const tools = document.createElement('div');
tools.id = 'tools';
tools.hidden = true;
tools.innerHTML = [
  ['pencil', 'rename', ICONS.edit],
  ['copy', 'copy', ICONS.copy],
  ['bin', 'remove', ICONS.bin],
]
  .map(
    ([id, does, icon]) =>
      `<button id="${id}" class="ib" type="button" tabindex="-1" data-do="${does}">${icon}</button>`,
  )
  .join('');

let toolsName = null,
  toolsTimer;

const hideTools = () => {
  clearTimeout(toolsTimer);
  tools.hidden = true;
  toolsName = null;
};

// Beside the last letter, wherever the name wraps, without moving anything. When there is no room left in the row, over
// the end of the name.
function showTools(name) {
  clearTimeout(toolsTimer);
  if (name === toolsName) return;
  const text = document.createRange();
  text.selectNodeContents(name);
  const end = [...text.getClientRects()].pop();
  if (!end?.width) return hideTools();
  const kind = KINDS[name.dataset.name.split(':')[0]],
    row = name.closest(NAMED_ROW),
    labels = { rename: tr('rename'), copy: tr('duplicate'), remove: tr('delete') },
    shown = [...tools.children].filter(b => !(b.hidden = !kind[b.dataset.do])),
    others = [...row.children].map(e => e.getBoundingClientRect().left).filter(x => x > end.right),
    limit = Math.min(innerWidth, row.getBoundingClientRect().right + 6, ...others),
    left = Math.min(end.right + 2, limit - shown.length * TOOL_WIDTH);
  toolsName = name;
  for (const b of shown) {
    b.title = labels[b.dataset.do];
    b.setAttribute('aria-label', `${b.title}: ${name.textContent}`);
  }
  tools.style.color = getComputedStyle(name).color;
  tools.style.left = left + 'px';
  tools.style.top = end.top + end.height / 2 - SQUARE / 2 + 'px';
  tools.className = left < end.right ? 'over-name' : '';
  tools.style.setProperty('--under', name.closest('.cvd') ? 'var(--p1)' : 'var(--bg)');
  tools.hidden = false;
}

function rename(name) {
  hideTools();
  const row = name.closest(NAMED_ROW),
    button = name.closest('button'),
    field = document.createElement('textarea');
  field.id = 'rename';
  field.rows = 1;
  field.value = field.defaultValue = name.textContent;
  field.dataset.rename = name.dataset.name;
  field.setAttribute('aria-label', tr('name'));
  field.style.fontWeight = getComputedStyle(name).fontWeight;
  // What goes with the name in its button, such as the date of a card, stays in sight
  const alone = button && button.textContent === name.textContent;
  (alone ? button : name).hidden = true;
  row.classList.add('naming');
  row.draggable = false;
  (button || name).before(field);
  fitName(field);
  field.focus();
  // At the end, ready to correct a letter
  field.setSelectionRange(field.value.length, field.value.length);
}

const fitName = field => {
  field.style.height = 0;
  field.style.height = Math.max(SQUARE, inSquares(field.scrollHeight + 1)) + 'px';
  field.scrollTop = 0;
};

// An empty name is not a name: what was there stays
function commitName(field) {
  const name = field.value.replace(/\s+/g, ' ').trim(),
    [kind, id] = field.dataset.rename.split(':');
  if (!name || name === field.defaultValue) return;
  snapshot();
  KINDS[kind].rename(id, name);
}

document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch' || dragged || !e.target.closest) return;
  if (e.target.closest('#tools')) return clearTimeout(toolsTimer);
  const name = $('rename') ? null : e.target.closest(NAMED_ROW)?.querySelector('[data-name]');
  if (name) showTools(name);
  // Time to cross from the name to the icons
  else if (toolsName) {
    clearTimeout(toolsTimer);
    toolsTimer = setTimeout(hideTools, 200);
  }
});

for (const event of ['scroll', 'dragstart', 'resize']) addEventListener(event, hideTools, true);

tools.addEventListener('click', e => {
  e.stopPropagation();
  const does = e.target.closest('[data-do]')?.dataset.do,
    name = toolsName;
  if (!does) return;
  if (!name?.isConnected) return hideTools();
  if (does === 'rename') return rename(name);
  const [kind, id] = name.dataset.name.split(':'),
    day = name.closest(NAMED_ROW).querySelector('[data-k]')?.dataset.k;
  change(() => KINDS[kind][does](id, day));
});

document.addEventListener('input', e => e.target.id === 'rename' && fitName(e.target));

document.addEventListener('keydown', e => {
  const x = e.target;
  if (e.key === 'F2') {
    const name = x.matches?.('[data-name]') ? x : x.querySelector?.('[data-name]');
    if (!name || !x.matches('button')) return;
    e.preventDefault();
    rename(name);
  }
  if (x.id === 'rename' && e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    x.blur();
  }
});

document.body.append(tools);
