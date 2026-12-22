import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 1,
  title: 'A Wolf, a Goat, and a Cabbage',
  difficulty: 'Easier',
  strategies: ['State-space search', 'Exhaustive search'],
  page: '32',
  source: { hint: '72', solution: '82' },
  par: '7 trips',
  tagline: 'Ferry three troublesome passengers across a river without losing your lunch.',
  statement: 'A man is on a riverbank with a wolf, a goat, and a cabbage. His boat holds only himself and one other item. Left alone together, the wolf eats the goat and the goat eats the cabbage. Get everyone safely to the other bank.',
  icon: '<path d="M3 19h26M5 19c3-6 19-6 22 0"/><path d="M10 12l3-6 3 6M19 12l2-6 4 6"/><circle cx="16" cy="6" r="2.4"/>',
  hints: [
    'With one insignificant exception, the puzzle can be solved by making a sequence of the only safe move available in each situation.',
    'You cannot leave the wolf alone with the goat, or the goat alone with the cabbage. That means the goat has to travel more than anyone else.',
    'Take the goat across first. Bring the boat back empty, take the wolf across, and bring the goat back. Now take the cabbage across, return alone, and finally ferry the goat again.',
  ],
  solution: {
    answer: 'Seven trips — and seven is the minimum.',
    steps: [
      'Take the goat across. (Wolf and cabbage are safe together.)',
      'Return alone.',
      'Take the wolf across.',
      'Bring the goat back, so the wolf is left with the cabbage.',
      'Take the cabbage across.',
      'Return alone.',
      'Take the goat across one last time.',
    ],
    why: 'After the first trip the goat must cross, because leaving it with either the wolf or the cabbage loses a passenger. At every later step the safe move is forced, and the goat must make three crossings — giving the minimum of seven trips. The mirrored solution (cabbage before wolf) works too.',
  },
};

export function isSafe(sides) {
  const { man, wolf, goat, cabbage } = sides;
  for (const bank of ['L', 'R']) {
    if (man === bank) continue;
    const w = wolf === bank;
    const g = goat === bank;
    const c = cabbage === bank;
    if (w && g) return false;
    if (g && c) return false;
  }
  return true;
}

