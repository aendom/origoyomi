// Habits. A habit is { id, t: name, k: kind, n: number, u: unit, d: { 'week-day': amount } }.
// Kinds: 'day' every day, 'week' n times a week, 'amount' n units a day. Marked days that touch form one band.
let editingHabit = null,
  // The day under the pointer or with the focus, and the mark just made, which shows as it is until the pointer leaves it
  pointedDay = '',
  freshMark = '';

const pointAtDay = button => {
  const day = button?.dataset.k || '';
  if (freshMark && button?.id !== freshMark) {
    $(freshMark)?.classList.remove('fresh');
    freshMark = '';
  }
  if (day === pointedDay) return;
  pointedDay = day;
  document.querySelectorAll('#hab .hd7 > span').forEach(e => e.classList.toggle('at', e.dataset.k === day));
};

// Drawing the page again takes the day from under the pointer for a moment: leaving waits to see if it comes back
let leaving = 0;

const overHabits = button => {
  clearTimeout(leaving);
  if (button) pointAtDay(button);
  else if (pointedDay || freshMark) leaving = setTimeout(pointAtDay, 80);
};

for (const kind of ['pointerover', 'focusin'])
  document.addEventListener(kind, e => {
    if (state.tab === 'hab' && e.pointerType !== 'touch') overHabits(e.target.closest?.('.hc button'));
  });
document.documentElement.addEventListener('pointerleave', () => overHabits());

const habitById = i => state.H.find(h => h.id === i);

const habitTarget = h => (h.k === 'amount' ? h.n : 1);

const habitDone = (h, k) => (h.d[k] || 0) >= habitTarget(h);

const habitHow = h =>
  h.k === 'week'
    ? tr('perWeek', { n: h.n })
    : h.k === 'amount'
      ? `${h.n} ${h.u || tr('habitUnit')}`
      : tr('habitKinds')[0];

const todayKey = () => {
  const n = new Date();
  return weekOfDate(n) + '-' + ((n.getDay() + 6) % 7);
};

// One tap marks the day; amounts go up by one and start again after the target
const nextMark = (h, k) => (habitDone(h, k) ? 0 : (h.d[k] || 0) + 1);

const markHabit = (h, k) => {
  const n = nextMark(h, k);
  freshMark = 'h-' + h.id + '-' + k;
  if (n) h.d[k] = n;
  else delete h.d[k];
};

// Every month has room for 31 days
const MONTH_DAYS = 31;

// The planner starts on 28 December 2026. Until its first week is over, January shows those days in place of its last ones.
const habitsStarting = () => weekOfDate(new Date()) < 1;

// The days of the month on screen
const habitDays = () =>
  weeksOfMonth(state.month)
    .flatMap(w =>
      [0, 1, 2, 3, 4, 5, 6]
        .map(d => ({ w, d, k: w + '-' + d, date: dateOf(w, d) }))
        .filter(x => monthOf(x.date) === state.month || (habitsStarting() && monthOf(x.date) < 0)),
    )
    .slice(0, MONTH_DAYS);

const habitYear = h => {
  const from = state.y === 2027 ? 0 : firstWeek(state.y);
  return Array.from({ length: firstWeek(state.y + 1) - from }, (_, i) => {
    let sum = 0;
    for (let d = 0; d < 7; d++) sum += Math.min(1, (h.d[from + i + '-' + d] || 0) / habitTarget(h));
    return Math.min(1, sum / (h.k === 'week' ? h.n : 7));
  });
};

const habitLabel = (h, x) =>
  `${escapeHtml(h.t)}, ${dayMonth(x.date)}, ${h.k === 'amount' ? `${h.d[x.k] || 0} / ${h.n}` : tr('dayStates')[habitDone(h, x.k) ? 2 : 0]}`;

