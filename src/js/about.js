// About: a full page over the planner, opened from the last line of the settings.
const VERSION = '/* build:version */';

// The folded strip shows today's date; the bands on it are only a drawing.
// Each band is [left, width, top, project colour], in percent.
const FOLDS = [
  {
    lines: 12,
    size: 22,
    bands: [
      [0, 75, 8, 0],
      [0, 50, 40, 1],
      [58, 42, 72, 2],
    ],
  },
  {
    lines: 7,
    size: 13,
    bands: [
      [0, 60, 2, 0],
      [28, 72, 22, 1],
      [0, 35, 42, 1],
      [42, 58, 62, 0],
      [0, 28, 82, 2],
    ],
  },
  {
    lines: 7,
    size: 16,
    bands: [
      [0, 42, 6, 0],
      [28.5, 43, 30, 1],
      [14.3, 28.5, 54, 0],
      [57, 43, 78, 2],
    ],
  },
  {
    lines: 8,
    size: 25,
    bands: [
      [18, 82, 25, 0],
      [18, 82, 62.5, 1],
    ],
  },
];

const aboutStrip = () => {
  const now = new Date(),
    heads = [
      now.getFullYear(),
      bothMonths(now.getMonth()),
      weekApart(now),
      tr('dayStamp', { n: now.getDate(), d: tr('daysShort')[weekday(now)] }),
    ];
  return `<div class="fold" role="img" aria-label="${tr('foldLabel')}">${FOLDS.map(
    (f, i) =>
      `<div><b>${heads[i]}</b><span>${'<i></i>'.repeat(f.lines)}${f.bands.map(([l, w, t, c]) => `<u style="left:${l}%;width:${w}%;top:${t}%;height:${f.size}%;background:var(--p${c})"></u>`).join('')}</span></div>`,
  ).join(
    '',
  )}</div><div class="foldn">${['year', 'month', 'weekField', 'day'].map(k => `<span><span class="b">${tr(k)}</span></span>`).join('')}</div>`;
};

const aboutHtml = () => {
  const kanji = '<span lang="ja">折暦</span>',
    site = ' <a href="https://aendom.com" target="_blank" rel="noopener">aendom.com</a>',
    texts = tr('aboutTexts');
  return `<header><button id="about-close" data-a="aboutClose"><svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>${tr('aboutBack')}</button></header>
<main><h1 id="about-title"><span class="b">ORIGOYOMI</span><span class="b">${kanji}</span></h1>${aboutStrip()}
<div class="qa">${tr('aboutTitles')
    .map(
      (t, i) =>
        `<section><h2>${t}</h2><p>${texts[i].replace('折暦', kanji)}${i === 2 ? site : ''}</p></section>`,
    )
    .join('')}</div></main>
<footer><span>${tr('version', { v: VERSION })}</span><span>${tr('licence')}</span><span>Alejandro Treviño (AENDOM)</span></footer>`;
};
