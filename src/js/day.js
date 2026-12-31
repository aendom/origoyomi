// --- the full day: hours, tasks and notes, and a sheet to draw on
const DAY_DATES = ['title', 'strip', 'box'];

// The three large folds of 0.21 are now the strip
if (!DAY_DATES.includes(settings.dayDate)) settings.dayDate = 'strip';

const PEN_WIDTHS = [0.5, 2.2, 5];

let penWidth = 0,
  clearAsked = false,
  // Height of the sheet for each unit of width; the page to draw on takes this shape
  sheetShape = 2 / 3;

// The date of the page, in its first row: written like the headings of the columns, or folded. Today is in colour and any
// other day in ink. The month and the year open their own view.
const dayDate = date => {
  const month = date.getMonth(),
    year = date.getFullYear(),
    hot = isT(date) ? 'hot' : 'hot other',
    open = (action, value, text, name) =>
      `<button data-a="${action}" data-v="${value}" title="${tr('open', { x: name })}">${text}</button>`,
    name = tr('months')[month],
    part = {
      m: open('month', Math.max(0, monthOf(date)), innerWidth > 640 ? name : tr('monthsShort')[month], name),
      y: open('openYear', year, tr('yearStamp', { y: year }), year),
    },
    inOrder = () => [...settings.order].map(k => part[k]).join('');
  if (settings.dayDate === 'title') {
    part.d = `<span class="${hot}">${dayTitle(date)}</span>`;
    return `<div class="day-title">${inOrder()}</div>`;
  }
  if (settings.dayDate === 'box') {
    part.d = '';
    return `<div class="day-title day-box"><b class="${hot}">${date.getDate()}</b><span>${tr('days')[weekday(date)]}</span>${inOrder()}</div>`;
  }
  const stamp = tr(settings.order === 'mdy' ? 'dayStampLast' : 'dayStamp', {
      n: `<b>${date.getDate()}</b>`,
      d: `<span>${tr('days')[weekday(date)]}</span>`,
    }),
    // Number and weekday are one piece each, also where the number carries its own sign, as in 23日
    pieces = stamp
      .split(/(<span>.*<\/span>)/)
      .filter(x => x.trim())
      .map(x => (x.startsWith('<span') ? x : `<em>${x.trim()}</em>`))
      .join('');
  part.d = `<span class="${hot}">${pieces}</span>`;
  return `<div class="folded" data-rise="6">${inOrder()}</div>`;
};

// The way out stands exactly where the way in was, at the end of the first row
const dayBar = date =>
  `<div class="hd bar">${dayDate(date)}<button class="ib go-full shut" data-a="up" data-v="3">${ICONS.shut}<span>${tr('closeDay')}</span></button></div>`;

// One empty place always waits after the last task
const freePlace = key =>
  adderKey === key
    ? ''
    : `<button class="free" data-a="plus" data-v="${key}" aria-label="${tr('addDay')}" title="${tr('addDay')}">${statusIcon(0)}</button>`;

const clearButton = () =>
  clearAsked
    ? `<button class="ib ask1" id="inkclear" data-a="inkclear">${tr('clearAsk')}</button>`
    : `<button class="ib" id="inkclear" data-a="inkclear" aria-label="${tr('clearInk')}" title="${tr('clearInk')}">${ICONS.blank}</button>`;

const drawingTools = () => {
  const pick = (action, i, on, label, inside) =>
    `<button class="ib" id="${action === 'tool' ? 'tl' : 'wd'}${i}" data-a="${action}" data-v="${i}" aria-pressed="${on}" aria-label="${label}" title="${label}">${inside}</button>`;
  return `<div class="tl">${tr('pens')
    .slice(0, 3)
    .map((t, i) =>
      pick('tool', i, penTool === i, t, `<i class="dot" style="background:${INK_COLORS[i]}"></i>`),
    )
    .join('')}<u></u>${tr('widths')
    .map((t, i) => pick('width', i, penWidth === i, t, `<i class="wide${i}"></i>`))
    .join(
      '',
    )}<u></u>${pick('tool', 3, penTool === 3, tr('pens')[3], ICONS.rub)}<button class="ib" data-a="inkback" aria-label="${tr('undoStroke')}" title="${tr('undoStroke')}">${ICONS.undo}</button><u></u><button class="ib" data-a="inksave" aria-label="${tr('saveDrawing')}" title="${tr('saveDrawing')}">${ICONS.save}</button>${clearButton()}<small id="tip" aria-live="polite">${tip}</small></div>`;
};

// One month below the hours, or two: the one before until the 15th, the one after from the 16th.
// The pair stays where it is while days are clicked in it, so that nothing moves under the pointer.
const SMALL_MONTHS = ['1', '2'];

if (!SMALL_MONTHS.includes(settings.months)) settings.months = '2';

let heldMonths = null;

