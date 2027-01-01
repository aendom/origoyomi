const $ = i => document.getElementById(i);

const escapeHtml = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');

const svgIcon = p =>
  `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

const ICONS = {
  undo: svgIcon('<path d="M7 5L3.5 8.5 7 12M4 8.5h7.5a4 4 0 010 8H9"/>'),
  reset: svgIcon('<path d="M15.5 7A6.5 6.5 0 1016.5 10M16 3.5V7h-3.5"/>'),
  sun: svgIcon(
    '<circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7L6 6M14 14l1.3 1.3M15.3 4.7L14 6M6 14l-1.3 1.3"/>',
  ),
  moon: svgIcon('<path d="M16 11.8A6.6 6.6 0 018.2 4 6.6 6.6 0 1016 11.8z"/>'),
  edit: svgIcon('<path d="M4 16l.8-3.4L13 4.4l2.6 2.6-8.2 8.2z"/>'),
  ok: svgIcon('<path d="M4 10.5l4 4 8-9"/>'),
  x: svgIcon('<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>'),
  plus: svgIcon('<path d="M10 4.5v11M4.5 10h11"/>'),
  move: svgIcon('<path d="M4 6.5h12M4 10h12M4 13.5h12"/>'),
  back: svgIcon('<path d="M16 10H5M9 5.5L4.5 10 9 14.5"/>'),
  next: svgIcon('<path d="M4 10h11M11 5.5l4.500 4.500-4.500 4.500"/>'),
  open: svgIcon('<path d="M12 3.500h4.500V8M16.500 3.500L11 9M8 16.500H3.500V12M3.500 16.500L9 11"/>'),
  map: svgIcon(
    '<circle cx="5" cy="14" r="2.500"/><circle cx="15" cy="6" r="2.500"/><path d="M7 12.500l6-5"/>',
  ),
  pen: svgIcon('<path d="M4 16.500l.9-3.700L13.500 4.200l2.800 2.800-8.600 8.600z"/>'),
  rub: svgIcon('<path d="M7.500 16.500L3 12l8-8 5.500 5.500-7 7zM7 8l5.500 5.500M9 16.500h7.500"/>'),
  bin: svgIcon('<path d="M4 6h12M8 6V4h4v2M5.500 6l.7 10.500h7.600L14.500 6"/>'),
  copy: svgIcon('<path d="M7 7h9.500v9.500H7zM13 7V3.500H3.500V13H7"/>'),
  link: svgIcon(
    '<circle cx="4.500" cy="10" r="2"/><circle cx="15.500" cy="10" r="2"/><path d="M6.500 10h7"/>',
  ),
  text: svgIcon('<path d="M4.500 6V4.500h11V6M10 4.500v11M8 15.500h4"/>'),
  spark: svgIcon('<path d="M10 3v5M10 12v5M3 10h5M12 10h5"/>'),
  loose: svgIcon(
    '<circle cx="6" cy="6" r="2.300"/><circle cx="14" cy="14" r="2.300" stroke-dasharray="2 2"/>',
  ),
  fit: svgIcon('<path d="M4 7.500V4h3.500M12.500 4H16v3.500M16 12.500V16h-3.500M7.500 16H4v-3.500"/>'),
  shut: svgIcon(
    '<path d="M11 9h5.500M11 9V3.500M11 9l5.500-5.500M9 11H3.500M9 11v5.500M9 11l-5.500 5.500"/>',
  ),
  save: svgIcon('<path d="M10 3v9M6.500 8.500L10 12l3.500-3.500M3.500 13v3.500h13V13"/>'),
  blank: svgIcon('<path d="M4.500 3h8l3 3v11h-11zM12.500 3v3h3M7.500 9.500l5 5M12.500 9.500l-5 5"/>'),
  down: svgIcon('<path d="M10 3.5v9M6 9l4 4 4-4M4 16.5h12"/>'),
  up: svgIcon('<path d="M10 13V3.5M6 7.500l4-4 4 4M4 16.5h12"/>'),
  page: svgIcon('<path d="M5 3.5h10v13H5z"/>'),
  lines: svgIcon('<path d="M5 3.5h10v13H5zM8 8h4M8 11.500h4"/>'),
  gear: svgIcon(
    '<path d="M3 6.500h7M15 6.500h2M3 13.500h2M10 13.500h7"/><circle cx="12.500" cy="6.500" r="2.300"/><circle cx="7.500" cy="13.500" r="2.300"/>',
  ),
};

let idCount = 0;

const newId = () => 'n' + Date.now().toString(36) + idCount++ + Math.floor(Math.random() * 99);
