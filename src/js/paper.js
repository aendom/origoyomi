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
    inSquares(document.querySelector('main').clientHeight - (settings.mark === 'foot' ? 3 : 2) * SQUARE) +
      'px',
  );
  // The wide year: months of whole squares when little width is lost that way
  const whole = inSquares(room / 12) * 12;
  time.style.setProperty('--months', (whole > room * 0.92 ? whole : Math.floor(room / 120) * 120) + 'px');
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

// Days in whole squares, or in one and a half on narrow windows, and the names of the habits in whole ones. Every month of
// a year uses the same frame, so that changing the month moves nothing. January 2027 also shows the end of 2026: the frame
// keeps room for those days where it can, and elsewhere that month takes narrower days.
const MONTH_DAYS = 31;

const dayWidth = px => (px < 2 * SQUARE ? Math.floor(px / 10) * 10 : inSquares(px));

function fitHabits() {
  const hab = $('hab'),
    room = roomInside(hab),
    wide = innerWidth > 1000,
    n = habitDays().length,
    space = room - 13 * SQUARE,
    usual = dayWidth(space / MONTH_DAYS),
    most = state.y === 2027 ? MONTH_DAYS + 4 : MONTH_DAYS,
    frame = usual * (usual * most <= space ? most : MONTH_DAYS),
    day = Math.min(usual, dayWidth(frame / n));
  if (wide) {
    hab.style.setProperty('--hg', `${inSquares(room - 2 * SQUARE - frame)}px ${frame}px minmax(0,1fr)`);
    hab.style.setProperty('--strip', inSquares((frame - 2 * SQUARE) / 12) + 'px');
  } else hab.style.removeProperty('--hg');
  hab.style.setProperty('--slots', wide && day >= SQUARE ? frame / day : Math.max(n, MONTH_DAYS));
  // In a day of two squares the middle is a line of the paper: its number goes in the first square
  hab.classList.toggle('pairs', wide && day % (2 * SQUARE) === 0);
}

const fitPaper = () => {
  ({ time: fitCalendar, proj: fitProjects, hab: fitHabits })[state.tab]?.();
  if (!stroke) fitSheet();
};

// Rows for each day of the week: as many as fit, the same for every day that does not need more
function rowsOfDay(above, needs) {
  const room = Math.floor(document.querySelector('main').clientHeight / SQUARE) - 3 - above;
  for (let r = 6; r > 3; r--) if (needs.reduce((sum, n) => sum + Math.max(r, n), 0) <= room) return r;
  return 3;
}
