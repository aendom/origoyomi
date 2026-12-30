// Today's date in the header, the planner's name, and the settings for both.
// settings.date: strip, text, day or none. settings.order: ymd, dmy or mdy. settings.week: show the week.
// settings.dayDate, the date of the full day: title, strip or box.
// settings.mark, where the name goes: foot, spine or bar, and the same three in ink. Phones have no room for it.
const DATE_LOOKS = ['strip', 'text', 'day', 'none'];

const DATE_ORDERS = ['ymd', 'dmy', 'mdy'];

const MARKS = ['foot', 'spine', 'bar', 'footink', 'ink', 'barink'];

// Hidden, until 0.22, is now the quietest one. `ink` is the spine, which was the first in ink
if (!MARKS.includes(settings.mark)) settings.mark = 'foot';

const markPlace = () => (settings.mark === 'ink' ? 'spine' : settings.mark.replace('ink', ''));

const weekday = d => (d.getDay() + 6) % 7;

// The week is written apart from its number, "S 12"
const weekApart = d => weekShort(weekOfDate(d)).replace(/^(\D+)(\d)/, '$1 $2');

const bothMonths = m =>
  `<span class="wide">${tr('months')[m]}</span><span class="narrow">${tr('monthsShort')[m]}</span>`;

// Each part is [scale it opens, text]; the scale is the depth of the calendar
const todayParts = (order = settings.order, week = settings.week, d = new Date()) => {
  const name = { d: tr('daysShort')[weekday(d)], n: d.getDate() },
    part = {
      y: [0, tr('yearStamp', { y: d.getFullYear() })],
      m: [1, bothMonths(d.getMonth())],
      w: [2, weekApart(d)],
      d: [3, tr(order === 'mdy' ? 'dayStampLast' : 'dayStamp', name)],
    };
  return { ymd: 'ymwd', dmy: 'dwmy', mdy: 'mdyw' }[order]
    .split('')
    .filter(k => week || k !== 'w')
    .map(k => part[k]);
};

const todayHtml = (tag = 'button') => {
  const d = new Date(),
    parts = todayParts(),
    attrs = v =>
      tag === 'button'
        ? `data-a="today" data-v="${v}" title="${tr('today')}: ${tr(['year', 'month', 'weekField', 'day'][v])}"`
        : '';
  if (settings.date === 'none') return '';
  if (settings.date === 'day')
    return `<${tag} class="now-day" ${attrs(3)}><b>${d.getDate()}</b><span>${tr('days')[weekday(d)]}<br><span>${tr('monthYear', { m: tr('monthsShort')[d.getMonth()], y: d.getFullYear() })}${settings.week ? ', ' + weekApart(d) : ''}</span></span></${tag}>`;
  return `<div class="now-${settings.date}">${parts.map(([v, t]) => `<${tag} class="${v === 3 ? 'hot' : ''}" ${attrs(v)}>${t}</${tag}>`).join('')}</div>`;
};

// Every panel rises or falls the same few pixels, whatever its width, so that the edges meet
const foldStrips = () =>
  document.querySelectorAll('.now-strip, .folded').forEach(e =>
    [...e.children].forEach((p, i) => {
      if (p.offsetWidth)
        p.style.transform = `skewY(${((Math.atan((e.dataset.rise || 7) / p.offsetWidth) * (i % 2 ? -180 : 180)) / Math.PI).toFixed(2)}deg)`;
    }),
  );

const foldWatcher = new ResizeObserver(foldStrips);

const watchFolds = () => {
  foldWatcher.disconnect();
  document.querySelectorAll('.now-strip > *, .folded > *').forEach(p => foldWatcher.observe(p));
  foldStrips();
};

const showToday = () => {
  $('now').innerHTML = todayHtml();
  $('now').hidden = settings.date === 'none';
  document.body.dataset.today = settings.today;
  document.body.dataset.weekend = settings.weekend;
  document.body.dataset.lines = settings.lines;
  document.body.dataset.mark = markPlace();
  document.body.dataset.ink = settings.mark.includes('ink');
  document.body.dataset.date = settings.date;
  $('mark').title = tr('about');
  watchFolds();
};

const choices = (key, values, names, picture) =>
  `<div class="g ${{ 2: 'two', 4: 'four' }[values.length] || 'three'}">${values
    .map(
      (v, i) =>
        `<button class="ch" id="l-${key}-${v}" data-a="look" data-k="${key}" data-v="${v}" aria-pressed="${settings[key] === v}"><span>${picture(v)}</span>${names[i]}</button>`,
    )
    .join('')}</div>`;

const dateSettingsHtml = () => {
  const d = new Date(),
    plain = o =>
      todayParts(o, false, d)
        .map(([v, t]) => (v === 1 ? tr('monthsShort')[d.getMonth()] : t))
        .join(' · '),
    look = {
      strip: '<span class="fs"><i></i><i></i><i></i></span>',
      text: `<small>${dayMonth(d)}</small>`,
      day: `<b>${d.getDate()}</b>`,
      none: '',
    };
  return `${settingsBack('dates')}
<h3>${tr('order')}</h3><div class="rows">${DATE_ORDERS.map((o, i) => `<button id="l-order-${o}" data-a="look" data-k="order" data-v="${o}" aria-pressed="${settings.order === o}"><span>${tr('orders')[i]}</span><small>${plain(o)}</small></button>`).join('')}<button id="l-week" data-a="look" data-k="week" data-v="${settings.week ? '' : 1}" role="switch" aria-checked="${!!settings.week}"><span>${tr('showWeek')}</span><i></i></button></div>
<h3>${tr('dateTop')}</h3>${choices('date', DATE_LOOKS, tr('dateLooks'), v => look[v])}
<h3>${tr('fullDay')}</h3>${choices('dayDate', DAY_DATES, tr('dayDates'), v => (v === 'strip' ? look.strip : `<span class="ttp ${v}"><i></i><i></i></span>`))}
<h3>${tr('todayMark')}</h3>${choices('today', TODAY_MARKS, tr('todayMarks'), v => `<span class="tdp ${v}"><b>${d.getDate()}</b></span>`)}
<h3>${tr('weekend')}</h3>${choices('weekend', WEEKENDS, tr('weekends'), v => `<span class="wkp w-${v}">${'<i></i>'.repeat(7)}</span>`)}`;
};
