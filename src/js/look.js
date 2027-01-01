// Paper, palette and light. A palette is [name, kanji, light colours, dark colours]; each colour list is
// bg, ink, mut, line, dot, on, p0..p5 (p0..p5 are the six project colours). Text needs 4.5:1 contrast.
const PALETTES = {
  ai: [
    'Ai',
    '藍',
    '#fdfefd #1f3a66 #56698a #a9b7c8 #b4c1d0 #ffffff #1f5f96 #b5402c #4f7440 #7a4f8a #8a6a1f #3f6f78',
    '#171c26 #dfe6ef #98a6ba #435067 #3d4a5f #171c26 #7db4e0 #ee8f78 #a5c48f #c3a0d6 #dcb96a #8cc3c9',
  ],
  sumi: [
    'Sumi',
    '墨',
    '#f5f6f4 #2a2a2a #646663 #bfc1bc #c0c2bd #ffffff #2a2a2a #c03a1a #6f716d #8a5a3c #4f5f73 #8a6812',
    '#1b1b1a #eceae5 #a09f9a #4a4a47 #41413e #1b1b1a #eceae5 #ed7350 #a2a19b #d0a384 #a9b8cc #d9b95c',
  ],
  asagi: [
    'Asagi',
    '浅葱',
    '#eaf5f5 #0f3f47 #436a70 #a3c5c7 #a3c8ca #ffffff #007a86 #bd4a33 #8a6608 #3d5f9e #4d7540 #8f4a78',
    '#0e2427 #dcefee #8fb0b1 #35565a #2d4d51 #0e2427 #5fc3cb #f0917b #dcb758 #9db8ea #a3cb92 #dd9fc6',
  ],
  kon: [
    'Kon',
    '紺',
    '#f7f9fd #1b2f5e #566585 #a9b6d0 #b5c1d8 #ffffff #274a9c #bd4c2c #2f7a5b #8a6410 #7b4a93 #3a6f86',
    '#1b2f5e #f7f6ef #b9c4de #4a64a0 #456099 #14234a #f2b230 #f0836a #9fd0b5 #a9c1f2 #d7a9d9 #e6dcc0',
  ],
  tetsu: [
    'Tetsu',
    '鉄',
    '#f4f8f5 #12362f #4c6b62 #a8c2b8 #afc8be #ffffff #1f6b57 #8a6208 #b3503a #3f5f8a #7a4c78 #5d6b2c',
    '#10302c #e8efe9 #9fbab0 #3b6058 #35584f #10302c #8fc7ab #e9b44c #ee9179 #a3bfe6 #d8a8cf #c9d08a',
  ],
  fuji: [
    'Fuji',
    '藤',
    '#f4f3fa #37335e #656089 #bcb8d8 #c0bcdb #ffffff #625cab #b04a76 #2f757c #96601a #4d7540 #9c4a3c',
    '#211f33 #e9e7f5 #a9a5c8 #4b4768 #46425f #211f33 #a9a3ec #e592b4 #83c4c9 #e3b877 #a9cf98 #ec9c8a',
  ],
  sakura: [
    'Sakura',
    '桜',
    '#fcf3f3 #4a2436 #7d5a68 #dcbfc6 #e0c4ca #ffffff #b0476a #5f6b2e #5c5a9c #a3522c #2f7272 #7a5a1e',
    '#2a1a22 #f6e6ea #c0a2ac #5e4350 #553c48 #2a1a22 #f0a6bb #c3c987 #b7b3ea #eaa682 #8fc9c4 #dfc07c',
  ],
  kaki: [
    'Kaki',
    '柿',
    '#fcf5ec #43291a #7a5f4c #dcc6ae #dfcbb5 #ffffff #b5490f #2f6a6b #5a4632 #7d5c10 #8a3a4e #4d6b35',
    '#241910 #f5e9da #bda58e #574232 #4e3b2d #241910 #f39a55 #85c4c0 #d9c2a4 #e3c05e #e99aa6 #aecb8c',
  ],
  matcha: [
    'Matcha',
    '抹茶',
    '#f3f6e6 #26301a #5d6847 #c0caa0 #c5ceaa #ffffff #55701c #7a4a2e #3d6178 #a8442f #7b4b7a #80620e',
    '#1b2112 #edf1dc #a9b48d #465032 #3f492d #1b2112 #b5cf6a #d9a884 #9dc1d9 #ee927b #d4a7d3 #e2c264',
  ],
  yuki: [
    'Yuki',
    '雪',
    '#ffffff #1a1a1a #5c5c5c #c4c4c4 #cacaca #ffffff #1a1a1a #747474 #484848 #606060 #303030 #6a6a6a',
    '#161616 #f0f0f0 #a3a3a3 #484848 #424242 #161616 #f0f0f0 #8a8a8a #bdbdbd #a3a3a3 #d6d6d6 #7f7f7f',
  ],
};

