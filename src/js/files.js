// Backups and calendar files

let restoring = null;

// Inside a Claude artifact a page saves files through the host; anywhere else through a normal download
let hostDownloads = null;

const hosted = typeof window.claude?.use === 'function';

if (hosted)
  window.claude
    .use('downloads')
    .then(d => (hostDownloads = d))
    .catch(() => {});

const saveFile = async (filename, text, type) => {
  note = '';
  if (hosted) {
    try {
      if (!hostDownloads) throw 0;
      await hostDownloads.save({ filename, data: new Blob([text], { type }) });
    } catch {
      note = tr('saveFailed');
      applyLook();
      return false;
    }
    return true;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  return true;
};

const isoDate = d =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');

const saveBackup = async () => {
  const strokes = {};
  for (const k in ink)
    if (ink[k].length) strokes[k] = ink[k].map(({ i, p, w }) => ({ i, p, ...(w && { w }) }));
  const {
    name,
    pal,
    paper,
    dark,
    date,
    order,
    week,
    mark,
    today,
    weekend,
    dayDate,
    lines,
    opens,
    hours,
    months,
  } = settings;
  const data = { app: 'origoyomi', format: 1, saved: new Date().toISOString() };
  const saved = await saveFile(
    `origoyomi-${isoDate(new Date())}.json`,
    JSON.stringify({
      ...data,
      look: {
        name,
        pal,
        paper,
        dark,
        date,
        order,
        week,
        mark,
        today,
        weekend,
        dayDate,
        lines,
        opens,
        hours,
        months,
      },
      state,
      ink: strokes,
    }),
    'application/json',
  );
  if (!saved) return;
  settings.saved = isoDate(new Date());
  applyLook();
};

const chooseBackup = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.id = 'backup-file';
  input.hidden = true;
  $('backup-file')?.remove();
  document.body.append(input);
  input.onchange = async () => {
    try {
      restoring = readBackup(JSON.parse(await input.files[0].text()));
      note = '';
      wipeAsked = 'restore';
    } catch {
      restoring = wipeAsked = null;
      note = tr('backupBad');
    }
    input.remove();
    applyLook();
    $('w-restore')?.focus();
  };
  input.click();
};

