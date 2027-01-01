const hourAt = (el, y) => {
  const r = el.getBoundingClientRect(),
    h = Math.floor((((y - r.top) / r.height) * 24 + 5) * 2) / 2;
  return Math.max(5, Math.min(28.5, h)) % 24;
};

let dragged = null,
  dropTarget = null;

const clearDrop = () => {
  dropTarget?.classList.remove('over');
  dropTarget = null;
};

document.addEventListener('dragstart', e => {
  const t = e.target.closest?.('[data-tk],[data-gd]');
  if (!t) return;
  dragged = t.dataset.tk || 'g:' + t.dataset.gd;
  e.dataTransfer.setData('text/plain', dragged);
  e.dataTransfer.effectAllowed = 'move';
  $('time').classList.add('dragging');
});

document.addEventListener('dragover', e => {
  const t = dragged && e.target.closest('[data-drop]');
  if (!t) return clearDrop();
  e.preventDefault();
  if (t !== dropTarget) {
    clearDrop();
    dropTarget = t;
    t.classList.add('over');
  }
});

document.addEventListener('drop', e => {
  const t = dragged && e.target.closest('[data-drop]');
  clearDrop();
  if (!t) return;
  e.preventDefault();
  const i = dragged,
    k = t.dataset.drop,
    y = e.clientY;
  dragged = null;
  const isG = i.startsWith('g:');
  if (isG && k[0] === 'p') return;
  change(() => {
    let x = taskById(i);
    if (isG) {
      x = taskFromGoal(i.slice(2));
      state.T.unshift(x);
    }
    if (k[0] === 'p') {
      const p = k.slice(2);
      if (x.r !== p) {
        x.r = p;
        delete x.g;
      }
      x.bk = 1;
      x.st = 0;
      schedule(x, null, null);
      x.bk = 1;
      return;
    }
    if (k[0] === 'h') {
      const q = k.slice(2);
      if (x.s[q] == null) moveTo(x, 'd:' + q);
      (x.hr ??= {})[q] = [hourAt(t, y), x.hr?.[q]?.[1] || 1];
      return;
    }
    if (k[0] !== 'c') return moveTo(x, k);
    const z = taskById(k.slice(2));
    if (z === x) return;
    if (x.st !== z.st) setStatus(x, z.st);
    state.T.splice(state.T.indexOf(x), 1);
    state.T.splice(state.T.indexOf(z) + (z.st === 2 ? 1 : 0), 0, x);
  });
});

document.addEventListener('dragend', () => {
  dragged = null;
  $('time').classList.remove('dragging');
  clearDrop();
});

// Drag inside the 24 h strip and on the ends of a year band
let stripDrag = null;

document.addEventListener('pointerdown', e => {
  skipClick = false;
  const v = e.target.closest('[data-ev]'),
    g = e.target.closest('[data-eg]');
  if (e.button || e.target.id === 'rename') return;
  if (v) {
    const s = v.closest('[data-h24]'),
      k = s.dataset.h24,
      t = taskById(v.dataset.ev);
    stripDrag = {
      t,
      k,
      rz: e.target.dataset.rz,
      y: e.clientY,
      u: s.clientHeight / 24,
      h: t.hr[k][0],
      d: t.hr[k][1],
    };
  } else if (g) {
    e.preventDefault();
    const p = nodeById(g.closest('[data-bn]').dataset.bn);
    stripDrag = {
      p,
      eg: g.dataset.eg,
      x: e.clientX,
    };
  }
});

document.addEventListener('pointermove', e => {
  if (!stripDrag) return;
  if (stripDrag.t) {
    const dy = e.clientY - stripDrag.y;
    if (!stripDrag.on) {
      if (Math.abs(dy) < 4) return;
      stripDrag.on = 1;
      snapshot();
    }
    const n = Math.round((dy / stripDrag.u) * 2) / 2,
      o = stripDrag.t.hr[stripDrag.k],
      h0 = (stripDrag.h - 5 + 24) % 24,
      v = stripDrag.rz
        ? [stripDrag.h, Math.max(0.5, Math.min(24 - h0, stripDrag.d + n))]
        : [(Math.max(0, Math.min(23.5, h0 + n)) + 5) % 24, stripDrag.d];
    if (v[0] !== o[0] || v[1] !== o[1]) {
      stripDrag.t.hr[stripDrag.k] = v;
      render();
    }
  } else {
    const r = $('yg').getBoundingClientRect(),
      m = Math.max(
        0,
        yearStart() + Math.max(-1, Math.min(12, Math.floor(((e.clientX - r.left) / r.width) * 12))),
      ),
      p = stripDrag.p;
    if (!stripDrag.on) {
      if (Math.abs(e.clientX - stripDrag.x) < 4) return;
      stripDrag.on = 1;
      snapshot();
    }
    const a = p.a,
      b = p.b;
    if (stripDrag.eg === 'a') p.a = Math.min(m, p.b);
    else p.b = Math.max(m, p.a);
    if (a !== p.a || b !== p.b) render();
  }
});

for (const v of ['pointerup', 'pointercancel'])
  document.addEventListener(v, () => {
    if (stripDrag?.on) {
      skipClick = true;
      setTimeout(() => (skipClick = false), 80);
    }
    stripDrag = null;
  });
