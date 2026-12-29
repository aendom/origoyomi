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
      t: 'Corto animado',
      c: 0,
      a: 0,
      b: 8,
      x: 430,
      y: 250,
      g: [
        {
          id: 'g1',
          t: 'Animatic final',
          w: 7,
        },
        {
          id: 'g2',
          t: 'Layout completo',
          w: 12,
        },
        {
          id: 'g3',
          t: 'Render final',
          w: 33,
        },
      ],
    },
    {
      id: 'p2',
      k: 'project',
      t: 'Agenda digital',
      c: 1,
      a: 0,
      b: 5,
      x: 760,
      y: 470,
      g: [
        {
          id: 'g4',
          t: 'Prototipo',
          w: 3,
        },
        {
          id: 'g5',
          t: 'Versión Windows',
          w: 16,
        },
        {
          id: 'g6',
          t: 'Versión Android',
          w: 24,
        },
      ],
    },
    {
      id: 'p3',
      k: 'project',
      t: 'Portafolio 3D',
      c: 2,
      a: 7,
      b: 10,
      x: 820,
      y: 170,
      g: [
        {
          id: 'g7',
          t: 'Elegir 5 piezas',
          w: 32,
        },
        {
          id: 'g8',
          t: 'Publicar',
          w: 42,
        },
      ],
    },
    {
      id: 'usd',
      k: 'maybe',
      t: 'USD',
      d: 1,
      h: '3 meses',
      rw: 12,
      x: 90,
      y: 90,
    },
    {
      id: 'tas',
      k: 'maybe',
      t: 'Tasas de referencia',
      d: 1,
      h: '6 meses',
      x: 90,
      y: 270,
    },
    {
      id: 'gpu',
      k: 'maybe',
      t: 'Precio de GPUs',
      d: -1,
      h: '½ año',
      x: 90,
      y: 450,
    },
    {
      id: 'a',
      k: 'idea',
      t: 'Cobrar en dólares',
      x: 300,
      y: 60,
    },
    {
      id: 'b',
      k: 'action',
      t: 'Comprar GPU',
      x: 265,
      y: 350,
    },
    {
      id: 'c',
      k: 'idea',
      t: 'Render en la nube',
      x: 255,
      y: 190,
    },
    {
      id: 'd',
      k: 'concept',
      t: 'La luz como personaje',
      x: 620,
      y: 120,
    },
    {
      id: 'e',
      k: 'concept',
      t: 'Cuaderno de papel',
      x: 560,
      y: 520,
    },
    {
      id: 'f',
      k: 'idea',
      t: 'Diario visual',
      x: 860,
      y: 320,
    },
    {
      id: 'g',
      k: 'idea',
      t: 'Taller para alumnos',
      x: 590,
      y: 350,
    },
    {
      id: 'h',
      k: 'idea',
      t: 'Sonido antes que imagen',
      x: 370,
      y: 510,
    },
  ],
  L: [
    ['usd', 'a', 1],
    ['a', 'p1', 1],
    ['usd', 'c', -1],
    ['c', 'p1', 1],
    ['usd', 'b', -1],
    ['tas', 'b', -1],
    ['gpu', 'b', -1],
    ['b', 'p1', 1],
    ['d', 'p1', 0],
    ['d', 'p3', 0],
    ['e', 'p2', 0],
    ['f', 'p2', 0],
    ['f', 'p3', 0],
  ],
  T: [
    newTask('Revisar guion técnico', 'p1', 2, {
      w: 2,
    }),
    newTask('Grabar audio de referencia', 'p1', 2, {
      w: 3,
    }),
    newTask('Definir las vistas', 'p2', 2, {
      w: 2,
    }),
    newTask('Ajustar tiempos del animatic', 'p1', 2, {
      w: 6,
    }),
    newTask('Elegir tipografía', 'p2', 2, {
      w: 7,
    }),
    newTask('Cerrar cambios del animatic', 'p1', 2, {
      w: 9,
    }),
    newTask('Layout secuencia 1', 'p1', 2, {
      w: 10,
    }),
    newTask('Vista de mes', 'p2', 2, {
      w: 10,
    }),
    newTask('Modelos base del set', 'p1', 2, {
      w: 11,
    }),
    newTask('Layout secuencia 2', 'p1', 1, {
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
    newTask('Probar vista de semana', 'p2', 1, {
      w: 12,
      s: {
        '12-1': 1,
        '12-3': 0,
      },
      hr: {
        '12-1': [18, 2],
      },
    }),
    newTask('Cámaras secuencia 3', 'p1', 0, {
      w: 12,
    }),
    newTask('Tablero con colores', 'p2', 0, {
      w: 12,
    }),
    newTask('Enviar avance al equipo', 'p1', 0, {
      w: 12,
      s: {
        '12-4': 0,
      },
    }),
    newTask('Llamada con productor', 'p1', 0, {
      w: 12,
      ev: 1,
      s: {
        '12-1': 0,
      },
      hr: {
        '12-1': [10, 1],
      },
    }),
    newTask('Elegir música temporal', 'p1', 0, {
      w: 12,
      s: {
        '12-1': 0,
      },
    }),
    newTask('Paseo', '', 0, {
      w: 12,
      s: {
        '12-6': 0,
      },
    }),
    newTask('Elegir motor de render', 'p1', 0, {
      bk: 1,
      g: 'g3',
    }),
    newTask('Probar en tablet', 'p2', 0, {
      bk: 1,
      g: 'g6',
    }),
    newTask('Prueba de color', 'p1', 0, {
      m: 2,
    }),
    newTask('Luces de prueba', 'p1', 0, {
      w: 14,
    }),
    newTask('Instalador de Windows', 'p2', 0, {
      w: 15,
    }),
    newTask('Sincronizar dispositivos', 'p2', 0, {
      m: 4,
    }),
    newTask('Animar secuencia 1', 'p1', 0, {
      m: 4,
    }),
    newTask('Texturas del set', 'p1', 0, {
      m: 5,
    }),
    newTask('Pruebas en el celular', 'p2', 0, {
      m: 5,
    }),
    newTask('Render de prueba', 'p1', 0, {
      m: 6,
    }),
    newTask('Lista de piezas', 'p3', 0, {
      m: 7,
    }),
    newTask('Composición final', 'p1', 0, {
      m: 8,
    }),
    newTask('Textos del portafolio', 'p3', 0, {
      m: 8,
    }),
    newTask('Actualizar reel', 'p3', 0, {
      m: 9,
    }),
    newTask('Enviar a estudios', 'p3', 0, {
      m: 10,
    }),
  ],
  F: {},
  J: {
    '12-1': 'La cámara 3 funciona mejor baja.\nProbar la escena con menos luces.',
  },
});

const SAMPLE_GOALS = {
  g1: ['Revisar guion técnico', 'Grabar audio de referencia', 'Ajustar tiempos del animatic'],
  g2: [
    'Cerrar cambios del animatic',
    'Layout secuencia 1',
    'Layout secuencia 2',
    'Cámaras secuencia 3',
    'Modelos base del set',
  ],
  g3: ['Luces de prueba', 'Texturas del set', 'Render de prueba', 'Prueba de color', 'Animar secuencia 1'],
  g4: ['Definir las vistas'],
  g5: ['Vista de mes', 'Probar vista de semana', 'Tablero con colores', 'Instalador de Windows'],
  g6: ['Sincronizar dispositivos', 'Pruebas en el celular'],
  g7: ['Lista de piezas'],
  g8: ['Textos del portafolio', 'Actualizar reel'],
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
    ['Dibujar', 'day', 1, '', 0.87],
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
  ['Corto animado', 'Agenda digital', 'Portafolio 3D'].every(
    (name, i) => o.N.find(n => n.id === 'p' + (i + 1))?.t === sampleText(name, 'es', l),
  );
