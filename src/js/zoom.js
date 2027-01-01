// The year, three scales in one page: it opens into the chosen month, and the month into the chosen week.
// A click on another month or week moves what is open; a click on the one already open, or on its name, goes there.

// The week that is open: the chosen one if it touches the month, or this week, or the first of the month
const openWeek = () => {
  const weeks = weeksOfMonth(state.month),
    now = todayPlace();
  if (weeks.includes(state.week)) return state.week;
  return state.month === now.month && weeks.includes(now.week) ? now.week : weeks[0];
};

const daysOfMonth = m => new Date(2027, m + 1, 0).getDate();

const keyOfDate = d => weekOfDate(d) + '-' + weekday(d);

// The day of a goal. Goals from before they had one fall on the Friday of their week
const goalDate = g => dateOf(g.w, g.d ?? 4);

// Its place in the months, as a number: 2.5 is the middle of March
const goalPlace = g => {
  const d = goalDate(g),
    m = monthOf(d);
  return m + (d.getDate() - 0.5) / daysOfMonth(m);
};

const FAR = 100 / 31;

// Light that falls from one part of a scale over the whole of the next one
const beam = (from, to, end, now) =>
  `<svg class="zbeam ${now ? 'is-now' : ''}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M${from} 0H${to}L${end} 40H0z"/></svg>`;

// A band starts with its name, after any mark that would fall on it.
// Names of goals go beside their marks while there is room; the rest keep the name as a tooltip
function bandGoals(p, a, b, width) {
  const Y0 = yearStart(),
    room = (width * (b - a + 1)) / 12,
    G = p.g
      .filter(g => goalPlace(g) >= Y0 + a && goalPlace(g) < Y0 + b + 1)
      .map(g => ({ g, x: Math.max(10, ((goalPlace(g) - Y0 - a) / (b - a + 1)) * room) }));
  const long = p.t.length * (/[^\u0000-\u2fff]/.test(p.t) ? 16 : 8);
  let start = 10;
  for (const { x } of G) if (x - 8 < start + long && x + 8 > start) start = x + 14;
  let taken = start + long + 10;
  return (
    `<button class="bt" style="margin-inline-start:${start}px" data-a="see" data-v="${p.id}">${escapeHtml(p.t)}</button>` +
    G.map(({ g, x }, i) => {
      const w = 18 + g.t.length * 8,
        next = i + 1 < G.length ? G[i + 1].x - 10 : room - 6,
        side =
          goalStatus(g) === 2
            ? ''
            : x - 10 >= taken && x + w <= next
              ? 'after'
              : x - w >= taken
                ? 'before'
                : '';
      taken = Math.max(taken, x + (side === 'after' ? w : 14));
      const name = `${escapeHtml(g.t)}, ${goalDayText(g)}`;
      return `<button class="dm q${goalStatus(g)}" style="left:${(x / room) * 100}%" data-a="zoomGoal" data-v="${g.w}" title="${name}" aria-label="${escapeHtml(g.t)}, ${goalDayText(g)}, ${tr('goalStates')[goalStatus(g)]}">${side ? `<span class="${side}">${escapeHtml(g.t)}</span>` : ''}</button>`;
    }).join('')
  );
}

function zoomYear(width, squares) {
  const P = projectsThisYear(),
    Y0 = yearStart(),
    now = todayPlace().month;
  return `<div class="yg" id="yg" style="min-height:${(2 + Math.max(1, P.length) * squares) * SQUARE}px;grid-template-rows:${2 * SQUARE}px repeat(${Math.max(1, P.length)},${squares * SQUARE}px) minmax(0,1fr)">${tr(
    'months',
  )
    .map(
      (m, i) =>
        `<button class="ym ${state.month === Y0 + i ? 'lit' : ''} ${Y0 + i === now ? 'is-now' : ''}" style="grid-column:${i + 1}" data-a="zoomMonth" data-v="${Y0 + i}" data-drop="m:${Y0 + i}" aria-label="${m}" aria-current="${state.month === Y0 + i}"><b class="${Y0 + i === now ? 'now' : ''}">${i + 1}</b><span>${tr('monthsShort')[i]}</span></button>`,
    )
    .join(
      '',
    )}${projectNodes().length ? '' : `<button class="first" data-a="newp">${ICONS.plus}${tr('newProject')}</button>`}${P.map(
    (p, i) => {
      const [a, b] = clipToYear(p);
      return `<div class="bn ${squares < 2 ? 'low' : ''} ${projectDone(p) ? 'fin' : ''}" style="${colorVar(p)};grid-column:${a + 1}/${b + 2};grid-row:${i + 2}" data-bn="${p.id}" data-a="see" data-v="${p.id}" title="${escapeHtml(p.t)}">${bandGoals(p, a, b, width)}<i class="eg" data-eg="a" style="left:0" title="${tr('changeStart')}"></i><i class="eg" data-eg="b" style="right:0" title="${tr('changeEnd')}"></i></div>`;
    },
  ).join('')}</div>`;
}

