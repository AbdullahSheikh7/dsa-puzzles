import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 63,
  title: 'Pluses and Minuses',
  difficulty: 'Medium',
  strategies: ['Parity', 'Constructive algorithm', 'Modular arithmetic'],
  page: '47',
  source: { hint: '76', solution: '133' },
  par: 'n ≡ 0 or 3 (mod 4)',
  tagline: 'Signs split 1…n into two equal-sum teams. The total sum must be even first.',
  statement: 'Put + or − signs in front of the integers 1, 2, …, n so that the resulting expression equals 0. If it is impossible, return “no solution”. Design an algorithm much faster than trying all 2ⁿ sign patterns.',
  icon: '<path d="M8 8v8M4 12h8M20 12h8M14 24v6M11 27h6M18 5v8M14 9h8"/>',
  hints: [
    'The expression is zero exactly when the plus-numbers and minus-numbers have the same sum. Their combined sum is n(n + 1)/2, so it must be even.',
    'n(n + 1)/2 is even exactly when n or n + 1 is divisible by 4 — that is, n ≡ 0 or 3 (mod 4).',
    'If n ≡ 0 (mod 4), group consecutive fours: (+1 − 2 − 3 + 4) + … . If n ≡ 3 (mod 4), start with (+1 + 2 − 3), then use the same four-blocks. Otherwise return “no solution”.',
  ],
  solution: {
    answer: 'A zero-sum signing exists exactly when n ≡ 0 or n ≡ 3 (mod 4). Group the numbers in blocks of four as (+a − (a+1) − (a+2) + (a+3)) = 0, with the prefix (+1 + 2 − 3) = 0 when n ≡ 3 (mod 4).',
    steps: [
      'Let S = 1 + 2 + … + n = n(n + 1)/2. Assigning signs is the same as splitting {1, …, n} into a plus-set and a minus-set of equal sum S/2. Therefore S must be even.',
      'Test n mod 4. If n ≡ 0, S = n(n + 1)/2 is even. If n ≡ 3, n + 1 is divisible by 4 so S is even. If n ≡ 1 or 2, S is odd and no signing works.',
      'Case n ≡ 0 (mod 4): split into blocks (1, 2, 3, 4), (5, 6, 7, 8), … and sign each block +, −, −, +. Each block contributes a − (a+1) − (a+2) + (a+3) = 0.',
      'Case n ≡ 3 (mod 4): the first block is (+1 + 2 − 3) = 0, and the remaining n − 3 numbers form blocks of four signed +, −, −, + as above.',
      'Thus the algorithm only needs n mod 4: construct the signs in O(n), or report “no solution” immediately.',
    ],
    why: 'The parity obstruction is necessary, and the four-term identity a − (a+1) − (a+2) + (a+3) = 0 is the constructive sufficiency proof. Trying all 2ⁿ sign patterns is exponential; the block construction writes down a solution in linear time once the parity condition is recognised.',
  },
};

export function canZeroBySigns(n) {
  return n > 0 && (n % 4 === 0 || n % 4 === 3);
}

/** Returns +1/−1 signs for a solvable n, or null when impossible. */
export function signSolution(n) {
  if (!canZeroBySigns(n)) return null;
  const signs = new Array(n).fill(0);
  let start = 1;
  if (n % 4 === 3) {
    signs[0] = 1; signs[1] = 1; signs[2] = -1;
    start = 4;
  }
  for (let a = start; a <= n; a += 4) {
    signs[a - 1] = 1;
    signs[a] = -1;
    signs[a + 1] = -1;
    signs[a + 2] = 1;
  }
  return signs;
}

export function signedSum(signs, start = 1) {
  return signs.reduce((sum, s, i) => sum + s * (start + i), 0);
}

/** Fewest sign flips from all-plus that reach zero, or null when impossible. */
export function minFlipsToZero(n) {
  if (!canZeroBySigns(n)) return null;
  const target = (n * (n + 1)) / 4;
  const dp = new Array(target + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= n; a++) {
    for (let s = target; s >= a; s--) {
      if (dp[s - a] + 1 < dp[s]) dp[s] = dp[s - a] + 1;
    }
  }
  return dp[target];
}

