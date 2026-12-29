import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 70,
  title: 'Jumping into Pairs I',
  difficulty: 'Medium',
  strategies: ['Backtracking', 'Decrease-and-conquer', 'Induction'],
  page: '48',
  source: { hint: '76', solution: '139' },
  par: 'n/2 moves',
  tagline: 'Jump over two coins onto a single one: each jump makes exactly one pair.',
  statement: 'There are n coins in a row. On each move a single coin jumps right or left over two adjacent coins (either two single coins or an already formed pair) and lands on the next single coin; no triples are allowed, and empty spaces are ignored. Form n/2 pairs. For which n is this possible, and what is the minimum number of moves?',
  icon: '<circle cx="6" cy="18" r="3"/><circle cx="13" cy="18" r="3"/><circle cx="20" cy="18" r="3"/><circle cx="27" cy="18" r="3"/><path d="M8 8c5-5 12-5 16 0" stroke-dasharray="2 3"/>',
  hints: [
    'Try small n by backtracking. Which even values fail?',
    'n must be even, and n = 2, 4, 6 have no solution. For n = 8, one solution is: 4 on 7, 6 on 2, 1 on 3, 5 on 8.',
    'Every move forms one new pair, so any solution uses exactly n/2 moves — the minimum. For n = 8 + 2k, first jump the coin in position n − 3 onto the last coin at n; this consumes four coins in the last four positions and leaves the same problem with n − 2 coins. Repeat down to n = 8.',
  ],
  solution: {
    answer: 'A solution exists exactly for even n ≥ 8, and the minimum number of moves is n/2.',
    steps: [
      'An odd n is impossible because the final state has all coins in pairs. Direct checking (backtracking) rules out n = 2, 4 and 6.',
      'For n = 8, perform: 4 on 7 (over 5, 6), 6 on 2 (over 3, 5), 1 on 3 (over the pair at 2), and 5 on 8 (over 6 and the pair at 7). All four pairs are formed.',
      'For n = 8 + 2k with k > 0, make the move (n − 3) on n. This jumps over the two coins at n − 2 and n − 1, forms a pair at n, and leaves the remaining lower positions as an instance with n − 2 coins.',
      'Repeat that reduction k times until the n = 8 construction remains. Every jump creates one pair and no pair is ever broken, so the process uses n/2 moves in total.',
      'No algorithm can use fewer than n/2 moves because at most one new pair can be formed per move.',
    ],
    why: 'The construction is decrease-and-conquer: the move near the right end seals off four coins into a finished pair and an untouched region, reducing n by 2. Backtracking finds the base case n = 8. Since each move forms exactly one pair, the move count n/2 is not just achievable but forced.',
  },
};

export const IMPOSSIBLE_JUMP_N = new Set([2, 4, 6]);

export function jumpingPairsSolvable(n) {
  return n >= 8 && n % 2 === 0;
}

export function initialPairsBoard(n) {
  return new Array(n).fill(1);
}

/** All legal jumps for a board where 0 = empty, 1 = single, 2 = pair. */
export function legalPairMoves(counts) {
  const occ = [];
  counts.forEach((c, i) => { if (c > 0) occ.push(i); });
  const moves = [];
  for (let p = 0; p < occ.length; p++) {
    const from = occ[p];
    if (counts[from] !== 1) continue;
    for (let q = p + 1; q < occ.length; q++) {
      const to = occ[q];
      if (counts[to] !== 1) continue;
      let between = 0;
      for (let t = p + 1; t < q; t++) between += counts[occ[t]];
      if (between === 2) moves.push({ from, to });
      if (between >= 2) break;
    }
    for (let q = p - 1; q >= 0; q--) {
      const to = occ[q];
      if (counts[to] !== 1) continue;
      let between = 0;
      for (let t = p - 1; t > q; t--) between += counts[occ[t]];
      if (between === 2) moves.push({ from, to });
      if (between >= 2) break;
    }
  }
  return moves;
}

export function applyPairJump(counts, from, to) {
  const legal = legalPairMoves(counts).some((m) => m.from === from && m.to === to);
  if (!legal) return { ok: false, reason: 'A jump must start on a single coin, pass over exactly two coins (or one pair), and land on a single coin.' };
  const next = counts.slice();
  next[from] = 0;
  next[to] = 2;
  return { ok: true, counts: next };
}

export function isPairedBoard(counts) {
  return counts.every((c) => c === 0 || c === 2);
}

export function pairCount(counts) {
  return counts.filter((c) => c === 2).length;
}

const BASE_8_MOVES = [[3, 6], [5, 1], [5 - 1, 2], [4, 7]];

/** Book construction: 4 on 7, 6 on 2, 1 on 3, 5 on 8 (zero-based). */
export const BASE_8 = [[3, 6], [5, 1], [0, 2], [4, 7]];

