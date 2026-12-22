import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 118,
  title: 'Six Knights',
  difficulty: 'Harder',
  strategies: ['State-space graphs', 'Breadth-first search', 'Lower-bound arguments'],
  page: '62',
  source: { hint: '79', solution: '193' },
  par: '16 knight moves',
  tagline: 'Six knights on a tiny board, three black and three white, who must trade whole rows.',
  statement: 'On a 3 × 4 chessboard, three white knights fill the bottom row and three black knights fill the top row. Knights move in the usual L-shape, no two may share a square, and no captures are allowed. Exchange the two colours — white across the top row and black across the bottom — in the minimum number of moves.',
  icon: '<path d="M8 27h16M10 27v-6l4-7-3-3 1-5 7 2 4 7-3 2 2 10"/><circle cx="15" cy="8" r="1.4" fill="currentColor"/>',
  hints: [
    'See the book’s tutorial on design strategies, where the simpler Guarini’s Puzzle is discussed; the board is small enough to treat each arrangement of knights as a vertex of a state-space graph.',
    'A knight on a 4 × 3 board has at most four moves. The minimum is 16 moves — and every move must be part of a shortest route, so avoid shuffling a knight back and forth.',
    'One optimal opening is A1→C2, C1→A2, A2→C3, B4→A2. Use breadth-first search on paper: label every position by the fewest moves needed to reach it, and work from both the start and the target.',
  ],
  solution: {
    answer: 'The minimum is 16 knight moves.',
    steps: [
      'Model a state as the set of squares occupied by white and black knights. A move shifts one knight along an L-shaped edge to an empty square. There are only C(12,3)·C(9,3) = 18,480 legal arrangements, so breadth-first search from the initial position finds the shortest path.',
      'A shortest solution is: B A1→C2, B C1→A2, B A2→C3, W B4→A2, W A2→C1, B C2→B4, B C3→A2, W A4→C3, W C4→A3, W A3→C2, B B1→A3, W C2→A1, B A3→C4, W C3→B1, B A2→C3, B C3→A4.',
      'Check the endpoint: the black knights finish on A4, B4, C4 and the white knights on A1, B1, C1. Every move is a knight move to an empty square, so the exchange is achieved in 16 moves.',
      'The lower bound follows by analysing the unfolded knight graph as in the book: one of the black knights from positions 1 or 3 must reach 10 or 12 (at least 3 moves on its own), the other black knights need at least 4 moves between them, the white knights need at least 7 moves between them, and the final knight needs at least 2 more — forcing at least 16 moves in every solution. Since a 16-move solution exists, 16 is optimal.',
    ],
    why: 'The puzzle is a shortest-path problem on a state-space graph, not on the 12-square board itself. Nodes are legal six-knight placements, edges are legal knight moves, and breadth-first search guarantees the first time the goal is reached is via a shortest path. The book’s lower-bound argument (Figure 4.82) analyses a planar unfolding of the knight-move graph and apportions moves among the six knights, showing that no cleverer route can beat 16. Breadth-first search over all 18,480 states confirms the bound is attained by the sequence above.',
  },
};

export const ROWS = 4;
export const COLS = 3;
export const CELLS = ROWS * COLS;

/** Knight-move adjacency list on the 4 × 3 board (array indices r * 3 + c). */
export const KNIGHT_MOVES = (() => {
  const out = Array.from({ length: CELLS }, () => []);
  const jumps = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c;
      for (const [dr, dc] of jumps) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) out[idx].push(nr * COLS + nc);
      }
      out[idx].sort((a, b) => a - b);
    }
  }
  return out;
})();

export function coordName(idx) {
  return `${'ABC'[idx % COLS]}${Math.floor(idx / COLS) + 1}`;
}

export function initialSixKnights() {
  const board = Array(CELLS).fill(null);
  for (let c = 0; c < COLS; c++) {
    board[c] = 'B'; // top row, row 0
    board[(ROWS - 1) * COLS + c] = 'W'; // bottom row, row 3
  }
  return board;
}

