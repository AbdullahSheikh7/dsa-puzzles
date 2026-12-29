import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 61,
  title: 'Checkers on a Diagonal',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Parity', 'Constructive algorithm'],
  page: '47',
  source: { hint: '76', solution: '131' },
  par: 'n(n − 1)/4 moves',
  tagline: 'A pair of downward steps lowers the “squares below” total by exactly two.',
  statement: 'On an n × n checkerboard (n ≥ 4) there is one checker on each square of the main diagonal from upper left to lower right. In one move choose any two checkers and move each down one square, as long as neither leaves the board. Move all checkers to the bottom row. For which n is this possible, and how many moves does it take?',
  icon: '<rect x="4" y="4" width="24" height="24"/><path d="M4 12h24M4 20h24M12 4v24M20 4v24" opacity=".5"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/><circle cx="16" cy="16" r="2.2" fill="currentColor"/><circle cx="24" cy="24" r="2.2" fill="currentColor"/>',
  hints: [
    'Small cases help, but look for an invariant: sum the numbers of squares below all checkers.',
    'Initially that sum is (n − 1) + (n − 2) + … + 1 = n(n − 1)/2. Each move lowers it by exactly 2, and the goal is 0, so it must be even.',
    'n(n − 1)/2 is even exactly when n or n − 1 is divisible by 4. Whenever it is even, pair adjacent checkers and move pairs down step by step; every move halves the remaining distance, so the number of moves is n(n − 1)/4.',
  ],
  solution: {
    answer: 'A solution exists exactly when n = 4k or n = 4k + 1 (k ≥ 1). Every solution uses n(n − 1)/4 moves.',
    steps: [
      'Measure the distance to the goal as the sum of the numbers of squares below each checker. A checker in row r from the top on an n-row board has n − 1 − r squares below it.',
      'Initially the checkers occupy rows 0, 1, …, n − 1, so the sum is (n − 1) + (n − 2) + … + 1 + 0 = n(n − 1)/2. In the goal all are in the bottom row, so the sum is 0.',
      'Each legal move lowers two checkers by one row, reducing the sum by exactly 2. Therefore the initial sum must be even, i.e. n(n − 1)/2 even, which holds iff n ≡ 0 or 1 (mod 4).',
      'Sufficiency: move adjacent pairs of checkers (columns 1 & 2, 3 & 4, …) down together as far as possible, then use pairs in odd columns (1 & 3, 5 & 7, …) to finish the remaining one-step deficits. The condition guarantees the right number of such pairs.',
      'Every move reduces the invariant by 2, so the total number of moves is initial sum / 2 = n(n − 1)/4 regardless of the order of legal moves.',
    ],
    why: 'The parity of the total number of squares below all checkers never changes: every move subtracts 2. The invariant gives both the impossibility for n ≡ 2 or 3 (mod 4) and the exact move count n(n − 1)/4 for every solvable board, while the pairing construction shows no further obstruction exists.',
  },
};

export function totalSquaresBelow(n) {
  return (n * (n - 1)) / 2;
}

export function checkersSolvable(n) {
  return n >= 4 && totalSquaresBelow(n) % 2 === 0;
}

export function minCheckerMoves(n) {
  return checkersSolvable(n) ? totalSquaresBelow(n) / 2 : null;
}

export function initialCheckerRows(n) {
  return Array.from({ length: n }, (_, c) => c);
}

export function checkersAtGoal(rows) {
  return rows.every((r) => r === rows.length - 1);
}

export function applyCheckerPair(rows, cols) {
  const n = rows.length;
  if (!Array.isArray(cols) || cols.length !== 2 || cols[0] === cols[1]) return { ok: false, reason: 'Select exactly two different checkers.' };
  const next = rows.slice();
  for (const c of cols) {
    if (c < 0 || c >= n) return { ok: false, reason: 'No checker there.' };
    if (next[c] >= n - 1) return { ok: false, reason: `Checker in column ${c + 1} is already on the bottom row.` };
  }
  for (const c of cols) next[c] += 1;
  return { ok: true, rows: next };
}

