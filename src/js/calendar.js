// --- calendar
const monthFraction = w => {
  const d = dateOf(w, 3);
  return Math.max(
    0,
    monthOf(d) + (d.getDate() - 1) / new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(),
  );
};

const clipToYear = p => [Math.max(0, p.a - yearStart()), Math.min(11, p.b - yearStart())];

const projectsThisYear = () => projectNodes().filter(p => p.b >= yearStart() && p.a < yearStart() + 12);

const isT = d => d.toDateString() === new Date().toDateString();

// Projects that do not coincide share a lane, so the column beside the month stays narrow
function projectLanes(P) {
  const lanes = [];
  return P.map(p => {
    const [a, b] = clipToYear(p);
    let i = lanes.findIndex(l => l.every(([c, d]) => b < c || a > d));
    if (i < 0) i = lanes.push([]) - 1;
    lanes[i].push([a, b]);
    return i;
  });
}

const LANES_LEFT = 2 * SQUARE,
  LANES_ROOM = 9 * SQUARE;

const barPlace = ([a, b]) => `top:${(a / 12) * 100}%;height:calc(${((b - a + 1) / 12) * 100}% - 1px)`;

function narrowBars(P) {
  const lane = projectLanes(P),
    n = Math.max(0, ...lane) + 1,
    W = Math.min(SQUARE, LANES_ROOM / n);
  yearWidth = Math.max(6 * SQUARE, LANES_LEFT + Math.ceil((n * W) / SQUARE + 1) * SQUARE);
  return P.map(
    (p, i) =>
      `<button class="vb ${projectDone(p) ? 'fin' : ''}" data-a="see" data-v="${p.id}" data-bar="${p.id}" style="${colorVar(p)};left:${LANES_LEFT + lane[i] * W}px;width:${W - 1}px;${barPlace(clipToYear(p))}" title="${escapeHtml(p.t)}" aria-label="${escapeHtml(p.t)}">${W < 18 ? '' : escapeHtml(p.t)}</button>`,
  ).join('');
}

function wideBars(P) {
  const room = (innerWidth - 100) / (P.length || 1),
    W = Math.min(4 * SQUARE, inSquares(room) || room);
  return P.map(
    (p, i) =>
      `<div class="vb ${projectDone(p) ? 'fin' : ''}" style="${colorVar(p)};left:${3 * SQUARE + i * W}px;width:${W - 1}px;${barPlace(clipToYear(p))}" title="${escapeHtml(p.t)}">${escapeHtml(p.t)}</div>`,
  ).join('');
}

function yearStrip(big) {
  const P = projectsThisYear(),
    Y0 = yearStart();
  return `<div class="st12">${tr('months')
    .map(
      (m, i) =>
        `<button data-a="month" data-v="${Y0 + i}" data-drop="m:${Y0 + i}" aria-label="${m}"><span class="${state.month === Y0 + i ? 'on' : 'b'}">${tr('monthsShort')[i]}</span></button>`,
    )
    .join('')}${big ? wideBars(P) : narrowBars(P)}</div>`;
}

// On phones the month heading also names its year, in the order the language uses
const monthHeading = () => {
  const [before, after] = tr('monthYear', { m: monthName(state.month), y: '|' }).split('|'),
    y = `<span class="yt">${yearOfMonth(state.month)}</span>`;
  return before.trim()
    ? `${before.trim()} ${y}`
    : `<span class="yt">${yearOfMonth(state.month)}${after[0]}</span>${after.slice(1)}`;
};

const columnHeader = (v, t, x = '') =>
  `<div class="hd hh"><button data-a="up" data-v="${v}"><span class="b"><span class="bk">‹ </span>${t}</span></button>${x}</div>`;

