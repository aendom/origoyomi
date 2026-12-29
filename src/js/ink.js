// --- drawings: vector strokes kept per day in IndexedDB
let ink = {},
  db = null,
  penTool = 0,
  inkUndo = [],
  tip = '';

const sampleDrawing = () => {
  const l = (i, w, ...p) => {
    const q = [],
      g = j => p[Math.max(0, Math.min(p.length - 1, j))];
    for (let j = 0; j < p.length - 1; j++)
      for (let k = 0; k < 8; k++) {
        const t = k / 8,
          f = n => {
            const a = g(j - 1)[n],
              b = g(j)[n],
              c = g(j + 1)[n],
              d = g(j + 2)[n];
            return (
              0.5 *
              (2 * b +
                (c - a) * t +
                (2 * a - 5 * b + 4 * c - d) * t * t +
                (3 * b - a - 3 * c + d) * t * t * t)
            );
          };
        q.push([f(0), f(1), w]);
      }
    q.push([...p[p.length - 1], w]);
    return {
      i,
      p: q,
    };
  };
  return [
    l(0, 0.4, [112, 92], [300, 88], [520, 91], [668, 87]),
    l(0, 0.4, [666, 84], [670, 200], [667, 320], [669, 414]),
    l(0, 0.4, [672, 410], [480, 414], [280, 409], [110, 413]),
    l(0, 0.4, [114, 416], [110, 300], [113, 190], [111, 88]),
    l(0, 0.3, [114, 356], [240, 352], [430, 358], [666, 351]),
    l(0, 0.7, [172, 300], [232, 276]),
    l(0, 0.7, [232, 276], [246, 310]),
    l(0, 0.7, [246, 310], [186, 334]),
    l(0, 0.7, [186, 334], [172, 300]),
    l(0, 0.6, [234, 284], [262, 262], [274, 292], [244, 304]),
    l(0, 0.5, [206, 326], [184, 356]),
    l(0, 0.5, [214, 324], [218, 357]),
    l(0, 0.5, [222, 320], [250, 355]),
    l(0, 0.6, [534, 142], [512, 150], [506, 176], [520, 198], [542, 200], [560, 182], [558, 156], [534, 142]),
    l(0, 0.5, [508, 164], [526, 156], [546, 164], [560, 160]),
    l(0, 0.7, [522, 200], [504, 222], [500, 270], [506, 300]),
    l(0, 0.7, [548, 199], [570, 222], [576, 268], [570, 300]),
    l(0, 0.6, [512, 292], [508, 326], [510, 355]),
    l(0, 0.6, [540, 300], [542, 330], [540, 355]),
    l(0, 0.6, [566, 294], [572, 328], [570, 354]),
    l(0, 0.5, [508, 294], [540, 300], [570, 293]),
    l(2, 0.25, [276, 266], [380, 208], [504, 150]),
    l(2, 0.25, [278, 290], [390, 320], [500, 350]),
    l(2, 0.5, [300, 200], [326, 164], [372, 142]),
    l(2, 0.5, [354, 136], [374, 141], [364, 160]),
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
    text.startsWith(sampleText('La cámara 3 funciona mejor baja.', 'es', l).slice(0, -1)),
  );

function addSampleDrawing() {
  if (!ink['12-1'] && isSampleLog(state.J['12-1'])) ink['12-1'] = sampleDrawing();
}
