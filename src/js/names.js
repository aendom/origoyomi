// --- the pencil: change a name where it is written
// One pencil for the whole planner. It shows beside the name under the pointer, and F2 does the same from the keyboard.
// To give it to something new: put nameOf('kind', id) on the element that holds only the name, inside a row that
// matches NAMED_ROW, and say in RENAME how to keep it. The pencil never takes the place of the click on the name.
const NAMED_ROW = '.tk, .pk, .cd, .el, .ev';

const nameOf = (kind, id) => `data-name="${kind}:${id}"`;

const RENAME = {
  task: (id, name) => (taskById(id).t = name),
};

const pencil = document.createElement('button');
pencil.id = 'pencil';
pencil.className = 'ib';
pencil.type = 'button';
pencil.tabIndex = -1;
pencil.hidden = true;
pencil.innerHTML = ICONS.edit;

let pencilName = null,
  pencilTimer;

const hidePencil = () => {
  clearTimeout(pencilTimer);
  pencil.hidden = true;
  pencilName = null;
};

// Beside the last letter, wherever the name wraps, without moving anything
function showPencil(name) {
  clearTimeout(pencilTimer);
  if (name === pencilName) return;
  const text = document.createRange();
  text.selectNodeContents(name);
  const end = [...text.getClientRects()].pop();
  if (!end?.width) return hidePencil();
  pencilName = name;
  pencil.title = tr('rename');
  pencil.setAttribute('aria-label', `${tr('rename')}: ${name.textContent}`);
  pencil.style.color = getComputedStyle(name).color;
  pencil.style.left = Math.min(end.right, innerWidth - 26) + 'px';
  pencil.style.top = end.top + end.height / 2 - 10 + 'px';
  pencil.hidden = false;
}

function rename(name) {
  hidePencil();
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
  RENAME[kind](id, name);
}

document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch' || dragged || !e.target.closest) return;
  if (e.target.closest('#pencil')) return clearTimeout(pencilTimer);
  const name = $('rename') ? null : e.target.closest(NAMED_ROW)?.querySelector('[data-name]');
  if (name) showPencil(name);
  // Time to cross from the name to the pencil
  else if (pencilName) {
    clearTimeout(pencilTimer);
    pencilTimer = setTimeout(hidePencil, 200);
  }
});

for (const event of ['scroll', 'dragstart', 'resize']) addEventListener(event, hidePencil, true);

pencil.addEventListener('click', e => {
  e.stopPropagation();
  if (pencilName?.isConnected) rename(pencilName);
  else hidePencil();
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

document.body.append(pencil);
