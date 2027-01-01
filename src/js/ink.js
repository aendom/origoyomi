// --- drawings: vector strokes kept per day in IndexedDB
let ink = {},
  db = null,
  penTool = 0,
  inkUndo = [],
  tip = '';

// An island with a palm, the sea, the sun and a boat: every pen and width once
const sampleDrawing = () => {
  const curve = (i, w, ...p) => {
      const q = [],
        at = j => p[Math.max(0, Math.min(p.length - 1, j))];
      for (let j = 0; j < p.length - 1; j++)
        for (let k = 0; k < 8; k++) {
          const t = k / 8,
            f = n => {
              const [a, b, c, d] = [-1, 0, 1, 2].map(o => at(j + o)[n]);
              return (
                0.5 *
                (2 * b +
                  (c - a) * t +
                  (2 * a - 5 * b + 4 * c - d) * t * t +
                  (3 * b - a - 3 * c + d) * t * t * t)
              );
            };
          q.push([f(0), f(1), 0.5]);
        }
      return { i, w, p: [...q, [...p[p.length - 1], 0.5]] };
    },
    along = (i, w, n, f) => ({ i, w, p: Array.from({ length: n + 1 }, (_, k) => [...f(k / n), 0.5]) }),
    wave = (y, from, to) =>
      along(1, 2.2, 60, t => [from + (to - from) * t, y + 9 * Math.sin((t * (to - from)) / 24)]),
    leaf = (x, y) => curve(0, 2.2, [495, 195], [(495 + x) / 2, (195 + y) / 2 - 24], [x, y]);
  return [
    curve(0, 2.2, [165, 495], [255, 435], [360, 402], [480, 408], [585, 450], [660, 498]),
    curve(0, 2.2, [393, 402], [408, 322], [444, 248], [495, 195]),
    leaf(375, 165),
    leaf(393, 225),
    leaf(600, 158),
    leaf(615, 225),
    leaf(518, 112),
    wave(525, 90, 840),
    wave(567, 165, 750),
    along(2, 5, 40, t => [750 + 57 * Math.cos(6.4 * t), 165 + 57 * Math.sin(6.4 * t)]),
    curve(0, 0.5, [705, 483], [726, 512], [795, 512], [819, 480], [705, 483]),
    curve(0, 0.5, [759, 483], [759, 393]),
    curve(0, 0.5, [759, 393], [810, 456], [759, 465]),
  ];
};

// p: points [x, y, pressure]. size: how wide the pen is, 1 for drawings made before there were three
const strokePath = (p, size = 1) => {
  const w = q => (0.7 + 4.6 * q) * size,
    n = p.length,
    f = v => v.toFixed(1);
  if (n < 2) {
    const [x, y, q] = p[0],
      z = w(q) / 2;
    return `M${f(x - z)} ${f(y)}a${f(z)} ${f(z)} 0 1 0 ${f(2 * z)} 0a${f(z)} ${f(z)} 0 1 0 ${f(-2 * z)} 0`;
  }
  const L = [],
    R = [];
  p.forEach(([x, y, q], i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(n - 1, i + 1)],
      h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      u = ((-(b[1] - a[1]) / h) * w(q)) / 2,
      v = (((b[0] - a[0]) / h) * w(q)) / 2;
    L.push(f(x + u) + ' ' + f(y + v));
    R.unshift(f(x - u) + ' ' + f(y - v));
  });
  return 'M' + L.join('L') + 'L' + R.join('L') + 'Z';
};

const INK_COLORS = ['var(--ink)', 'var(--p0)', 'var(--p1)'];

const strokesSvg = k =>
  (ink[k] || []).map(s => `<path d="${(s.d ??= strokePath(s.p, s.w))}" fill="${INK_COLORS[s.i]}"/>`).join('');

const dayKey = () => state.week + '-' + state.day;

// The page is 960 wide and at least as tall as asked; it grows to hold strokes that are outside it
const pageBounds = (k, height = 640) => {
  let a = 0,
    b = 0,
    c = 960,
    d = height;
  for (const s of ink[k] || [])
    for (const [x, y] of s.p) {
      if (x < a) a = x - 12;
      if (y < b) b = y - 12;
      if (x > c) c = x + 12;
      if (y > d) d = y + 12;
    }
  return [a, b, c, d];
};

const pageViewBox = (k, m) => {
  const [a, b, c, d] = pageBounds(k);
  return `${a - m} ${b - m} ${c - a + 2 * m} ${d - b + 2 * m}`;
};

const pageRect = k => {
  const [a, b, c, d] = pageBounds(k);
  return `x="${a}" y="${b}" width="${c - a}" height="${d - b}"`;
};

const saveInk = k => {
  try {
    db?.transaction('ink', 'readwrite')
      .objectStore('ink')
      .put(
        ink[k].map(({ i, p, w }) => ({
          i,
          ...(w && { w }),
          p: p.map(q => [+q[0].toFixed(1), +q[1].toFixed(1), +q[2].toFixed(2)]),
        })),
        k,
      );
  } catch {}
};

let wipedInk = null;

const saveAllInk = () => {
  try {
    db?.transaction('ink', 'readwrite').objectStore('ink').clear();
  } catch {}
  for (const k in ink) saveInk(k);
};

const setInk = (k, v) => {
  lastTouched = 'ink';
  inkUndo.push([k, ink[k] || []]);
  ink[k] = v;
  saveInk(k);
  drawInk();
};

const drawInk = () => {
  const g = $('ig');
  if (g) g.innerHTML = strokesSvg(dayKey());
  if ($('hint')) $('hint').hidden = !!ink[dayKey()]?.length;
};

const undoInk = () => {
  const u = inkUndo.pop();
  if (u) {
    ink[u[0]] = u[1];
    saveInk(u[0]);
    drawInk();
  }
};

try {
  const q = indexedDB.open('agenda-ink', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('ink');
  q.onsuccess = () => {
    db = q.result;
    const c = db.transaction('ink').objectStore('ink').openCursor();
    c.onsuccess = () => {
      const r = c.result;
      if (r) {
        ink[r.key] = r.value;
        r.continue();
      } else {
        addSampleDrawing();
        if (state.tab === 'time') render();
      }
    };
  };
  q.onerror = () => addSampleDrawing();
} catch {
  addSampleDrawing();
}

const isSampleLog = (text = '') =>
  Object.keys(LANGS).some(l =>
    text.startsWith(sampleText('El bote gira mejor con menos viento.', 'es', l).slice(0, -1)),
  );

function addSampleDrawing() {
  if (!ink['12-1'] && isSampleLog(state.J['12-1'])) ink['12-1'] = sampleDrawing();
}