function zoomMonth(open) {
  const m = state.month,
    today = todayPlace(),
    days = Array.from({ length: daysOfMonth(m) }, (_, i) => new Date(2027, m, i + 1)),
    G = goalsWhere(g => monthOf(goalDate(g)) === m).map(o => ({ ...o, d: goalDate(o.g) })),
    rows = {};
  // Goals share a row unless they fall in the same week
  G.forEach(o => (o.row = rows[o.g.w] = (rows[o.g.w] || 0) + 1));
  return `<div class="zm" style="--goals:${Math.max(1, ...G.map(o => o.row))}">${days
    .map((d, i) => {
      const k = keyOfDate(d),
        T = d < dateOf(0) ? [] : dayTasks(k),
        lit = weekOfKey(k) === open;
      return `<button class="zd d${weekday(d)} ${lit ? 'lit' : ''} ${weekOfKey(k) === today.week ? 'is-now' : ''}" style="left:${i * FAR}%" data-a="zoomDay" data-v="${k}" data-drop="d:${k}" aria-label="${dayTitle(d)}"><b class="${isT(d) ? 'now' : ''}">${i + 1}</b><span>${tr('dayInitials')[weekday(d)]}</span>${T.slice(
        0,
        T.length > 3 ? 2 : 3,
      )
        .map(t => `<i class="${t.s[k] ? 'dn' : ''}" style="${colorVar(projectById(t.r))}"></i>`)
        .join('')}${T.length > 3 ? `<small>+${T.length - 2}</small>` : ''}</button>`;
    })
    .join('')}${weeksOfMonth(m)
    .map(w => {
      // Where the week starts inside the month: its Monday, or the first day of the month
      const at = Math.max(0, Math.round((dateOf(w) - days[0]) / 864e5));
      return `<button class="zs ${w === open ? 'lit' : ''} ${w === today.week ? 'is-now' : ''} ${at === days.length - 1 ? 'end' : ''}" style="left:${at * FAR}%" data-a="zoomWeek" data-v="${w}" aria-label="${tr('week', { n: weekNumber(w) })}">${weekLabel(w)}</button>`;
    })
    .join('')}${G.map(o => {
    const at = Math.max(0, Math.min(days.length - 1, Math.round((o.d - days[0]) / 864e5))),
      // Near the end of the month the name goes before its mark
      late = at > 25;
    return `<button class="zg ${late ? 'late' : ''}" style="${colorVar(o.p)};${late ? `right:${100 - (at + 1) * FAR}%` : `left:${at * FAR}%`};top:${(5 + o.row - 1) * SQUARE}px" data-a="zoomGoal" data-v="${o.g.w}" title="${tr('goalOf', { x: escapeHtml(o.p.t) })}"><i class="q${goalStatus(o.g)}"></i><span>${escapeHtml(o.g.t)}</span></button>`;
  }).join('')}</div>`;
}

const zoomWeek = w =>
  `<div class="zw">${tr('days')
    .map((name, d) => {
      const q = w + '-' + d,
        date = dateOf(w, d);
      return `<div class="zc d${d}" data-blank="d:${q}" data-drop="d:${q}"><button data-a="mday" data-v="${q}" aria-label="${tr('open', { x: dayTitle(date) })}"><b class="${isT(date) ? 'now' : ''}">${date.getDate()}</b><span>${name}</span></button><div>${dayTasks(
        q,
      )
        .map(t => taskLine(t, q))
        .join('')}${adderHtml('d:' + q)}${goalsWhere(g => keyOfDate(goalDate(g)) === q)
        .map(goalLine)
        .join('')}</div></div>`;
    })
    .join('')}</div>`;

// Width of the three scales, without the column of their names
const zoomWidth = () => {
  const narrow = innerWidth <= 1000,
    names = (narrow ? 6 : 8) * SQUARE,
    room = roomInside($('time')) - names,
    // Two squares for each day when little is lost
    whole = inSquares(room / 31) * 31;
  return [names, whole > room * 0.92 ? whole : inSquares(room)];
};

function renderZoom() {
  const n = Math.max(1, projectsThisYear().length),
    m = state.month,
    w = openWeek(),
    today = todayPlace(),
    [names, width] = zoomWidth(),
    // What is left for the projects under the names of the months, with six squares for the week
    free = Math.floor(document.querySelector('main').clientHeight / SQUARE) - 1 - 2 - 2 - 7 - 2 - 7,
    squares = n < 4 || n * 2 <= free ? 2 : 1,
    first = new Date(2027, m, 1),
    length = daysOfMonth(m),
    a = Math.max(0, Math.round((dateOf(w) - first) / 864e5)),
    b = Math.min(length, Math.round((dateOf(w, 6) - first) / 864e5) + 1),
    at = m - yearStart(),
    loose = state.T.filter(t => t.w === w && !Object.keys(t.s).some(q => weekOfKey(q) === w)).sort(byProject);
  renderingColumn = 'year';
  return `<div class="zoom" data-sc="y" style="--names:${names}px;--wide:${width}px"><div class="zt"><h1 class="yh ${state.y === today.y ? 'has-now' : ''}">${yearNav()}</h1></div>${zoomYear(width, squares)}<i></i>${beam((at / 12) * 100, ((at + 1) / 12) * 100, length * FAR, m === today.month)}<div class="zt"><button class="${m === today.month ? 'is-now' : ''}" data-a="month" data-v="${m}" aria-label="${tr('open', { x: monthName(m) })}">${monthName(m)}</button></div>${zoomMonth(w)}<i></i>${beam(a * FAR, b * FAR, 100, w === today.week)}<div class="zt" data-drop="w:${w}"><button class="${w === today.week ? 'is-now' : ''}" data-a="week" data-v="${w}" aria-label="${tr('open', { x: tr('week', { n: weekNumber(w) }) })}">${tr('week', { n: weekNumber(w) })}</button><div class="tray">${loose.map(t => taskLine(t)).join('')}</div></div>${zoomWeek(w)}</div>`;
}