export function goalSixKnights() {
  const board = Array(CELLS).fill(null);
  for (let c = 0; c < COLS; c++) {
    board[c] = 'W';
    board[(ROWS - 1) * COLS + c] = 'B';
  }
  return board;
}

export const boardKey = (board) => board.map((v) => v || '.').join('');
export const isGoalSixKnights = (board) => boardKey(board) === boardKey(goalSixKnights());

/** All legal moves { from, to, colour } for a board. */
export function legalSixKnightMoves(board) {
  const out = [];
  for (let from = 0; from < CELLS; from++) {
    const colour = board[from];
    if (!colour) continue;
    for (const to of KNIGHT_MOVES[from]) {
      if (!board[to]) out.push({ from, to, colour });
    }
  }
  return out;
}

export function applySixKnightMove(board, from, to) {
  const next = board.slice();
  next[to] = next[from];
  next[from] = null;
  return next;
}

/** BFS over six-knight placements. Returns { moves, path } or null. */
export function solveSixKnights(start = initialSixKnights()) {
  const goalKey = boardKey(goalSixKnights());
  const startKey = boardKey(start);
  if (startKey === goalKey) return { moves: 0, path: [] };
  const prev = new Map([[startKey, null]]);
  const via = new Map();
  const queue = [start];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const curKey = boardKey(cur);
    for (const mv of legalSixKnightMoves(cur)) {
      const next = applySixKnightMove(cur, mv.from, mv.to);
      const key = boardKey(next);
      if (prev.has(key)) continue;
      prev.set(key, curKey);
      via.set(key, { from: mv.from, to: mv.to });
      if (key === goalKey) {
        const path = [];
        let k = key;
        while (prev.get(k) != null) {
          path.push(via.get(k));
          k = prev.get(k);
        }
        path.reverse();
        return { moves: path.length, path };
      }
      queue.push(next);
    }
  }
  return null;
}

export const PAR = 16;

