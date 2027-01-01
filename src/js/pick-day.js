// A small month to choose a day, under what it changes. `pickDay` can be called from anywhere:
// it needs the button, the day it has now and what to do with the new one.
const daysBox = document.createElement('div');
daysBox.id = 'cal';
daysBox.hidden = true;
daysBox.setAttribute('role', 'dialog');

let picking = null;

function daysHtml() {
  const { month: m, date } = picking,
    first = new Date(2027, m, 1);
  return `<div class="pd-head"><button data-a="daysOf" data-v="${m - 1}" aria-label="${tr('monthBefore')}" ${m ? '' : 'disabled'}>‹</button><b>${tr('monthYear', { m: monthName(m), y: yearOfMonth(m) })}</b><button data-a="daysOf" data-v="${m + 1}" aria-label="${tr('monthAfter')}">›</button></div><div class="pd-days">${[...tr('dayInitials')].map(l => `<span>${l}</span>`).join('')}${Array.from(
    { length: daysOfMonth(m) },
    (_, i) => {
      const d = new Date(2027, m, i + 1),
        on = d.getTime() === date.getTime();
      return `<button class="d${weekday(d)} ${on ? 'on' : ''} ${isT(d) ? 'now' : ''}" ${i ? '' : `style="grid-column:${weekday(first) + 1}"`} data-a="dayPicked" data-v="${i + 1}" tabindex="${on ? 0 : -1}" aria-label="${dayTitle(d)}" aria-pressed="${on}">${i + 1}</button>`;
    },
  ).join('')}</div>`;
}

function showDays() {
  daysBox.innerHTML = daysHtml();
  daysBox.hidden = false;
  const r = picking.button.getBoundingClientRect(),
    { offsetWidth: w, offsetHeight: h } = daysBox;
  daysBox.style.left = Math.max(8, Math.min(r.right, innerWidth - 8) - w) + 'px';
  // Above when it does not fit below
  daysBox.style.top = (r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + 'px';
  daysBox.querySelector('.on')?.focus();
}

function pickDay(button, date, done) {
  if (picking?.button === button) return closeDays(true);
  daysBox.setAttribute('aria-label', tr('changeDay'));
  picking = { button, date, done, month: Math.max(0, monthOf(date)) };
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

function choseDay(date) {
  const { button, done } = picking;
  done(date);
  if (picking) closeDays(true);
  else $(button.id)?.focus();
}

document.body.append(daysBox);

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
