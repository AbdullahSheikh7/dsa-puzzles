import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 76,
  title: 'Efficient Rook',
  difficulty: 'Medium',
  strategies: ['Greedy strategy', 'Lower bounds', 'Covering tours'],
  page: '51',
  source: { hint: '76', solution: '145' },
  par: '2n − 1 moves',
  tagline: 'A rook covers a whole row or column in one sweep; switching lines costs the extra moves.',
  statement: 'A rook moves any number of squares horizontally or vertically in one move. What is the minimum number of moves needed for it to pass over every square of an n × n chessboard (n > 1)? It need not return to its start.',
  icon: '<path d="M7 27h18V15h-4v4h-3v-4h-4v4H9v-4H7z"/><path d="M7 15V8h4v3h3V8h4v3h3V8h4v7"/>',
  hints: [
    'Try the greedy route: start in a corner and sweep each row completely, dropping one row at the end of a sweep and reversing direction.',
    'The snake tour uses n horizontal moves to sweep the n rows and n − 1 vertical moves to move between consecutive rows: 2n − 1 moves.',
    'For the lower bound, any covering tour must make moves along every column or along every row. If it makes n vertical moves, it needs at least n − 1 horizontal moves to switch columns; if n horizontal moves, at least n − 1 vertical switches. Either way there are at least 2n − 1 moves.',
  ],
  solution: {
    answer: 'The minimum is 2n − 1 moves for every n > 1. A snake tour attains it: sweep across the top row, down one step, back across the next row, and continue.',
    steps: [
      'Start at the top-left corner (or any corner is equivalent by symmetry). Move right across the whole top row — one move covers all n squares of that row.',
      'Move down one square to the next row, then move left across it. Repeat, alternating direction, until the bottom row is swept.',
      'There are n horizontal sweeps (one per row) and n − 1 vertical moves between rows, giving 2n − 1 moves in total.',
      'Lower bound: if the tour fails to make a move along some column, every square in that column must be covered by horizontal moves; similarly, if it fails to make a move along some row, horizontal coverage must come from vertical moves. Hence either all n columns are traversed (requiring at least n − 1 horizontal switches between columns) or all n rows are traversed (requiring at least n − 1 vertical switches).',
      'In either case the tour has at least n moves in one orientation and n − 1 in the other: at least 2n − 1 total. The snake tour matches this bound, so it is optimal.',
    ],
    why: 'Greedy works here because a single rook move can cover an entire row for free once the rook is on it. The proof is a lower bound on the two orientations: to cover all lines of one direction, you must switch lines in the other direction at least n − 1 times. The snake tour balances both costs at n + (n − 1).',
  },
};

export function rookPathCells(a, b) {
  if (a.r === b.r && a.c === b.c) return [];
  if (a.r !== b.r && a.c !== b.c) return null;
  const cells = [];
  if (a.r === b.r) {
    const step = Math.sign(b.c - a.c);
    for (let c = a.c + step; ; c += step) {
      cells.push([a.r, c]);
      if (c === b.c) break;
    }
  } else {
    const step = Math.sign(b.r - a.r);
    for (let r = a.r + step; ; r += step) {
      cells.push([r, a.c]);
      if (r === b.r) break;
    }
  }
  return cells;
}

export function isValidRookStep(a, b) {
  return a.r === b.r ? a.c !== b.c : a.c === b.c;
}

export function greedyRookTour(n) {
  const path = [[0, 0]];
  let r = 0, c = 0;
  for (let row = 0; row < n; row++) {
    const endC = row % 2 === 0 ? n - 1 : 0;
    if (c !== endC) { c = endC; path.push([r, c]); }
    if (row < n - 1) { r += 1; path.push([r, c]); }
  }
  return path;
}

