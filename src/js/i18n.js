// Interface text. Each language is one file in src/lang; build.py puts them all in LANGS.
// tr('key', { x: 1 }) returns the text with {x} filled in. Values are placed as they are: escape them first.
const LANGS = /* build:langs */ {};

// Languages that write month names in lower case inside a date
const LOWER_MONTHS = ['es', 'fr', 'it'];

const firstLanguage = () => {
  try {
    const saved = JSON.parse(localStorage.agendaLook || '{}').lang;
    if (LANGS[saved]) return saved;
    // Planners made before there were languages were in Spanish
    if (localStorage.agenda27) return 'es';
  } catch {}
  return (navigator.languages || []).map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS[l]) || 'en';
};

let language = firstLanguage();

const lang = () => language;

const tr = (key, values) => {
  const text = LANGS[language][key] ?? LANGS.en[key] ?? key;
  return values ? text.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all) : text;
};

const dayTitle = date => tr('dayTitle', { day: tr('days')[(date.getDay() + 6) % 7], n: date.getDate() });

// Text that sits in index.html: data-text sets the content, data-tip the tooltip and accessible name
const translatePage = () => {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-text]').forEach(e => (e.textContent = tr(e.dataset.text)));
  document.querySelectorAll('[data-tip]').forEach(e => {
    e.title = tr(e.dataset.tip);
    e.setAttribute('aria-label', e.title);
  });
};
