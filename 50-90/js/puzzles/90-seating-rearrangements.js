import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 90,
  title: 'Seating Rearrangements',
  difficulty: 'Medium',
  strategies: ['Decrease-by-one', 'Recursive insertion', 'Johnson–Trotter'],
  page: '54',
  source: { hint: '77', solution: '160' },
  par: 'n! − 1 adjacent swaps',
  tagline: 'Visit every ordering of the children while swapping only neighbours — inserting n in alternating directions does the trick.',
  statement: 'n children are seated in a row. Generate all n! possible seating orders so that each order is obtained from the previous one by swapping two adjacent children. How can every arrangement be visited exactly once?',
  icon: '<circle cx="7" cy="16" r="3"/><circle cx="15" cy="16" r="3"/><circle cx="23" cy="16" r="3"/><path d="M10 16h2M18 16h2" opacity=".7"/><path d="M7 8l4 2M23 8l-4 2" opacity=".5"/>',
  hints: [
    'Generate all permutations of 1, …, n − 1 recursively. Then insert the new child n into every possible position of each of those permutations.',
    'To make consecutive permutations differ by an adjacent swap, insert n moving in alternating directions: sweep it right-to-left through one permutation of the smaller children, then left-to-right through the next, and so on.',
    'The bottom-up version is the Johnson–Trotter algorithm: start with 1 2 … n, give every number a direction, repeatedly move the largest “mobile” number one step in its direction, and reverse the directions of all larger numbers. This lists all n! permutations using exactly n! − 1 adjacent swaps.',
  ],
  solution: {
    answer: 'Use recursive insertion with alternating directions, equivalent to the bottom-up Johnson–Trotter algorithm. It produces all n! permutations in n! − 1 adjacent swaps, each consecutive pair differing by one adjacent transposition.',
    steps: [
      'Base case: for n = 1 there is only the permutation [1].',
      'Recursively obtain the list of all permutations of 1, 2, …, n − 1 in an order where consecutive permutations differ by one adjacent swap.',
      'For each permutation of the smaller numbers, insert n into all n possible positions. To connect consecutive inserted copies without breaking the adjacent-swap property, sweep n from right to left for the first permutation, left to right for the second, right to left for the third, and so on.',
      'Within a sweep, moving n one position is exactly an adjacent swap with its neighbour. Between the end of one sweep and the start of the next, the underlying permutation of 1, …, n − 1 changes by one adjacent swap, while n sits at the same end in both copies.',
      'The number of permutations is n·(n − 1)! = n!, and one adjacent swap links each consecutive pair, so there are exactly n! − 1 swaps.',
      'The nonrecursive form is Johnson–Trotter: attach a direction (left or right) to each number, repeatedly find the largest number that is larger than its neighbour in its direction, swap it with that neighbour, and reverse the directions of every larger number. It visits every permutation exactly once with adjacent swaps.',
    ],
    why: 'This is decrease-by-one done bottom-up: a Hamiltonian path through the permutations of n − 1 extends to one through the permutations of n by inserting n in alternating sweeps. The alternating direction is essential — without it, after sweeping n to one end you could not reset it to the other end by a single adjacent swap. Johnson–Trotter implements the same recursive order iteratively and yields the optimal n! − 1 adjacent swaps, since visiting n! distinct arrangements requires at least n! − 1 moves of any kind.',
  },
};

export function factorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

export function isAdjacentSwap(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const diff = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff.push(i);
  if (diff.length !== 2) return false;
  const [i, j] = diff;
  if (j !== i + 1) return false;
  return a[i] === b[j] && a[j] === b[i];
}

export function swapAdjacent(arr, index) {
  if (index < 0 || index + 1 >= arr.length) return arr.slice();
  const next = arr.slice();
  [next[index], next[index + 1]] = [next[index + 1], next[index]];
  return next;
}

/** Johnson–Trotter order of all permutations, returned with swaps. */
export function adjacentPermutationPath(n) {
  if (!Number.isInteger(n) || n < 1) return { permutations: [], swaps: [] };
  const perm = Array.from({ length: n }, (_, i) => i + 1);
  const dir = new Array(n + 1).fill(-1); // -1 left, +1 right
  const permutations = [perm.slice()];
  const swaps = [];
  if (n === 1) return { permutations, swaps };
  while (true) {
    let mobile = -1;
    let mobilePos = -1;
    for (let pos = 0; pos < n; pos++) {
      const val = perm[pos];
      const nextPos = pos + dir[val];
      if (nextPos >= 0 && nextPos < n && perm[nextPos] < val) {
        if (val > mobile) { mobile = val; mobilePos = pos; }
      }
    }
    if (mobile < 0) break;
    const target = mobilePos + dir[mobile];
    const left = Math.min(mobilePos, target);
    [perm[mobilePos], perm[target]] = [perm[target], perm[mobilePos]];
    swaps.push(left);
    for (let val = mobile + 1; val <= n; val++) dir[val] *= -1;
    permutations.push(perm.slice());
  }
  return { permutations, swaps };
}

export function isHamiltonianPermutationPath(path, n) {
  if (!Array.isArray(path) || path.length !== factorial(n)) return false;
  const seen = new Set();
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (!Array.isArray(p) || p.length !== n) return false;
    const sorted = p.slice().sort((a, b) => a - b);
    for (let k = 0; k < n; k++) if (sorted[k] !== k + 1) return false;
    const key = p.join(',');
    if (seen.has(key)) return false;
    seen.add(key);
    if (i > 0 && !isAdjacentSwap(path[i - 1], p)) return false;
  }
  return true;
}

