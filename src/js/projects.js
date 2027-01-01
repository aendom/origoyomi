// --- projects and kanban
let taskAdderId = null,
  editingProject = null,
  editingGoalWeek = null;

const goalById = i => {
  for (const p of projectNodes())
    for (const g of p.g)
      if (g.id === i)
        return {
          p,
          g,
        };
};

const projectTask = (t, lo) =>
  `<div class="pk ${lo === 1 ? 'lo' : ''} ${t.st === 2 ? 'dn' : ''}" draggable="true" data-tk="${t.id}">${t.bk ? '<i class="ks"></i>' : `<button class="ks" data-a="adv" data-v="${t.id}" aria-label="${tr('columns')[t.st]}" title="${tr('columns')[t.st]}">${columnIcon(t.st)}</button>`}<button class="tx" data-a="edit" data-v="${t.id}"><span class="b" ${nameOf('task', t.id)}>${escapeHtml(t.t)}</span></button>${!t.bk ? '' : `<button class="ib" data-a="tok" data-v="${t.id}" aria-label="${tr('toKanban')}: ${escapeHtml(t.t)}" title="${tr('toKanban')}">${ICONS.next}</button>`}</div>`;

const byStatus = (a, b) => (q => q(a) - q(b))(t => (t.bk ? 2 : [1, 0, 3][t.st]));

const taskInput = i =>
  `<input class="li" id="gs" data-step="${i}" aria-label="${tr('newTask')}" autocomplete="off">`;