export function mount(root, api) {
  const sides = { wolf: 'L', goat: 'L', cabbage: 'L', man: 'L' };
  let boatItem = null;
  let trips = 0;
  let finished = false;
  let selected = null; // 'wolf' | 'goat' | 'cabbage' | null (for boat feedback)

  const ITEMS = [
    { key: 'wolf', label: 'Wolf', glyph: 'W', note: 'would eat the goat' },
    { key: 'goat', label: 'Goat', glyph: 'G', note: 'eats the cabbage' },
    { key: 'cabbage', label: 'Cabbage', glyph: 'C', note: 'crunchy' },
  ];

  const wrap = h('div', { class: 'wgc' });
  const controls = h('div', { class: 'controls' });

  function render() {
    clear(wrap);
    const banks = { L: h('div', { class: 'wgc-bank' }), R: h('div', { class: 'wgc-bank' }) };
    ['L', 'R'].forEach((side) => {
      const bank = banks[side];
      bank.append(
        h('div', { class: 'wgc-bank-head' },
          h('span', {}, side === 'L' ? 'West bank' : 'East bank'),
          sides.man === side ? h('span', { class: 'pill accent' }, 'You are here') : null,
        ),
        h('div', { class: 'wgc-items' },
          ITEMS.filter((it) => sides[it.key] === side).map((it) => h('button', {
            type: 'button',
            class: `wgc-item${boatItem === it.key ? ' in-boat' : ''}`,
            disabled: finished || sides.man !== side,
            title: sides.man === side ? `Load ${it.label} into the boat` : 'You are on the other bank',
            'aria-label': `${it.label} on ${side === 'L' ? 'west' : 'east'} bank${sides.man === side ? ', tap to load' : ''}`,
            onClick: () => {
              if (finished || sides.man !== side) return;
              if (boatItem === it.key) return;
              boatItem = it.key;
              api.setStatus(`${it.label} hops into the boat.`, 'info');
              render();
            },
          },
            h('span', { class: `wgc-glyph wgc-${it.key}` }, it.glyph),
            h('span', { class: 'wgc-name' }, it.label),
            h('small', {}, it.note),
          )),
          ITEMS.every((it) => sides[it.key] !== side) ? h('span', { class: 'wgc-empty' }, 'empty bank') : null,
        ),
      );
    });

    const boat = h('div', { class: 'wgc-boat-area' },
      h('div', { class: `wgc-boat${sides.man === 'R' ? ' right' : ''}` },
        h('span', { class: 'wgc-you' }, 'You'),
        boatItem
          ? h('button', {
            type: 'button', class: 'wgc-cargo', disabled: finished,
            title: 'Unload the item',
            onClick: () => { if (finished) return; const label = ITEMS.find((i) => i.key === boatItem).label; boatItem = null; api.setStatus(`${label} is back on the bank.`, 'info'); render(); },
          }, `${ITEMS.find((i) => i.key === boatItem).glyph} ${ITEMS.find((i) => i.key === boatItem).label}`, h('span', { class: 'wgc-unload' }, '×'))
          : h('span', { class: 'wgc-seat' }, 'one free seat'),
      ),
      h('div', { class: 'wgc-water', 'aria-hidden': 'true' }, '≈ ≈ ≈ ≈ ≈'),
    );
    wrap.append(banks.L, boat, banks.R);
    renderControls();
  }

  function renderControls() {
    clear(controls);
    const crossLabel = sides.man === 'L' ? 'Cross to east →' : '← Cross to west';
    controls.append(
      h('button', {
        type: 'button', class: 'btn primary', disabled: finished,
        onClick: cross,
      }, boatItem ? `Take ${ITEMS.find((i) => i.key === boatItem).label} across` : crossLabel),
      h('button', {
        type: 'button', class: 'btn ghost', disabled: finished || !boatItem,
        onClick: () => { boatItem = null; api.setStatus('Boat unloaded.', 'info'); render(); },
      }, 'Unload'),
      h('button', {
        type: 'button', class: 'btn ghost', disabled: finished,
        onClick: () => {
          sides.man = 'L'; sides.wolf = 'L'; sides.goat = 'L'; sides.cabbage = 'L';
          boatItem = null; trips = 0; render(); updateStats();
          api.setStatus('Back on the west bank. Make your first move.', 'info');
        },
      }, 'Start over'),
    );
  }

  function cross() {
    if (finished) return;
    const dest = sides.man === 'L' ? 'R' : 'L';
    const next = { ...sides, man: dest };
    if (boatItem) next[boatItem] = dest;
    if (!isSafe(next)) {
      const oldBank = sides.man;
      let warning = 'That crossing would leave a predator and its prey alone together.';
      if (sides.wolf === oldBank && sides.goat === oldBank) warning = 'If you leave the wolf and goat together, the goat is lunch.';
      else if (sides.goat === oldBank && sides.cabbage === oldBank) warning = 'If you leave the goat and cabbage together, the cabbage is lunch.';
      api.setStatus(warning + ' The boat turns back.', 'bad');
      wrap.classList.remove('anim-shake'); void wrap.offsetWidth; wrap.classList.add('anim-shake');
      return;
    }
    Object.assign(sides, next);
    if (boatItem) {
      api.setStatus(`${ITEMS.find((i) => i.key === boatItem).label} delivered to the ${dest === 'L' ? 'west' : 'east'} bank.`, 'good');
    } else {
      api.setStatus(`You row across alone.`, 'info');
    }
    boatItem = null;
    trips += 1;
    updateStats();
    render();
    if (sides.wolf === 'R' && sides.goat === 'R' && sides.cabbage === 'R' && sides.man === 'R') {
      finished = true;
      api.win({ moves: trips, par: 7, detail: `Everyone is across in ${trips} trips — the minimum is 7.`, optimal: trips <= 7 });
      render();
    }
  }

  function updateStats() {
    api.setStats([
      { label: 'Trips', value: trips },
      { label: 'East bank', value: [sides.wolf, sides.goat, sides.cabbage].filter((x) => x === 'R').length + '/3' },
    ]);
  }

  root.append(wrap, controls);
  updateStats();
  render();
  api.setStatus('Load one passenger on your bank, then cross. The boat can carry you plus one item.', 'info');
  return () => {};
}