const habitEditor = h =>
  `<div class="he"><input class="li" id="ht-${h.id}" data-ht="${h.id}" value="${escapeHtml(h.t)}" maxlength="80" aria-label="${tr('name')}"><div class="hk">${['day', 'week', 'amount'].map((k, i) => `<button class="lt ${h.k === k ? 'on' : ''}" id="hk-${k}" data-a="habitKind" data-v="${h.id}" data-k="${k}" aria-pressed="${h.k === k}">${tr('habitKinds')[i]}</button>`).join('')}</div>${
    h.k === 'day'
      ? ''
      : `<div class="hn"><button id="hm" data-a="habitStep" data-v="${h.id}" data-n="-1" aria-label="${tr('less')}">−</button><b>${h.n}</b><button id="hp" data-a="habitStep" data-v="${h.id}" data-n="1" aria-label="${tr('more')}">+</button>${h.k === 'amount' ? `<input class="li" id="hu-${h.id}" data-hu="${h.id}" value="${escapeHtml(h.u || '')}" placeholder="${tr('habitUnit')}" maxlength="30" aria-label="${tr('habitCount')}">` : ''}</div>`
  }<div class="hx"><button class="mut" data-a="habitRemove" data-v="${h.id}">${tr('remove')}</button><button class="hb" data-a="habitEdit" data-v="${h.id}">${tr('ready')}</button></div></div>`;

function renderHabits() {
  const year = !!state.hy,
    days = habitDays(),
    today = todayKey(),
    t = { k: today, date: new Date() },
    strip = `<nav class="hs" aria-label="${state.y}">${year ? '' : `<button class="hy" id="hy" data-a="habitYear" title="${tr('open', { x: state.y })}"><span>${state.y}</span></button>`}${tr(
      'monthsShort',
    )
      .map((m, i) => {
        const v = yearStart() + i,
          on = !year && v === state.month;
        return `<button id="hm-${i}" data-a="habitMonth" data-v="${v}" aria-label="${tr('months')[i]}" ${on ? 'aria-current="true"' : ''}><span class="${on ? 'on' : 'b'}"><i>${m}</i><i>${tr('monthInitials')[i]}</i></span></button>`;
      })
      .join('')}</nav>`,
    numbers = `<div class="hd7">${days
      .map(
        x =>
          `<span data-k="${x.k}" class="${x.d ? '' : 'mo'} ${x.k === today ? 'now' : ''} ${x.k === pointedDay ? 'at' : ''} ${monthOf(x.date) < 0 ? 'out' : ''}"><b>${x.date.getDate()}</b>${tr('dayInitials')[x.d]}</span>`,
      )
      .join('')}</div>`,
    band = h =>
      `<div class="hc">${days
        .map(
          x =>
            `<button class="${x.d ? '' : 'mo'} ${freshMark === `h-${h.id}-${x.k}` ? 'fresh' : ''}" style="--next:${(nextMark(h, x.k) / habitTarget(h)).toFixed(2)}" id="h-${h.id}-${x.k}" data-a="habitMark" data-v="${h.id}" data-k="${x.k}" aria-pressed="${habitDone(h, x.k)}" aria-label="${habitLabel(h, x)}"><i style="height:${(Math.min(1, (h.d[x.k] || 0) / habitTarget(h)) * 100).toFixed(0)}%"></i></button>`,
        )
        .join('')}</div>`,
    bars = h =>
      `<div class="hw" role="img" aria-label="${escapeHtml(h.t)}, ${state.y}">${habitYear(h)
        .map(v => `<i style="height:${(v * 100).toFixed(0)}%"></i>`)
        .join('')}</div>`,
    row = h =>
      `<div class="hr"><button class="hl" id="hl-${h.id}" data-a="habitEdit" data-v="${h.id}" aria-expanded="${editingHabit === h.id}"><span class="b">${escapeHtml(h.t)}</span><small class="b">${escapeHtml(habitHow(h))}</small></button>${
        year
          ? bars(h)
          : `${band(h)}<span class="ht b">${days.filter(x => monthOf(x.date) === state.month && habitDone(h, x.k)).length}</span>`
      }<button class="hq" id="hq-${h.id}" data-a="habitMark" data-v="${h.id}" data-k="${today}" aria-label="${habitLabel(h, t)}">${statusIcon(habitDone(h, today) ? 2 : 0)}${h.k === 'amount' && h.d[today] && !habitDone(h, today) ? `<b>${h.d[today]}</b>` : ''}</button></div>${editingHabit === h.id ? habitEditor(h) : ''}`;
  $('hab').innerHTML =
    `<div class="hh1 ${year ? 'y' : ''}"><h1 class="yh b">${year ? yearNav() : monthName(state.month)}</h1>${strip}${year ? '' : numbers}</div><div class="sc" data-sc="hab">${state.H.map(row).join('')}<label class="ha"><span class="b">${ICONS.plus}</span><input class="li" id="hnew" maxlength="80" placeholder="${tr('newHabit')}" aria-label="${tr('newHabit')}" autocomplete="off"></label></div>`;
  fitHabits();
}