// One square for each hour, from five in the morning
function hourStrip(k) {
  const u = SQUARE,
    H = 24 * u,
    Y = h => ((h - 5 + 24) % 24) * u;
  let last = -99;
  const E = state.T.filter(t => t.s[k] != null && t.hr?.[k])
    .map(t => ({
      t,
      h: t.hr[k][0],
      d: t.hr[k][1],
      y: Y(t.hr[k][0]),
    }))
    .sort((a, b) => a.y - b.y);
  return `<div class="h24" style="height:${H}px" data-h24="${k}" data-drop="h:${k}" aria-label="${tr('hours24')}">${Array.from(
    {
      length: 24,
    },
    (_, i) => {
      const n = (i + 5) % 24;
      return `<div class="tc" style="top:${i * u}px">${n % 3 ? '<i></i>' : `<span class="b">${n}</span>`}</div>`;
    },
  ).join('')}${E.map((e, i) => {
    const L = Math.max(e.y, last + SQUARE);
    last = L;
    const lap = E.slice(0, i).filter(o => o.y + o.d * u > e.y).length;
    return `<div class="ev" style="${colorVar(projectById(e.t.r))};top:${e.y}px;height:${Math.min(e.d * u, H - e.y)}px;margin-left:${(lap % 2) * 6}px" data-ev="${e.t.id}" title="${tr('dragMove')}"><i data-rz="1" title="${tr('dragSize')}"></i></div><div class="tk el hh ${e.t.s[k] === 2 ? 'dn' : ''}" style="${colorVar(projectById(e.t.r))};top:${L}px" data-ev="${e.t.id}">${taskRow(e.t, k)}</div>`;
  }).join(
    '',
  )}${adderKey?.startsWith('h:' + k + '@') ? adderHtml(adderKey, `;top:${Y(+adderKey.split('@')[1])}px`) : ''}</div>`;
}

const dayTasks = q =>
  state.T.filter(t => t.s[q] != null).sort(
    (a, b) => (a.hr?.[q]?.[0] ?? -9) - (b.hr?.[q]?.[0] ?? -9) || byProject(a, b),
  );

const untimedTasks = k =>
  state.T.filter(t => t.s[k] != null && !t.hr?.[k])
    .sort(byProject)
    .map(t => taskLine(t, k))
    .join('') + adderHtml('d:' + k);

const logBox = (k, r) =>
  `<div class="lg hh"><textarea class="log" id="log" data-j="${k}" ${r ? `rows="${r}"` : ''} placeholder="${tr('write')}" aria-label="${tr('log')}">${escapeHtml(state.J[k] || '')}</textarea><button class="ib hv" data-a="tomap" aria-label="${tr('lineToMap')}" title="${tr('lineToMap')}">${ICONS.map}</button></div>`;

