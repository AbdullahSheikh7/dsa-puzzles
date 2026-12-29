import { h, clear } from '../engine/dom.js';
import { solveToadsAndFrogs } from './88-toads-and-frogs.js';

export const meta = {
  id: 89,
  title: 'Counter Exchange',
  difficulty: 'Medium',
  strategies: ['Transform-and-conquer', 'Reduction', 'Toads-and-Frogs decomposition'],
  page: '53',
  source: { hint: '77', solution: '159' },
  par: '2n(n + 1)(n + 2) moves',
  tagline: 'The two-dimensional counter swap is a row-and-column symphony conducted by the one-dimensional Toads and Frogs algorithm.',
  statement: 'On a (2n + 1) × (2n + 1) board the top-left region holds W counters and the bottom-right region holds B counters, with the centre cell empty. W counters move right or down; B counters move left or up. A move is a slide into the empty neighbouring cell or a jump over one opposite-colour counter into the empty cell beyond it. Swap all W and B counters.',
  icon: '<rect x="4" y="4" width="24" height="24" rx="2"/><path d="M4 12h24M4 20h24M12 4v24M20 4v24" opacity=".35"/><circle cx="8" cy="8" r="2.5" fill="currentColor"/><circle cx="16" cy="16" r="2.2" fill="none" stroke="currentColor"/><circle cx="24" cy="24" r="2.5" fill="currentColor" opacity=".45"/><path d="M8 8l8 8M24 24l-8-8" opacity=".5"/>',
  hints: [
    'Look for a one-dimensional puzzle hidden in the board: Toads and Frogs. Each row and the central column is a line of W’s, an empty cell, and B’s.',
    'Run the Toads and Frogs algorithm on the central column. Each time a vertical move opens a vacant cell at the centre of a row for the first time, pause and run the same one-dimensional algorithm along that row.',
    'That applies the Toads-and-Frogs solution once to each of the 2n + 1 rows and once to the central column: 2n + 2 times in all. Each run uses n² jumps and 2n slides, so the total is (2n + 2)(n² + 2n) = 2n(n + 1)(n + 2) moves.',
  ],
  solution: {
    answer: 'Use the 1D Toads-and-Frogs algorithm on the central column, and whenever a vertical move first vacates the centre of a row, solve that row with the same 1D algorithm. Total: 2n(n + 1)(n + 2) moves — for n = 3 that is 120 moves.',
    steps: [
      'Identify the central column as a line of n W counters, one empty cell, and n B counters. Use n as the size in the Toads-and-Frogs puzzle: W’s are Toads moving down (right along the line), B’s are Frogs moving up (left along the line).',
      'Execute the optimal 1D Toads-and-Frogs move sequence on this central column. It contains n² jumps and 2n slides and swaps the W’s and B’s at the top and bottom of the column while returning the empty cell to the centre.',
      'Whenever a vertical move leaves the centre cell of some row r empty for the first time, that row is in the exact Toads-and-Frogs configuration W…W □ B…B. Run the same 1D solution horizontally in row r, treating W as Toads moving right and B as Frogs moving left. After this, the empty cell is again at row r’s centre and the row’s counters are on their goal sides.',
      'Subsequent vertical moves merely pass counters through that row’s centre as the central column finishes its own swap; the row’s left/right arrangement remains correct. Every one of the 2n + 1 rows is triggered once.',
      'Thus the algorithm runs the 1D solution once on the central column and once on each of the 2n + 1 rows: 2n + 2 applications. Each application performs n² jumps and 2n slides, for n² + 2n moves.',
      'Total moves = (2n + 2)(n² + 2n) = 2(n + 1)·n(n + 2) = 2n(n + 1)(n + 2). Each move stays inside the board and uses one empty cell, so all moves are legal and the final board is the colour-swapped target.',
    ],
    why: 'This is transform-and-conquer: the two-dimensional puzzle reduces to repeated one-dimensional Toads-and-Frogs instances. The central column acts as a scheduler — each time it creates a vacancy at the centre of an untouched row, that row becomes a fresh one-dimensional instance that can be solved independently without disturbing progress elsewhere. Counting the number of 1D applications (2n + 2) times the known 1D move count (n² + 2n) gives the closed form 2n(n + 1)(n + 2).',
  },
};

export function counterSize(n) {
  return 2 * n + 1;
}

export function counterPar(n) {
  return 2 * n * (n + 1) * (n + 2);
}