export function mount(root, api) {
  let n = 8;
  let rows = initialCheckerRows(n);
  let selected = [];
  let moves = 0;
  let finished = false;
  let feedback = '';

  const sizeHost = h('div', { class: 'checkers-sizes' });
  const boardHost = h('div', { class: 'checkers-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function setN(size) {
    if (finished) return;
    n = size;
    rows = initialCheckerRows(n);
    selected = [];
    moves = 0;
    feedback = '';
    api.setStatus(`n = ${n}. Total distance to the bottom is ${totalSquaresBelow(n)}; each move removes 2.`, 'info');
    render();
  }

  function toggleColumn(c) {
    if (finished) return;
    if (rows[c] === n - 1) {
      api.setStatus(`Checker ${c + 1} is already in the bottom row.`, 'warn');
      return;
    }
    if (selected.includes(c)) selected = selected.filter((x) => x !== c);
    else if (selected.length < 2) selected = [...selected, c];
    else selected = [selected[1], c];
    render();
  }

  function movePair() {
    if (finished) return;
    const res = applyCheckerPair(rows, selected);
    if (!res.ok) {
      api.setStatus(res.reason, 'warn');
      return;
    }
    rows = res.rows;
    moves += 1;
    selected = [];
    if (checkersAtGoal(rows)) {
      finished = true;
      render();
      api.win({ moves, par: minCheckerMoves(n), detail: `All ${n} checkers reached the bottom row in ${moves} moves = ${n}·${n - 1}/4.` });
      return;
    }
    feedback = `Pair moved down. ${totalSquaresBelow(n) - moves * 2} squares of total distance remain.`;
    api.setStatus(feedback, 'info');
    render();
  }

  function declareImpossible() {
    if (finished) return;
    if (!checkersSolvable(n)) {
      finished = true;
      render();
      api.win({ moves, par: 0, detail: `Correct: for n = ${n}, n(n − 1)/2 = ${totalSquaresBelow(n)} is odd, so no sequence of moves can reach the goal.` });
    } else {
      api.fail('wrongly declared impossible');
      api.setStatus(`n = ${n} is solvable: n(n − 1)/2 = ${totalSquaresBelow(n)} is even.`, 'bad');
      render();
    }
  }

  function render() {
    clear(sizeHost);
    [4, 5, 6, 7, 8, 9, 10].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished, onClick: () => setN(size),
    }, String(size))));
    clear(boardHost);
    boardHost.style.setProperty('--n', String(n));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const here = rows[c] === r;
        const sel = here && selected.includes(c);
        const cell = h('button', {
          type: 'button',
          class: `checkers-cell${here ? ' has-checker' : ''}${sel ? ' selected' : ''}${(r + c) % 2 === 0 ? ' dark' : ''}`,
          disabled: finished || !here,
          'aria-label': here ? `Checker in column ${c + 1}, row ${r + 1}${sel ? ', selected' : ''}` : `Empty square row ${r + 1} column ${c + 1}`,
          onClick: () => toggleColumn(c),
        }, here ? h('span', { class: 'checker-piece' }, '●') : null);
        boardHost.append(cell);
      }
    }
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || selected.length !== 2, onClick: movePair }, `Move pair down (${selected.length}/2 selected)`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || selected.length === 0, onClick: () => { selected = []; render(); } }, 'Clear selection'),
      h('button', { type: 'button', class: 'btn', disabled: finished, onClick: declareImpossible }, `No solution for n = ${n}`),
    );
    const dist = rows.reduce((sum, r) => sum + (n - 1 - r), 0);
    note.textContent = checkersSolvable(n)
      ? `n = ${n} is solvable. Distance remaining: ${dist}; each move removes 2, so ${minCheckerMoves(n)} moves from the start are unavoidable.`
      : `n = ${n} has odd initial distance ${totalSquaresBelow(n)}. No pair of down-moves can change its parity, so the bottom row is unreachable — or try a legal move and watch.`;
    feedback = '';
    api.setStats([
      { label: 'n', value: n },
      { label: 'Moves', value: moves },
      { label: 'Par', value: minCheckerMoves(n) ?? 'impossible' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Checkerboard size'), h('strong', {}, 'Choose n, then pair checkers down the board')),
    sizeHost, boardHost, controls, note,
  );
  setN(8);
  return () => {};
}