export function solveJumpingPairs(n) {
  if (!jumpingPairsSolvable(n)) return null;
  if (n === 8) return BASE_8.map(([a, b]) => [a, b]);
  const first = [n - 4, n - 1];
  const map = [];
  for (let i = 0; i <= n - 5; i++) map.push(i);
  map.push(n - 3, n - 2);
  const sub = solveJumpingPairs(n - 2);
  return [first, ...sub.map(([a, b]) => [map[a], map[b]])];
}

export function simulatePairMoves(n, moves) {
  let board = initialPairsBoard(n);
  const history = [board.slice()];
  for (const [a, b] of moves) {
    const res = applyPairJump(board, a, b);
    if (!res.ok) return { ok: false, board, history, reason: `Illegal move ${a + 1} on ${b + 1}` };
    board = res.counts;
    history.push(board.slice());
  }
  return { ok: true, board, history };
}

export function mount(root, api) {
  let n = 8;
  let counts = initialPairsBoard(n);
  let selected = null;
  let moves = 0;
  let finished = false;
  let feedback = '';

  const sizeHost = h('div', { class: 'pair-sizes' });
  const boardHost = h('div', { class: 'pair-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function setN(size) {
    if (finished) return;
    n = size;
    counts = initialPairsBoard(n);
    selected = null;
    moves = 0;
    feedback = '';
    api.setStatus(`n = ${n}. Click a single coin to select it, then click the single coin three occupied positions away to jump onto it.`, 'info');
    render();
  }

  function clickCoin(i) {
    if (finished) return;
    if (counts[i] === 0) return;
    if (counts[i] === 2) {
      api.setStatus('A pair cannot jump, and landing there would make a forbidden triple.', 'warn');
      return;
    }
    if (selected == null) {
      selected = i;
      api.setStatus(`Selected the coin at position ${i + 1}. Pick a highlighted landing coin.`, 'info');
      render();
      return;
    }
    if (selected === i) {
      selected = null;
      render();
      return;
    }
    const res = applyPairJump(counts, selected, i);
    if (!res.ok) {
      selected = i;
      api.setStatus(`No legal jump from ${selected + 1} to ${i + 1}: a jump must pass over exactly two coins (or one pair) and land on a single. New source selected.`, 'warn');
      render();
      return;
    }
    counts = res.counts;
    moves += 1;
    selected = null;
    if (isPairedBoard(counts)) {
      finished = true;
      render();
      api.win({ moves, par: n / 2, detail: `All ${n} coins are paired in ${moves} moves. Each move forms exactly one pair, so n/2 = ${n / 2} is the minimum.` });
      return;
    }
    feedback = `Jump made. ${pairCount(counts)} of ${n / 2} pairs formed.`;
    api.setStatus(feedback, 'info');
    render();
  }

  function declareImpossible() {
    if (finished) return;
    if (!jumpingPairsSolvable(n)) {
      finished = true;
      render();
      api.win({ moves, par: 0, detail: `Correct: n = ${n} has no solution. The only non-solvable even sizes are 2, 4 and 6; all odd sizes are also impossible.` });
    } else {
      api.fail('wrongly declared impossible');
      api.setStatus(`n = ${n} is solvable. Start with ${n - 3} on ${n}, then work down toward an 8-coin solution.`, 'bad');
      render();
    }
  }

  function render() {
    clear(sizeHost);
    [2, 4, 6, 8, 10, 12, 9].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished, onClick: () => setN(size),
    }, String(size))));
    const legal = selected != null ? legalPairMoves(counts).filter((m) => m.from === selected).map((m) => m.to) : [];
    clear(boardHost);
    counts.forEach((count, i) => {
      boardHost.append(h('button', {
        type: 'button',
        class: `pair-slot${count === 1 ? ' single' : count === 2 ? ' pair' : ' empty'}${selected === i ? ' selected' : ''}${legal.includes(i) ? ' legal' : ''}`,
        disabled: finished || count === 0,
        'aria-label': `Position ${i + 1}: ${count === 0 ? 'empty' : count === 1 ? 'single coin' : 'pair'}${selected === i ? ', selected' : ''}`,
        onClick: () => clickCoin(i),
      }, count === 1 ? h('i', { class: 'pair-coin' }) : count === 2 ? [h('i', { class: 'pair-coin' }), h('i', { class: 'pair-coin' })] : null, h('small', {}, String(i + 1))));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || selected == null, onClick: () => { selected = null; render(); } }, 'Clear selection'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => setN(n) }, 'Restart row'),
      h('button', { type: 'button', class: 'btn', disabled: finished, onClick: declareImpossible }, `No solution for n = ${n}`),
    );
    note.textContent = feedback || 'A jump passes over exactly two coins — two singles or one pair — and lands on a single, forming a pair. Empty slots are ignored.';
    api.setStats([
      { label: 'n', value: n },
      { label: 'Pairs', value: `${pairCount(counts)} / ${n / 2}` },
      { label: 'Moves', value: moves },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Row of coins'), h('strong', {}, 'Choose n and jump into pairs')),
    sizeHost, boardHost, controls, note,
  );
  render();
  return () => {};
}
