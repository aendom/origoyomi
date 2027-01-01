// Help: one page of the settings that explains the area at hand, and the others with one click.
// The words of each area are one list in src/lang, and these plans say how to draw it. Each piece takes its words in order:
// `title` one, `row` two (a name and a note that can be empty), `path` one for each drawing, `text` one.
let helpArea = 'proj';

const HELP_AREAS = ['cover', 'time', 'proj', 'map', 'hab'];

const helpNames = () => [tr('cover'), tr('calendar'), tr('projects'), tr('map'), tr('habits')];

const DRAWN = {
  square: '<i class="hsq"></i>',
  none: '<i class="hsq no"></i>',
  goal0: '<i class="hgo q0"></i>',
  goal1: '<i class="hgo q1"></i>',
  goal2: '<i class="hgo q2"></i>',
  next: columnIcon(0),
  doing: columnIcon(1),
  done: columnIcon(2),
  left: statusIcon(1),
  number: n => `<b class="hnum">${n}</b>`,
  // Bars of a width, each with its height from 0 to 1
  bars: (w, ...heights) =>
    `<span class="hbars">${heights.map(h => `<i style="width:${w}px;height:${h * 100}%"></i>`).join('')}</span>`,
  line: kind => `<span class="hline ${kind}"></span>`,
  node: kind => `<span class="hnode ${kind}"></span>`,
  tool: icon => `<span class="htool">${ICONS[icon]}</span>`,
};

// What stands for today in the drawings is today
const helpPlans = () => {
  // The pieces of a plan
  const title = () => ['title'],
    row = (drawing, deep = 0) => ['row', drawing, deep],
    path = (...drawings) => ['path', drawings],
    text = () => ['text'];
  const d = new Date(),
    { number, bars, line, node, tool } = DRAWN,
    scales = [
      number(d.getFullYear()),
      number(d.getMonth() + 1),
      number(weekShort(weekOfDate(d))),
      `<span class="hnow">${number(d.getDate())}</span>`,
    ];
  return {
    cover: [
      ...[title(), ...scales.map(x => row(x))],
      ...[title(), row(bars(22, 0.7)), row(`<span class="hsoft">${bars(22, 0.7)}</span>`), row(DRAWN.goal0)],
      ...[title(), row(tool('open')), row(DRAWN.square), row(DRAWN.next), row(tool('edit'))],
    ],
    time: [
      ...[title(), path(...scales), text()],
      ...[title(), row(DRAWN.next), row(DRAWN.done), row(DRAWN.left), row(DRAWN.goal0), text()],
      ...[title(), row(tool('plus')), row(tool('next')), row(tool('edit'))],
      ...[title(), text()],
    ],
    proj: [
      ...[title(), row(DRAWN.square), row(DRAWN.goal0, 1), row(DRAWN.next, 2), row(DRAWN.none)],
      ...[title(), path(DRAWN.square, DRAWN.next, DRAWN.doing, DRAWN.done)],
      ...[title(), row(DRAWN.goal0), row(DRAWN.goal1), row(DRAWN.goal2)],
      ...[
        title(),
        row(tool('plus')),
        row(tool('next')),
        row(tool('back')),
        row(tool('edit')),
        row(tool('move')),
      ],
    ],
    map: [
      ...[title(), ...['project', 'idea', 'action', 'maybe'].map(k => row(node(k)))],
      ...[title(), row(line('helps')), row(line('slows')), row(line('with')), text()],
      ...[title(), ...['plus', 'text', 'spark', 'loose', 'fit'].map(k => row(tool(k)))],
    ],
    hab: [
      ...[title(), row(DRAWN.done), row(number(3)), row(number(8))],
      ...[title(), row(bars(44, 0.9)), row(bars(14, 0.3, 0.6, 0.9)), row(bars(8, 0.4, 0.9, 0.6, 0.9))],
    ],
  };
};

const helpHtml = () => {
  const words = [...tr('help' + helpArea)],
    next = () => words.shift(),
    draw = {
      title: () => `<h3>${next()}</h3>`,
      text: () => `<p>${next()}</p>`,
      row: ([, drawing, deep]) =>
        `<div class="hrow" style="--deep:${deep}"><span class="hdraw">${drawing}</span><b>${next()}</b><span>${next()}</span></div>`,
      path: ([, drawings]) =>
        `<div class="hpath">${drawings.map(x => `<span>${x}<small>${next()}</small></span>`).join(ICONS.next)}</div>`,
    },
    // Why it is so goes last in every area
    plan = [...helpPlans()[helpArea], ['title'], ['text']];
  return `${settingsBack('help')}<nav class="hareas">${helpNames()
    .map(
      (name, i) =>
        `<button id="help-${HELP_AREAS[i]}" data-name="${name}" data-a="helpFor" data-v="${HELP_AREAS[i]}" aria-pressed="${helpArea === HELP_AREAS[i]}">${name}</button>`,
    )
    .join('')}</nav><div class="helps"><section>${plan
    .map((x, i) => (x[0] === 'title' && i ? '</section><section>' : '') + draw[x[0]](x))
    .join('')}</section></div>`;
};
