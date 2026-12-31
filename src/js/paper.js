// --- paper: rows, columns and pattern share one square, so that the content sits on the paper
const SQUARE = 20;

const inSquares = px => Math.floor(px / SQUARE) * SQUARE;

let yearWidth = 120,
  fittedDepth = -1;

// Splits a width into whole squares; the last column takes what is left over
function splitWidth(width, shares) {
  const total = shares.reduce((a, b) => a + b, 0),
    cols = shares.slice(0, -1).map(s => Math.round((width * s) / total / SQUARE) * SQUARE);
  return [...cols, width - cols.reduce((a, b) => a + b, 0)];
}

const roomInside = el => {
  const s = getComputedStyle(el);
  return document.querySelector('main').clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
};

const asTracks = cols => cols.map(c => c + 'px').join(' ');

function fitCalendar() {
  const time = $('time'),
    depth = state.depth,
    room = roomInside(time);
  let tracks = '';
  if (innerWidth > 640 && depth > 0 && depth < 4) {
    if (innerWidth <= 1000 && depth === 3) tracks = asTracks([0, 0, ...splitWidth(room, [1, 1.2])]);
    else {
      const open = splitWidth(room - yearWidth, [1.25, 1, 1.15].slice(0, depth));
      tracks = asTracks([yearWidth, ...open, 0, 0].slice(0, 4));
    }
  }
  // Columns slide when one opens, not when the window changes
  time.style.transition = depth === fittedDepth ? 'none' : '';
  time.style.gridTemplateColumns = tracks;
  fittedDepth = depth;
  // The narrow year: every month the same whole number of squares, or of half squares on low screens
  const height = document.querySelector('main').clientHeight - (depth ? 3 : 4) * SQUARE - SQUARE,
    month = height / 12;
  time.style.setProperty(
    '--month',
    (month >= 2 * SQUARE ? inSquares(month) : Math.max(SQUARE, Math.floor(month / 10) * 10)) + 'px',
  );
  time.style.setProperty(
    '--sheet',
    inSquares(document.querySelector('main').clientHeight - (markPlace() === 'foot' ? 5 : 4) * SQUARE) + 'px',
  );
  // The year with its month and its week
  const zoom = document.querySelector('.zoom');
  if (zoom) {
    const [names, width] = zoomWidth();
    zoom.style.setProperty('--names', names + 'px');
    zoom.style.setProperty('--wide', width + 'px');
  }
}

function fitProjects() {
  const proj = $('proj'),
    room = roomInside(proj),
    shares = innerWidth <= 1000 ? [1, 1, 1] : [1.1, 1, 1, 1];
  proj.style.setProperty(
    '--list',
    Math.max(200, inSquares(document.querySelector('main').clientHeight - 420)) + 'px',
  );
  proj.style.gridTemplateColumns = innerWidth <= 640 ? '' : asTracks(splitWidth(room, shares));
}

// A day takes two squares of the paper, or one where two do not fit, so that its number always stands in a square. Every
// month is the same: changing it moves nothing.
function fitHabits() {
  const hab = $('hab'),
    room = roomInside(hab),
    wide = innerWidth > 1000,
    pair = 2 * SQUARE,
    // The narrowest column for the names, and what the totals need
    pairs = wide && pair * MONTH_DAYS <= room - 7 * SQUARE - 24,
    frame = (pairs ? pair : SQUARE) * MONTH_DAYS,
    names = inSquares(room - 24 - frame),
    set = (name, value) => hab.style.setProperty(name, value);
  hab.classList.toggle('squares', wide);
  hab.classList.toggle('pairs', pairs);
  if (!wide) {
    hab.style.removeProperty('--hg');
    return;
  }
  // Days of one square leave width over: it stays empty after the totals
  set(
    '--hg',
    pairs
      ? `${names}px ${frame}px minmax(0,1fr)`
      : `${Math.min(names, 15 * SQUARE)}px ${frame}px minmax(0,${pair}px)`,
  );
  // The name of the month needs eleven squares: with less, the other months start further on
  const late = Math.max(0, 11 * SQUARE - names);
  set('--late', late + 'px');
  set('--strip', inSquares((frame - late - pair) / 12) + 'px');
}

const fitPaper = () => {
  ({ cover: fitCover, time: fitCalendar, proj: fitProjects, hab: fitHabits })[state.tab]?.();
  if (!stroke) fitSheet();
};

// Rows for each day of the week: as many as fit, the same for every day that does not need more
function rowsOfDay(above, needs) {
  const room = Math.floor(document.querySelector('main').clientHeight / SQUARE) - 3 - above;
  for (let r = 6; r > 3; r--) if (needs.reduce((sum, n) => sum + Math.max(r, n), 0) <= room) return r;
  return 3;
}