const PAPERS = ['dots', 'dotgrid', 'grid', 'dotlines', 'lines', 'blank'];

const TODAY_MARKS = ['box', 'row'];

const WEEKENDS = ['none', 'step', 'full'];

// The lines between areas: under the header, between columns and beside the settings
const RULES = ['thin', 'medium', 'thick'];

const root = document.documentElement;

const darkQuery = matchMedia('(prefers-color-scheme:dark)');

let settings = {
    name: '',
    pal: 'ai',
    paper: 'dots',
    dark: null,
    date: 'strip',
    order: 'ymd',
    week: true,
    mark: 'foot',
    today: 'box',
    weekend: 'none',
    dayDate: 'strip',
    lines: 'thin',
    opens: 'cover',
    hours: '24',
    months: '2',
  },
  settingsOpen = false,
  settingsPage = '',
  wipeAsked = null,
  note = '';

try {
  Object.assign(settings, JSON.parse(localStorage.agendaLook || '{}'));
  if (settings.dark == null && localStorage.agendaMode) settings.dark = localStorage.agendaMode === 'dark';
} catch {}

settings.lang = language;

const isDark = () =>
  settings.dark ?? (root.dataset.theme || (darkQuery.matches ? 'dark' : 'light')) === 'dark';

const paletteColors = (p = settings.pal) => PALETTES[p][isDark() ? 3 : 2].split(' ');

// Lines made of points, five to a square: across, and down as well for a grid
const dottedPaper = (d, grid) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" shape-rendering="crispEdges"><path fill="${d}" d="${[0, 4, 8, 12, 16].map(n => `M${n} 0h1v1h-1z${grid ? `M0 ${n}h1v1h-1z` : ''}`).join('')}"/></svg>`)}")`;

const paperImage = (k, d) =>
  ({
    dotgrid: dottedPaper(d, true),
    dotlines: dottedPaper(d, false),
    dots: `radial-gradient(circle,${d} 1px,transparent 1.5px)`,
    grid: `linear-gradient(${d}66 1px,transparent 1px),linear-gradient(90deg,${d}66 1px,transparent 1px)`,
    lines: `linear-gradient(${d}99 1px,transparent 1px)`,
    blank: 'none',
  })[k];

const showTitle = () => {
  $('ttl').textContent = settings.name;
  $('ttl').hidden = !settings.name;
  document.title = settings.name || 'Origoyomi';
  const beside = document.querySelector('.yr1 > span');
  if (beside) beside.textContent = settings.name;
};

function applyLook() {
  const c = paletteColors(),
    s = document.body.style;
  // The same two again, for the parts in ink, which turn them around
  s.setProperty('--page', c[0]);
  s.setProperty('--tint', c[1]);
  ['bg', 'ink', 'mut', 'line', 'dot', 'on', 'p0', 'p1', 'p2', 'p3', 'p4', 'p5'].forEach((n, i) =>
    s.setProperty('--' + n, c[i]),
  );
  s.setProperty('--pp', paperImage(settings.paper, c[4]));
  // Dots sit where the lines would cross; squares and lines already divide the days of a month
  s.setProperty('--po', settings.paper === 'dots' ? SQUARE / -2 + 'px' : '0px');
  s.setProperty('--sep', ['dots', 'blank'].includes(settings.paper) ? '45%' : '0%');
  s.colorScheme = isDark() ? 'dark' : 'light';
  try {
    localStorage.agendaLook = JSON.stringify(settings);
  } catch {}
  showTitle();
  showToday();
  $('gear').setAttribute('aria-expanded', settingsOpen);
  $('set').hidden = !settingsOpen;
  if (!settingsOpen) return;
  // The panel is drawn again: keep the keyboard where it was
  const focused = document.activeElement?.id;
  $('set').innerHTML =
    ({ look: appearanceHtml, date: dateSettingsHtml, data: dataHtml, help: helpHtml }[settingsPage]?.(c) ??
      settingsHtml()) + `<div class="foot">${COMPACT_LOGO}</div>`;
  if (focused && $('set').contains($(focused))) $(focused).focus({ preventScroll: true });
  showToday();
}

const appearanceHtml = c => {
  const papers = PAPERS.map(
      (k, i) =>
        `<button class="pa" id="l-${k}" data-a="paper" data-v="${k}" aria-pressed="${settings.paper === k}"><span style="background-image:${escapeHtml(paperImage(k, c[4]))}"></span>${tr('papers')[i]}</button>`,
    ).join(''),
    palettes = Object.entries(PALETTES)
      .map(([k, v]) => {
        const x = paletteColors(k),
          bars = x.slice(6).map(y => `<i style="background:${y}"></i>`);
        return `<button class="pl" id="l-${k}" data-a="pal" data-v="${k}" aria-pressed="${settings.pal === k}" style="background:${x[0]};color:${x[1]}"><span>${v[0]}<span lang="ja">${v[1]}</span></span><span>${bars.join('')}</span></button>`;
      })
      .join(''),
    lights = ['lightOn', 'lightOff']
      .map(
        (t, v) =>
          `<button class="lt ${isDark() == v ? 'on' : ''}" id="l-d${v}" data-a="light" data-v="${v}" aria-pressed="${isDark() == v}">${tr(t)}</button>`,
      )
      .join('');
  return `${settingsBack('appearance')}
