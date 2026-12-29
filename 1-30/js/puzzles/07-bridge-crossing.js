import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 7,
  title: 'Bridge Crossing at Night',
  difficulty: 'Easier',
  strategies: ['Greedy strategy', 'Worst-case analysis'],
  page: '33',
  source: { hint: '72', solution: '86' },
  par: '17 min',
  tagline: 'Four walkers, one flashlight, and a rickety bridge that must be crossed in 17 minutes.',
  statement: 'Four people begin on the left side of a bridge at night. They have one flashlight; at most two people can cross at a time, and any crossing party must carry the flashlight. Person 1 takes 1 minute, person 2 takes 2 minutes, person 3 takes 5 minutes, and person 4 takes 10 minutes. A pair walks at the slower person’s pace. Can they all get across in 17 minutes?',
  icon: '<path d="M2 22c5-7 23-7 28 0"/><path d="M5 22V12M11 22V9M16 22V7M21 22V9M27 22V12"/><circle cx="23" cy="7" r="2"/>',
  hints: [
    'The answer is “yes”, and the solution does not involve any tricks.',
    'The two slowest walkers should cross together — that pays the 10-minute cost only once. Getting the flashlight back afterwards is the puzzle.',
    'Try this order: 1 & 2 cross (2 min), 1 returns (1), 5 & 10 cross (10), 2 returns (2), 1 & 2 cross (2). Total: 17.',
  ],
  solution: {
    answer: 'Yes — in exactly 17 minutes, which is optimal.',
    steps: [
      'Persons 1 and 2 cross together — 2 minutes.',
      'Person 1 brings the flashlight back — 1 minute (total 3).',
      'Persons 5 and 10 cross together — 10 minutes (total 13).',
      'Person 2 brings the flashlight back — 2 minutes (total 15).',
      'Persons 1 and 2 cross together — 2 minutes (total 17).',
    ],
    why: 'The two slowest people (5 and 10) must cross at some point. Sending them together costs 10 minutes plus a return trip, whereas sending them separately costs at least 15 minutes of forward crossings. The greedy plan sends the fastest pair ahead and uses each as a shuttle, so the 10-minute crossing is paid once. Exhaustive search over the 32 states (which side each person and the torch are on) confirms 17 is the minimum.',
  },
};

export const PEOPLE = [
  { id: 0, name: 'Person 1', time: 1 },
  { id: 1, name: 'Person 2', time: 2 },
  { id: 2, name: 'Person 3', time: 5 },
  { id: 3, name: 'Person 4', time: 10 },
];

export function crossingCost(group) {
  return Math.max(...group.map((p) => p.time));
}

/** Dijkstra over (side-bitmask, torch-side) — returns the minimum crossing time. */
export function minBridgeTime(people = PEOPLE) {
  const n = people.length;
  const full = (1 << n) - 1;
  const dist = new Map([[`0:0`, 0]]);
  const pq = [{ mask: 0, torch: 0, cost: 0 }];
  while (pq.length) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift();
    if (cur.mask === full && cur.torch === 1) return cur.cost;
    if (cur.cost > dist.get(`${cur.mask}:${cur.torch}`)) continue;
    const onSide = people.map((p, i) => ((cur.mask >> i) & 1) === cur.torch ? i : -1).filter((i) => i >= 0);
    const groups = [];
    for (let i = 0; i < onSide.length; i++) {
      groups.push([onSide[i]]);
      for (let j = i + 1; j < onSide.length; j++) groups.push([onSide[i], onSide[j]]);
    }
    for (const g of groups) {
      let mask = cur.mask;
      for (const i of g) mask ^= 1 << i;
      const torch = 1 - cur.torch;
      const cost = cur.cost + Math.max(...g.map((i) => people[i].time));
      const key = `${mask}:${torch}`;
      if (cost < (dist.get(key) ?? Infinity)) {
        dist.set(key, cost);
        pq.push({ mask, torch, cost });
      }
    }
  }
  return Infinity;
}

