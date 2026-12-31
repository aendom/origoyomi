// Weeks run without a break: 1 is the week of Monday 4 January 2027, 0 the one before, 53 the first of 2028.
// Months do the same: 0 is January 2027, 12 is January 2028. So one key is one real day in any year.
const dateOf = (w, d = 0) => new Date(2027, 0, 4 + 7 * (w - 1) + d);

const monthOf = d => (d.getFullYear() - 2027) * 12 + d.getMonth();

const monthOfWeek = w => Math.max(0, monthOf(dateOf(w, 3)));

const weekOfDate = d =>
  Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2027, 0, 4)) / 6048e5) + 1;

const firstWeek = y => weekOfDate(new Date(y, 0, 4));

const yearOfWeek = w => dateOf(w, 3).getFullYear();

const weekNumber = w => w - firstWeek(yearOfWeek(w)) + 1;

const weeksOfMonth = m => {
  const a = weekOfDate(new Date(2027, m, 1)),
    b = weekOfDate(new Date(2027, m + 1, 0));
  return Array.from(
    {
      length: b - a + 1,
    },
    (_, i) => a + i,
  );
};

const yearOfMonth = m => 2027 + Math.floor(m / 12);

const monthName = m => tr('months')[(m + 12) % 12];

const yearStart = () => (state.y - 2027) * 12;

const yearSuffix = y => (y === state.y || y < 2027 ? '' : ' ’' + (y % 100));

const weekShort = w => tr('weekShort', { n: weekNumber(w) });

const weekLabel = w => weekShort(w) + yearSuffix(yearOfWeek(w));
