// The cover: what there is, from the year to today. It always stands on today, wherever the calendar is.
const OPENINGS = ['cover', 'day'];

if (!OPENINGS.includes(settings.opens)) settings.opens = 'cover';

// "1 goal, 3 pending": nothing is said of what there is none of
const counted = (...pairs) =>
  pairs
    .filter(([, n]) => n)
    .map(([key, n]) => tr(key)[n === 1 ? 0 : 1].replace('{n}', n))
    .join(', ') || '&nbsp;';

const coverHead = (depth, title, under) =>
  `<button class="ch1" data-a="today" data-v="${depth}" aria-label="${tr('open', { x: title })}"><b>${title}</b><span>${under}</span></button>`;

function coverYear(now) {
  const Y0 = (now.y - 2027) * 12,
    P = projectNodes().filter(p => p.b >= Y0 && p.a < Y0 + 12 && !projectDone(p)),
    today = new Date(),
    // The part of the year behind us, from 0 to 1
    gone = Math.max(
      0,
      Math.min(
        1,
        (monthOf(today) - Y0 + (today.getDate() - 1) / daysOfMonth(Math.max(0, monthOf(today)))) / 12,
      ),
    );
  return `${coverHead(0, now.y, counted(['projectCount', P.length]))}<div class="cps">${P.map(p => {
    const a = Math.max(0, p.a - Y0) / 12,
      b = Math.min(12, p.b - Y0 + 1) / 12,
      month = i => tr('monthsShort')[i % 12],
      g = p.g.find(x => goalStatus(x) < 2),
      done = Math.max(a, Math.min(b, gone));
    return `<button class="cp" style="${colorVar(p)}" data-a="see" data-v="${p.id}"><span><b>${escapeHtml(p.t)}</b><small>${p.a === p.b ? month(p.a) : tr('range', { a: month(p.a), b: month(p.b) })}</small></span><i><i style="left:${a * 100}%;width:${(b - a) * 100}%"></i><i style="left:${a * 100}%;width:${(done - a) * 100}%"></i></i><span>${g ? `<i class="q${goalStatus(g)}"></i><em>${escapeHtml(g.t)}</em><small>${dayMonth(goalDate(g))}</small>` : ''}</span></button>`;
  }).join(
    '',
  )}${projectNodes().length ? '' : `<button class="first" data-a="newp">${ICONS.plus}${tr('newProject')}</button>`}</div>`;
}

function coverMonth(now) {
  const m = now.month,
    first = weekday(new Date(2027, m, 1)),
    T = state.T.filter(t => t.m === m && t.w == null && !Object.keys(t.s).length).sort(byProject),
    G = goalsWhere(g => monthOf(goalDate(g)) === m),
    today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: daysOfMonth(m) }, (_, i) => {
      const d = new Date(2027, m, i + 1),
        o = G.find(x => goalDate(x.g).getTime() === d.getTime()),
        k = keyOfDate(d);
      return `<button class="d${weekday(d)} ${d < today ? 'past' : ''} ${o ? 'goal' : ''}" style="${o ? colorVar(o.p) : ''};grid-column:${weekday(d) + 1};grid-row:${Math.floor((i + first) / 7) + 2}" data-a="openDay" data-v="${k}" aria-label="${dayTitle(d)}" ${o ? `title="${escapeHtml(o.g.t)}"` : ''}><b class="${isT(d) ? 'now' : ''}">${i + 1}</b></button>`;
    }).join(''),
    row = Math.floor((today.getDate() - 1 + first) / 7) + 2;
  return `${coverHead(1, monthName(m), counted(['goalCount', G.filter(o => goalStatus(o.g) < 2).length], ['pendingCount', T.filter(t => t.st !== 2).length]))}<div class="cc">${[...tr('dayInitials')].map(l => `<span>${l}</span>`).join('')}${monthOf(today) === m ? `<i style="grid-row:${row}"></i>` : ''}${days}</div><div class="cl" data-drop="m:${m}">${G.map(
    o =>
      `<button class="ci cg" style="${colorVar(o.p)}" data-a="go" data-v="${o.g.w}" title="${tr('goalOf', { x: escapeHtml(o.p.t) })}"><i class="q${goalStatus(o.g)}"></i><b>${escapeHtml(o.g.t)}</b><small>${dayMonth(goalDate(o.g))}</small></button>`,
  ).join('')}${T.map(t => `<div class="ci">${taskLine(t)}</div>`).join('')}</div>`;
}

