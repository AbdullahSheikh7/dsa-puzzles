import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 127,
  title: 'The Knight’s Tour',
  difficulty: 'Harder',
  strategies: ['Greedy heuristics', 'Warnsdorff’s rule', 'Graph search'],
  page: '64',
  source: { hint: '79', solution: '204' },
  par: '63 moves · closed',
  tagline: 'Sixty-four squares, one knight, no repeats — and the last square must lead home.',
  statement: 'Is it possible for a chess knight to visit all 64 cells of an 8 × 8 board exactly once and end on a cell one knight’s move away from where it started? Such a route is called a closed (re-entrant) knight’s tour. Build one in the cabinet: start at the top-left corner and land on every square once, keeping the final square a knight’s move from the start.',
  icon: '<path d="M10 27h14M11 27v-6l4-8-3-3 1-5 7 2 4 8-3 2 2 10"/><circle cx="16" cy="8" r="1.5" fill="currentColor"/><path d="M4 6l2 2M28 6l-2 2M4 28l2-2M28 28l-2-2"/>',
  hints: [
    'Yes — closed tours exist. There are many; you may assume the tour starts in a corner. Build one by staying as close to the board’s edge as possible and leaving the central squares for last.',
    'Use Warnsdorff’s rule: from your current square, among all unvisited knight-neighbours, move to the one that has the fewest unvisited onward exits. Corners become forced early, so always take a corner as soon as it becomes reachable.',
    'Start at the top-left corner. The book gives a full closed tour in Figure 4.86; the interactive board can highlight the next move from a fixed reference tour whenever your path follows it. Remember the 64th square must be a knight’s move from square 1 to close the loop.',
  ],
  solution: {
    answer: 'Yes. A closed tour exists, and the minimum length is 63 moves visiting all 64 squares.',
    steps: [
      'Number the rows 0–7 and columns 0–7. Start at the upper-left corner (row 0, column 0). Because of the board’s symmetry, assuming a corner start loses no generality.',
      'Follow Warnsdorff’s rule: at every step move to an unvisited square that has the fewest available onward moves. Prefer the two outer layers of the board and treat the 16 central squares as a last resort; visit a corner as soon as it is feasible to do so.',
      'One closed tour produced this way is shown in Figure 4.86 of the book, where the squares are numbered in visiting order 1 through 64. The grid below reproduces it.',
      'The sequence ends at square 64, which is a knight’s move from square 1, so the loop closes. Since all 64 squares are distinct, the tour has 63 moves; no shorter tour could visit all 64 cells.',
    ],
    why: 'A knight’s tour is a Hamiltonian cycle in the knight’s graph of the 8 × 8 board. Warnsdorff’s rule is a greedy heuristic: move to the neighbour with minimum onward degree. Its success comes from visiting constrained edge and corner squares before they become isolated. The book’s solution notes that this greedy rule (with edge preference) generates a valid closed tour; the cabinet embeds the resulting tour as a reference. At each point the checker verifies that every step is a knight move to an unvisited square, all 64 cells are covered, and the final square is adjacent to the start.',
  },
};

export const N = 8;

/** The book's closed tour (Figure 4.86), given as visit numbers 1..64 per square. */
export const BOOK_TOUR_GRID = [
  [1, 38, 17, 34, 3, 48, 19, 32],
  [16, 35, 2, 49, 18, 33, 4, 47],
  [39, 64, 37, 54, 59, 50, 31, 20],
  [36, 15, 56, 51, 62, 53, 46, 5],
  [11, 40, 63, 60, 55, 58, 21, 30],
  [14, 25, 12, 57, 52, 61, 6, 45],
  [41, 10, 27, 24, 43, 8, 29, 22],
  [26, 13, 42, 9, 28, 23, 44, 7],
];

/** Array of 64 square indices in reference visiting order. */
export const BOOK_TOUR_PATH = (() => {
  const at = new Array(N * N);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) at[BOOK_TOUR_GRID[r][c] - 1] = r * N + c;
  }
  return at;
})();

export function isKnightMove(a, b) {
  const ar = Math.floor(a / N), ac = a % N;
  const br = Math.floor(b / N), bc = b % N;
  const dr = Math.abs(ar - br), dc = Math.abs(ac - bc);
  return (dr === 1 && dc === 2) || (dr === 2 && dc === 1);
}

