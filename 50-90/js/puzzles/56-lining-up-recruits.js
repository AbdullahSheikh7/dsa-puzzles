import { h, clear, shuffle } from '../engine/dom.js';

export const meta = {
  id: 56,
  title: 'Lining Up Recruits',
  difficulty: 'Medium',
  strategies: ['Greedy ordering', 'Telescoping sums', 'Proof by exchange'],
  page: '46',
  source: { hint: '75', solution: '126' },
  par: 'Sorted by height',
  tagline: 'Schweik minimized a signed telescoping sum; the order asked for absolute gaps.',
  statement: 'A line of recruits should minimize the average difference in height of adjacent men. Schweik put the tallest first, the shortest last, and the rest in random order. Did he follow the order? How should the recruits be arranged?',
  icon: '<circle cx="8" cy="9" r="3"/><path d="M8 12v9M5 16h6M16 8v13M13 13h6M24 7v14M21 12h6"/>',
  hints: [
    'The signed sum (h₂ − h₁) + (h₃ − h₂) + … + (hₙ − hₙ₋₁) telescopes to hₙ − h₁. Schweik made that as negative as possible.',
    'The intended quantity uses absolute differences: |h₂ − h₁| + … + |hₙ − hₙ₋₁|. It is at least hmax − hmin, the length of the interval the line must cover.',
    'Sort the heights in ascending or descending order. Then the absolute adjacent differences add exactly to hmax − hmin, so either monotone order is optimal — and the tallest-first/shortest-last endpoints are fine.',
  ],
  solution: {
    answer: 'No. Schweik minimized the signed sum, which telescopes to (hₙ − h₁); the intended absolute average is minimized by sorting recruits by height in either ascending or descending order.',
    steps: [
      'Schweik’s expression (h₂ − h₁) + (h₃ − h₂) + … + (hₙ − hₙ₋₁) collapses to hₙ − h₁. Putting the tallest first and shortest last makes it as negative as possible, but that is not the intended objective.',
      'The intended sum is S = |h₂ − h₁| + |h₃ − h₂| + … + |hₙ − hₙ₋₁|.',
      'Any line starts at hmin and ends at hmax somewhere along its walk, so by the triangle inequality S ≥ hmax − hmin.',
      'If the recruits stand in nondecreasing (or nonincreasing) height order, each adjacent difference is nonnegative (or nonpositive) and telescopes to exactly hmax − hmin. Hence both sorted orders minimize S and therefore the average S/(n − 1).',
      'Any non-monotone order must backtrack over part of the interval and has a strictly larger sum, so the only optimal orders are the two sorted ones.',
    ],
    why: 'The puzzle hinges on the difference between a signed telescoping sum and a sum of absolute values. The triangle-inequality lower bound is attained only when the walk never reverses direction, which means monotone order. The lab shows both the absolute variation and Schweik’s signed average side by side.',
  },
};

export function adjacentVariation(order) {
  let sum = 0;
  for (let i = 1; i < order.length; i++) sum += Math.abs(order[i] - order[i - 1]);
  return sum;
}

export function signedTelescoping(order) {
  return order.length > 1 ? order.at(-1) - order[0] : 0;
}

export function bestVariation(order) {
  return Math.max(...order) - Math.min(...order);
}

export function isOptimalLine(order) {
  return order.length < 2 || adjacentVariation(order) === bestVariation(order);
}

/** Fewest adjacent swaps taking the line to ascending or descending order. */
export function minSwapsToOptimal(order) {
  let inversions = 0;
  for (let i = 0; i < order.length; i++) {
    for (let j = i + 1; j < order.length; j++) {
      if (order[i] > order[j]) inversions += 1;
    }
  }
  const totalPairs = (order.length * (order.length - 1)) / 2;
  return Math.min(inversions, totalPairs - inversions);
}

