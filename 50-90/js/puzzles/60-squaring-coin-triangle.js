import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 60,
  title: 'Squaring a Coin Triangle',
  difficulty: 'Medium',
  strategies: ['Constructive algorithm', 'Lower bounds', 'Parity'],
  page: '46',
  source: { hint: '75', solution: '129' },
  par: '⌊n/2⌋⌈n/2⌉ moves',
  tagline: 'Level the rows: every overfull row must donate exactly its excess.',
  statement: 'A right isosceles triangle is made of n lines containing 1, 3, 5, …, 2n − 1 identical coins. Move coins to create a square made of all n² coins. What is the minimum number of coins that must be moved, and how many different minimum-move squares can be obtained?',
  icon: '<path d="M4 5h24L4 29z"/><path d="M8 9h6M8 14h10M8 19h14M8 24h18" opacity=".55"/>',
  hints: [
    'The total number of coins is 1 + 3 + … + (2n − 1) = n², so a square made of all coins has n coins in each row.',
    'Rows longer than n must give away their excess; rows shorter than n must receive that many. Moving one coin fixes one unit of excess.',
    'The minimum is the total excess, ⌊n/2⌋⌈n/2⌉. For n = 6 that is 5 + 3 + 1 = 9 moves. There are two minimum-move squares when n > 2 is even, one when n is odd, and three for n = 2.',
  ],
  solution: {
    answer: 'The minimum is ⌊n/2⌋⌈n/2⌉ moves. For n > 2 there are two minimum-move squares when n is even, one when n is odd, and three when n = 2.',
    steps: [
      'The triangle has 1 + 3 + … + (2n − 1) = n² coins. Any square using them all must have n coins along each of its n rows.',
      'Rows with more than n coins have a total excess of M(n) = sum over j of (2j − 1 − n) for rows longer than n. Each move can remove at most one excess coin, so at least M(n) moves are needed.',
      'Moving exactly the excess coins from the long rows to the short rows achieves balance, so M(n) moves suffice.',
      'Computing the sum gives M(n) = n⌊n/2⌋ − ⌊n/2⌋² = ⌊n/2⌋(n − ⌊n/2⌋) = ⌊n/2⌋⌈n/2⌉.',
      'For even n > 2, the excess rows can be paired with the short rows in two mirror-image ways. For odd n, the middle row already has n coins and the pairing is unique. For n = 2 the three coins form a triangle and all three two-coin configurations are squares, giving three solutions.',
    ],
    why: 'Every coin that is moved comes from a row that is too long. The sum of all row excesses is a lower bound, and the construction meets it by pairing the longest row with the shortest, the second longest with the second shortest, and so on. The count of minimum solutions comes from the two orientations of that pairing in the even case and the single symmetric pairing in the odd case.',
  },
};

export const TRIANGLE_N = 6;

export function triangleRowCounts(n) {
  return Array.from({ length: n }, (_, i) => 1 + 2 * i);
}

export function rowExcess(counts, n) {
  return counts.reduce((sum, c) => sum + Math.max(0, c - n), 0);
}

export function minCoinMoves(n) {
  return Math.floor(n / 2) * Math.ceil(n / 2);
}

export function minimumSquareCount(n) {
  if (n < 2) return 0;
  if (n === 2) return 3;
  return n % 2 === 0 ? 2 : 1;
}

export function isBalancedRows(counts, n) {
  return counts.length === n && counts.every((c) => c === n);
}

export function applyRowMove(counts, from, to, n) {
  if (from === to) return { ok: false, reason: 'Pick two different rows.' };
  if (counts[from] <= n) return { ok: false, reason: 'The source row is not overfull.' };
  if (counts[to] >= n) return { ok: false, reason: 'The destination row is not underfull.' };
  const next = counts.slice();
  next[from] -= 1;
  next[to] += 1;
  return { ok: true, counts: next };
}

