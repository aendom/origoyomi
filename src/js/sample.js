// Tasks: st = kanban state, m = month, w = week, s = {'week-day': state}, ev = event
const newTask = (t, r, st, o) => {
  const x = {
    id: newId(),
    t,
    r,
    st,
    m: null,
    w: null,
    s: {},
    ...o,
  };
  if (x.w) x.m = monthOfWeek(x.w);
  return x;
};

const sampleData = () => ({
  v: 2,
  tab: 'time',
  depth: 0,
  month: 2,
  week: 12,
  day: 1,
  y: 2027,
  sel: null,
  lp: 'p1',
  flt: '',
  open: {
    p1: 1,
  },
  N: [
    {
      id: 'p1',
      k: 'project',
      t: 'Juego de la isla',
      c: 0,
      a: 0,
      b: 8,
      x: 430,
      y: 250,
      g: [
        {
          id: 'g1',
          t: 'Prototipo jugable',
          w: 7,
        },
        {
          id: 'g2',
          t: 'Primera isla',
          w: 12,
        },
        {
          id: 'g3',
          t: 'Lanzamiento',
          w: 33,
        },
      ],
    },
    {
      id: 'p2',
      k: 'project',
      t: 'App del clima',
      c: 1,
      a: 0,
      b: 5,
      x: 760,
      y: 470,
      g: [
        {
          id: 'g4',
          t: 'Bocetos',
          w: 3,
        },
        {
          id: 'g5',
          t: 'Beta',
          w: 16,
        },
        {
          id: 'g6',
          t: 'En la tienda',
          w: 24,
        },
      ],
    },
    {
      id: 'p3',
      k: 'project',
      t: 'Charla',
      c: 2,
      a: 7,
      b: 10,
      x: 820,
      y: 170,
      g: [
        {
          id: 'g7',
          t: 'Estructura',
          w: 32,
        },
        {
          id: 'g8',
          t: 'Dar la charla',
          w: 42,
        },
      ],
    },
    {
      id: 'sales',
      k: 'maybe',
      t: 'Ventas en consola',
      d: 1,
      h: '3 meses',
      rw: 12,
      x: 90,
      y: 90,
    },
    {
      id: 'fees',
      k: 'maybe',
      t: 'Costo del motor',
      d: 1,
      h: '6 meses',
      x: 90,
      y: 270,
    },
    {
      id: 'savings',
      k: 'maybe',
      t: 'Ahorros',
      d: -1,
      h: '½ año',
      x: 90,
      y: 450,
    },
    {
      id: 'a',
      k: 'idea',
      t: 'Versión para consola',
      x: 300,
      y: 60,
    },
    {
      id: 'b',
      k: 'action',
      t: 'Contratar compositora',
      x: 265,
      y: 350,
    },
    {
      id: 'c',
      k: 'idea',
      t: 'Versión para celular',
      x: 255,
      y: 190,
    },
    {
      id: 'd',
      k: 'concept',
      t: 'Viento que se ve',
      x: 620,
      y: 120,
    },
    {
      id: 'e',
      k: 'concept',
      t: 'Un solo número',
      x: 560,
      y: 520,
    },
    {
      id: 'f',
      k: 'idea',
      t: 'Diario de desarrollo',
      x: 860,
      y: 320,
    },
    {
      id: 'g',
      k: 'idea',
      t: 'Aprender shaders',
      x: 590,
      y: 350,
    },
    {
      id: 'h',
      k: 'idea',
      t: 'Sin enemigos',
      x: 370,
      y: 510,
    },
  ],
  L: [
    ['sales', 'a', 1],
    ['a', 'p1', 1],
    ['sales', 'c', -1],
    ['c', 'p1', 1],
    ['sales', 'b', -1],
    ['fees', 'b', -1],
    ['savings', 'b', -1],
    ['b', 'p1', 1],
    ['d', 'p1', 0],
    ['d', 'p3', 0],
    ['e', 'p2', 0],
    ['f', 'p2', 0],
    ['f', 'p3', 0],
  ],
  T: [
    newTask('Escribir la idea', 'p1', 2, {
      w: 2,
    }),
    newTask('Probar los controles', 'p1', 2, {
      w: 3,
    }),
    newTask('Dibujar las pantallas', 'p2', 2, {
      w: 2,
    }),
    newTask('Ajustar el salto', 'p1', 2, {
      w: 6,
    }),
    newTask('Elegir íconos', 'p2', 2, {
      w: 7,
    }),
    newTask('Arreglar la cámara', 'p1', 2, {
      w: 9,
    }),
    newTask('Construir la playa', 'p1', 2, {
      w: 10,
    }),
    newTask('Pronóstico por hora', 'p2', 2, {
      w: 10,
    }),
    newTask('Shader del agua', 'p1', 2, {
      w: 11,
    }),
    newTask('Construir el bosque', 'p1', 1, {
      w: 12,
      s: {
        '12-0': 1,
        '12-1': 1,
        '12-2': 0,
      },
      hr: {
        '12-1': [13, 3],
      },
    }),
    newTask('Probar avisos de lluvia', 'p2', 1, {
      w: 12,
      s: {
        '12-1': 1,
        '12-3': 0,
      },
      hr: {
        '12-1': [18, 2],
      },
    }),
    newTask('Esconder el tesoro', 'p1', 0, {
      w: 12,
    }),
    newTask('Colores para la lluvia', 'p2', 0, {
      w: 12,
    }),
    newTask('Enviar versión de prueba', 'p1', 0, {
      w: 12,
      s: {
        '12-4': 0,
      },
    }),
    newTask('Llamada con compositora', 'p1', 0, {
      w: 12,
      ev: 1,
      s: {
        '12-1': 0,
      },
      hr: {
        '12-1': [10, 1],
      },
    }),
    newTask('Elegir la canción inicial', 'p1', 0, {
      w: 12,
      s: {
        '12-1': 0,
      },
    }),
    newTask('Nadar', '', 0, {
      w: 12,
      s: {
        '12-6': 0,
      },
    }),
    newTask('Guardar partida', 'p1', 0, {
      bk: 1,
      g: 'g3',
    }),
    newTask('Probar sin conexión', 'p2', 0, {
      bk: 1,
      g: 'g6',
    }),
    newTask('Pantalla de título', 'p1', 0, {
      m: 2,
    }),
    newTask('Luz de noche', 'p1', 0, {
      w: 14,
    }),
    newTask('Página de ajustes', 'p2', 0, {
      w: 15,
    }),
    newTask('Widget de inicio', 'p2', 0, {
      m: 4,
    }),
    newTask('Animar el bote', 'p1', 0, {
      m: 4,
    }),
    newTask('Segunda isla', 'p1', 0, {
      m: 5,
    }),
    newTask('Prueba de batería', 'p2', 0, {
      m: 5,
    }),
    newTask('Grabar el tráiler', 'p1', 0, {
      m: 6,
    }),
    newTask('Lista de ejemplos', 'p3', 0, {
      m: 7,
    }),
    newTask('Últimos errores', 'p1', 0, {
      m: 8,
    }),
    newTask('Diapositivas', 'p3', 0, {
      m: 8,
    }),
    newTask('Ensayar', 'p3', 0, {
      m: 9,
    }),
    newTask('Compartir las diapositivas', 'p3', 0, {
      m: 10,
    }),
  ],
  F: {},
  J: {
    '12-1': 'El bote gira mejor con menos viento.\nProbar una playa más chica.',
  },
});