export function initialCounterBoard(n) {
  const size = counterSize(n);
  const board = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (r === n && c === n) board.push('.');
      else if (r < n) board.push(c <= n ? 'W' : 'B');
      else if (r === n) board.push(c < n ? 'W' : 'B');
      else board.push(c < n ? 'W' : 'B');
    }
  }
  return board;
}

export function counterGoal(n) {
  return initialCounterBoard(n).map((ch) => (ch === 'W' ? 'B' : ch === 'B' ? 'W' : '.'));
}

export function isCounterGoal(board, n) {
  const goal = counterGoal(n);
  return board.length === goal.length && board.every((ch, i) => ch === goal[i]);
}

function cellIndex(n, r, c) {
  return r * counterSize(n) + c;
}

export function legalCounterMoves(board, n) {
  const size = counterSize(n);
  const moves = [];
  const at = (r, c) => board[r * size + c];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const color = at(r, c);
      if (color !== 'W' && color !== 'B') continue;
      const dirs = color === 'W' ? [[0, 1], [1, 0]] : [[0, -1], [-1, 0]];
      for (const [dr, dc] of dirs) {
        const r1 = r + dr, c1 = c + dc;
        if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue;
        const mid = at(r1, c1);
        if (mid === '.') {
          moves.push({ from: { r, c }, to: { r: r1, c: c1 }, kind: 'slide', color });
        } else if (mid !== color) {
          const r2 = r1 + dr, c2 = c1 + dc;
          if (r2 < 0 || r2 >= size || c2 < 0 || c2 >= size) continue;
          if (at(r2, c2) === '.') {
            moves.push({ from: { r, c }, to: { r: r2, c: c2 }, kind: 'jump', color });
          }
        }
      }
    }
  }
  return moves;
}

/** Apply a move after checking it exactly matches a legal move. Returns new board or null. */
export function applyCounterMove(board, n, move) {
  const legal = legalCounterMoves(board, n).find(
    (m) => m.from.r === move.from.r && m.from.c === move.from.c && m.to.r === move.to.r && m.to.c === move.to.c,
  );
  if (!legal) return null;
  const next = board.slice();
  const size = counterSize(n);
  next[cellIndex(n, legal.to.r, legal.to.c)] = next[cellIndex(n, legal.from.r, legal.from.c)];
  next[cellIndex(n, legal.from.r, legal.from.c)] = '.';
  return next;
}

/**
 * Book reduction: solve the central column with the 1D Toads-and-Frogs moves,
 * and each time a row's centre is first vacated, solve that row with the same 1D moves.
 */
export function solveCounterExchange(n) {
  const size = counterSize(n);
  let board = initialCounterBoard(n);
  const lineMoves = solveToadsAndFrogs(n).moveList;
  const allMoves = [];
  const rowSolved = new Array(size).fill(false);
  let legal = true;

  const doUnitMove = (from, to) => {
    const next = applyCounterMove(board, n, { from, to });
    if (!next) { legal = false; return; }
    board = next;
    allMoves.push({ from: { ...from }, to: { ...to } });
  };

  for (const lineMove of lineMoves) {
    // Vertical move on the central column: line index = row, column = n.
    doUnitMove({ r: lineMove.from, c: n }, { r: lineMove.to, c: n });
    const vacatedRow = lineMove.from;
    if (!rowSolved[vacatedRow]) {
      rowSolved[vacatedRow] = true;
      // Solve this row horizontally: line index = column, row = vacatedRow.
      for (const rowMove of lineMoves) {
        doUnitMove({ r: vacatedRow, c: rowMove.from }, { r: vacatedRow, c: rowMove.to });
      }
    }
  }

  return { moves: allMoves, board, legal, solved: isCounterGoal(board, n), par: counterPar(n) };
}