const monthsBelow = () => {
  const day = dateOf(state.week, state.day),
    m = monthOf(day);
  if (settings.months === '1') return [m];
  if (heldMonths?.includes(m) && heldMonths.length === 2) return heldMonths;
  return day.getDate() > 15 ? [m, m + 1] : [m - 1, m];
};

// The month of the day is in ink, and its neighbour muted. The week is in the colour of today or, any other, in ink.
// The planner starts in the last days of 2026: the days before them are there to be seen only.
const smallMonth = m => {
  const here = m === monthOf(dateOf(state.week, state.day)),
    days = Array.from({ length: daysOfMonth(m) }, (_, i) => new Date(2027, m, i + 1)),
    row = d => Math.floor((d.getDate() - 1 + weekday(days[0])) / 7) + 3,
    week = days.filter(d => weekOfDate(d) === state.week);
  return `<div class="mc ${here ? 'here' : ''}">${m < 0 ? `<b>${monthName(m)}</b>` : `<button class="mct" data-a="month" data-v="${m}" aria-label="${tr('open', { x: monthName(m) })}">${monthName(m)}</button>`}${[...tr('dayInitials')].map(l => `<span>${l}</span>`).join('')}${week.length ? `<i class="${state.week === todayPlace().week ? 'is-now' : ''}" style="grid-area:${row(week[0])}/${weekday(week[0]) + 1}/auto/span ${week.length}"></i>` : ''}${days
    .map(d => {
      const k = keyOfDate(d);
      return `<button class="md1 d${weekday(d)} ${k === dayKey() ? 'on' : ''} ${isT(d) ? 'now' : ''}" style="grid-area:${row(d)}/${weekday(d) + 1}" ${d < dateOf(0) ? 'disabled' : `data-a="fullDayOf" data-v="${k}" data-drop="d:${k}"`} aria-label="${dayTitle(d)}">${d.getDate()}</button>`;
    })
    .join('')}</div>`;
};

const smallMonths = () => `<div class="mcs">${monthsBelow().map(smallMonth).join('')}</div>`;

const fullDay = k =>
  `${dayBar(dateOf(state.week, state.day))}<div class="full" data-sc="p"><div class="fa" data-sc="f${k}">${hourStrip(k)}${smallMonths()}</div><div class="fb" data-sc="n${k}"><h2 class="t1">${tr('tasks')}</h2><div class="un" data-drop="d:${k}">${untimedTasks(k)}${freePlace('d:' + k)}</div><h2 class="t2">${tr('notes')}</h2>${logBox(k)}</div><div class="fc">${drawingTools()}<div class="fs2"><svg id="sheet" preserveAspectRatio="xMinYMin meet" role="img" aria-label="${tr('drawArea')}"><g id="ig">${strokesSvg(k)}</g><path id="lv" d="M0 0" fill="${INK_COLORS[penTool] || 'transparent'}"/></svg><p id="hint" ${ink[k]?.length ? 'hidden' : ''}>${ICONS.pen}${tr('drawHere')}</p></div></div></div>`;

// What the sheet shows: the page, as tall as its frame, grown to hold every stroke
const sheetBounds = k => {
  let [a, b, c, d] = pageBounds(k, 960 * sheetShape);
  if ((d - b) / (c - a) < sheetShape) d = b + (c - a) * sheetShape;
  else c = a + (d - b) / sheetShape;
  return [a, b, c, d];
};

const fitSheet = () => {
  const sheet = $('sheet'),
    r = sheet?.getBoundingClientRect();
  if (!r?.width || !r.height) return;
  sheetShape = r.height / r.width;
  const [a, b, c, d] = sheetBounds(dayKey());
  sheet.setAttribute('viewBox', `${a} ${b} ${c - a} ${d - b}`);
};

const askClear = on => {
  clearAsked = on;
  const b = $('inkclear');
  if (b) b.outerHTML = clearButton();
  if (on) $('inkclear')?.focus();
};

// The drawing of the day as a picture, on the colour of the paper
const saveDrawing = async () => {
  const k = dayKey();
  if (!ink[k]?.length) return;
  const [a, b, c, d] = pageBounds(k),
    canvas = document.createElement('canvas'),
    pen = canvas.getContext('2d'),
    look = getComputedStyle(document.body),
    colour = name => look.getPropertyValue(name).trim();
  canvas.width = (c - a) * 2;
  canvas.height = (d - b) * 2;
  pen.fillStyle = colour('--bg');
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.scale(2, 2);
  pen.translate(-a, -b);
  for (const s of ink[k]) {
    pen.fillStyle = colour(['--ink', '--p0', '--p1'][s.i]);
    pen.fill(new Path2D(strokePath(s.p, s.w)));
  }
  const picture = await new Promise(done => canvas.toBlob(done, 'image/png')),
    saved = await saveFile(`origoyomi-${isoDate(dateOf(state.week, state.day))}.png`, picture, 'image/png');
  if (!saved && $('tip')) $('tip').textContent = tr('saveFailed');
};