// A backup can come from anyone, and ids and numbers go into the page's HTML. So nothing is copied as it is:
// every field is rebuilt with the type it must have, and what does not fit is dropped.
const readBackup = file => {
  if (
    !['origoyomi', 'digital-agenda'].includes(file?.app) ||
    !file.state ||
    !Array.isArray(file.state.N) ||
    !Array.isArray(file.state.T)
  )
    throw new Error('not a backup');
  const s = file.state,
    str = (x, max = 5000) => (typeof x === 'string' ? x.slice(0, max) : ''),
    num = (x, min, max, or = null) =>
      typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : or,
    int = (x, min, max, or) => {
      const n = num(x, min, max, or);
      return n == null ? n : Math.round(n);
    },
    id = x => (typeof x === 'string' && /^[\w-]{1,60}$/.test(x) ? x : ''),
    isDay = k => /^\d{1,5}-[0-6]$/.test(k),
    entries = (o, ok, value) =>
      Object.fromEntries(
        Object.entries(o || {})
          .filter(([k]) => ok(k))
          .map(([k, v]) => [k, value(v)]),
      ),
    goal = g => ({
      ...{ id: id(g.id) || newId(), t: str(g.t), w: int(g.w, 0, 9999, 1) },
      ...(g.d != null && { d: int(g.d, 0, 6, 4) }),
      ...(g.ok && { ok: 1 }),
    }),
    kinds = ['project', 'idea', 'concept', 'action', 'maybe', 'text'];
  const N = s.N.filter(n => n && id(n.id) && kinds.includes(n.k)).map(n => {
    const o = { id: n.id, k: n.k, t: str(n.t), x: num(n.x, -1e5, 1e5, 0), y: num(n.y, -1e5, 1e5, 0) };
    if (n.k === 'project') {
      const a = int(n.a, 0, 9999, 0);
      Object.assign(o, { c: int(n.c, 0, 5, 0), a, b: Math.max(a, int(n.b, 0, 9999, a)) });
      o.g = (Array.isArray(n.g) ? n.g : []).filter(Boolean).map(goal);
    }
    if (n.d != null) o.d = int(n.d, -1, 1, 0);
    if (n.h) o.h = str(n.h, 200);
    if (n.rw != null) o.rw = int(n.rw, 0, 9999);
    if (typeof n.ok === 'boolean') o.ok = n.ok;
    if (n.z != null) o.z = int(n.z, 8, 200, 22);
    return o;
  });
  const T = s.T.filter(t => t && id(t.id)).map(t => {
    const o = { id: t.id, t: str(t.t), r: id(t.r), st: int(t.st, 0, 2, 0) };
    o.m = int(t.m, 0, 9999);
    o.w = int(t.w, 0, 9999);
    o.s = entries(t.s, isDay, v => int(v, 0, 2, 0));
    const hours = Object.entries(t.hr || {}).filter(([k, v]) => k in o.s && Array.isArray(v));
    if (hours.length)
      o.hr = Object.fromEntries(hours.map(([k, v]) => [k, [num(v[0], 0, 23.5, 9), num(v[1], 0.5, 24, 1)]]));
    if (t.ev) o.ev = 1;
    if (t.bk) o.bk = 1;
    if (id(t.g)) o.g = t.g;
    if (id(t.n)) o.n = t.n;
    return o;
  });
  const ids = new Set(N.map(n => n.id)),
    L = (Array.isArray(s.L) ? s.L : [])
      .filter(l => Array.isArray(l) && ids.has(l[0]) && ids.has(l[1]))
      .map(l => [l[0], l[1], int(l[2], -1, 1, 0)]);
  const H = (Array.isArray(s.H) ? s.H : [])
    .filter(h => h && id(h.id))
    .map(h => {
      const k = ['day', 'week', 'amount'].includes(h.k) ? h.k : 'day';
      const n = k === 'day' ? 1 : int(h.n, 1, k === 'week' ? 7 : 999, 1);
      return {
        id: h.id,
        t: str(h.t, 80),
        k,
        n,
        u: str(h.u, 30),
        d: entries(h.d, isDay, v => int(v, 0, 999, 0)),
      };
    });
  const month = int(s.month, 0, 9999, 0),
    flag = v => (v ? 1 : 0);
  const state = {
    ...{
      v: 2,
      v5: 1,
      vg: 1,
      vo: s.vo ? 1 : 0,
      tab: 'time',
      depth: 0,
      sel: null,
      flt: '',
      lp: ids.has(s.lp) ? s.lp : '',
    },
    ...{ y: yearOfMonth(month), month, week: int(s.week, 0, 9999, 0), day: int(s.day, 0, 6, 0) },
    open: entries(s.open, k => ids.has(k) || k === GENERAL, flag),
    fo: entries(s.fo, k => id(k), Boolean),
    ...{ N, L, T, H },
    F: entries(
      s.F,
      k => /^\d{1,5}$/.test(k),
      v => str(v, 500),
    ),
    J: entries(s.J, isDay, v => str(v, 1e5)),
  };
  const point = p => [num(p?.[0], -1e4, 1e4, 0), num(p?.[1], -1e4, 1e4, 0), num(p?.[2], 0, 1, 0.45)],
    line = l => ({
      i: int(l?.i, 0, 2, 0),
      p: (Array.isArray(l?.p) ? l.p : []).map(point),
      ...(l?.w > 0 && l.w <= 5 && l.w !== 1 && { w: +l.w }),
    }),
    drawings = entries(file.ink, isDay, v => (Array.isArray(v) ? v : []).map(line).filter(l => l.p.length));
  const l = file.look || {},
    look = { name: str(l.name, 40), dark: typeof l.dark === 'boolean' ? l.dark : null };
  if (Object.hasOwn(PALETTES, l.pal)) look.pal = l.pal;
  if (PAPERS.includes(l.paper)) look.paper = l.paper;
  if (DATE_LOOKS.includes(l.date)) look.date = l.date;
  if (DATE_ORDERS.includes(l.order)) look.order = l.order;
  if (MARKS.includes(l.mark)) look.mark = l.mark;
  if (TODAY_MARKS.includes(l.today)) look.today = l.today;
  if (DAY_DATES.includes(l.dayDate)) look.dayDate = l.dayDate;
  if (RULES.includes(l.lines)) look.lines = l.lines;
  if (WEEKENDS.includes(l.weekend)) look.weekend = l.weekend;
  if (HOURS.includes(l.hours)) look.hours = l.hours;
  if (SMALL_MONTHS.includes(l.months)) look.months = l.months;
  if (OPENINGS.includes(l.opens)) look.opens = l.opens;
  if (typeof l.week === 'boolean') look.week = l.week;
  return { state: normalize(state), ink: drawings, look };
};

