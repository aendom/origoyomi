function effectsOf(id) {
  const n = nodeById(id),
    R = {};
  if (n?.k !== 'maybe' || !n.d) return R;
  const q = [[id, n.d]],
    seen = {};
  while (q.length) {
    const [i, s] = q.shift();
    for (const [a, b, v] of state.L)
      if (a === i && v) {
        const k = b + s * v;
        if (!seen[k] && b !== id) {
          seen[k] = 1;
          (R[b] ??= new Set()).add(s * v);
          q.push([b, s * v]);
        }
      }
  }
  return R;
}

const components = () => {
  const c = {};
  state.N.forEach(n => (c[n.id] = n.id));
  state.L.forEach(([a, b]) => {
    const x = c[a],
      y = c[b];
    for (const k in c) if (c[k] === y) c[k] = x;
  });
  return c;
};

const looseNodes = () =>
  state.N.filter(n => n.k !== 'text' && !state.L.some(l => l[0] === n.id || l[1] === n.id));

const ARROWS = {
  1: '↑',
  0: '→',
  '-1': '↓',
};

const arrowOf = n => (n.k === 'maybe' && n.d != null ? '\u00a0' + ARROWS[n.d] : '');

const netEffect = s => (!s ? 0 : s.size > 1 ? 2 : [...s][0]);

function renderMap() {
  const E = effectsOf(state.sel),
    on = Object.keys(E).length > 0,
    al = looseNodes();
  $('loose').setAttribute('aria-pressed', mapMode === 'loose');
  $('loose').title = `${tr('loose')} (${al.length})`;
  const dim = n =>
    mapMode === 'loose'
      ? !al.includes(n)
      : mapMode === 'spark'
        ? !sparkPair.includes(n.id)
        : on
          ? !(E[n.id] || n.id === state.sel)
          : false;
  $('wd').innerHTML =
    '<svg id="sv"></svg>' +
    state.N.map(n => {
      const e = on && !mapMode ? netEffect(E[n.id]) : 0;
      return `<div class="n ${n.k} ${state.sel === n.id ? 'sel' : ''} ${dim(n) ? 'dim' : ''}" tabindex="0" role="button" data-n="${n.id}" style="left:${n.x}px;top:${n.y}px;${n.k === 'project' ? colorVar(n) : n.k === 'text' ? `font-size:${n.z || 22}px` : ''};--ec:var(--${e === -1 ? 'p1' : 'ink'})" ${e ? `data-e="${e === 2 ? '±' : e > 0 ? '+' : '−'}"` : ''}>${escapeHtml(n.t)}${arrowOf(n)}${n.ok != null && n.k === 'maybe' ? (n.ok ? ' ✓' : ' ✕') : ''}</div>`;
    }).join('');
  renderLinks(E, on);
  renderPanel(E);
  placeMap();
}

function renderLinks(E, on) {
  $('sv').innerHTML = state.L.map(([a, b, v]) => {
    const p = nodeById(a),
      q = nodeById(b),
      lit = !mapMode && (!on || (v && (a === state.sel || E[a])));
    return `<path opacity="${lit ? 1 : 0.15}" d="M${p.x} ${p.y}L${q.x} ${q.y}" stroke="var(--${v > 0 ? 'ink' : v < 0 ? 'p1' : 'mut'})" stroke-width="${v ? 2 : 1}" ${v < 0 ? 'stroke-dasharray="5 4"' : ''}/>`;
  }).join('');
}

