function render() {
  redrawPending = false;
  rendering = true;
  hideTools();
  closeDays();
  save();
  document.querySelectorAll('[data-tab]').forEach(b => {
    b.setAttribute('aria-selected', b.dataset.tab === state.tab);
    $(b.dataset.tab).hidden = b.dataset.tab !== state.tab;
  });
  document.body.dataset.area = state.tab;
  if (state.tab !== 'time' || state.depth !== 4) heldMonths = null;
  $('undo').hidden = !undoStack.length;
  const a = document.activeElement,
    f =
      a?.id && a.matches('input,textarea')
        ? {
            v: a.value,
            s: a.type === 'number' ? null : a.selectionStart,
            e: a.type === 'number' ? null : a.selectionEnd,
            j: a.dataset.j,
            ad: a.dataset.add,
          }
        : null,
    id = a?.id,
    Y = {};
  document.querySelectorAll('[data-sc]').forEach(e => (Y[e.dataset.sc] = e.scrollTop));
  ({
    cover: renderCover,
    time: renderCalendar,
    proj: renderProjects,
    map: renderMap,
    hab: renderHabits,
  })[state.tab]();
  document.querySelectorAll('[data-sc]').forEach(e => (e.scrollTop = Y[e.dataset.sc] || 0));
  if ($('dlg').open) renderDialog();
  const n = id && $(id);
  if (n && n !== document.activeElement) {
    n.focus({
      preventScroll: true,
    });
    if (f && (id === 'adder' || n.value === f.v) && f.ad === n.dataset.add) {
      n.value = f.v;
      if (f.s != null)
        try {
          n.setSelectionRange(f.s, f.e);
        } catch {}
    }
  }
  rendering = false;
}