export function rookCoverage(path, n) {
  const covered = new Set();
  if (!path.length) return covered;
  covered.add(`${path[0][0]},${path[0][1]}`);
  for (let i = 1; i < path.length; i++) {
    const cells = rookPathCells({ r: path[i - 1][0], c: path[i - 1][1] }, { r: path[i][0], c: path[i][1] });
    if (!cells) return new Set();
    cells.forEach(([r, c]) => covered.add(`${r},${c}`));
  }
  return covered;
}

export function isRookTour(path, n) {
  for (let i = 1; i < path.length; i++) {
    const [ar, ac] = path[i - 1], [br, bc] = path[i];
    if (ar === br && ac === bc) return false;
    if (ar !== br && ac !== bc) return false;
  }
  return rookCoverage(path, n).size === n * n;
}

export function mount(root, api) {
  let n = 5;
  let path = [[0, 0]];
  let moves = 0;
  let history = [];
  let finished = false;

  const sizeHost = h('div', { class: 'rook-sizes' });
  const boardHost = h('div', { class: 'rook-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    path = [[0, 0]];
    moves = 0;
    history = [];
    api.setStatus(`n = ${n}. The rook starts at the top-left. Click any square in its row or column to sweep there.`, 'info');
    render();
  }

  function goTo(r, c) {
    if (finished) return;
    const cur = path.at(-1);
    if (cur[0] === r && cur[1] === c) return;
    if (cur[0] !== r && cur[1] !== c) {
      api.setStatus('A rook moves only horizontally or vertically in one move.', 'warn');
      return;
    }
    history.push({ path: path.map((p) => p.slice()), moves });
    path.push([r, c]);
    moves += 1;
    const covered = rookCoverage(path, n);
    if (covered.size === n * n) {
      finished = true;
      const par = 2 * n - 1;
      render();
      api.win({
        moves,
        par,
        optimal: moves <= par,
        detail: `All ${n * n} squares covered in ${moves} move${moves === 1 ? '' : 's'}${moves === par ? ' — the optimal 2n − 1.' : `; the minimum is 2n − 1 = ${par}.`}`,
      });
      return;
    }
    api.setStatus(`Rook swept to (${r + 1}, ${c + 1}). Moves: ${moves}; covered ${covered.size}/${n * n}.`, 'info');
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    path = snap.path; moves = snap.moves;
    api.setStatus('Last rook move undone.', 'info');
    render();
  }

  function render() {
    clear(sizeHost);
    [4, 5, 6, 7].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `${size} × ${size}`)));

    const covered = rookCoverage(path, n);
    const cur = path.at(-1);
    clear(boardHost);
    boardHost.style.setProperty('--n', String(n));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const isCur = cur[0] === r && cur[1] === c;
        const isCovered = covered.has(`${r},${c}`);
        const legal = !finished && !isCur && (cur[0] === r || cur[1] === c);
        boardHost.append(h('button', {
          type: 'button',
          class: `rook-cell${(r + c) % 2 === 0 ? ' light' : ' dark'}${isCovered ? ' covered' : ''}${isCur ? ' current' : ''}${legal ? ' reachable' : ''}`,
          disabled: finished || !legal,
          'aria-label': `Row ${r + 1}, column ${c + 1}${isCur ? ', rook here' : ''}${isCovered ? ', covered' : ''}`,
          onClick: () => goTo(r, c),
        }, isCur ? '♜' : isCovered ? '·' : ''));
      }
    }
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Restart'),
    );
    note.textContent = finished
      ? `Complete cover in ${moves} moves. Minimum for n = ${n}: ${2 * n - 1}.`
      : 'Dots mark squares already passed over. Sweep entire rows or columns to stay near 2n − 1 moves.';
    api.setStats([
      { label: 'Moves', value: `${moves} / ${2 * n - 1}` },
      { label: 'Covered', value: `${covered.size} / ${n * n}` },
      { label: 'Target', value: 2 * n - 1 },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Rook covering board'), h('strong', {}, 'Sweep every square with the fewest moves')),
    sizeHost, boardHost, controls, note,
  );
  render();
  return () => {};
}
