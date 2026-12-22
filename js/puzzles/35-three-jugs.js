import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 35,
  title: 'Three Jugs',
  difficulty: 'Easier',
  strategies: ['State-space search', 'Breadth-first search'],
  page: '40',
  source: { hint: '74', solution: '109' },
  par: '6 pours',
  tagline: 'An 8-pint jug, a 5-pint jug, and a 3-pint jug walk into a bar. Measure exactly 4.',
  statement: 'An 8-pint jug is full of water; two empty jugs hold 5 and 3 pints. By filling jugs from each other and emptying them only by pouring (no markings, no outside measuring), get exactly 4 pints in one jug. Do it in six steps.',
  icon: '<path d="M9 6h6v4l5 9v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8l5-9z" transform="translate(-1 -2)"/><path d="M7 21h14"/>',
  hints: [
    'The puzzle can be solved in six steps.',
    'A pour always does one of two things: it fills the destination jug completely or empties the source jug completely. Represent a state by the amounts (8-jug, 5-jug, 3-jug) and search breadth-first.',
    'Try the states (8,0,0) → (3,5,0) → (3,2,3) → (6,2,0) → (6,0,2) → (1,5,2) → (1,4,3).',
  ],
  solution: {
    answer: 'Six pours — the minimum. One sequence ends with 4 pints in the 5-pint jug.',
    steps: [
      'Start (8, 0, 0). Pour the 8-jug into the 5-jug: (3, 5, 0).',
      'Pour the 5-jug into the 3-jug: (3, 2, 3).',
      'Pour the 3-jug back into the 8-jug: (6, 2, 0).',
      'Pour the 5-jug (2 pints) into the 3-jug: (6, 0, 2).',
      'Pour the 8-jug into the 5-jug: (1, 5, 2).',
      'Pour the 5-jug into the 3-jug (which has room for one pint): (1, 4, 3).',
    ],
    why: 'Every state is a triple (a, b, c) with a + b + c = 8 and 0 ≤ a ≤ 8, 0 ≤ b ≤ 5, 0 ≤ c ≤ 3. The book builds the state-space graph by breadth-first search from (0, 0, 8), adding every state reachable by a legal pour to a queue. The first state containing a 4 is reached by the unique shortest path above; BFS guarantees no shorter sequence exists, because every path of five or fewer pours is explored first.',
  },
};

export const JUG_CAPS = [8, 5, 3];
export const JUG_START = [8, 0, 0];

export function pour(state, from, to, caps = JUG_CAPS) {
  if (from === to) return null;
  const amount = Math.min(state[from], caps[to] - state[to]);
  if (amount <= 0) return null;
  const next = state.slice();
  next[from] -= amount;
  next[to] += amount;
  return next;
}

/** BFS over jug states. Returns { moves, pours, path } or null. */
export function solveJugs(caps = JUG_CAPS, start = JUG_START, target = 4) {
  const startKey = start.join(',');
  const prev = new Map([[startKey, null]]);
  const via = new Map();
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.includes(target)) {
      const path = [];
      const pours = [];
      let key = cur.join(',');
      while (prev.get(key) != null) {
        path.push(key.split(',').map(Number));
        pours.push(via.get(key));
        key = prev.get(key);
      }
      path.push(start.slice());
      return { moves: path.length - 1, path: path.reverse(), pours: pours.reverse() };
    }
    for (let from = 0; from < caps.length; from++) {
      for (let to = 0; to < caps.length; to++) {
        const next = pour(cur, from, to, caps);
        if (!next) continue;
        const key = next.join(',');
        if (!prev.has(key)) {
          prev.set(key, cur.join(','));
          via.set(key, [from, to]);
          queue.push(next);
        }
      }
    }
  }
  return null;
}

export function mount(root, api) {
  const data = solveJugs(JUG_CAPS, JUG_START, 4);
  const names = ['8-pint jug', '5-pint jug', '3-pint jug'];
  let amounts = JUG_START.slice();
  let selected = null;
  let moves = 0;
  let finished = false;

  const jugRow = h('div', { class: 'jugs-row' });
  const controls = h('div', { class: 'controls' });
  const hintLine = h('p', { class: 'note' }, `Goal: exactly 4 pints in any jug. The book’s shortest solution uses ${data.moves} pours.`);

  function stats() {
    api.setStats([
      { label: 'Pours', value: moves, tone: moves > 6 ? 'warn' : '' },
      { label: 'Goal', value: amounts.includes(4) ? 'reached!' : '4 pints' },
    ]);
  }

  function clickJug(i) {
    if (finished) return;
    if (selected == null) {
      if (amounts[i] === 0) {
        api.setStatus(`${names[i]} is empty — nothing to pour. Pick a jug that has water.`, 'warn');
        return;
      }
      selected = i;
      api.setStatus(`Lifting the ${names[i]} (${amounts[i]} pints). Now choose a jug to pour into.`, 'info');
      render();
      return;
    }
    if (selected === i) {
      selected = null;
      api.setStatus('Pour cancelled. Choose a source jug.', 'info');
      render();
      return;
    }
    const from = selected;
    const next = pour(amounts, from, i);
    if (!next) {
      api.setStatus(`${names[i]} is full — choose another destination (or cancel by clicking the source again).`, 'warn');
      return;
    }
    amounts = next;
    moves += 1;
    selected = null;
    if (amounts.includes(4)) {
      finished = true;
      render();
      api.win({
        moves,
        par: 6,
        detail: `Exactly 4 pints measured in ${moves} pour${moves === 1 ? '' : 's'}${moves <= 6 ? ' — the book’s minimum.' : '; the shortest solution is 6 pours.'}`,
        optimal: moves <= 6,
      });
      return;
    }
    api.setStatus(`Poured into the ${names[i]}: (${amounts.join(', ')}). ${moves} pour${moves === 1 ? '' : 's'} so far.`, 'good');
    render();
  }

  function reset() {
    amounts = JUG_START.slice();
    selected = null;
    moves = 0;
    finished = false;
    api.setStatus('8 pints in the big jug. Click a source jug, then a destination jug to pour until one is full or the other is empty.', 'info');
    render();
  }

  function render() {
    clear(jugRow);
    JUG_CAPS.forEach((cap, i) => {
      const amount = amounts[i];
      const liquid = h('div', { class: 'jug-liquid', style: { height: `${(amount / cap) * 100}%` } });
      const vessel = h('div', { class: 'jug-vessel' }, liquid, h('span', { class: 'jug-amount' }, amount === 0 ? 'empty' : `${amount} pt`));
      jugRow.append(h('button', {
        type: 'button',
        class: `jug${selected === i ? ' is-selected' : ''}`,
        disabled: finished,
        'aria-label': `${names[i]}: ${amount} of ${cap} pints${selected === i ? ', selected' : ''}`,
        'aria-pressed': String(selected === i),
        onClick: () => clickJug(i),
      }, vessel, h('span', { class: 'jug-cap' }, `${cap} pt`), h('span', { class: 'jug-name' }, names[i].replace(' jug', ''))));
    });
    clear(controls);
    controls.append(h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset jugs'));
    stats();
  }

  root.append(jugRow, hintLine, controls);
  render();
  api.setStatus('Click a jug with water to lift it, then click another jug to pour.', 'info');
  return () => {};
}
