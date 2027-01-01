let skipClick = false;

document.addEventListener('click', e => {
  if (skipClick) {
    skipClick = false;
    return;
  }
  const q = e.target;
  if (q.id === 'rename') return;
  const b = q.closest('[data-a]'),
    t = q.closest('[data-tab]');
  if (q === $('dlg')) return $('dlg').close();
  if (b) {
    if (b.dataset.a === 'plus') adderColumn = b.closest('.col')?.id;
    return actions[b.dataset.a](b.dataset.v, b.dataset);
  }
  if (t) {
    state.tab = t.dataset.tab;
    mapMode = null;
    adderKey = null;
    render();
    if (state.tab === 'map' && mapView.auto) fitMap();
    return;
  }
  if (q.closest('.ad,input,textarea,.tk,dialog')) return;
  const h = q.closest('[data-h24]'),
    d = q.closest('[data-blank]');
  adderColumn = q.closest('.col')?.id;
  if (h) openAdder(`h:${h.dataset.h24}@${hourAt(h, e.clientY)}`);
  else if (d) openAdder(d.dataset.blank);
});

$('gear').onclick = () => {
  settingsOpen = !settingsOpen;
  settingsPage = '';
  wipeAsked = restoring = null;
  note = '';
  applyLook();
  if (state.tab === 'map' && mapView.auto) fitMap();
};

const undo = () => {
  if (undoStack.length) {
    const before = undoStack.pop();
    state = JSON.parse(before);
    if (wipedInk?.before === before) {
      ink = wipedInk.ink;
      wipedInk = null;
      saveAllInk();
    }
    mapMode = null;
    adderKey = null;
    render();
  }
};

$('undo').onclick = undo;

$('addn').onclick = () => {
  mapMode = null;
  change(() => addNode('idea', tr('newIdea')));
  $('nt').focus();
  $('nt').select();
};

$('addt').onclick = () => {
  mapMode = null;
  change(() => addNode('text', tr('writeHere')));
  $('nt').focus();
  $('nt').select();
};

$('spark').onclick = spark;

$('loose').onclick = () => {
  mapMode = mapMode === 'loose' ? null : 'loose';
  renderMap();
};

$('fit').onclick = fitMap;

let editedField = null;

document.addEventListener('focusin', () => (editedField = null));

document.addEventListener('input', e => {
  const x = e.target,
    d = x.dataset;
  if (x.id === 'nm') {
    settings.name = x.value.trim();
    showTitle();
    try {
      localStorage.agendaLook = JSON.stringify(settings);
    } catch {}
    return;
  }
  if (!(d.t || d.h || d.j)) return;
  if (editedField !== x) {
    snapshot();
    editedField = x;
    $('undo').hidden = false;
  }
  if (d.t) {
    const o = nodeById(d.t);
    o.t = x.value;
    const n = document.querySelector(`[data-n="${d.t}"]`);
    if (n) n.firstChild.data = x.value + arrowOf(o);
  }
  if (d.h) nodeById(d.h).h = x.value;
  if (d.j) {
    state.J[d.j] = x.value;
    if (x.rows > 0 && state.depth === 4) x.rows = Math.min(8, Math.max(2, x.value.split('\n').length + 1));
  }
  save();
});

document.addEventListener('change', e => {
  const x = e.target,
    i = x.id,
    v = x.value,
    t = taskById(openTaskId);
  if (i === 'lng') setLanguage(v);
  else if (i === 'opn') {
    settings.opens = v;
    applyLook();
  } else if (x.dataset.ht) {
    if (v.trim()) change(() => (habitById(x.dataset.ht).t = v.trim()));
    else render();
  } else if (x.dataset.hu) change(() => (habitById(x.dataset.hu).u = v.trim()));
  else if (x.dataset.gw)
    change(() => {
      editingGoalWeek = null;
      const o = goalById(x.dataset.gw);
      setGoalWeek(o.g, yearOfWeek(o.g.w), Math.round(+v) || weekNumber(o.g.w));
      o.p.g.sort((a, b) => a.w - b.w);
    });
  else if (x.dataset.gy)
    change(() => {
      const o = goalById(x.dataset.gy);
      setGoalWeek(o.g, +v, weekNumber(o.g.w));
      o.p.g.sort((a, b) => a.w - b.w);
    });
  else if (x.dataset.gt) {
    if (v.trim()) change(() => (goalById(x.dataset.gt).g.t = v.trim()));
    else render();
  } else if (i === 'nz') change(() => (nodeById(state.sel).z = +v));
  else if (i === 'nk') change(() => (nodeById(state.sel).k = v));
  else if (i === 'nr')
    change(() => {
      const n = nodeById(state.sel);
      n.rw = v ? +v : null;
      n.ok = null;
    });
  else if (i.startsWith('e-') && t)
    change(() => {
      const n = v === '' ? null : +v,
        k =
          t.w != null &&
          Object.keys(t.s)
            .filter(q => weekOfKey(q) === t.w)
            .sort()
            .pop();
      if (i === 'e-t') t.t = v.trim() || t.t;
      if (i === 'e-r') {
        t.r = v;
        delete t.g;
      }
      if (i === 'e-g') {
        if (v) t.g = v;
        else delete t.g;
      }
      if (i === 'e-st') {
        if (v === 'ev') t.ev = 1;
        else {
          delete t.ev;
          setStatus(t, n);
        }
      }
      if (i === 'e-m') schedule(t, n, null);
      if (i === 'e-w') schedule(t, t.m, n);
      if (i === 'e-d') schedule(t, t.m, t.w, n);
      if (i === 'e-h' && k) {
        if (n == null) delete t.hr?.[k];
        else (t.hr ??= {})[k] = [n, t.hr?.[k]?.[1] || 1];
      }
      if (i === 'e-u' && k) t.hr[k][1] = n;
    });
});

