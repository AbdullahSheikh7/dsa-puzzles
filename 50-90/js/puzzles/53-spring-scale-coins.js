import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 53,
  title: 'Fake-Coin Detection with a Spring Scale',
  difficulty: 'Medium',
  strategies: ['Decrease-by-half', 'Binary search', 'Worst-case analysis'],
  page: '45',
  source: { hint: '75', solution: '124' },
  par: '⌈log₂ n⌉ weighings',
  tagline: 'A spring scale gives an exact total: balanced means the fake is outside your subset.',
  statement: 'You have n > 1 identical-looking coins. Exactly one is counterfeit and has a weight different from the known genuine weight g. Using a spring scale that reports the exact total weight of a chosen subset, find the fake in the minimum number of weighings.',
  icon: '<path d="M12 27h8M16 27V12M6 12h20M8 12a8 8 0 0016 0"/><circle cx="16" cy="7" r="2.5"/>',
  hints: [
    'What information does weighing a subset of m coins give you?',
    'If the subset weighs exactly gm, every coin in it is genuine; otherwise the fake is in the subset. Either way you can keep the half that must contain the fake.',
    'Weigh a subset of size ⌊n/2⌋ (or ⌈n/2⌉). After each weighing the candidate set shrinks to at most half, so ⌈log₂ n⌉ weighings are necessary and sufficient.',
  ],
  solution: {
    answer: 'The minimum worst-case number of weighings is ⌈log₂ n⌉.',
    steps: [
      'Choose a subset S of about half the remaining candidates and weigh S on the spring scale.',
      'If the total is g·|S|, every coin in S is genuine, so the fake lies among the remaining candidates. Otherwise one coin in S is fake, so restrict to S.',
      'The candidate set halves after each weighing. Repeat until one candidate remains.',
      'After k weighings the set has size at most n / 2^k. To guarantee size 1 we need n / 2^k ≤ 1, so k ≥ ⌈log₂ n⌉.',
      'The halving strategy achieves this bound, so the minimum is exactly ⌈log₂ n⌉.',
    ],
    why: 'Each weighing has only two possible outcomes relevant to locating the fake: balanced or not. That is one bit of information, so k weighings can distinguish at most 2^k candidates. Hence 2^k ≥ n, giving k ≥ ⌈log₂ n⌉. Decrease-by-half achieves the bound by splitting the candidates as evenly as possible.',
  },
};

export const GENUINE_WEIGHT = 10;

export function optimalWeighings(n) {
  return Math.ceil(Math.log2(Math.max(1, n)));
}

/** Membership information from weighing a subset (the fake may be heavier or lighter). */
export function weighSubset(fake, subset, n) {
  const clean = [...new Set(subset)].filter((c) => c >= 1 && c <= n);
  const total = clean.length * GENUINE_WEIGHT + (clean.includes(fake) ? (fake % 2 === 0 ? 1 : -1) : 0);
  return { total, balanced: total === clean.length * GENUINE_WEIGHT, subset: clean };
}

export function filterCandidates(candidates, subset, balanced) {
  const inside = new Set(subset);
  return candidates.filter((c) => (balanced ? !inside.has(c) : inside.has(c)));
}