export function tourNeighbors(cell) {
  const r = Math.floor(cell / N), c = cell % N;
  const out = [];
  for (const [dr, dc] of [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < N && nc >= 0 && nc < N) out.push(nr * N + nc);
  }
  return out;
}

export const TOUR_NEIGHBORS = Array.from({ length: N * N }, (_, i) => tourNeighbors(i));

export function legalTourMoves(current, visited) {
  const seen = visited instanceof Set ? visited : new Set(visited);
  return TOUR_NEIGHBORS[current].filter((v) => !seen.has(v));
}

/** Warnsdorff next move: unvisited neighbour with the fewest onward exits; ties go to the outer layer. */
export function warnsdorffNext(current, visited) {
  const seen = visited instanceof Set ? visited : new Set(visited);
  let best = null, bestDeg = Infinity, bestEdge = Infinity;
  for (const v of TOUR_NEIGHBORS[current]) {
    if (seen.has(v)) continue;
    const deg = TOUR_NEIGHBORS[v].filter((w) => !seen.has(w) && w !== current).length;
    const r = Math.floor(v / N), c = v % N;
    const edge = Math.min(r, c, N - 1 - r, N - 1 - c);
    if (deg < bestDeg || (deg === bestDeg && edge < bestEdge)) {
      best = v; bestDeg = deg; bestEdge = edge;
    }
  }
  return best;
}

/** Validate a complete closed tour (array of 64 cell indices). */
export function validateClosedTour(path) {
  if (!Array.isArray(path) || path.length !== N * N) return { ok: false, reason: 'Tour must visit 64 squares.' };
  const seen = new Set(path);
  if (seen.size !== N * N) return { ok: false, reason: 'Tour repeats a square.' };
  for (let i = 1; i < path.length; i++) {
    if (!isKnightMove(path[i - 1], path[i])) return { ok: false, reason: `Move ${i} is not a knight move.` };
  }
  if (!isKnightMove(path[path.length - 1], path[0])) return { ok: false, reason: 'Tour does not close.' };
  return { ok: true };
}

export function fileRank(cell) {
  return `${'abcdefgh'[cell % N]}${8 - Math.floor(cell / N)}`;
}