export function mount(root, api) {
  const HEIGHTS = [162, 175, 168, 181, 158, 172, 165, 178];
  let order = [];
  let selected = null;
  let moves = 0;
  let par = 0;
  let finished = false;

  const board = h('div', { class: 'recruits-line', role: 'group', 'aria-label': 'Recruits from left to right' });
  const controls = h('div', { class: 'controls' });
  const readout = h('div', { class: 'recruits-readout' });
  const note = h('p', { class: 'note' });

  function reset() {
    const middle = shuffle(HEIGHTS.filter((x) => x !== 181 && x !== 158));
    order = [181, ...middle, 158];
    selected = null;
    moves = 0;
    par = minSwapsToOptimal(order);
    finished = false;
    api.setStatus('Select a recruit, then move them one place left or right. The goal is the smallest absolute adjacent variation.', 'info');
    render();
  }

  function swap(delta) {
    if (finished || selected == null) return;
    const j = selected + delta;
    if (j < 0 || j >= order.length) {
      api.setStatus('That recruit is already at the end of the line.', 'warn');
      return;
    }
    [order[selected], order[j]] = [order[j], order[selected]];
    selected = j;
    moves += 1;
    if (isOptimalLine(order)) {
      finished = true;
      render();
      api.win({
        moves,
        par,
        optimal: moves === par,
        detail: `Height-ordered line: ${order.join(', ')} after ${moves} adjacent swap${moves === 1 ? '' : 's'} (minimum ${par}). Absolute variation is ${adjacentVariation(order)}, the minimum possible (${bestVariation(order)}).`,
      });
      return;
    }
    api.setStatus(`Moved ${order[selected]} to position ${selected + 1}. Absolute variation is now ${adjacentVariation(order)}.`, 'info');
    render();
  }

  function render() {
    clear(board);
    order.forEach((height, i) => {
      const min = Math.min(...HEIGHTS), max = Math.max(...HEIGHTS);
      const level = 30 + Math.round(((height - min) / (max - min)) * 60);
      board.append(h('button', {
        type: 'button',
        class: `recruit${selected === i ? ' selected' : ''}`,
        disabled: finished,
        'aria-pressed': String(selected === i),
        'aria-label': `Recruit ${i + 1}, height ${height}${selected === i ? ', selected' : ''}`,
        onClick: () => { selected = selected === i ? null : i; render(); },
      }, h('span', { class: 'recruit-body', style: { height: `${level}px` } }, h('span', { class: 'recruit-head' })), h('span', { class: 'recruit-height' }, String(height))));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn small primary', disabled: finished || selected == null || selected === 0, onClick: () => swap(-1) }, '← Move left'),
      h('button', { type: 'button', class: 'btn small primary', disabled: finished || selected == null || selected === order.length - 1, onClick: () => swap(1) }, 'Move right →'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished, onClick: reset }, 'Reshuffle middle'),
    );
    const variation = adjacentVariation(order);
    const best = bestVariation(order);
    const avgAbs = variation / (order.length - 1);
    const avgSigned = signedTelescoping(order) / (order.length - 1);
    clear(readout);
    readout.append(
      h('span', { class: `pill${variation === best ? ' solved' : ''}` }, `Absolute variation: ${variation} (best ${best})`),
      h('span', { class: 'pill' }, `Average |Δh|: ${avgAbs.toFixed(2)}`),
      h('span', { class: 'pill' }, `Schweik signed average: ${avgSigned.toFixed(2)}`),
    );
    note.textContent = finished
      ? 'Monotone order found. Every other ordering has to backtrack and adds extra distance.'
      : 'The signed average only cares about the two endpoints; the absolute average cares about every step.';
    api.setStats([
      { label: 'Adjacent swaps', value: `${moves}${finished ? ` / ${par}` : ''}` },
      { label: 'Absolute sum', value: variation },
      { label: 'Minimum', value: best },
      { label: 'Average gap', value: avgAbs.toFixed(2) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Inspection line'), h('strong', {}, 'Move one recruit at a time')),
    board, readout, controls, note,
  );
  reset();
  return () => {};
}