// The year on screen as an iCalendar file: tasks with an hour, and goals as whole-day events.
// Hours have no time zone, so they show at the same clock time everywhere.
const calendarFile = year => {
  const pad = n => String(n).padStart(2, '0'),
    day = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()),
    stamp = d => `${day(d)}T${pad(d.getHours())}${pad(d.getMinutes())}00`,
    clean = t => t.replace(/[\\;,]/g, c => '\\' + c).replace(/\r?\n/g, '\\n'),
    now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//origoyomi//EN', 'CALSCALE:GREGORIAN'];
  const event = (uid, title, project, times) => {
    out.push('BEGIN:VEVENT', `UID:${uid}@origoyomi`, `DTSTAMP:${now}`, ...times, `SUMMARY:${clean(title)}`);
    if (project) out.push(`DESCRIPTION:${clean(project.t)}`);
    out.push('END:VEVENT');
  };
  for (const t of state.T)
    for (const [k, [hour, length]] of Object.entries(t.hr || {})) {
      const [w, d] = k.split('-').map(Number),
        start = dateOf(w, d);
      if (start.getFullYear() !== year) continue;
      // The day runs from 5 to 5: small hours belong to the next date
      start.setMinutes((hour < 5 ? hour + 24 : hour) * 60);
      const end = new Date(start);
      end.setMinutes(end.getMinutes() + length * 60);
      event(`${t.id}-${k}`, t.t, projectById(t.r), [`DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`]);
    }
  for (const { p, g } of goalsWhere(g => goalDate(g).getFullYear() === year)) {
    const { w, d } = dayOfGoal(goalDate(g)),
      times = [`DTSTART;VALUE=DATE:${day(dateOf(w, d))}`, `DTEND;VALUE=DATE:${day(dateOf(w, d + 1))}`];
    event('goal-' + g.id, g.t, p, [...times, 'TRANSP:TRANSPARENT']);
  }
  out.push('END:VCALENDAR');
  // Lines longer than 75 bytes continue on the next one after a space
  const bytes = new TextEncoder(),
    fold = line => {
      let text = '',
        size = 0;
      for (const c of line) {
        const n = bytes.encode(c).length;
        if (size + n > 74) {
          text += '\r\n ';
          size = 1;
        }
        text += c;
        size += n;
      }
      return text;
    };
  return out.map(fold).join('\r\n') + '\r\n';
};

const saveCalendar = () => saveFile(`origoyomi-${state.y}.ics`, calendarFile(state.y), 'text/calendar');

// The settings page for all of this. What erases asks first: the line itself turns into the question.
const dataLine = (id, action, text, value, icon, ask) => {
  const asking = ask && wipeAsked === action;
  return `<button id="${id}" data-a="${action}" class="${asking ? 'ask1' : ''}"><span>${asking ? tr(ask) : text}</span><small>${asking ? '' : value}</small>${ICONS[icon]}</button>`;
};

const dataHtml = () =>
  `${settingsBack('data')}
<p class="where">${tr('dataWhere')}</p>
<h3>${tr('backup')}</h3><div class="rows">${dataLine('w-backup', 'backup', tr('backupSave'), settings.saved ? dayMonth(new Date(settings.saved + 'T12:00')) : '', 'down')}${dataLine('w-restore', 'restore', tr('backupOpen'), '', 'up', 'backupAsk')}</div>
<h3>${tr('calendar')}</h3><div class="rows">${dataLine('w-ics', 'ics', tr('icsSave', { y: state.y }), '.ics', 'down')}</div>
<h3>${tr('startOver')}</h3><div class="rows">${dataLine('w-empty', 'empty', tr('startEmpty'), '', 'page', 'wipeAsk')}${dataLine('w-reset', 'reset', tr('sample'), '', 'lines', 'wipeAsk')}</div>
<small id="note" role="status">${note}</small>`;