export function mount(root, api) {
  const START = 0;
  let visited = new Set([START]);
  let path = [START];
  let current = START;
  let finished = false;
  let hintCell = null;
  let blocked = false;

  const boardHost = h('div', { class: 'tour-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const orderHost = h('div', { class: 'tour-order' });

  function stats() {
    api.setStats([
      { label: 'Squares visited', value: `${visited.size}/64` },
      { label: 'Moves', value: path.length - 1 },
      { label: 'Last square', value: fileRank(current) },
    ]);
  }

  function reset() {
    visited = new Set([START]);
    path = [START];
    current = START;
    finished = false;
    hintCell = null;
    blocked = false;
    api.setStatus('Start at a8 (top-left). Click a legal knight destination to move. Visit all 64 squares and finish one knight move from a8.', 'info');
    render();
  }

  function clickCell(cell) {
    if (finished) return;
    if (visited.has(cell)) {
      api.setStatus(`${fileRank(cell)} has already been visited. Click an unvisited knight-neighbour of ${fileRank(current)}.`, 'warn');
      return;
    }
    if (!isKnightMove(current, cell)) {
      api.setStatus(`${fileRank(cell)} is not a knight’s move from ${fileRank(current)}.`, 'warn');
      return;
    }
    visited.add(cell);
    path.push(cell);
    current = cell;
    hintCell = null;
    const legal = legalTourMoves(current, visited);
    if (visited.size === N * N) {
      if (isKnightMove(current, START)) {
        finished = true;
        render();
        api.win({
          moves: path.length - 1,
          par: 63,
          detail: 'Closed knight’s tour complete: all 64 squares visited once and the last square is a knight’s move from a8.',
          optimal: true,
        });
        return;
      }
      api.setStatus(`You visited all 64 squares, but the last square ${fileRank(current)} cannot reach the start a8 in one knight move, so the tour is not closed. Undo and re-route the ending.`, 'bad');
      render();
      return;
    }
    if (legal.length === 0) {
      blocked = true;
      api.fail('knight stranded before covering the board');
      api.setStatus(`The knight is stranded at ${fileRank(current)} after ${visited.size} squares with squares unvisited. Undo and try Warnsdorff’s rule.`, 'bad');
      render();
      return;
    }
    blocked = false;
    api.setStatus(`Moved to ${fileRank(current)}. ${visited.size}/64 squares visited; ${legal.length} onward option${legal.length === 1 ? '' : 's'}.`, 'good');
    render();
  }

  function undo() {
    if (!path.length || (finished)) {
      if (finished) api.setStatus('Tour complete — press Reset to try again.', 'info');
      return;
    }
    if (path.length === 1) return;
    const removed = path.pop();
    visited.delete(removed);
    current = path[path.length - 1];
    hintCell = null;
    blocked = false;
    api.setStatus(`Undid move to ${fileRank(removed)}. Back at ${fileRank(current)}.`, 'info');
    render();
  }

  function onKey(e) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (finished) return;
    const r = Math.floor(current / N), c = current % N;
    const dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
    const dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    const moves = legalTourMoves(current, visited);
    // Arrow keys cycle through legal knight destinations in a geometric direction.
    const candidates = moves.filter((m) => {
      const mr = Math.floor(m / N), mc = m % N;
      const ddr = mr - r, ddc = mc - c;
      if (dr && ddr * dr <= 0) return false;
      if (dc && ddc * dc <= 0) return false;
      return true;
    });
    if (candidates.length) {
      e.preventDefault();
      clickCell(candidates[0]);
    }
  }

  function showHint() {
    if (finished || blocked) return;
    // If the player's path is a prefix of the reference tour, reveal its next square.
    let onReference = path.length <= N * N;
    for (let i = 0; i < path.length && onReference; i++) {
      if (path[i] !== BOOK_TOUR_PATH[i]) onReference = false;
    }
    if (onReference && path.length < N * N) {
      hintCell = BOOK_TOUR_PATH[path.length];
      api.setStatus(`Reference tour next square: ${fileRank(hintCell)}. (Highlighted.)`, 'info');
    } else {
      hintCell = warnsdorffNext(current, visited);
      if (hintCell == null) api.setStatus('No legal onward move from here — undo.', 'warn');
      else api.setStatus(`Warnsdorff suggests ${fileRank(hintCell)}: it leaves the fewest onward exits. (Highlighted.)`, 'info');
    }
    render();
  }

  function render() {
    clear(boardHost);
    const grid = h('div', {
      class: 'tour-grid',
      role: 'group',
      tabindex: '0',
      'aria-label': 'Knight’s tour board. Arrow keys jump toward legal moves; click a legal destination.',
      onKeydown: onKey,
    });
    for (let cell = 0; cell < N * N; cell++) {
      const r = Math.floor(cell / N), c = cell % N;
      const order = path.indexOf(cell);
      const seen = order !== -1;
      const legal = !finished && !seen && isKnightMove(current, cell);
      grid.append(h('button', {
        type: 'button',
        class: `tour-cell${(r + c) % 2 ? ' dark' : ' light'}${seen ? ' visited' : ''}${cell === current ? ' current' : ''}${cell === START ? ' start' : ''}${legal ? ' legal' : ''}${hintCell === cell ? ' hinted' : ''}`,
        disabled: finished || (seen && cell !== current),
        'aria-label': `${fileRank(cell)}${seen ? `, visited step ${order + 1}` : ', unvisited'}${cell === START ? ', start' : ''}${legal ? ', legal knight move' : ''}`,
        onClick: () => clickCell(cell),
      },
        seen ? h('span', { class: 'tour-order-num' }, String(order + 1)) : null,
        cell === START && !seen ? h('span', { class: 'tour-start-mark' }, '★') : null,
        cell === current ? h('span', { class: 'tour-knight', 'aria-hidden': 'true' }, '♞') : null,
      ));
    }
    boardHost.append(grid);
    orderHost.textContent = `Path: ${path.map(fileRank).join(' → ')}`;

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || path.length <= 1, onClick: undo }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: showHint }, 'Warnsdorff hint'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished && false, onClick: reset }, 'Reset'),
    );
    note.textContent = finished
      ? 'Closed tour complete — all 64 squares covered and the loop returns to a8.'
      : blocked
        ? `Stranded at ${fileRank(current)}. Undo and avoid cutting off unvisited squares; Warnsdorff’s hint suggests the safest next move.`
        : `Moves: ${path.length - 1}. Visit every square once; the 64th square must be a knight’s move from the starting a8. Arrow keys are shortcuts for legal moves.`;
    stats();
  }

  root.append(boardHost, orderHost, note, controls);
  reset();
  return () => {};
}
