const placeMap = () => {
  $('wd').style.transform = `translate(${mapView.x}px,${mapView.y}px) scale(${mapView.z})`;
  $('cv').style.backgroundPosition = `${mapView.x}px ${mapView.y}px`;
};

function fitMap() {
  const r = $('cv').getBoundingClientRect();
  if (!r.width || !state.N.length) return;
  const X = state.N.map(n => n.x),
    Y = state.N.map(n => n.y),
    x = Math.min(...X) - 125,
    y = Math.min(...Y) - 80,
    w = Math.max(...X) + 125 - x,
    h = Math.max(...Y) + 85 - y,
    L = r.width > 640 ? 70 : 50;
  mapView.z = Math.min(1.25, (r.width - L) / w, r.height / h);
  mapView.x = L + (r.width - L - w * mapView.z) / 2 - x * mapView.z;
  mapView.y = (r.height - h * mapView.z) / 2 - y * mapView.z;
  mapView.auto = true;
  placeMap();
}

const freeSpot = () => {
  const r = $('cv').getBoundingClientRect(),
    w = r.width || 1000,
    h = r.height || 560,
    v = r.width
      ? mapView
      : {
          x: 0,
          y: 0,
          z: 1,
        };
  let q,
    m = -1;
  for (let i = 0; i < 60; i++) {
    const p = {
        x: (w * (0.15 + 0.7 * Math.random()) - v.x) / v.z,
        y: (h * (0.12 + 0.76 * Math.random()) - v.y) / v.z,
      },
      d = Math.min(9e3, ...state.N.map(n => Math.hypot((n.x - p.x) / 1.8, n.y - p.y)));
    if (d > m) {
      m = d;
      q = p;
    }
  }
  return q;
};

const addNode = (k, t, p = freeSpot()) => {
  const n = {
    id: newId(),
    k,
    t,
    x: p.x,
    y: p.y,
  };
  if (k === 'project') {
    const u = projectNodes().map(q => q.c % 6);
    Object.assign(n, {
      c: [0, 1, 2, 3, 4, 5].find(i => !u.includes(i)) ?? projectNodes().length,
      a: yearStart(),
      b: yearStart() + 2,
      g: [],
    });
    state.open[n.id] = 1;
    state.lp = n.id;
    editingProject = n.id;
  }
  state.N.push(n);
  state.sel = n.id;
  return n;
};

function spark() {
  const C = components(),
    o = [],
    N = state.N.filter(n => n.k !== 'text');
  for (const a of N) for (const b of N) if (a.id < b.id && C[a.id] !== C[b.id]) o.push([a.id, b.id]);
  if (!o.length)
    for (const a of N)
      for (const b of N)
        if (a.id < b.id && !state.L.some(l => l.includes(a.id) && l.includes(b.id))) o.push([a.id, b.id]);
  if (!o.length) return;
  const old = sparkPair && sparkPair.join();
  let p;
  do p = o[Math.floor(Math.random() * o.length)];
  while (o.length > 1 && p.join() === old);
  sparkPair = p;
  mapMode = 'spark';
  renderMap();
  $('bridge').focus();
}

const bridge = () => {
  const t = $('bridge').value.trim();
  if (!t) return $('bridge').focus();
  const [a, b] = sparkPair.map(nodeById);
  change(() => {
    const n = addNode('idea', t, {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    });
    state.L.push([n.id, a.id, 0], [n.id, b.id, 0]);
    mapMode = null;
  });
};

const removeNode = i => {
  state.N = state.N.filter(n => n.id !== i);
  state.L = state.L.filter(l => l[0] !== i && l[1] !== i);
  state.T.forEach(t => {
    if (t.r === i) t.r = '';
  });
  if (state.flt === i) state.flt = '';
  if (state.lp === i) state.lp = projectNodes()[0]?.id || '';
  if (state.sel === i) state.sel = null;
};

const removeSelected = () => {
  if (nodeById(state.sel)?.k !== 'project') change(() => removeNode(state.sel));
};
