import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 84,
  title: 'Pancake Sorting',
  difficulty: 'Medium',
  strategies: ['Decrease-and-conquer', 'Selection by prefix flips', 'Worst-case analysis'],
  page: '52',
  source: { hint: '77', solution: '153' },
  par: '2n − 3 flips',
  tagline: 'One spatula, prefix flips only, and a stack that wants its largest pancake at the bottom.',
  statement: 'Six pancakes of different sizes are stacked on top of each other in the order 3, 6, 1, 5, 2, 4 from top to bottom. A flip slides a spatula under any pancake and reverses the entire stack above it, including that pancake. Sort the stack with the biggest pancake at the bottom. What algorithm always succeeds, and how many flips does it need in the worst case?',
  icon: '<ellipse cx="16" cy="8" rx="11" ry="3.5"/><ellipse cx="16" cy="15" rx="9" ry="3.5"/><ellipse cx="16" cy="22" rx="7" ry="3.5"/><ellipse cx="16" cy="28" rx="4.5" ry="3"/>',
  hints: [
    'Your algorithm does not have to be optimal, but it should be much better than exhaustive search.',
    'Use decrease-and-conquer: bring the largest pancake not yet in its final place to the top with one flip, then flip the stack down to its final position to park it at the bottom. Repeat with smaller pancakes.',
    'Worst case: two flips per pancake except the last, giving 2n − 3 flips (for n = 6, at most 9). On this stack, the 6 is second from the top: flip the top two to bring 6 to the top, then flip all six to park 6 at the bottom.',
  ],
  solution: {
    answer: 'Yes — selection-style prefix flips sort n pancakes in at most 2n − 3 flips. The starting stack can be sorted in 8 flips.',
    steps: [
      'Find the largest pancake that is not already in its final position at the bottom. If it is not on top, slide the spatula under it and flip so it reaches the top.',
      'Now slide the spatula under the pancake at the position where this largest pancake belongs (counting from the top) and flip. The large pancake lands in its final place and never moves again.',
      'Repeat on the smaller pancakes above it. When only the top two remain, at most one flip finishes the job.',
      'For the starting stack 3, 6, 1, 5, 2, 4 the selection algorithm uses 8 flips: 2 → 6 3 1 5 2 4; 6 → 4 2 5 1 3 6; 3 → 5 2 4 1 3 6; 5 → 3 1 4 2 5 6; 3 → 4 1 3 2 5 6; 4 → 2 3 1 4 5 6; 2 → 3 2 1 4 5 6; 3 → 1 2 3 4 5 6. (The true minimum for this particular stack is 6 flips.)',
    ],
    why: 'Placing one pancake (the largest remaining) at the bottom takes at most two flips: one to bring it to the top, one to send it to its final slot. Once parked, it is never disturbed. This gives the recurrence W(n) = W(n − 1) + 2 with W(2) = 1, so W(n) = 2n − 3. The bound is tight for this algorithm: a worst-case stack can be built by taking a worst-case stack of n − 1, flipping it upside down, and inserting the newest largest pancake just below the top, forcing both flips at every level. Prefix flips are exactly the allowed operations, so this is a genuine decrease-by-one sorting algorithm; its true optimal worst-case count for a given stack can be smaller (the cabinet computes it by breadth-first search for the six-pancake stack).',
  },
};

export const INITIAL_STACK = [3, 6, 1, 5, 2, 4]; // top -> bottom
export const GOAL_STACK = [1, 2, 3, 4, 5, 6]; // smallest on top, largest on the bottom

/** Flip the top k pancakes (k from 1..stack.length). Returns a new array. */
export function flipPrefix(stack, k) {
  return [...stack.slice(0, k).reverse(), ...stack.slice(k)];
}

export function isPancakeSorted(stack) {
  for (let i = 1; i < stack.length; i++) if (stack[i - 1] > stack[i]) return false;
  return true;
}

/** Breadth-first search from the sorted stack: exact minimum prefix flips for this permutation. */
export function optimalPancakeFlips(stack) {
  if (isPancakeSorted(stack)) return 0;
  const n = stack.length;
  const goal = Array.from({ length: n }, (_, i) => i + 1);
  const key = (a) => a.join(',');
  const dist = new Map([[key(goal), 0]]);
  const queue = [goal];
  while (queue.length) {
    const cur = queue.shift();
    const d = dist.get(key(cur));
    for (let k = 2; k <= n; k++) {
      const next = flipPrefix(cur, k);
      const nk = key(next);
      if (!dist.has(nk)) {
        if (nk === key(stack)) return d + 1;
        dist.set(nk, d + 1);
        queue.push(next);
      }
    }
  }
  return Infinity;
}