export function mount(root, api) {
  let counts = triangleRowCounts(TRIANGLE_N);
  let selected = null;
  let moves = 0;
  let answer = '';
  let finished = false;

  const boardHost = h('div', { class: 'coin-triangle' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'coin-tri-quiz' });
  const feedback = h('p', { class: 'feedback' });
  const note = h('p', { class: 'note' });

  function reset() {
    counts = triangleRowCounts(TRIANGLE_N);
    selected = null;
    moves = 0;
    answer = '';
    finished = false;
    api.setStatus('Click an overfull row, then an underfull row, to move one coin. Balance every row at 6 coins.', 'info');
    render();
  }

  function clickRow(i) {
    if (finished) return;
    if (selected == null) {
      if (counts[i] <= TRIANGLE_N) {
        api.setStatus(`Row ${i + 1} has ${counts[i]} coins — choose a row with more than ${TRIANGLE_N} first.`, 'warn');
        return;
      }
      selected = i;
      api.setStatus(`Row ${i + 1} selected as the donor (${counts[i]} coins). Now choose an underfull row (fewer than ${TRIANGLE_N}).`, 'info');
      render();
      return;
    }
    if (i === selected) {
      selected = null;
      render();
      return;
    }
    const res = applyRowMove(counts, selected, i, TRIANGLE_N);
    if (!res.ok) {
      api.setStatus(res.reason, 'warn');
      return;
    }
    counts = res.counts;
    moves += 1;
    selected = null;
    if (isBalancedRows(counts, TRIANGLE_N)) {
      api.setStatus(`Every row now has ${TRIANGLE_N} coins after ${moves} move${moves === 1 ? '' : 's'}. Answer the question about how many minimum-move squares exist.`, 'good');
    } else {
      api.setStatus(`Moved one coin. ${rowExcess(counts, TRIANGLE_N)} excess coin${rowExcess(counts, TRIANGLE_N) === 1 ? '' : 's'} remain.`, 'info');
    }
    render();
  }

  function check() {
    if (finished) return;
    if (!isBalancedRows(counts, TRIANGLE_N)) {
      api.setStatus('Balance all six rows first — every row needs exactly six coins.', 'warn');
      return;
    }
    if (!answer) {
      api.setStatus('Choose how many different minimum-move squares exist for n = 6.', 'warn');
      return;
    }
    if (Number(answer) === minimumSquareCount(TRIANGLE_N)) {
      finished = true;
      render();
      api.win({ moves, par: minCoinMoves(TRIANGLE_N), detail: `${TRIANGLE_N}² = 36 coins squared in ${moves} moves. Minimum: 5 + 3 + 1 = 9. For even n > 2 there are two mirror-image minimum squares.` });
    } else {
      api.fail('incorrect square count');
      api.setStatus('Not the right count. For even n > 2 the shortest-row/longest-row pairing can be done in two mirror-image orientations.', 'bad');
      render();
    }
  }

  function render() {
    clear(boardHost);
    counts.forEach((count, i) => {
      const excess = count > TRIANGLE_N, deficit = count < TRIANGLE_N;
      const row = h('button', {
        type: 'button',
        class: `coin-tri-row${selected === i ? ' selected' : ''}${excess ? ' excess' : ''}${deficit ? ' deficit' : ''}${count === TRIANGLE_N ? ' balanced' : ''}`,
        disabled: finished,
        onClick: () => clickRow(i),
      });
      const dots = h('span', { class: 'coin-tri-dots', style: { '--n': Math.min(count, 15) } });
      for (let k = 0; k < count; k++) dots.append(h('i', { class: 'coin-dot' }));
      row.append(h('span', { class: 'coin-tri-label' }, `row ${i + 1}`), dots, h('span', { class: 'coin-tri-count' }, `${count}`));
      boardHost.append(row);
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => { selected = null; render(); } }, 'Clear selection'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished && moves === 0, onClick: reset }, 'Reset triangle'),
    );
    clear(quizHost);
    quizHost.append(
      selectField('Different minimum-move squares for n = 6', [
        ['', 'Choose…'], ['1', '1 square'], ['2', '2 squares'], ['3', '3 squares'], ['6', '6 squares'],
      ], answer, (v) => { answer = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Submit construction & count'),
    );
    note.textContent = finished
      ? 'Balanced: six rows of six coins. For n = 6 there are two mirror-image optimal squares.'
      : `Each row must end with ${TRIANGLE_N} coins. The excess is currently ${rowExcess(counts, TRIANGLE_N)}; the minimum is ${minCoinMoves(TRIANGLE_N)} moves.`;
    feedback.textContent = finished ? 'Correct — 9 moves and 2 minimum-move squares.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Moves', value: `${moves} / ${minCoinMoves(TRIANGLE_N)}` },
      { label: 'Excess coins', value: rowExcess(counts, TRIANGLE_N) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'n = 6 · 36 coins'), h('strong', {}, 'Give from long rows to short rows')),
    boardHost, controls, note, quizHost, feedback,
  );
  render();
  return () => {};
}
