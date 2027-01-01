// A small month to choose a day, under what it changes. `pickDay(button, date, done)` can be called from anywhere.
// What can also be a whole week or a whole month says so with `scale`: 'd', 'w', 'm', or '' for none. Then the name of a week
// and the name of the month can be chosen too, and `done` gets the scale after the value: a date, a week or a month.
const daysBox = document.createElement('div');
daysBox.id = 'cal';
daysBox.hidden = true;
daysBox.setAttribute('role', 'dialog');

let picking = null;

function daysHtml() {
  const { month: m, value, scale } = picking,
    wide = scale != null,
    title = tr('monthYear', { m: monthName(m), y: yearOfMonth(m) }),
    whole = scale === 'm' && value === m,
    column = d => weekday(d) + (wide ? 2 : 1);
  return `<div class="pd-head"><button data-a="daysOf" data-v="${m - 1}" aria-label="${tr('monthBefore')}" ${m ? '' : 'disabled'}>‹</button>${wide ? `<button class="pd-month ${whole ? 'on' : ''}" data-a="monthPicked" data-v="${m}" aria-pressed="${whole}">${title}</button>` : `<b>${title}</b>`}<button data-a="daysOf" data-v="${m + 1}" aria-label="${tr('monthAfter')}">›</button></div><div class="pd-days ${wide ? 'wide' : ''}">${wide ? '<span></span>' : ''}${[...tr('dayInitials')].map(l => `<span>${l}</span>`).join('')}${weeksOfMonth(
    m,
  )
    .map((w, row) => {
      const chosen = scale === 'w' && value === w,
        name = wide
          ? `<button class="pd-week ${chosen ? 'on' : ''}" style="grid-area:${row + 2}/1" data-a="weekPicked" data-v="${w}" aria-pressed="${chosen}" aria-label="${tr('week', { n: weekNumber(w) })}">${weekShort(w)}</button>`
          : '';
      return (
        name +
        [0, 1, 2, 3, 4, 5, 6]
          .map(i => dateOf(w, i))
          .filter(d => d.getMonth() === m % 12)
          .map(d => {
            const on = scale !== 'w' && scale !== 'm' && d.getTime() === value?.getTime?.();
            return `<button class="d${weekday(d)} ${on ? 'on' : ''} ${chosen || whole ? 'in' : ''} ${isT(d) ? 'now' : ''}" style="grid-area:${row + 2}/${column(d)}" data-a="dayPicked" data-v="${d.getDate()}" aria-label="${dayTitle(d)}" aria-pressed="${on}">${d.getDate()}</button>`;
          })
          .join('')
      );
    })
    .join(
      '',
    )}</div>${wide ? `<div class="pd-foot"><button data-a="noDay" ${scale ? '' : 'class="on"'}>${tr('noDate')}</button></div>` : ''}`;
}

function showDays() {
  daysBox.innerHTML = daysHtml();
  daysBox.hidden = false;
  const r = picking.button.getBoundingClientRect(),
    { offsetWidth: w, offsetHeight: h } = daysBox;
  const left = picking.scale == null ? r.right - w : r.left;
  daysBox.style.left = Math.max(8, Math.min(left, innerWidth - 8 - w)) + 'px';
  // Above when it does not fit below
  daysBox.style.top = (r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + 'px';
  // One stop for the keyboard among the days; the arrows move through them
  const days = [...daysBox.querySelectorAll('[data-a=dayPicked]')],
    first = daysBox.querySelector('.pd-days .on[data-a=dayPicked]') || days[0];
  for (const b of days) b.tabIndex = b === first ? 0 : -1;
  (daysBox.querySelector('.on') || first).focus();
}

function pickDay(button, value, done, scale) {
  if (picking?.button === button) return closeDays(true);
  daysBox.setAttribute('aria-label', tr('changeDay'));
  const month =
    scale === 'm'
      ? value
      : scale === 'w'
        ? monthOfWeek(value)
        : value
          ? Math.max(0, monthOf(value))
          : todayPlace().month;
  picking = { button, value, done, scale, month };
  // A window that is open covers everything that is not inside it
  (button.closest('dialog') || document.body).append(daysBox);
  button.classList.add('picking');
  showDays();
}

// With `back`, the keyboard returns to where it was: the goal that is being written, or the day that was touched
function closeDays(back) {
  if (!picking) return;
  const { button } = picking;
  picking = null;
  daysBox.hidden = true;
  button.classList.remove('picking');
  if (back === true) ((button.id === 'gw-new' && $('gs')) || $(button.id))?.focus();
}

function choseDay(value, scale = 'd') {
  const { button, done } = picking;
  done(value, scale);
  if (picking) closeDays(true);
  else $(button.id)?.focus();
}

document.addEventListener(
  'pointerdown',
  e => {
    if (picking && !e.target.closest('#cal') && !picking.button.contains(e.target)) closeDays(true);
  },
  true,
);

document.addEventListener(
  'keydown',
  e => {
    if (!picking) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      return closeDays(true);
    }
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key],
      on = document.activeElement;
    if (!step || on.dataset.a !== 'dayPicked') return;
    e.preventDefault();
    const d = new Date(2027, picking.month, +on.dataset.v + step);
    if (monthOf(d) < 0) return;
    if (monthOf(d) !== picking.month) {
      picking.month = monthOf(d);
      showDays();
    }
    daysBox.querySelector(`[data-a=dayPicked][data-v="${d.getDate()}"]`).focus();
  },
  true,
);

// The keyboard of a phone changes the window when it goes: the month follows its button. Scrolling closes it
addEventListener('resize', () => picking && showDays());
document.addEventListener('scroll', e => e.target !== daysBox && closeDays(), true);