function renderProjects() {
  renderingColumn = null;
  $('pj').innerHTML =
    `<div class="hd hh"><h2><span class="b">${tr('projects')}</span></h2>${yearNav()}<button class="ib ${projectNodes().length ? 'hv' : ''}" data-a="newp" aria-label="${tr('newProject')}" title="${tr('newProject')}">${ICONS.plus}</button></div><div class="sc" data-sc="pj">${projectNodes()
      .map(p => {
        const o = !!state.open[p.id],
          e = o && editingProject === p.id,
          Y0 = yearStart(),
          [ca, cb] = clipToYear(p),
          fin = projectDone(p);
        return `<div class="pj ${fin ? 'fin' : ''} ${state.flt && state.flt !== p.id ? 'off' : ''}" style="${colorVar(p)}" data-drop="p:${p.id}"><div class="ph hh"><button class="fq" data-a="flt" data-v="${p.id}" aria-pressed="${state.flt === p.id}" aria-label="${tr('onlyThis', { x: escapeHtml(p.t) })}" title="${state.flt === p.id ? tr('showAll') : tr('onlyThis', { x: escapeHtml(p.t) })}"></button>${e ? `<input class="nm li" id="t-${p.id}" data-t="${p.id}" value="${escapeHtml(p.t)}" aria-label="${tr('name')}">` : `<button class="nm" id="o-${p.id}" data-a="open" data-v="${p.id}" aria-expanded="${o}"><span>${escapeHtml(p.t)}</span>${fin ? `<i title="${tr('finished')}">${statusIcon(2)}</i>` : ''}</button>`}${o && !e ? `<button class="ib hv" data-a="step" data-v="${p.id}" aria-label="${tr('addTask')}" title="${tr('addTask')}">${ICONS.plus}</button>` : ''}${o ? `<button class="ib ${e ? '' : 'hv'}" id="ed-${p.id}" data-a="edp" data-v="${p.id}" aria-label="${e ? tr('ready') : tr('edit') + ': ' + escapeHtml(p.t)}" title="${e ? tr('ready') : tr('edit')}">${ICONS[e ? 'ok' : 'edit']}</button>` : ''}${moveButton('project', p)}</div>${
          !o
            ? ''
            : e
              ? `<div class="yr">${tr('months')
                  .map(
                    (m, i) =>
                      `<button data-a="span" data-v="${p.id}" data-m="${Y0 + i}" class="${i >= ca && i <= cb ? 'in' : ''}" aria-label="${m}">${tr('monthInitials')[i]}</button>`,
                  )
                  .join('')}</div>${p.g
                  .map(
                    (g, i) =>
                      `<div class="gl"><i></i><input id="gt-${g.id}" data-gt="${g.id}" value="${escapeHtml(g.t)}" aria-label="${tr('goal')}">${tr('weekMark')}<input id="gw-${g.id}" data-gw="${g.id}" type="number" min="1" max="53" value="${weekNumber(g.w)}" aria-label="${tr('weekField')}"><select id="gy-${g.id}" data-gy="${g.id}" aria-label="${tr('year')}">${Array.from(
                        {
                          length: Math.max(state.y, yearOfWeek(g.w)) - 2024,
                        },
                        (_, i) => 2027 + i,
                      )
                        .concat(yearOfWeek(g.w) < 2027 ? [2026] : [])
                        .map(y => `<option ${y === yearOfWeek(g.w) ? 'selected' : ''}>${y}</option>`)
                        .join(
                          '',
                        )}</select><button class="ib" data-a="dg" data-v="${p.id}" data-i="${i}" aria-label="${tr('removeGoal')}">${ICONS.x}</button></div>`,
                  )
                  .join(
                    '',
                  )}<input class="li" id="g-${p.id}" data-goal="${p.id}" placeholder="${tr('newGoal')}, ${tr('weekShort', { n: 20 })}" aria-label="${tr('newGoal')}"><div class="cs">${[0, 1, 2, 3, 4, 5].map(c => `<button style="--c:var(--p${c})" data-a="setc" data-v="${p.id}" data-c="${c}" aria-pressed="${p.c % 6 === c}" aria-label="${tr('color')} ${c + 1}"></button>`).join('')}<button class="ib" data-a="dp" data-v="${p.id}" aria-label="${tr('deleteProject')}" title="${tr('deleteProject')}">${ICONS.bin}</button></div>`
              : `<div class="sp">${ca > cb ? '' : `<i style="left:${(ca / 12) * 100}%;width:${((cb - ca + 1) / 12) * 100}%"></i>`}</div>${p.g
                  .map(g => {
                    const X = state.T.filter(t => t.g === g.id && !t.ev && t.t !== g.t).sort(byStatus),
                      q = goalStatus(g),
                      un = state.fo[g.id] ?? q < 2,
                      got = state.T.some(t => t.g === g.id && t.t === g.t);
                    return `<div class="gl hh" draggable="true" data-gd="${g.id}"><button class="gb" data-a="fold" data-v="${g.id}" data-o="${un ? 1 : ''}" aria-expanded="${un}" aria-label="${tr(un ? 'hideTasks' : 'seeTasks', { x: escapeHtml(g.t) })}, ${tr('goalStates')[q]}" title="${tr('goalStates')[q]}"><i class="q${q}"></i></button><span class="${q === 2 ? 'mut' : ''}"><span>${escapeHtml(g.t)}</span></span><button class="ib hv" data-a="step" data-v="${g.id}" aria-label="${tr('addTask')}: ${escapeHtml(g.t)}" title="${tr('addTask')}">${ICONS.plus}</button>${got ? '' : `<button class="ib hv" data-a="gk" data-v="${g.id}" aria-label="${tr('goalToKanban')}" title="${tr('goalToKanban')}">${ICONS.next}</button>`}${editingGoalWeek === g.id ? `<input id="gw-${g.id}" data-gw="${g.id}" type="number" min="1" max="53" value="${weekNumber(g.w)}" aria-label="${tr('weekField')}">` : `<button class="gw" data-a="ge" data-v="${g.id}" title="${tr('changeWeek')}">${weekLabel(g.w)}</button>`}</div>${un ? X.map(t => projectTask(t)).join('') : ''}${taskAdderId === g.id ? taskInput(g.id) : ''}`;
                  })
                  .join('')}${state.T.filter(t => t.r === p.id && !t.ev && !(t.g && goalById(t.g)))
                  .sort(byStatus)
                  .map(t => projectTask(t, 1))
                  .join('')}${taskAdderId === p.id ? taskInput(p.id) : ''}`
        }</div>`;
      })
      .join('')}</div>`;
  const T = state.T.filter(t => !t.ev && !t.bk && (!state.flt || t.r === state.flt));
  tr('columns').forEach((n, s) => {
    const X = T.filter(t => t.st === s);
    if (s === 2) X.reverse();
    $('k' + s).innerHTML =
      `<div class="hd hh"><h2>${columnIcon(s)}<span class="b">${n}</span></h2>${s ? '' : addButton('k:0', tr('add'))}</div><div class="sc" data-sc="k${s}" data-drop="k:${s}">${s ? '' : adderHtml('k:0')}${X.map(
        t => {
          const g = t.g && goalById(t.g);
          return `<div class="cd hh ${s === 2 ? 'dn' : ''}" style="${colorVar(projectById(t.r))}" draggable="true" data-tk="${t.id}" data-drop="c:${t.id}" data-a="edit" data-v="${t.id}" title="${escapeHtml(projectById(t.r)?.t || tr('noProject'))}"><button class="tx" data-a="edit" data-v="${t.id}"><span ${nameOf('task', t.id)}>${escapeHtml(t.t)}</span><small>${g ? escapeHtml(g.g.t) + ', ' : ''}${whenText(t)}</small></button><button class="cr hv" data-a="adv" data-v="${t.id}" aria-label="${tr('steps')[s]}" title="${tr('steps')[s]}">${columnIcon((s + 1) % 3)}</button></div>`;
        },
      ).join('')}</div>`;
  });
  fitProjects();
}

