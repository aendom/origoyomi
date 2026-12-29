function setStatus(t, v) {
  delete t.bk;
  t.st = v;
  if (v === 2) {
    const k = Object.keys(t.s)
      .sort((a, b) => weekOfKey(a) - weekOfKey(b) || a.split('-')[1] - b.split('-')[1])
      .pop();
    if (k) t.s[k] = 2;
  } else for (const k in t.s) if (t.s[k] === 2) t.s[k] = v;
}

function schedule(t, m, w, d) {
  delete t.bk;
  for (const k in t.s) if (!t.s[k]) delete t.s[k];
  for (const k in t.hr || {}) if (!(k in t.s)) delete t.hr[k];
  t.m = m;
  t.w = w;
  if (w != null) t.m = monthOfWeek(w);
  if (d != null && t.s[w + '-' + d] == null) t.s[w + '-' + d] = 0;
}

function moveTo(t, key) {
  const i = key.indexOf(':'),
    a = key.slice(0, i),
    v = key.slice(i + 1);
  if (a === 'm') schedule(t, +v, null);
  if (a === 'w') schedule(t, null, +v);
  if (a === 'd') {
    const [w, d] = v.split('-').map(Number);
    schedule(t, null, w, d);
  }
  if (a === 'k') setStatus(t, +v);
}

const whenText = t => {
  const k = Object.keys(t.s)
    .sort((a, b) => weekOfKey(a) - weekOfKey(b) || a.split('-')[1] - b.split('-')[1])
    .pop();
  if (k) {
    const [w, d] = k.split('-').map(Number),
      date = dateOf(w, d);
    return tr('cardDate', { i: tr('dayInitials')[d], date: dayMonth(date) + yearSuffix(date.getFullYear()) });
  }
  if (t.w != null) return weekLabel(t.w);
  return t.m != null ? monthName(t.m) + yearSuffix(yearOfMonth(t.m)) : tr('noDate');
};