function renderCalendar() {
  const w = state.week,
    k = dayKey(),
    D0 = state.depth,
    dt = dateOf(w, state.day),
    ph = innerWidth <= 640;
  $('time').className = 'd' + D0;
  if (D0 === 0) {
    const P = projectsThisYear(),
      n = P.length,
      Y0 = yearStart(),
      // Squares for each project, with one of them as the space between two
      band = Math.max(
        2,
        Math.min(5, Math.floor((document.querySelector('main').clientHeight / SQUARE - 10) / (n || 1))),
      ),
      gap = band > 3 ? SQUARE : 1;
    $('year').innerHTML =
      `<div class="yr1"><h1 class="yh b">${yearNav()}</h1><span class="b">${escapeHtml(settings.name)}</span></div>` +
      (ph
        ? yearStrip(1)
        : `<div class="yg" id="yg" data-sc="y" style="grid-template-rows:${5 * SQUARE - gap}px repeat(${Math.max(1, n)},${band * SQUARE - gap}px) minmax(0,1fr);row-gap:${gap}px">${tr(
            'months',
          )
            .map(
              (m, i) =>
                `<button class="ym" style="grid-column:${i + 1}" data-a="month" data-v="${Y0 + i}" data-drop="m:${Y0 + i}" aria-label="${m}"><b class="${state.month === Y0 + i ? 'on' : 'b'}">${i + 1}</b><span class="b">${tr('monthsShort')[i]}</span></button>`,
            )
            .join(
              '',
            )}${projectNodes().length ? '' : `<button class="first" data-a="newp">${ICONS.plus}${tr('newProject')}</button>`}${P.map(
            (p, i) => {
              const [a, b] = clipToYear(p);
              return `<div class="bn ${projectDone(p) ? 'fin' : ''}" style="${colorVar(p)};grid-column:${a + 1}/${b + 2};grid-row:${i + 2}" data-bn="${p.id}"><button data-a="see" data-v="${p.id}">${escapeHtml(p.t)}</button>${p.g
                .filter(g => monthFraction(g.w) >= Y0 + a && monthFraction(g.w) < Y0 + b + 1)
                .map(
                  g =>
                    `<button class="dm q${goalStatus(g)}" style="left:${((monthFraction(g.w) - Y0 - a) / (b - a + 1)) * 100}%" data-a="go" data-v="${g.w}" title="${escapeHtml(g.t)}, ${weekLabel(g.w)}" aria-label="${escapeHtml(g.t)}, ${tr('week', { n: weekNumber(g.w) })}, ${tr('goalStates')[goalStatus(g)]}"></button>`,
                )
                .join(
                  '',
                )}<i class="eg" data-eg="a" style="left:0" title="${tr('changeStart')}"></i><i class="eg" data-eg="b" style="right:0" title="${tr('changeEnd')}"></i></div>`;
            },
          ).join('')}</div>`);
  } else $('year').innerHTML = columnHeader(0, state.y) + yearStrip();
  const un = state.T.filter(t => t.m === state.month && t.w == null && !Object.keys(t.s).length).sort(
    byProject,
  );
  renderingColumn = 'month';
  $('month').innerHTML =
    D0 < 1 || D0 > 3
      ? ''
      : columnHeader(1, monthHeading(), addButton('m:' + state.month, tr('addMonth'))) +
        `<div class="sc" data-sc="m${state.month}">${un.length || adderKey === 'm:' + state.month ? `<div class="tray" data-drop="m:${state.month}">${un.map(taskFlat).join('')}${adderHtml('m:' + state.month)}</div>` : ''}${weeksOfMonth(
          state.month,
        )
          .map(x => {
            const fr = state.T.filter(t => t.w === x && !Object.keys(t.s).some(q => weekOfKey(q) === x)).sort(
                byProject,
              ),
              G = goalsWhere(y => y === x);
            return `<div class="wm" data-drop="w:${x}"><button class="wb" data-a="week" data-v="${x}" aria-label="${tr('open', { x: tr('week', { n: weekNumber(x) }) })}" title="${tr('open', { x: tr('week', { n: weekNumber(x) }) })}"><b class="${D0 > 1 && w === x ? 'on' : 'b'}">${weekShort(x)}</b></button><div>${G.length || fr.length ? `<div class="mw">${G.map(goalLine).join('')}${fr.map(t => taskLine(t)).join('')}</div>` : ''}${[
              ...tr('dayInitials'),
            ]
              .map((l, d) => {
                const q = x + '-' + d,
                  dt = dateOf(x, d),
                  T = dayTasks(q);
                return monthOf(dt) !== state.month && monthOf(dt) >= 0
                  ? ''
                  : `<div class="md d${d} ${monthOf(dt) !== state.month ? 'out' : ''}" data-blank="d:${q}" data-drop="d:${q}"><button class="mn ${D0 === 3 && q === k ? 'on' : ''} ${isT(dt) ? 'now' : ''}" data-a="mday" data-v="${q}" aria-label="${tr('open', { x: dayTitle(dt) })}"><span>${dt.getDate()}</span>${l}</button><div class="mw">${T.map(t => taskLine(t, q)).join('')}${adderHtml('d:' + q)}</div></div>`;
              })
              .join('')}</div></div>`;
          })
          .join('')}</div>`;
  const free = state.T.filter(t => t.w === w && !Object.keys(t.s).some(q => weekOfKey(q) === w)).sort(
      byProject,
    ),
    left = state.T.filter(t => taskInWeek(t, w) && t.st < 2 && !t.ev).length,
    ask = state.N.filter(n => n.k === 'maybe' && n.rw === w && n.ok == null),
    // What each day holds, so that the seven share the height of the window
    needs = [0, 1, 2, 3, 4, 5, 6].map(
      d => dayTasks(w + '-' + d).length + ((state.J[w + '-' + d] || '').trim() ? 1 : 0),
    ),
    dayRows = rowsOfDay(ask.length + (free.length ? free.length + 1 : 0), needs);
  renderingColumn = 'week';
  $('week').innerHTML =
    D0 < 2 || D0 > 3
      ? ''
      : columnHeader(
          2,
          tr('week', { n: weekNumber(w) }),
          `<input id="focus" data-f="${w}" value="${escapeHtml(state.F[w] || '')}" placeholder="${tr('focus')}" aria-label="${tr('focus')}">` +
            (left
              ? `<button class="ib hv" data-a="carry" aria-label="${tr('carry', { n: left, w: weekShort(w + 1) })}" title="${tr('carry', { n: left, w: weekShort(w + 1) })}">${ICONS.next}</button>`
              : '') +
            addButton('w:' + w, tr('addWeek')),
        ) +
        `<div class="sc" data-sc="w${w}" style="--rows:${dayRows}"><div class="tray" data-drop="w:${w}">${free.map(t => taskLine(t)).join('')}${adderHtml('w:' + w)}</div>${ask.map(n => `<div class="ask"><span class="b">${escapeHtml(n.t)}${arrowOf(n)}${tr('cameTrue')}</span><button class="b" data-a="ok" data-v="${n.id}" data-d="1">${tr('yes')}</button><button class="b" data-a="ok" data-v="${n.id}" data-d="0">${tr('no')}</button></div>`).join('')}${[
          ...tr('dayInitials'),
        ]
          .map((l, d) => {
            const q = w + '-' + d,
              j = (state.J[q] || '').trim().split('\n')[0],
              T = dayTasks(q);
            return `<div class="dy d${d} hh" data-blank="d:${q}" data-drop="d:${q}"><button class="dn7 ${D0 === 3 && state.day === d ? 'on' : ''} ${isT(dateOf(w, d)) ? 'now' : ''}" data-a="day" data-v="${d}" aria-label="${tr('open', { x: dayTitle(dateOf(w, d)) })}">${dateOf(w, d).getDate()}<span>${l}</span></button><div>${T.map(t => taskLine(t, q)).join('')}${j ? `<button class="jl" data-a="day" data-v="${d}">${escapeHtml(j)}</button>` : ''}${adderHtml('d:' + q)}</div>${addButton('d:' + q, `${tr('add')}: ${dayTitle(dateOf(w, d))}`)}</div>`;
          })
          .join('')}</div>`;
  const name = dayTitle(dt);
  renderingColumn = 'day';
  $('day').innerHTML =
    D0 < 3
      ? ''
      : D0 === 3
        ? columnHeader(
            2,
            name,
            addButton('d:' + k, tr('addDay')) +
              `<button class="ib" data-a="sheet" aria-label="${tr('openSheet')}" title="${tr('openSheet')}">${ICONS.open}</button>`,
          ) +
          `<div class="sc" data-sc="d${k}"><div class="un" data-drop="d:${k}">${untimedTasks(k)}</div>${hourStrip(k)}${logBox(k)}${ink[k]?.length ? `<button class="th" data-a="sheet" aria-label="${tr('openDrawing')}"><svg viewBox="${pageViewBox(k, 1)}"><rect ${pageRect(k)} fill="none" stroke="var(--line)" vector-effect="non-scaling-stroke"/>${strokesSvg(k)}</svg></button>` : ''}</div>`
        : `<div class="full"><div class="fl" data-sc="f${k}"><button class="mut b" data-a="up" data-v="3">‹ ${tr('week', { n: weekNumber(w) })}</button><div class="hh fh"><h1 class="b">${name}</h1>${addButton('d:' + k, tr('addDay'))}</div><div class="un" data-drop="d:${k}">${untimedTasks(k)}</div>${hourStrip(k)}</div><div class="fr"><div class="tl">${tr(
            'pens',
          )
            .map(
              (t, i) =>
                `<button class="ib" id="tl${i}" data-a="tool" data-v="${i}" aria-pressed="${penTool === i}" aria-label="${t}" title="${t}" style="color:${INK_COLORS[i] || 'inherit'}">${i < 3 ? ICONS.pen : ICONS.rub}</button>`,
            )
            .join(
              '',
            )}<button class="ib" data-a="inkback" aria-label="${tr('undoStroke')}" title="${tr('undoStroke')}">${ICONS.undo}</button><small class="b" id="tip" aria-live="polite">${tip}</small></div>${logBox(k, Math.min(8, Math.max(2, (state.J[k] || '').split('\n').length + 1)))}<svg id="sheet" viewBox="${pageViewBox(k, 1)}" preserveAspectRatio="xMinYMin meet" role="img" aria-label="${tr('drawArea')}"><rect ${pageRect(k)} fill="transparent" stroke="var(--mut)" vector-effect="non-scaling-stroke"/><g id="ig">${strokesSvg(k)}</g><path id="lv" d="M0 0" fill="${INK_COLORS[penTool] || 'transparent'}"/></svg></div></div>`;
  fitCalendar();
}