function renderDialog() {
  const t = taskById(openTaskId);
  if (!t) {
    $('dlg').close();
    return;
  }
  const k = Object.keys(t.s)
      .sort((a, b) => weekOfKey(a) - weekOfKey(b) || a.split('-')[1] - b.split('-')[1])
      .pop(),
    hr = k && t.hr?.[k],
    op = (v, l, s) => `<option value="${v}" ${s ? 'selected' : ''}>${escapeHtml(l)}</option>`,
    hh = h => hourParts(h, true).join(' ').trim();
  $('dlg').innerHTML =
    `<div class="fm"><label class="w"><input id="e-t" value="${escapeHtml(t.t)}" aria-label="${tr('what')}"></label><label>${tr('project')}<select id="e-r">${op('', tr('nothing'), !projectById(t.r))}${projectNodes()
      .map(p => op(p.id, p.t, t.r === p.id))
      .join(
        '',
      )}</select></label><label>${tr('goal')}<select id="e-g">${op('', tr('nothing'), !t.g)}${(projectById(t.r)?.g || []).map(g => op(g.id, g.t, t.g === g.id)).join('')}</select></label><label>${tr('status')}<select id="e-st">${tr(
      'columns',
    )
      .map((n, i) => op(i, n, !t.ev && t.st === i))
      .join(
        '',
      )}${op('ev', tr('event'), t.ev)}</select></label><label>${tr('month')}<select id="e-m">${op('', tr('noDate'), t.m == null)}${Array.from(
      {
        length: Math.max(state.y, t.m == null ? 0 : yearOfMonth(t.m)) - 2025,
      },
      (_, y) =>
        `<optgroup label="${2027 + y}">${tr('months')
          .map((m, i) =>
            op(
              y * 12 + i,
              y + 2027 === state.y ? m : tr('monthYear', { m, y: 2027 + y }),
              t.m === y * 12 + i,
            ),
          )
          .join('')}</optgroup>`,
    ).join(
      '',
    )}</select></label><label>${tr('weekField')}<select id="e-w" ${t.m == null ? 'disabled' : ''}>${op('', tr('noWeek'), t.w == null)}${
      t.m == null
        ? ''
        : weeksOfMonth(t.m)
            .map(w => op(w, `${weekShort(w)}, ${weekRange(w)}`, t.w === w))
            .join('')
    }</select></label><label>${tr('day')}<select id="e-d" ${t.w == null ? 'disabled' : ''}>${op('', tr('noDay'), !k || weekOfKey(k) !== t.w)}${
      t.w == null
        ? ''
        : tr('days')
            .map((d, i) => op(i, dayTitle(dateOf(t.w, i)), k === t.w + '-' + i))
            .join('')
    }</select></label>${
      k && weekOfKey(k) === t.w
        ? `<label>${tr('hour')}<select id="e-h">${op('', tr('noHour'), !hr)}${Array.from(
            {
              length: 48,
            },
            (_, i) => (i / 2 + 5) % 24,
          )
            .map(h => op(h, hh(h), hr?.[0] === h))
            .join('')}</select></label>${
            hr
              ? `<label>${tr('length')}<select id="e-u">${[0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12]
                  .concat([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12].includes(hr[1]) ? [] : [hr[1]])
                  .map(h => op(h, h === 0.5 ? '30 min' : h + ' h', hr[1] === h))
                  .join('')}</select></label>`
              : ''
          }`
        : ''
    }</div><div class="rw" style="justify-content:space-between"><button class="ib" data-a="dt" aria-label="${tr('delete')}" title="${tr('delete')}">${ICONS.bin}</button><button class="tb" data-a="close">${tr('ready')}</button></div>`;
}