export function mount(root, api) {
  let n = 1;
  let board = initialCounterBoard(n);
  let moves = 0;
  let history = [];
  let finished = false;
  let lastKind = '';

  const sizeHost = h('div', { class: 'counter-sizes' });
  const readout = h('div', { class: 'counter-readout' });
  const boardHost = h('div', { class: 'counter-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    board = initialCounterBoard(n);
    moves = 0;
    history = [];
    lastKind = '';
    api.setStatus(`n = ${n} (${counterSize(n)} × ${counterSize(n)} board). Click any highlighted counter to slide or jump it into the empty cell.`, 'info');
    render();
  }

  function clickCell(r, c) {
    if (finished) return;
    const legal = legalCounterMoves(board, n);
    const candidates = legal.filter((m) => m.from.r === r && m.from.c === c);
    if (!candidates.length) {
      if (board[cellIndex(n, r, c)] === '.') {
        api.setStatus('That is the empty cell — click a counter that can legally move into it.', 'warn');
      } else {
        api.setStatus('That counter cannot move into the empty cell right now. W moves right or down; B left or up; jumps only over one opposite-colour counter.', 'warn');
      }
      return;
    }
    const move = candidates[0];
    const next = applyCounterMove(board, n, move);
    if (!next) return;
    history.push({ board: board.slice(), moves });
    board = next;
    moves += 1;
    lastKind = move.kind;
    if (isCounterGoal(board, n)) {
      finished = true;
      render();
      api.win({
        moves,
        par: counterPar(n),
        optimal: moves === counterPar(n),
        detail: `Counter exchange complete for n = ${n} in ${moves} moves. The book reduction gives 2n(n + 1)(n + 2) = ${counterPar(n)} moves.`,
      });
      return;
    }
    api.setStatus(`Move ${moves}: ${move.color} ${move.kind} from (${r + 1}, ${c + 1}) to (${move.to.r + 1}, ${move.to.c + 1}).`, 'info');
    render();
  }

  function runBookPlan() {
    if (finished) return;
    const sol = solveCounterExchange(n);
    if (!sol.solved || !sol.legal) {
      api.setStatus('Internal book plan failed validation.', 'bad');
      return;
    }
    history.push({ board: board.slice(), moves });
    board = sol.board;
    moves = sol.moves.length;
    lastKind = 'book plan';
    finished = true;
    render();
    api.win({
      moves,
      par: counterPar(n),
      optimal: moves === counterPar(n),
      detail: `Book reduction applied ${2 * n + 2} one-dimensional Toads-and-Frogs runs, completing the swap in ${moves} moves = 2n(n + 1)(n + 2).`,
    });
  }

  function render() {
    clear(sizeHost);
    [1, 2, 3].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `n = ${size} · ${counterSize(size)}×${counterSize(size)}`)));

    const legal = legalCounterMoves(board, n);
    const movableFrom = new Set(legal.map((m) => cellIndex(n, m.from.r, m.from.c)));
    const size = counterSize(n);
    clear(readout);
    readout.append(
      h('span', { class: 'pill accent' }, `Board ${size} × ${size}`),
      h('span', { class: 'pill' }, `Moves ${moves} / ${counterPar(n)}`),
      h('span', { class: 'pill' }, `Goal: every W ↔ B`),
      lastKind ? h('span', { class: 'pill' }, `Last: ${lastKind}`) : '',
    );

    clear(boardHost);
    boardHost.style.setProperty('--size', String(size));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const idx = cellIndex(n, r, c);
        const ch = board[idx];
        const movable = movableFrom.has(idx);
        boardHost.append(h('button', {
          type: 'button',
          class: `counter-cell${ch === 'W' ? ' w' : ch === 'B' ? ' b' : ' empty'}${movable ? ' movable' : ''}`,
          disabled: finished || !movable,
          'aria-label': `Row ${r + 1}, column ${c + 1}: ${ch === '.' ? 'empty' : ch === 'W' ? 'white counter' : 'black counter'}${movable ? ', can move' : ''}`,
          onClick: () => clickCell(r, c),
        }, ch === '.' ? '·' : ch));
      }
    }

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        const snap = history.pop();
        board = snap.board; moves = snap.moves; lastKind = ''; render();
      } }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Reset'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: runBookPlan }, 'Apply book plan'),
    );

    note.textContent = finished
      ? `Goal reached in ${moves} moves. The general optimum: 2n(n + 1)(n + 2) = ${counterPar(n)} moves for n = ${n}.`
      : 'W moves right or down; B moves left or up. A counter either slides into the adjacent empty cell or jumps over one opposite-colour counter to the empty cell beyond. Click a glowing counter to move.';
    api.setStats([
      { label: 'n', value: n },
      { label: 'Moves', value: `${moves} / ${counterPar(n)}` },
      { label: 'Legal moves now', value: legal.length },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Two-dimensional counter swap'), h('strong', {}, 'Swap W and B using slides and jumps')),
    sizeHost, readout, boardHost, controls, note,
  );
  reset(1);
  return () => {};
}
