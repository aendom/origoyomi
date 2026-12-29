function pickNode(i) {
  if (mapMode === 'link' && i !== state.sel) {
    const a = state.sel;
    change(() => {
      if (!state.L.some(l => l.includes(a) && l.includes(i)))
        state.L.push([a, i, nodeById(a).k === 'maybe' ? 1 : 0]);
      mapMode = null;
    });
  } else {
    if (mapMode !== 'link') mapMode = null;
    state.sel = i;
    save();
    renderMap();
  }
}

const mapCanvas = $('cv');

const pointers = new Map();

let mapGesture = null;

mapCanvas.addEventListener('pointerdown', e => {
  pointers.set(e.pointerId, e);
  mapCanvas.setPointerCapture(e.pointerId);
  const n = e.target.closest('[data-n]');
  mapGesture =
    pointers.size > 1
      ? {
          pinch: 1,
        }
      : {
          n: n && nodeById(n.dataset.n),
          el: n,
          x: e.clientX,
          y: e.clientY,
          mv: 0,
        };
});

mapCanvas.addEventListener('pointermove', e => {
  const o = pointers.get(e.pointerId);
  if (!o || !mapGesture) return;
  const dx = e.clientX - o.clientX,
    dy = e.clientY - o.clientY;
  if (pointers.size === 2) {
    const [p, q] = [...pointers.values()],
      b = o === p ? q : p,
      d0 = Math.hypot(o.clientX - b.clientX, o.clientY - b.clientY),
      d1 = Math.hypot(e.clientX - b.clientX, e.clientY - b.clientY);
    zoom(d1 / (d0 || 1), b.clientX, b.clientY);
  } else if (!mapGesture.pinch) {
    if (!mapGesture.mv && Math.hypot(e.clientX - mapGesture.x, e.clientY - mapGesture.y) < 4) return;
    if (!mapGesture.mv && mapGesture.n) snapshot();
    mapGesture.mv = 1;
    if (mapGesture.n) {
      mapGesture.n.x += dx / mapView.z;
      mapGesture.n.y += dy / mapView.z;
      mapGesture.el.style.left = mapGesture.n.x + 'px';
      mapGesture.el.style.top = mapGesture.n.y + 'px';
      const E = effectsOf(state.sel);
      renderLinks(E, Object.keys(E).length > 0);
    } else {
      mapView.x += dx;
      mapView.y += dy;
      mapView.auto = false;
      placeMap();
    }
  }
  pointers.set(e.pointerId, e);
});

const mapPointerUp = e => {
  pointers.delete(e.pointerId);
  if (mapGesture && !mapGesture.pinch && e.type === 'pointerup') {
    if (mapGesture.mv) {
      if (mapGesture.n) {
        save();
        $('undo').disabled = false;
      }
    } else if (mapGesture.n) pickNode(mapGesture.n.id);
    else if (mapMode !== 'spark') {
      mapMode = null;
      state.sel = null;
      renderMap();
    }
  }
  if (!pointers.size) mapGesture = null;
};

mapCanvas.addEventListener('pointerup', mapPointerUp);

mapCanvas.addEventListener('pointercancel', mapPointerUp);

function zoom(f, cx, cy) {
  const r = mapCanvas.getBoundingClientRect(),
    x = cx - r.left,
    y = cy - r.top,
    z = Math.min(3, Math.max(0.25, mapView.z * f));
  mapView.x = x - ((x - mapView.x) * z) / mapView.z;
  mapView.y = y - ((y - mapView.y) * z) / mapView.z;
  mapView.z = z;
  mapView.auto = false;
  placeMap();
}

mapCanvas.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  },
  {
    passive: false,
  },
);

mapCanvas.addEventListener('dblclick', e => {
  const r = mapCanvas.getBoundingClientRect();
  if (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-n]')) return $('nt')?.focus();
  change(() =>
    addNode('idea', tr('newIdea'), {
      x: (e.clientX - r.left - mapView.x) / mapView.z,
      y: (e.clientY - r.top - mapView.y) / mapView.z,
    }),
  );
  $('nt').focus();
  $('nt').select();
});
