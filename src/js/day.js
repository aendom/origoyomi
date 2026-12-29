// --- the full day: hours, tasks and notes, and a sheet to draw on
const DAY_DATES = ['strip', 'box', 'folds'];

const PEN_WIDTHS = [0.5, 1, 2.2];

let penWidth = 1,
  clearAsked = false,
  // Height of the sheet for each unit of width; the page to draw on takes this shape
  sheetShape = 2 / 3;

// The date of the page. Today is in colour and any other day in ink. The month and the year open their own view.
const dayDate = date => {
  const month = date.getMonth(),
    year = date.getFullYear(),
    long = tr('days')[weekday(date)],
    hot = isT(date) ? 'hot' : 'hot other',
    open = (action, value, text) =>
      `<button data-a="${action}" data-v="${value}" title="${tr('open', { x: text })}">${text}</button>`,
    m = open('month', Math.max(0, monthOf(date)), tr('months')[month]),
    y = open('openYear', year, tr('yearStamp', { y: year }));
  if (settings.dayDate === 'box')
    return `<div class="day-box"><b class="${hot}">${date.getDate()}</b><div><span>${long}</span><div>${settings.order === 'ymd' ? y + ' ' + m : m + ' ' + y}</div></div></div>`;
  const stamp = tr(settings.order === 'mdy' ? 'dayStampLast' : 'dayStamp', {
      n: `<b>${date.getDate()}</b>`,
      d: `<span>${long}</span>`,
    }),
    // Number and weekday are one piece each, also where the number carries its own sign, as in 23日
    pieces = stamp
      .split(/(<span>.*<\/span>)/)
      .filter(x => x.trim())
      .map(x => (x.startsWith('<span') ? x : `<em>${x.trim()}</em>`))
      .join(''),
    part = { y, m, d: `<span class="${hot}">${pieces}</span>` };
  return `<div class="folded day-${settings.dayDate}" data-rise="${settings.dayDate === 'folds' ? 12 : 9}">${[...settings.order].map(k => part[k]).join('')}</div>`;
};

// The way out, beside the seven days of the week: moving to another one does not leave the page
const dayWeek = () =>
  `<nav class="wx" aria-label="${tr('week', { n: weekNumber(state.week) })}"><button class="shut" data-a="up" data-v="3" aria-label="${tr('closeDay')}" title="${tr('closeDay')}">${ICONS.shut}</button>${[
    ...tr('dayInitials'),
  ]
    .map((l, d) => {
      const date = dateOf(state.week, d);
      return `<button class="dn7 ${state.day === d ? 'on' : ''} ${isT(date) ? 'now' : ''}" data-a="day" data-v="${d}" ${state.day === d ? 'aria-current="date"' : ''} aria-label="${tr('open', { x: dayTitle(date) })}">${date.getDate()}<span>${l}</span></button>`;
    })
    .join('')}</nav>`;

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

const fullDay = k =>
  `<div class="full" data-sc="p"><div class="fa" data-sc="f${k}">${dayWeek()}<div class="fd">${dayDate(dateOf(state.week, state.day))}</div>${hourStrip(k)}</div><div class="fb" data-sc="n${k}"><h2 class="t1">${tr('tasks')}</h2><div class="un" data-drop="d:${k}">${untimedTasks(k)}${freePlace('d:' + k)}</div><h2 class="t2">${tr('notes')}</h2>${logBox(k)}</div><div class="fc">${drawingTools()}<div class="fs2"><svg id="sheet" preserveAspectRatio="xMinYMin meet" role="img" aria-label="${tr('drawArea')}"><g id="ig">${strokesSvg(k)}</g><path id="lv" d="M0 0" fill="${INK_COLORS[penTool] || 'transparent'}"/></svg><p id="hint" ${ink[k]?.length ? 'hidden' : ''}>${ICONS.pen}${tr('drawHere')}</p></div></div></div>`;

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