<h3>${tr('light')}</h3><div class="g" style="grid-template-columns:1fr 1fr">${lights}</div>
<h3>${tr('color')}</h3><div class="g" style="grid-template-columns:1fr 1fr">${palettes}</div>
<h3>${tr('paper')}</h3><div class="g" style="grid-template-columns:repeat(3,1fr)">${papers}</div>
<h3>${tr('rules')}</h3>${choices('lines', RULES, tr('ruleWidths'), v => `<span class="rlp ${v}"><i></i><i></i></span>`)}
<div class="marks"><h3>${tr('appName')}</h3>${choices('mark', MARKS, tr('marks'), v => `<span class="mk ${v}"><i></i></span>`)}</div>`;
};

// The first line of a page of the settings: its name, and the way back
const settingsBack = title =>
  `<button class="back" id="set-back" data-a="setPage" data-v=""><svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>${tr(title)}</button>`;

// A line that opens a page, with what is chosen in it now
const settingsLine = (page, title, value) =>
  `<button class="set2" id="set-${page}" data-a="setPage" data-v="${page}"><span>${tr(title)}</span><small>${value}</small><svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></button>`;

const settingsHtml = () => {
  const languages = Object.keys(LANGS)
    .map(l => `<option value="${l}" ${l === language ? 'selected' : ''}>${LANGS[l].lang}</option>`)
    .join('');
  return `<label class="one"><b>${tr('title')}</b><input id="nm" maxlength="40" value="${escapeHtml(settings.name)}" placeholder="${tr('titleHint')}" autocomplete="off"></label>
<label class="one"><b>${tr('language')}</b><select id="lng">${languages}</select></label>
<label class="one"><b>${tr('opens')}</b><select id="opn">${OPENINGS.map(o => `<option value="${o}" ${settings.opens === o ? 'selected' : ''}>${tr(o === 'day' ? 'today' : o)}</option>`).join('')}</select></label>
<div class="pages">${settingsLine('look', 'appearance', `${PALETTES[settings.pal][0]}, ${tr(isDark() ? 'lightOff' : 'lightOn').toLowerCase()}`)}${settingsLine('date', 'dates', tr('orders')[DATE_ORDERS.indexOf(settings.order)])}${settingsLine('data', 'data', settings.saved ? tr('lastBackup', { d: dayMonth(new Date(settings.saved + 'T12:00')) }) : tr('noBackup'))}${settingsLine('help', 'help', '')}<button class="set2" id="abl" data-a="about"><span>${tr('about')}</span><svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg></button></div>`;
};