document.addEventListener('focusout', e => {
  const x = e.target;
  if (rendering) return;
  if (x.id === 'adder') {
    commitAdder(x);
    adderKey = null;
    redrawPending = true;
  } else if (x.id === 'rename') {
    commitName(x);
    redrawPending = true;
  } else if (x.id === 'gs' && !x.value.trim()) {
    taskAdderId = null;
    redrawPending = true;
  } else if (editingGoalWeek && x.id === 'gw-' + editingGoalWeek) {
    editingGoalWeek = null;
    redrawPending = true;
  } else return;
  if (!pointerIsDown) setTimeout(() => redrawPending && render());
});

document.addEventListener(
  'pointerdown',
  e => {
    pointerIsDown = true;
    if (e.target.closest('[data-a=cyc]')) e.preventDefault();
  },
  true,
);

document.addEventListener('mousedown', e => {
  if (e.target.closest('[data-a=cyc]')) e.preventDefault();
});

for (const v of ['pointerup', 'pointercancel', 'dragend'])
  document.addEventListener(
    v,
    () => {
      pointerIsDown = false;
      setTimeout(() => redrawPending && render(), 60);
    },
    true,
  );

document.addEventListener('keydown', e => {
  const x = e.target,
    d = x.dataset || {},
    typing = /INPUT|SELECT|TEXTAREA/.test(x.tagName);
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !typing) {
    e.preventDefault();
    const drawing = state.tab === 'time' && state.depth === 4 && inkUndo.length;
    drawing && (lastTouched === 'ink' || !undoStack.length) ? undoInk() : undo();
  }
  if (e.key === 'Escape') {
    if (x.id === 'adder') {
      x.value = '';
      x.blur();
    } else if (mapMode) {
      mapMode = null;
      renderMap();
    } else if (clearAsked) askClear(false);
    else if (typing) {
      // Names go back to what they were. Notes are long: they stay as they are.
      if (x.matches('#rename, #e-t, input[data-t], [data-ht], [data-gt]') && x.value !== x.defaultValue) {
        x.value = x.defaultValue;
        x.dispatchEvent(new Event('input', { bubbles: true }));
      }
      x.blur();
    } else if (settingsOpen && !document.querySelector('dialog[open]')) {
      $('gear').click();
      $('gear').focus();
    } else if (state.tab === 'time' && state.depth === 4 && !document.querySelector('dialog[open]'))
      actions.up(3);
  }
  if (e.key === 'Delete' && !typing && state.tab === 'map' && state.sel) removeSelected();
  if ((e.key === 'Enter' || e.key === ' ') && d.n) {
    e.preventDefault();
    pickNode(d.n);
  }
  if (e.key === 'Enter' && (x.id === 'nm' || d.ht || d.hu || d.gw || d.gt || (d.t && x.tagName === 'INPUT')))
    return x.blur();
  if (e.key !== 'Enter' || x.tagName !== 'INPUT') return;
  const v = x.value.trim();
  if (x.id === 'bridge') return bridge();
  if (!v) return;
  if (d.add) {
    commitAdder(x);
    if (d.add[0] === 'h') adderKey = null;
    render();
    $('adder')?.focus();
  }
  if (x.id === 'hnew') {
    x.value = '';
    change(() => state.H.push({ id: newId(), t: v, k: 'day', n: 1, u: '', d: {} }));
    $('hnew').focus();
  }
  if (d.step) {
    x.value = '';
    const o = goalById(d.step);
    change(() =>
      state.T.push(
        newTask(v, o ? o.p.id : d.step, 0, {
          bk: 1,
          ...(o
            ? {
                g: o.g.id,
              }
            : {}),
        }),
      ),
    );
    $('gs')?.focus();
  }
  if (d.goal) {
    x.value = '';
    change(() => {
      const m = v.match(/[,、\s]*(?:\b(?:S|W|KW)\s?(\d{1,2})|第?(\d{1,2})週)$/i),
        p = nodeById(d.goal),
        g = {
          id: newId(),
          t: m ? v.slice(0, m.index) || tr('goal') : v,
          w: state.week,
        };
      if (m || yearOfWeek(state.week) !== state.y)
        setGoalWeek(
          g,
          state.y,
          m ? +(m[1] ?? m[2]) : weekNumber(Math.min(state.week, firstWeek(state.y + 1) - 1)),
        );
      p.g.push(g);
      p.g.sort((a, b) => a.w - b.w);
    });
    $('g-' + d.goal)?.focus();
  }
});

// Which project is it: a task under the pointer keeps its bar in the year, and a bar keeps its tasks
const projectOf = el =>
  el.dataset.of || state.T.find(t => t.id === (el.dataset.tk || el.dataset.ev))?.r || '';

const PIECES = '#time .tk, #time .ev';

document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch' || dragged || state.tab !== 'time' || !e.target.closest) return;
  const bar = e.target.closest('button.vb'),
    piece = !bar && e.target.closest(PIECES),
    id = bar ? bar.dataset.bar : piece ? projectOf(piece) : '';
  document
    .querySelectorAll('button.vb')
    .forEach(b => b.classList.toggle('faint', !!id && b.dataset.bar !== id));
  document.querySelectorAll(PIECES).forEach(t => t.classList.toggle('faint', !!bar && projectOf(t) !== id));
});

// Anywhere else calls off the question before erasing a drawing
document.addEventListener('pointerdown', e => {
  if (clearAsked && !e.target.closest?.('#inkclear')) askClear(false);
});
