import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 66,
  title: 'Remaining Number',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Parity', 'Constructive proof'],
  page: '48',
  source: { hint: '76', solution: '136' },
  par: 'Every odd number 1–49',
  tagline: 'Replacing a and b by |a − b| lowers the sum by 2·min(a, b) — parity never moves.',
  statement: 'The numbers 1, 2, …, 50 are written on a board. Repeat 49 times: choose two numbers a and b, erase them, and write |a − b|. Determine all possible values of the single number left at the end.',
  icon: '<path d="M4 10h8M14 10h6M22 10h6M4 18h3M10 18h9M22 18h6M17 24h11"/><path d="M9 14l5-4M20 14l5-4" opacity=".5"/>',
  hints: [
    'Think parity: what happens to the sum of all numbers on the board when a and b are replaced by |a − b|?',
    'The sum changes from S to S − a − b + |a − b| = S − 2·min(a, b), so its parity is invariant. The initial sum is 1275, which is odd.',
    'Every final number must therefore be odd, and it can never exceed 50. Conversely, every odd k from 1 to 49 is achievable: first pair 1 with k + 1 to make k, pair the remaining numbers to make 24 ones, reduce those to 0, then combine k with 0.',
  ],
  solution: {
    answer: 'Exactly the odd integers 1, 3, 5, …, 49 can remain.',
    steps: [
      'The initial sum is 1 + 2 + … + 50 = 1275, which is odd. Replacing a and b by |a − b| (assume a ≤ b) changes the sum to S − a − b + (b − a) = S − 2a, so the parity of the sum never changes.',
      'When one number remains, the sum is that number. Hence it must be odd. Also every number on the board is always between 0 and 50, since |a − b| ≤ max(a, b), so the final number is an odd integer below 50.',
      'Conversely, let k be any odd number from 1 to 49. Apply the operation to 1 and k + 1 to create another k. Pair the remaining numbers as (2, 3), (4, 5), …, (k − 1, k) and (k + 2, k + 3), …, (49, 50); each pair makes 1, leaving 24 ones (the two copies of k plus 24 ones and no other numbers).',
      'Pair the 24 ones into 12 zeros, then combine zeros until a single zero remains. Finally combine that zero with k to leave k.',
      'Thus every odd number up to 49 is attainable, and no even number is.',
    ],
    why: 'The invariant is the parity of the total sum, because each operation subtracts an even number. The construction proves there is no hidden obstruction beyond parity: it deliberately creates a duplicate of the desired odd value and turns all remaining numbers into ones, which can be annihilated to zero without touching the target.',
  },
};

export function remainingValues() {
  return Array.from({ length: 25 }, (_, i) => 2 * i + 1);
}

export function totalParityInvariant(n = 50) {
  return ((n * (n + 1)) / 2) % 2;
}

/** Remove the first occurrences of a and b and append |a-b|. */
export function applyDifference(board, a, b) {
  const next = board.slice();
  const ia = next.indexOf(a);
  if (ia >= 0) next.splice(ia, 1);
  const ib = next.indexOf(b);
  if (ib >= 0) next.splice(ib, 1);
  next.push(Math.abs(a - b));
  return next;
}

/** Book construction; returns the 49 operations and final board. */
export function constructRemaining(k, n = 50) {
  if (k < 1 || k > n - 1 || k % 2 === 0) return null;
  let board = Array.from({ length: n }, (_, i) => i + 1);
  const ops = [];
  const step = (a, b) => {
    ops.push([a, b]);
    board = applyDifference(board, a, b);
  };
  step(1, k + 1); // creates a second copy of k
  for (let a = 2; a <= k - 1; a += 2) step(a, a + 1);
  for (let a = k + 2; a <= n - 1; a += 2) step(a, a + 1);
  for (let i = 0; i < 12; i++) step(1, 1);
  for (let i = 0; i < 11; i++) step(0, 0);
  step(0, k);
  return { ops, board };
}

export function simulateDifferenceOps(start, ops) {
  return ops.reduce((board, [a, b]) => applyDifference(board, a, b), start.slice());
}

export function mount(root, api) {
  const ALL = remainingValues();
  const answerSet = new Set(ALL);
  let selected = new Set();
  let checks = 0;
  let finished = false;
  let preview = '';

  const boardHost = h('div', { class: 'remaining-board' });
  const controls = h('div', { class: 'controls' });
  const previewHost = h('div', { class: 'remaining-preview' });
  const feedback = h('p', { class: 'feedback' });

  function reset() {
    if (finished) return;
    selected = new Set();
    preview = '';
    api.setStatus('Select every number that can be the final survivor. Numbers outside the odd set are not needed.', 'info');
    render();
  }

  function toggle(v) {
    if (finished) return;
    if (selected.has(v)) selected.delete(v); else selected.add(v);
    render();
  }

  function check() {
    if (finished) return;
    checks += 1;
    const missing = ALL.filter((v) => !selected.has(v));
    const extra = [...selected].filter((v) => !answerSet.has(v));
    if (!missing.length && !extra.length) {
      finished = true;
      render();
      api.win({ moves: checks, par: 25, detail: 'Correct: all odd numbers 1, 3, …, 49 and no even number. The sum’s parity is invariant, and the construction reaches every odd value.' });
    } else {
      api.fail('incorrect remaining-number set');
      api.setStatus(`Not exact yet — ${missing.length} missing and ${extra.length} wrongly included. Remember the initial sum 1275 is odd.`, 'bad');
      render();
    }
  }

  function showPreview() {
    if (finished) return;
    const k = Number(preview);
    if (!k || k % 2 === 0) {
      api.setStatus('Choose an odd target between 1 and 49 to preview its construction.', 'warn');
      return;
    }
    const res = constructRemaining(k);
    api.setStatus(`Construction works: 49 operations leave ${res.final ?? res.board[0]}. ${res.board[0] === k ? 'Target achieved.' : 'Try again.'}`, 'good');
  }

  function render() {
    clear(boardHost);
    for (let v = 1; v <= 49; v++) {
      boardHost.append(h('button', {
        type: 'button',
        class: `remaining-chip${selected.has(v) ? ' selected' : ''}`,
        disabled: finished,
        'aria-pressed': String(selected.has(v)),
        onClick: () => toggle(v),
      }, String(v)));
    }
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check possible final values'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || selected.size === 0, onClick: reset }, 'Clear selection'),
    );
    clear(previewHost);
    previewHost.append(
      selectField('Preview the book construction for an odd target', [
        ['', 'Choose target…'], ...ALL.map((v) => [String(v), String(v)]),
      ], preview, (v) => { preview = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn small', disabled: finished, onClick: showPreview }, 'Run 49 operations'),
    );
    feedback.textContent = finished ? 'Exactly right: 25 odd values.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Selected', value: selected.size },
      { label: 'Checks', value: checks },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Possible survivors · 1 to 49'), h('strong', {}, 'Which final numbers can be forced?')),
    boardHost, controls, previewHost, feedback,
  );
  render();
  return () => {};
}