export function mount(root, api) {
  let n = 12;
  let signs = new Array(n).fill(1);
  let moves = 0;
  let par = minFlipsToZero(n) ?? 1;
  let finished = false;

  const sizeHost = h('div', { class: 'sign-sizes' });
  const boardHost = h('div', { class: 'sign-board' });
  const readout = h('div', { class: 'sign-readout' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size) {
    if (finished) return;
    n = size;
    signs = new Array(n).fill(1);
    moves = 0;
    par = minFlipsToZero(n) ?? 1;
    api.setStatus(`n = ${n}. Click any number to flip its sign. Create an expression equal to zero, or decide that it is impossible.`, 'info');
    render();
  }

  function flip(i) {
    if (finished) return;
    signs[i] *= -1;
    moves += 1;
    if (signedSum(signs) === 0) {
      finished = true;
      render();
      api.win({ moves, par, optimal: moves === par, detail: `Zero sum found for n = ${n} in ${moves} flip${moves === 1 ? '' : 's'} (minimum ${par}). Every solvable n has a block construction; n ≡ 0 or 3 (mod 4).` });
      return;
    }
    api.setStatus(`Flipped ${i + 1} (${moves} flip${moves === 1 ? '' : 's'}). Current sum: ${signedSum(signs)}.`, 'info');
    render();
  }

  function declareNoSolution() {
    if (finished) return;
    if (!canZeroBySigns(n)) {
      finished = true;
      render();
      api.win({ moves: 1, par: 1, optimal: true, detail: `Correct: n = ${n} gives total sum ${n * (n + 1) / 2}, which is odd, so it cannot be split into two equal integer sums.` });
    } else {
      api.fail('wrongly declared no solution');
      api.setStatus(`n = ${n} is solvable: n(n + 1)/2 = ${n * (n + 1) / 2} is even. Try the four-block signs + − − +.`, 'bad');
      render();
    }
  }

  function render() {
    clear(sizeHost);
    [8, 11, 12, 13, 14].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished, onClick: () => reset(size),
    }, `n = ${size}`)));
    clear(boardHost);
    signs.forEach((s, i) => boardHost.append(h('button', {
      type: 'button',
      class: `sign-term ${s === 1 ? 'plus' : 'minus'}`,
      disabled: finished,
      'aria-label': `${s === 1 ? 'plus' : 'minus'} ${i + 1}; click to flip sign`,
      onClick: () => flip(i),
    }, h('span', { class: 'sign-symbol' }, s === 1 ? '+' : '−'), h('span', {}, String(i + 1)))));
    const total = signedSum(signs);
    clear(readout);
    readout.append(
      h('span', { class: `pill${total === 0 ? ' solved' : ''}` }, `Current sum: ${total}`),
      h('span', { class: 'pill' }, `Unsigned total: ${n * (n + 1) / 2}`),
      h('span', { class: 'pill' }, `n mod 4 = ${n % 4}`),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn', disabled: finished, onClick: declareNoSolution }, 'No solution for this n'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'All signs +'),
    );
    note.textContent = finished
      ? (canZeroBySigns(n) ? 'Zero achieved. Notice the + − − + pattern in blocks of four.' : 'Correctly identified as impossible.')
      : 'A four-block a − (a+1) − (a+2) + (a+3) always cancels. For n ≡ 3 (mod 4) start with +1 + 2 − 3 = 0.';
    api.setStats([
      { label: 'n', value: n },
      { label: 'Current sum', value: total },
      { label: 'Flips', value: `${moves}${finished ? ` / ${par}` : ''}` },
      { label: 'Par', value: canZeroBySigns(n) ? `${par} flip${par === 1 ? '' : 's'}` : 'no solution' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Sign board'), h('strong', {}, 'Click terms to toggle + and −')),
    sizeHost, boardHost, readout, controls, note,
  );
  render();
  return () => {};
}