const SAMPLE_GOALS = {
  g1: ['Escribir la idea', 'Probar los controles', 'Ajustar el salto'],
  g2: [
    'Arreglar la cámara',
    'Construir la playa',
    'Construir el bosque',
    'Esconder el tesoro',
    'Shader del agua',
  ],
  g3: ['Luz de noche', 'Segunda isla', 'Grabar el tráiler', 'Pantalla de título', 'Animar el bote'],
  g4: ['Dibujar las pantallas'],
  g5: ['Pronóstico por hora', 'Probar avisos de lluvia', 'Colores para la lluvia', 'Página de ajustes'],
  g6: ['Widget de inicio', 'Prueba de batería'],
  g7: ['Lista de ejemplos'],
  g8: ['Diapositivas', 'Ensayar'],
};

function normalize(o) {
  const G = sampleData().N.flatMap(n => n.g || []);
  for (const p of o.N)
    for (const g of p.g || [])
      if (!g.id) {
        const q = /^p[123]$/.test(p.id) && G.find(x => x.t === g.t);
        g.id = q ? q.id : newId();
      }
  if (!o.vg) {
    o.vg = 1;
    const have = new Set(o.N.flatMap(n => (n.g || []).map(g => g.id)));
    for (const g in SAMPLE_GOALS)
      if (have.has(g)) for (const t of o.T) if (!t.g && SAMPLE_GOALS[g].includes(t.t)) t.g = g;
  }
  // Goals used to be reached by themselves with their last task. Those that were stay so; from here on the owner says it
  if (!o.vo) {
    o.vo = 1;
    for (const g of o.N.flatMap(n => n.g || [])) {
      const X = o.T.filter(t => t.g === g.id && !t.ev);
      if (X.length && X.every(t => t.st === 2)) g.ok = 1;
    }
  }
  return o;
}