/** The book-style selection algorithm: returns { flips, stack }. */
export function pancakeSort(stack) {
  let a = stack.slice();
  const flips = [];
  for (let size = a.length; size >= 2; size--) {
    const idx = a.indexOf(size);
    if (idx === size - 1) continue;
    if (idx !== 0) { a = flipPrefix(a, idx + 1); flips.push(idx + 1); }
    a = flipPrefix(a, size); flips.push(size);
  }
  return { flips, stack: a };
}

export function mount(root, api) {
  let stack = INITIAL_STACK.slice();
  let flips = 0;
  let finished = false;
  let history = [];
  let stackOpt = optimalPancakeFlips(stack);

  const stackHost = h('div', { class: 'pancake-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function stats() {
    const n = stack.length;
    api.setStats([
      { label: 'Flips', value: flips, tone: flips > 2 * n - 3 ? 'warn' : '' },
      { label: 'Optimal here', value: stackOpt },
      { label: 'Book bound', value: `≤ ${2 * n - 3}` },
    ]);
  }

  function newStack(perm = INITIAL_STACK.slice()) {
    stack = perm.slice();
    flips = 0;
    finished = false;
    history = [];
    stackOpt = optimalPancakeFlips(stack);
    api.setStatus('Click a pancake to flip the whole stack from the top down to that pancake. Largest must finish at the bottom.', 'info');
    render();
  }

  function flip(k) {
    if (finished) return;
    if (k < 2) {
      api.setStatus('Flipping just the top pancake changes nothing — choose a pancake lower in the stack.', 'warn');
      return;
    }
    history.push({ stack: stack.slice(), flips });
    stack = flipPrefix(stack, k);
    flips += 1;
    if (isPancakeSorted(stack)) {
      finished = true;
      const n = stack.length;
      const bound = 2 * n - 3;
      render();
      api.win({
        moves: flips,
        par: bound,
        detail: `Stack sorted in ${flips} flip${flips === 1 ? '' : 's'}${flips <= bound ? ` — within the book’s 2n − 3 = ${bound} guarantee` : `; the book’s algorithm guarantees at most ${bound}`}. True minimum for this stack: ${stackOpt}.`,
        optimal: flips <= bound,
      });
      return;
    }
    api.setStatus(`Flipped the top ${k} pancake${k === 1 ? '' : 's'}: ${stack.join(' ')}. ${flips} flip${flips === 1 ? '' : 's'} so far.`, 'info');
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    stack = snap.stack;
    flips = snap.flips;
    api.setStatus('Last flip undone.', 'info');
    render();
  }

  function randomStack() {
    if (finished) return;
    // Fisher–Yates, with a guard against the already-sorted deck.
    const n = INITIAL_STACK.length;
    let perm;
    do {
      perm = Array.from({ length: n }, (_, i) => i + 1);
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [perm[i], perm[j]] = [perm[j], perm[i]];
      }
    } while (isPancakeSorted(perm));
    newStack(perm);
    stackOpt = optimalPancakeFlips(perm);
    api.setStatus(`New stack: ${perm.join(' ')}. Click a pancake to flip the prefix ending there.`, 'info');
    render();
  }

  function render() {
    clear(stackHost);
    const n = stack.length;
    const plate = h('div', { class: 'pancake-plate' },
      h('div', { class: 'pancake-spatula', 'aria-hidden': 'true' }, 'spatula ↑ top'),
      h('div', { class: 'pancake-stack', role: 'group', 'aria-label': `Pancake stack top to bottom: ${stack.join(', ')}` }),
      h('div', { class: 'pancake-plate-base', 'aria-hidden': 'true' }),
    );
    const col = plate.querySelector('.pancake-stack');
    stack.forEach((size, i) => {
      col.append(h('button', {
        type: 'button',
        class: `pancake p${size}`,
        disabled: finished,
        style: { width: `${42 + (size / n) * 54}%` },
        title: `Flip the top ${i + 1} pancake${i === 0 ? '' : 's'}`,
        'aria-label': `Pancake ${size}, position ${i + 1} from top; click to flip top ${i + 1}`,
        onClick: () => flip(i + 1),
      }, h('span', { class: 'pancake-size' }, String(size))));
    });
    stackHost.append(plate);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo flip'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: randomStack }, 'New random stack'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => newStack(INITIAL_STACK) }, 'Restart stack'),
    );
    note.textContent = finished
      ? `Sorted: ${stack.join(', ')} (top → bottom). ${flips} flips; true minimum for this stack was ${stackOpt}.`
      : 'Top of the stack is at the top. Click any pancake to flip every pancake from there up to the top. Goal: 1 2 3 4 5 6 top → bottom.';
    stats();
  }

  root.append(stackHost, note, controls);
  newStack(INITIAL_STACK);
  return () => {};
}