export function mount(root, api) {
  let board = initialSixKnights();
  let selected = null;
  let moves = 0;
  let history = [];
  let finished = false;
  let hinted = null;

  const boardHost = h('div', { class: 'sk-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const legend = h('div', { class: 'legend' },
    h('span', {}, h('span', { class: 'swatch sk-swatch-b' }), 'Black knight'),
    h('span', {}, h('span', { class: 'swatch sk-swatch-w' }), 'White knight'),
    h('span', {}, h('span', { class: 'swatch sk-swatch-empty' }), 'Empty'),
  );

  function stats() {
    const wTop = [0, 1, 2].filter((i) => board[i] === 'W').length;
    api.setStats([
      { label: 'Moves', value: `${moves}/${PAR}`, tone: moves > PAR ? 'warn' : '' },
      { label: 'White on top', value: `${wTop}/3` },
      { label: 'Black on bottom', value: `${[9, 10, 11].filter((i) => board[i] === 'B').length}/3` },
    ]);
  }

  function reset() {
    board = initialSixKnights();
    selected = null;
    moves = 0;
    history = [];
    finished = false;
    hinted = null;
    api.setStatus('Click a knight, then click a highlighted square a knight’s move away. Swap the two rows.', 'info');
    render();
  }

  function clickCell(i) {
    if (finished) return;
    hinted = null;
    if (board[i]) {
      if (selected === i) {
        selected = null;
        api.setStatus('Knight put down. Click a knight to select it.', 'info');
      } else {
        selected = i;
        const ch = board[i];
        const targets = KNIGHT_MOVES[i].filter((t) => !board[t]).map(coordName);
        api.setStatus(`Selected the ${ch === 'B' ? 'black' : 'white'} knight on ${coordName(i)}.${targets.length ? ` Legal destinations: ${targets.join(', ')}.` : ' It has no legal moves right now.'}`, targets.length ? 'info' : 'warn');
      }
      render();
      return;
    }
    if (selected == null) {
      api.setStatus('Click a knight first, then an empty square it can reach.', 'warn');
      return;
    }
    if (!KNIGHT_MOVES[selected].includes(i)) {
      const from = coordName(selected);
      api.setStatus(`A knight on ${from} cannot reach ${coordName(i)} in one move. Knights move two squares one way and one square the other.`, 'warn');
      return;
    }
    history.push({ board: board.slice(), moves, selected });
    const from = selected;
    const ch = board[from];
    board = applySixKnightMove(board, from, i);
    moves += 1;
    selected = null;
    if (isGoalSixKnights(board)) {
      finished = true;
      render();
      api.win({
        moves,
        par: PAR,
        detail: `Rows exchanged in ${moves} knight move${moves === 1 ? '' : 's'}${moves === PAR ? ' — the exact minimum.' : `; the minimum is ${PAR}.`}`,
        optimal: moves === PAR,
      });
      return;
    }
    api.setStatus(`${ch === 'B' ? 'Black' : 'White'} knight ${from === 0 ? '' : ''}${coordName(from)} → ${coordName(i)}. ${moves} move${moves === 1 ? '' : 's'} so far.`, 'good');
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    board = snap.board;
    moves = snap.moves;
    selected = null;
    hinted = null;
    api.setStatus('Last move undone.', 'info');
    render();
  }

  function showHint() {
    if (finished) return;
    const res = solveSixKnights(board);
    if (!res || !res.path.length) {
      api.setStatus('No route to the goal from here — undo a move.', 'warn');
      return;
    }
    const mv = res.path[0];
    selected = mv.from;
    hinted = mv.to;
    api.setStatus(`Direct from this position: move the ${board[mv.from] === 'B' ? 'black' : 'white'} knight ${coordName(mv.from)} → ${coordName(mv.to)}. Remaining minimum: ${res.moves} move${res.moves === 1 ? '' : 's'}.`, 'info');
    render();
  }

  function render() {
    clear(boardHost);
    const validTargets = new Set(
      selected == null ? [] : KNIGHT_MOVES[selected].filter((t) => !board[t]),
    );
    const grid = h('div', {
      class: 'sk-board',
      role: 'group',
      'aria-label': 'Six knights board, 4 rows by 3 columns',
    });
    for (let i = 0; i < CELLS; i++) {
      const r = Math.floor(i / COLS), c = i % COLS;
      const ch = board[i];
      const target = validTargets.has(i);
      const square = h('button', {
        type: 'button',
        class: `sk-cell${(r + c) % 2 ? ' dark' : ' light'}${ch ? ` has-${ch.toLowerCase()}` : ''}${selected === i ? ' selected' : ''}${target ? ' target' : ''}${hinted === i ? ' hinted' : ''}`,
        disabled: finished,
        'aria-pressed': selected === i ? 'true' : undefined,
        'aria-label': `${coordName(i)}${ch ? `, ${ch === 'B' ? 'black' : 'white'} knight` : ', empty'}${target ? ', legal destination' : ''}`,
        onClick: () => clickCell(i),
      }, ch ? h('span', { class: `sk-knight sk-knight-${ch.toLowerCase()}`, 'aria-hidden': 'true' }, '♞') : (target ? h('span', { class: 'sk-dot', 'aria-hidden': 'true' }) : ''));
      square.append(h('span', { class: 'sk-coord', 'aria-hidden': 'true' }, coordName(i)));
      grid.append(square);
    }
    boardHost.append(grid);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: showHint }, 'Next optimal move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset'),
    );
    note.textContent = finished
      ? `Exchanged in ${moves} moves. Minimum: ${PAR}.`
      : 'Coordinates: columns A–C, rows 1–4 from top to bottom. Select a knight, then a highlighted destination. “Next optimal move” reveals one shortest-path step from the current position.';
    stats();
  }

  root.append(legend, boardHost, note, controls);
  api.setStatus('Swap the three black and three white knights in as few moves as possible — the minimum is 16.', 'info');
  render();
  return () => {};
}