function coverWeek(now) {
  const w = now.week,
    free = state.T.filter(t => t.w === w && !Object.keys(t.s).some(q => weekOfKey(q) === w)).sort(byProject),
    days = [0, 1, 2, 3, 4, 5, 6].map(d => [d, w + '-' + d]),
    pending = state.T.filter(
      t => !t.ev && (free.includes(t) ? t.st !== 2 : days.some(([, q]) => t.s[q] === 0)),
    ).length;
  return `${coverHead(2, tr('week', { n: weekNumber(w) }), counted(['pendingCount', pending]))}<div class="cl">${days
    .map(([d, q]) =>
      [...goalsOn(q).map(goalLine), ...dayTasks(q).map(t => taskLine(t, q))]
        .map(
          (line, i) =>
            `<div class="ci cw">${i ? '<span></span>' : `<button class="${isT(dateOf(w, d)) ? 'now' : ''}" data-a="openDay" data-v="${q}" aria-label="${dayTitle(dateOf(w, d))}"><b>${dateOf(w, d).getDate()}</b> ${tr('dayInitials')[d]}</button>`}${line}</div>`,
        )
        .join(''),
    )
    .join(
      '',
    )}</div><div class="cl free1" data-drop="w:${w}">${free.length ? `<h2>${tr('noDay')}</h2>${free.map(t => `<div class="ci">${taskLine(t)}</div>`).join('')}` : ''}</div>`;
}

function coverDay(now) {
  const q = now.week + '-' + now.day;
  renderingColumn = null;
  return `<button class="cn" data-a="today" data-v="3" aria-label="${tr('open', { x: dayTitle(dateOf(now.week, now.day)) })}"><b>${tr('days')[now.day]}</b><strong>${dateOf(now.week, now.day).getDate()}</strong></button><div class="cl">${goalsOn(
    q,
  )
    .map(o => `<div class="ci ct ${settings.hours === '24' ? '' : 'half'}"><span></span>${goalLine(o)}</div>`)
    .join('')}${dayTasks(q)
    .map(
      t =>
        `<div class="ci ct ${settings.hours === '24' ? '' : 'half'}"><span>${
          t.hr?.[q]
            ? hourParts(t.hr[q][0])
                .map((x, i) => (i && x ? `<small>${x}</small>` : x))
                .join('')
            : ''
        }</span>${taskLine(t, q)}</div>`,
    )
    .join('')}${adderHtml('d:' + q)}</div>`;
}

function renderCover() {
  const now = todayPlace();
  $('cover').innerHTML =
    `<div class="cvr" data-sc="c"><div class="cv cvy" data-sc="cy">${coverYear(now)}</div><div class="cv" data-sc="cm">${coverMonth(now)}</div><div class="cv" data-sc="cw">${coverWeek(now)}</div><div class="cv cvd" data-sc="cd" data-blank="d:${now.week}-${now.day}" data-drop="d:${now.week}-${now.day}">${coverDay(now)}</div><button class="cvl" data-a="about" title="${tr('about')}">${COMPACT_LOGO}</button></div>`;
  fitCover();
}

function fitCover() {
  const cover = $('cover'),
    room = roomInside(cover),
    gap = 2 * SQUARE,
    height = document.querySelector('main').clientHeight,
    columns = innerWidth > 1000 ? 4 : innerWidth > 640 ? 2 : 1,
    set = (name, value) => cover.style.setProperty(name, value);
  cover.dataset.columns = columns;
  // Every column a whole number of squares; the day, at the edge, takes what is left
  const wide = inSquares((room - gap * (columns - 1)) / columns);
  set('--cols', columns === 1 ? '1fr' : `repeat(${columns - 1},${wide}px) minmax(0,1fr)`);
  // Below the columns, the logo, with less room around it on low screens
  const foot = (height >= 780 ? 6 : 4) * SQUARE;
  set('--high', columns === 4 ? inSquares(height - SQUARE - foot) + 'px' : 'auto');
  // A project takes three squares. Two more keep it apart from the next one, or one where they do not all fit
  const n = cover.querySelectorAll('.cp').length || 1,
    free = columns === 4 ? inSquares(height - SQUARE - foot - 5 * SQUARE) / SQUARE : 5 * n;
  set('--step', (free < 5 * n ? 4 : 5) * SQUARE + 'px');
}