export function mount(root, api) {
  const state = { right: [false, false, false, false], torch: 0, selected: new Set(), time: 0, trips: 0, log: [], finished: false };

  const banks = h('div', { class: 'bridge-banks' });
  const logBox = h('div', { class: 'bridge-log', 'aria-live': 'polite' });
  const controls = h('div', { class: 'controls' });

  function reset() {
    state.right = [false, false, false, false];
    state.torch = 0; state.selected = new Set(); state.time = 0; state.trips = 0; state.log = []; state.finished = false;
    api.setStatus('Select one or two people on the flashlight’s side, then cross.', 'info');
    render();
  }

  function stats() {
    api.setStats([
      { label: 'Elapsed', value: `${state.time} min`, tone: state.time > 17 ? 'warn' : '' },
      { label: 'Trips', value: state.trips },
      { label: 'Across', value: `${state.right.filter(Boolean).length}/4` },
    ]);
  }

  function toggle(id) {
    if (state.finished) return;
    if ((state.right[id] ? 1 : 0) !== state.torch) {
      api.setStatus(`${PEOPLE[id].name} is on the other side with no flashlight.`, 'warn');
      return;
    }
    if (state.selected.has(id)) state.selected.delete(id);
    else if (state.selected.size >= 2) {
      api.setStatus('The bridge party can hold at most two people.', 'warn');
      return;
    } else state.selected.add(id);
    render();
  }

  function cross() {
    if (state.finished) return;
    if (state.selected.size === 0) {
      api.setStatus('Choose at least one person to carry the flashlight across.', 'warn');
      return;
    }
    const group = PEOPLE.filter((p) => state.selected.has(p.id));
    const cost = crossingCost(group);
    for (const p of group) state.right[p.id] = state.torch === 0;
    const dir = state.torch === 0 ? '→' : '←';
    state.time += cost;
    state.trips += 1;
    state.torch = 1 - state.torch;
    state.log.push(`${dir} ${group.map((p) => p.name.replace('Person ', 'P')).join(' + P')} (${cost} min)`);
    state.selected.clear();
    stats();
    render();
    if (state.right.every(Boolean) && state.torch === 1) {
      state.finished = true;
      const optimal = state.time <= 17;
      api.win({
        moves: state.trips,
        par: 17,
        detail: `Everyone is across in ${state.time} minutes and ${state.trips} trips${optimal ? ' — the book’s optimum.' : `; the optimum is 17 minutes.`}`,
        optimal,
      });
      render();
      return;
    }
    api.setStatus(`The party crosses in ${cost} minute${cost === 1 ? '' : 's'}. Elapsed: ${state.time} min.`, state.time > 17 ? 'warn' : 'good');
  }

  function render() {
    clear(banks);
    [0, 1].forEach((side) => {
      const onSide = PEOPLE.filter((p) => Number(state.right[p.id]) === side);
      const bank = h('div', { class: `bridge-bank${state.torch === side ? ' has-torch' : ''}` },
        h('div', { class: 'bridge-bank-head' },
          h('span', {}, side === 0 ? 'Start bank' : 'Far bank'),
          state.torch === side ? h('span', { class: 'pill accent' }, 'Flashlight here') : null,
        ),
        h('div', { class: 'bridge-people' },
          onSide.map((p) => h('button', {
            type: 'button',
            class: `bridge-person bridge-p${p.id + 1}${state.selected.has(p.id) ? ' is-selected' : ''}`,
            'aria-pressed': String(state.selected.has(p.id)),
            disabled: state.finished,
            onClick: () => toggle(p.id),
          },
            h('span', { class: 'bridge-figure', 'aria-hidden': 'true' }, String(p.time)),
            h('span', {}, p.name),
            h('small', {}, `${p.time} min`),
          )),
          onSide.length === 0 ? h('span', { class: 'bridge-empty' }, 'nobody here') : null,
        ),
      );
      if (side === 0) {
        clear(banks);
        banks.append(bank);
      } else {
        banks.append(bank);
      }
    });
    // The flashlight and boat-like tray sit between the banks.
    banks.insertBefore(
      h('div', { class: 'bridge-middle' },
        h('span', { class: 'bridge-torch', 'aria-hidden': 'true' }, '🔦'),
        h('span', { class: 'bridge-hint' }, state.selected.size ? `Crossing party: ${state.selected.size}` : 'select 1–2'),
      ),
      banks.children[1] || null,
    );

    clear(logBox);
    if (state.log.length) {
      logBox.append(h('div', { class: 'bridge-log-title' }, 'Trip log'),
        h('ol', {}, state.log.map((line) => h('li', {}, line))));
    }
  }

  function renderControls() {
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: state.finished, onClick: cross }, 'Cross with flashlight →'),
      h('button', { type: 'button', class: 'btn ghost', disabled: state.finished, onClick: reset }, 'Reset'),
    );
  }

  root.append(controls, banks, logBox);
  renderControls();
  stats();
  render();
  api.setStatus('Select one or two people on the flashlight’s side, then cross. Total target: 17 minutes.', 'info');
  return () => {};
}