// The example is written in Spanish; the other languages keep its translation under sampleText
const sampleText = (text, from, to) => {
  const table = LANGS[from].sampleText,
    original = table ? Object.keys(table).find(k => table[k] === text) : text;
  return original === undefined ? text : (LANGS[to].sampleText?.[original] ?? original);
};

// Example habits, marked from January to 23 March 2027 with a fixed pattern
const sampleHabits = () =>
  [
    ['Dormir bien', 'day', 1, '', 0.8],
    ['Ejercicio', 'week', 3, '', 0.88],
    ['Tocar guitarra', 'day', 1, '', 0.87],
    ['Leer', 'day', 1, '', 0.75],
    ['Agua', 'amount', 8, 'vasos', 1],
    ['Sin pantalla de noche', 'day', 1, '', 0.66],
  ].map(([t, k, n, u, p], i) => {
    let seed = 917 * (i + 3),
      on = true;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      d = {};
    for (let day = 4; day <= 85; day++) {
      const x = next(),
        key = Math.floor(day / 7) + '-' + (day % 7);
      on = k === 'week' ? (day % 7) % 2 === 0 && day % 7 < 5 && x < p : x < (on ? p : 0.5);
      if (k === 'amount') d[key] = Math.min(n, Math.round(3 + x * 5.4));
      else if (on) d[key] = 1;
    }
    return { id: 'h' + (i + 1), t, k, n, u, d };
  });

const translateSample = (o, from, to) => {
  const t = x => sampleText(x, from, to);
  for (const n of o.N) {
    n.t = t(n.t);
    if (n.h) n.h = t(n.h);
    for (const g of n.g || []) g.t = t(g.t);
  }
  for (const x of o.T) x.t = t(x.t);
  for (const h of o.H || []) {
    h.t = t(h.t);
    if (h.u) h.u = t(h.u);
  }
  for (const k in o.J) o.J[k] = o.J[k].split('\n').map(t).join('\n');
  return o;
};

const sampleIn = l => translateSample({ ...normalize(sampleData()), H: sampleHabits() }, 'es', l);

// True while the three example projects still have their example names
const isSample = (o, l) =>
  ['Juego de la isla', 'App del clima', 'Charla'].every(
    (name, i) => o.N.find(n => n.id === 'p' + (i + 1))?.t === sampleText(name, 'es', l),
  );