export function mount(root, api) {
  let n = 4;
  let current = [];
  let selected = null;
  let visited = new Set();
  let sequence = [];
  let moves = 0;
  let history = [];
  let finished = false;

  const sizeHost = h('div', { class: 'seating-sizes' });
  const statusHost = h('div', { class: 'seating-status' });
  const chairsHost = h('div', { class: 'seating-chairs' });
  const visitedHost = h('div', { class: 'seating-visited' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    current = Array.from({ length: n }, (_, i) => i + 1);
    selected = null;
    sequence = [current.slice()];
    visited = new Set([current.join(',')]);
    moves = 0;
    history = [];
    api.setStatus(`n = ${n}: visit all ${factorial(n)} arrangements. Click one child, then an adjacent neighbour, to swap them.`, 'info');
    render();
  }

  function clickChair(index) {
    if (finished) return;
    if (selected == null) {
      selected = index;
      api.setStatus(`Child ${current[index]} selected. Click an adjacent chair to swap (or click again to cancel).`, 'info');
      render();
      return;
    }
    if (selected === index) {
      selected = null;
      api.setStatus('Selection cancelled.', 'info');
      render();
      return;
    }
    if (Math.abs(selected - index) !== 1) {
      api.setStatus('Only two adjacent children may be swapped. Choose a chair next to the selected one.', 'warn');
      return;
    }
    const left = Math.min(selected, index);
    const next = swapAdjacent(current, left);
    const key = next.join(',');
    if (visited.has(key)) {
      api.fail('would revisit a seating arrangement');
      api.setStatus('That swap returns to an arrangement already visited. Every arrangement must appear exactly once.', 'warn');
      selected = null;
      render();
      return;
    }
    history.push({ current: current.slice(), sequenceLength: sequence.length, moves });
    current = next;
    sequence.push(current.slice());
    visited.add(key);
    moves += 1;
    selected = null;
    if (visited.size === factorial(n)) {
      finished = true;
      render();
      api.win({
        moves,
        par: factorial(n) - 1,
        optimal: moves === factorial(n) - 1,
        detail: `Visited all ${factorial(n)} arrangements of ${n} children with ${moves} adjacent swaps — the optimal n! − 1 = ${factorial(n) - 1}.`,
      });
      return;
    }
    api.setStatus(`Swap done. Arrangements visited: ${visited.size}/${factorial(n)}.`, 'info');
    render();
  }

  function autoComplete() {
    if (finished) return;
    const { permutations } = adjacentPermutationPath(n);
    history.push({ current: current.slice(), sequenceLength: sequence.length, moves });
    sequence = permutations.map((p) => p.slice());
    current = permutations[permutations.length - 1].slice();
    visited = new Set(permutations.map((p) => p.join(',')));
    moves = permutations.length - 1;
    selected = null;
    finished = true;
    render();
    api.win({
      moves,
      par: factorial(n) - 1,
      optimal: true,
      detail: `Johnson–Trotter path for n = ${n}: all ${factorial(n)} permutations in ${moves} adjacent swaps.`,
    });
  }

  function render() {
    clear(sizeHost);
    [3, 4, 5].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `n = ${size} · ${factorial(size)} orders`)));

    clear(statusHost);
    statusHost.append(
      h('span', { class: 'pill accent' }, `Visited ${visited.size} / ${factorial(n)}`),
      h('span', { class: 'pill' }, `Swaps ${moves}`),
      h('span', { class: 'pill' }, `Optimal ${factorial(n) - 1}`),
    );

    clear(chairsHost);
    current.forEach((child, i) => chairsHost.append(h('button', {
      type: 'button',
      class: `seating-chair${selected === i ? ' selected' : ''}`,
      disabled: finished,
      'aria-label': `Chair ${i + 1}, child ${child}${selected === i ? ', selected' : ''}`,
      onClick: () => clickChair(i),
    }, h('span', { class: 'seat-child' }, String(child)), h('small', {}, `seat ${i + 1}`))));

    clear(visitedHost);
    sequence.forEach((perm, i) => visitedHost.append(h('span', {
      class: `seating-chip${i === sequence.length - 1 ? ' current' : ''}`,
    }, perm.join(' '))));

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        const snap = history.pop();
        current = snap.current;
        sequence = sequence.slice(0, snap.sequenceLength);
        visited = new Set(sequence.map((p) => p.join(',')));
        moves = snap.moves;
        selected = null;
        render();
      } }, 'Undo swap'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Reset'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: autoComplete }, 'Apply Johnson–Trotter'),
    );

    note.textContent = finished
      ? `Complete: all ${factorial(n)} seating orders visited with ${moves} adjacent swaps.`
      : 'Each new arrangement must be reachable by swapping exactly two adjacent children, and no arrangement may repeat.';
    api.setStats([
      { label: 'Visited', value: `${visited.size} / ${factorial(n)}` },
      { label: 'Swaps', value: `${moves} / ${factorial(n) - 1}` },
      { label: 'n', value: n },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Row of chairs'), h('strong', {}, 'List every seating order by adjacent swaps')),
    sizeHost, statusHost, chairsHost, visitedHost, controls, note,
  );
  reset(4);
  return () => {};
}