function renderPanel(E) {
  const n = nodeById(state.sel),
    P = $('pn');
  if (mapMode === 'spark') {
    const [a, b] = sparkPair.map(nodeById);
    P.innerHTML = `<div>${tr('joins', { a: `<b>${escapeHtml(a.t)}</b>`, b: `<b>${escapeHtml(b.t)}</b>` })}</div><div class="rw"><input id="bridge" aria-label="${tr('bridge')}"><button class="tb" data-a="bridge">${tr('connect')}</button><button class="tb mut" data-a="again">${tr('another')}</button><button class="ib" data-a="cancel" aria-label="${tr('close')}">${ICONS.x}</button></div>`;
    return;
  }
  if (mapMode === 'link') {
    P.innerHTML = `<div class="rw" style="justify-content:space-between"><span>${tr('tapIdea', { x: `<b>${escapeHtml(n.t)}</b>` })}</span><button class="ib" data-a="cancel" aria-label="${tr('cancel')}">${ICONS.x}</button></div>`;
    return;
  }
  if (!n) {
    P.innerHTML = '';
    return;
  }
  const nm = v =>
      Object.keys(E)
        .filter(i => netEffect(E[i]) === v)
        .map(i => escapeHtml(nodeById(i).t))
        .join(', '),
    tx = [
      [1, tr('effects')[0]],
      [-1, tr('effects')[1]],
      [2, tr('effects')[2]],
    ]
      .map(([v, l]) => nm(v) && `<b>${l}</b> ${nm(v)}`)
      .filter(Boolean)
      .join('. '),
    own = n.k === 'project',
    mb = n.k === 'maybe',
    txt = n.k === 'text',
    sent = state.T.some(t => t.n === n.id),
    ib = (a, i, t, x = '') =>
      `<button class="ib" data-a="${a}" ${x} aria-label="${t}" title="${t}">${ICONS[i]}</button>`;
  P.innerHTML = `<div class="rw">${
    own
      ? `<b style="flex:1">${escapeHtml(n.t)}</b>`
      : `${
          txt
            ? `<textarea id="nt" data-t="${n.id}" rows="2" aria-label="${tr('text')}">${escapeHtml(n.t)}</textarea><select id="nz" aria-label="${tr('size')}">${[
                [16, tr('sizes')[0]],
                [22, tr('sizes')[1]],
                [36, tr('sizes')[2]],
                [60, tr('sizes')[3]],
              ]
                .map(([v, l]) => `<option value="${v}" ${(n.z || 22) === v ? 'selected' : ''}>${l}</option>`)
                .join('')}</select>`
            : `<input id="nt" data-t="${n.id}" value="${escapeHtml(n.t)}" aria-label="${tr('text')}">`
        }<select id="nk" aria-label="${tr('type')}">${['idea', 'concept', 'action', 'maybe', 'text'].map((k, i) => `<option value="${k}" ${n.k === k ? 'selected' : ''}>${tr('nodeTypes')[i]}</option>`).join('')}</select>`
  }${
    mb
      ? [1, 0, -1]
          .map(
            d =>
              `<button class="ib ${n.d === d ? 'on' : ''}" data-a="dir" data-v="${n.id}" data-d="${d}" aria-pressed="${n.d === d}" aria-label="${tr('directions')[d + 1]}">${ARROWS[d]}</button>`,
          )
          .join('') +
        `<input class="sm" id="nh" data-h="${n.id}" value="${escapeHtml(n.h || '')}" placeholder="${tr('timeframe')}" aria-label="${tr('timeframe')}"><select id="nr" aria-label="${tr('reviewWeek')}"><option value="">${tr('noReview')}</option>${[
          ...new Set([
            ...(n.rw != null ? [n.rw] : []),
            ...Array.from(
              {
                length: firstWeek(state.y + 2) - firstWeek(state.y),
              },
              (_, i) => firstWeek(state.y) + i,
            ),
          ]),
        ]
          .map(
            i =>
              `<option value="${i}" ${n.rw === i ? 'selected' : ''}>${tr('review', { w: weekLabel(i) })}</option>`,
          )
          .join('')}</select>`
      : ''
  }${ib('link', 'link', tr('connect'))}${own ? ib('see', 'open', tr('seeProject'), `data-v="${n.id}"`) : (mb || txt || sent ? '' : ib('send', 'next', tr('toNext'))) + ib('del', 'bin', tr('delete'))}</div>${tx ? `<div>${tx}</div>` : ''}${state.L.some(l => l[0] === n.id || l[1] === n.id) ? `<div class="rw">${state.L.map((l, i) => (l[0] === n.id || l[1] === n.id ? `<button class="lk" data-a="sign" data-v="${i}" title="${tr('changeLink')}">${escapeHtml(nodeById(l[0]).t)} <b>${tr('relations')[Math.sign(l[2]) + 1]}</b> ${escapeHtml(nodeById(l[1]).t)}</button>` : '')).join('')}</div>` : ''}`;
}