export function mount(root, api) {
  let n = 8;
  let fake = 1 + Math.floor(Math.random() * n);
  let candidates = [];
  let selected = new Set();
  let weighings = 0;
  let finished = false;
  let feedback = '';

  const head = h('div', { class: 'coin-head' });
  const grid = h('div', { class: 'coin-grid' });
  const scale = h('div', { class: 'coin-scale' });
  const controls = h('div', { class: 'controls' });

  function reset(size = n) {
    n = size;
    fake = 1 + Math.floor(Math.random() * n);
    candidates = Array.from({ length: n }, (_, i) => i + 1);
    selected = new Set();
    weighings = 0;
    finished = false;
    feedback = '';
    api.setStatus('Pick about half the candidate coins, weigh them, and keep the side that must contain the fake.', 'info');
    render();
  }

  function toggleCoin(id) {
    if (finished || !candidates.includes(id)) return;
    if (selected.has(id)) selected.delete(id); else selected.add(id);
    render();
  }

  function weigh() {
    if (finished) return;
    if (selected.size === 0) {
      feedback = 'Select at least one candidate coin to weigh.';
      api.setStatus(feedback, 'warn');
      render();
      return;
    }
    const subset = [...selected];
    const result = weighSubset(fake, subset, n);
    const next = filterCandidates(candidates, subset, result.balanced);
    weighings += 1;
    candidates = next;
    selected.clear();
    feedback = result.balanced
      ? `Scale reads ${result.total} g = ${subset.length} × ${GENUINE_WEIGHT} g. All weighed coins are genuine; ${candidates.length} candidate${candidates.length === 1 ? '' : 's'} remain.`
      : `Scale reads ${result.total} g, not ${subset.length * GENUINE_WEIGHT} g. The fake is among the weighed coins; ${candidates.length} candidate${candidates.length === 1 ? '' : 's'} remain.`;
    api.setStatus(feedback, 'info');
    render();
  }

  function accuse(id) {
    if (finished || candidates.length !== 1) return;
    if (id === fake) {
      finished = true;
      render();
      const par = optimalWeighings(n);
      api.win({
        moves: weighings, par,
        optimal: weighings <= par,
        detail: `Coin ${fake} is the fake. You used ${weighings} weighing${weighings === 1 ? '' : 's'}; the optimal worst case for n = ${n} is ⌈log₂ ${n}⌉ = ${par}.`,
      });
    } else {
      api.fail('wrong coin accused');
      feedback = `Coin ${id} is genuine. Keep narrowing the candidate set with another weighing.`;
      api.setStatus(feedback, 'bad');
      render();
    }
  }

  function render() {
    clear(head);
    head.append(
      [4, 8, 12, 16].map((size) => h('button', {
        type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
        onClick: () => reset(size),
      }, `n = ${size}`)),
    );
    clear(grid);
    for (let id = 1; id <= n; id++) {
      const alive = candidates.includes(id);
      grid.append(h('button', {
        type: 'button',
        class: `coin-token${selected.has(id) ? ' selected' : ''}${alive ? '' : ' ruled-out'}`,
        disabled: finished || !alive,
        'aria-pressed': String(selected.has(id)),
        title: alive ? `Coin ${id}` : `Coin ${id} is known genuine`,
        onClick: () => (candidates.length === 1 && !selected.size ? accuse(id) : toggleCoin(id)),
      }, h('span', { class: 'coin-disc' }, String(id)), h('small', {}, alive ? (candidates.length === 1 ? 'accuse' : 'candidate') : 'genuine')));
    }
    clear(scale);
    scale.append(
      h('span', { class: 'coin-scale-label' }, 'On the scale'),
      h('strong', {}, selected.size ? [...selected].sort((a, b) => a - b).join(', ') : '—'),
      h('span', { class: 'note' }, selected.size ? `${selected.size} coin${selected.size === 1 ? '' : 's'} · a genuine pile would weigh ${selected.size * GENUINE_WEIGHT} g` : 'Select candidate coins below.'),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || selected.size === 0 || candidates.length === 1, onClick: weigh }, `Weigh subset (${selected.size})`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || selected.size === 0, onClick: () => { selected.clear(); render(); } }, 'Clear scale'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'New fake coin'),
    );
    if (candidates.length === 1 && !finished) feedback = `Only coin ${candidates[0]} is still possible. Click it to accuse it.`;
    api.setStats([
      { label: 'Weighings', value: `${weighings} / ${optimalWeighings(n)}` },
      { label: 'Candidates left', value: candidates.length },
      { label: 'Optimal worst case', value: `⌈log₂ ${n}⌉ = ${optimalWeighings(n)}` },
    ]);
    api.setStatus(feedback || 'Pick about half the candidates to weigh.', candidates.length === 1 ? 'good' : 'info');
  }

  root.append(
    h('div', { class: 'coin-top' }, head),
    h('div', { class: 'coin-lab' }, grid, scale),
    controls,
    h('p', { class: 'note' }, 'Ruled-out coins are dimmed. The scale does not reveal whether the fake is heavier or lighter — only whether your subset contains it.'),
  );
  reset(8);
  return () => {};
}
