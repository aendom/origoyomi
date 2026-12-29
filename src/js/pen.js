// Pen
let stroke = null,
  penSeen = false;

const insidePage = ([x, y]) => x >= stroke.b[0] && y >= stroke.b[1] && x <= stroke.b[2] && y <= stroke.b[3];

const penPoint = e => {
  const q = new DOMPoint(e.clientX, e.clientY).matrixTransform($('sheet').getScreenCTM().inverse());
  return [q.x, q.y, e.pointerType === 'pen' ? e.pressure || 0.05 : 0.45];
};

document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#sheet') || (e.button > 0 && e.button !== 5)) return;
  if (e.pointerType === 'pen') penSeen = true;
  else if (e.pointerType === 'touch' && penSeen) return;
  e.preventDefault();
  document.activeElement?.blur?.();
  $('sheet').setPointerCapture(e.pointerId);
  stroke = {
    id: e.pointerId,
    ty: e.pointerType,
    er: penTool === 3 || e.button === 5,
    p: [penPoint(e)],
    g: [],
    b: sheetBounds(dayKey()),
    a: ink[dayKey()] || [],
  };
  if (!stroke.er && !insidePage(stroke.p[0])) stroke = null;
  if (stroke && !stroke.er) $('hint').hidden = true;
});

document.addEventListener('pointermove', e => {
  if (!stroke || stroke.id !== e.pointerId) return;
  const c = e.getCoalescedEvents?.() || [];
  (c.length ? c : [e]).forEach(q => {
    const v = penPoint(q);
    if (stroke.er || insidePage(v)) {
      if (stroke.out) {
        stroke.g.push(stroke.p);
        stroke.p = [];
        stroke.out = 0;
      }
      stroke.p.push(v);
    } else stroke.out = 1;
  });
  if (!stroke.er)
    return $('lv').setAttribute(
      'd',
      [...stroke.g, stroke.p].map(p => strokePath(p, PEN_WIDTHS[penWidth])).join(''),
    );
  const n = stroke.p.slice(-6),
    k = dayKey(),
    L = (ink[k] || []).filter(s => !s.p.some(([x, y]) => n.some(q => Math.hypot(q[0] - x, q[1] - y) < 9)));
  if (L.length !== (ink[k] || []).length) {
    ink[k] = L;
    drawInk();
  }
});

for (const v of ['pointerup', 'pointercancel'])
  document.addEventListener(v, e => {
    if (!stroke || stroke.id !== e.pointerId) return;
    const s = stroke,
      k = dayKey();
    stroke = null;
    $('lv').setAttribute('d', 'M0 0');
    if (s.er) {
      const L = ink[k] || [];
      ink[k] = s.a;
      if (L.length !== s.a.length) setInk(k, L);
    } else
      setInk(k, [
        ...s.a,
        ...[...s.g, s.p].map(p => ({
          i: penTool,
          ...(penWidth !== 1 && { w: PEN_WIDTHS[penWidth] }),
          p,
        })),
      ]);
    tip = s.ty === 'pen' ? `${tr('pressure')} ${Math.round(Math.max(...s.p.map(q => q[2])) * 100)}%` : '';
    $('tip').textContent = tip;
  });
