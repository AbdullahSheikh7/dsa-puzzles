import { h, clear } from '../engine/dom.js';
import { averageFractions, fractionLabel, sameFraction } from './_kit.js';

export const meta = {
  id: 67,
  title: 'Averaging Down',
  difficulty: 'Medium',
  strategies: ['Greedy strategy', 'Monovariants', 'Proof of optimality'],
  page: '48',
  source: { hint: '76', solution: '137' },
  par: 'a / 512',
  tagline: 'Every averaging with an empty vessel halves the smallest positive amount.',
  statement: 'Ten identical vessels hold a pints of water in one vessel and nothing in the other nine. In one operation, pick two vessels and split their combined water equally between them. How small can you make the amount in the originally full vessel?',
  icon: '<path d="M6 7h5v5l3 12H3L6 12zM15 7h5v5l3 12h-11l3-12z"/>',
  hints: [
    'Try the greedy strategy, but prove it achieves the minimum.',
    'Averaging any two amounts cannot go below the smaller of them. So the smallest positive amount can decrease only by averaging a vessel at that minimum with an empty vessel.',
    'Start with the full vessel and each empty vessel in turn, never reusing an emptied vessel. The original vessel then holds a/2, a/4, …, a/2⁹ = a/512 pints. After nine operations no empty vessel remains, so no further decrease is possible.',
  ],
  solution: {
    answer: 'The minimum is a/512 pints, achieved in nine operations by averaging the original vessel successively with each still-empty vessel.',
    steps: [
      'Averaging x and y is at least min(x, y), so the smallest positive amount m among all vessels can decrease only when a vessel holding m is averaged with an empty vessel (averaging with anything larger can only increase m).',
      'Initially m = a and exactly nine vessels are empty. Average the vessel holding m with an empty vessel: it becomes m/2 and the other vessel becomes m/2, while the number of empty vessels drops by one.',
      'Repeat with the original vessel and another empty vessel. After k operations the original vessel holds a/2ᵏ. After nine operations it holds a/512, and all ten vessels are now nonempty.',
      'With no empty vessel left, every future averaging involves two positive amounts and therefore cannot reduce the smallest one below its current value. No sequence can beat the greedy one.',
      'Hence the optimal amount is a/2⁹ = a/512 pints.',
    ],
    why: 'The greedy choice is forced by a monovariant argument: the minimum positive amount can only shrink when paired with zero, and each such pairing consumes one empty vessel. There are only nine empties, so at most nine halvings are possible. The lab uses exact fractions of a so you can watch the denominators double with each greedy move.',
  },
};

export const VESSEL_COUNT = 10;

export function initialVessels(count = VESSEL_COUNT) {
  return Array.from({ length: count }, (_, i) => (i === 0 ? { num: 1, den: 1 } : { num: 0, den: 1 }));
}

export function greedyAveragingPlan(count = VESSEL_COUNT) {
  const moves = [];
  for (let empty = 1; empty < count; empty++) moves.push([0, empty]);
  return moves;
}

export function applyAveragingMove(vessels, i, j) {
  if (i === j) return { ok: false, reason: 'Choose two different vessels.' };
  if (i < 0 || j < 0 || i >= vessels.length || j >= vessels.length) return { ok: false, reason: 'No such vessel.' };
  const avg = averageFractions(vessels[i], vessels[j]);
  const next = vessels.slice();
  next[i] = avg;
  next[j] = avg;
  return { ok: true, vessels: next };
}

export function simulateAveraging(vessels, moves) {
  return moves.reduce((state, [i, j]) => {
    const res = applyAveragingMove(state, i, j);
    return res.ok ? res.vessels : state;
  }, vessels);
}

export function minimumAmount(count = VESSEL_COUNT) {
  return { num: 1, den: 2 ** (count - 1) };
}

export function mount(root, api) {
  let vessels = initialVessels();
  let selected = [];
  let moves = 0;
  let finished = false;
  let feedback = '';

  const boardHost = h('div', { class: 'average-board' });
  const controls = h('div', { class: 'controls' });
  const readout = h('div', { class: 'average-readout' });
  const note = h('p', { class: 'note' });

  function reset() {
    if (finished) return;
    vessels = initialVessels();
    selected = [];
    moves = 0;
    feedback = '';
    api.setStatus('Select two vessels and average their water. Can you reduce the original vessel to a/512?', 'info');
    render();
  }

  function toggle(i) {
    if (finished) return;
    if (selected.includes(i)) selected = selected.filter((x) => x !== i);
    else if (selected.length < 2) selected = [...selected, i];
    else selected = [selected[1], i];
    render();
  }

  function average() {
    if (finished) return;
    if (selected.length !== 2) {
      api.setStatus('Select exactly two vessels to average.', 'warn');
      return;
    }
    const res = applyAveragingMove(vessels, selected[0], selected[1]);
    if (!res.ok) {
      api.setStatus(res.reason, 'warn');
      return;
    }
    vessels = res.vessels;
    moves += 1;
    selected = [];
    const target = minimumAmount();
    if (sameFraction(vessels[0], target)) {
      finished = true;
      render();
      api.win({
        moves, par: 9,
        optimal: moves === 9,
        detail: `Vessel 1 now holds ${fractionLabel(vessels[0].num, vessels[0].den)} of a. The minimum is a/512 = a/2⁹, and at most nine halvings are possible because only nine vessels start empty.`,
      });
      return;
    }
    feedback = `Original vessel: ${fractionLabel(vessels[0].num, vessels[0].den)} of a.`;
    api.setStatus(feedback, 'info');
    render();
  }

  function render() {
    clear(boardHost);
    vessels.forEach((v, i) => {
      const full = v.num / v.den;
      boardHost.append(h('button', {
        type: 'button',
        class: `average-vessel${selected.includes(i) ? ' selected' : ''}${full === 0 ? ' empty' : ''}${i === 0 ? ' original' : ''}`,
        disabled: finished,
        'aria-pressed': String(selected.includes(i)),
        'aria-label': `Vessel ${i + 1}: ${fractionLabel(v.num, v.den)} of a${selected.includes(i) ? ', selected' : ''}`,
        onClick: () => toggle(i),
      },
        h('span', { class: 'average-water', style: { height: `${Math.min(100, full * 100)}%` } }),
        h('span', { class: 'average-label' }, `V${i + 1}`),
        h('span', { class: 'average-amount' }, fractionLabel(v.num, v.den)),
      ));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || selected.length !== 2, onClick: average }, `Average (${selected.length}/2 selected)`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || selected.length === 0, onClick: () => { selected = []; render(); } }, 'Clear selection'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Refill'),
    );
    clear(readout);
    readout.append(
      h('span', { class: 'pill accent' }, `V1 = ${fractionLabel(vessels[0].num, vessels[0].den)} a`),
      h('span', { class: 'pill' }, `Target: 1/512 a`),
      h('span', { class: 'pill' }, `Moves: ${moves}`),
    );
    note.textContent = feedback || 'Averaging two positive amounts cannot beat the smaller one. Pair the smallest amount with zero to halve it.';
    api.setStats([
      { label: 'V1 amount', value: `${fractionLabel(vessels[0].num, vessels[0].den)} a` },
      { label: 'Moves', value: moves },
      { label: 'Minimum', value: 'a/512' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Ten vessels · exact fractions of a'), h('strong', {}, 'Average two vessels at a time')),
    boardHost, readout, controls, note,
  );
  render();
  return () => {};
}
