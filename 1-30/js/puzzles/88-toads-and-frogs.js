import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 88,
  title: 'Toads and Frogs',
  difficulty: 'Medium',
  strategies: ['State-space analysis', 'Counting invariants', 'Greedy moves'],
  page: '53',
  source: { hint: '77', solution: '157' },
  par: 'n² + 2n moves',
  tagline: 'Toads hop right, frogs hop left, and every pair must pass each other exactly once.',
  statement: 'On a one-dimensional board of 2n + 1 cells, n Toads occupy the first n cells and n Frogs occupy the last n cells, with one empty cell in between. Toads slide one cell right or jump over one Frog to the right; Frogs slide one cell left or jump over one Toad to the left. Creatures never jump over their own kind. Swap the Toads and Frogs.',
  icon: '<circle cx="7" cy="16" r="4"/><circle cx="14" cy="16" r="4"/><path d="M19 16h8"/><path d="M23 11l5 5-5 5"/><circle cx="9" cy="8" r="2"/><circle cx="23" cy="8" r="2"/>',
  hints: [
    'The moves are nearly forced: whenever a jump is available it should be taken, and only a few slides are needed to make room.',
    'Count how many times each Toad–Frog pair must pass. A Toad and Frog can pass only when one jumps over the other, so there must be n² jumps. Every Toad travels n + 1 cells and every Frog travels n + 1 cells, so the total distance is 2n(n + 1); jumps already cover 2n² cells, leaving 2n slides.',
    'Every solution uses exactly n² + 2n moves: 2n slides and n² jumps. For n = 3 (15 moves): TS, FJ, FS, TJ, TJ, TS, FJ, FJ, FJ, TS, TJ, TJ, FS, FJ, TS — T/F is the creature and S/J is slide/jump.',
  ],
  solution: {
    answer: 'Yes — always in exactly n² + 2n moves: n² jumps and 2n slides (8 moves for n = 2, 15 for n = 3, 24 for n = 4).',
    steps: [
      'Every Toad starts to the left of every Frog and must finish to its right, so each of the n² Toad–Frog pairs has to exchange order. The only way to pass is a jump, so at least n² jumps are required — and a jump moves exactly one creature past one opposing creature, so exactly n² jumps occur.',
      'Each Toad starts in cells 1..n and ends in cells n+2..2n+1, shifting n + 1 cells to the right. The n Toads therefore travel n(n + 1) cells in total; similarly the Frogs travel n(n + 1) cells, for 2n(n + 1) creature-steps.',
      'Each jump covers two cells and there are n² jumps, accounting for 2n² of those steps. The remaining 2n(n + 1) − 2n² = 2n steps must be slides. Hence every solution has n² + 2n moves.',
      'A solution is found by sliding a creature into the gap, then jumping whenever possible; for n = 3 one sequence is: TS, FJ, FS, TJ, TJ, TS, FJ, FJ, FJ, TS, TJ, TJ, FS, FJ, TS. The mirrored solution starts with a Frog slide instead. The cabinet lets you execute every move and flags dead ends.',
    ],
    why: 'The book’s argument is a counting invariant: crossings force jumps (n²) and distance forces total movement, pinning down slides (2n). Existence follows from the forced-move strategy — whenever a jump is available, taking it cannot hurt; between jumps only one slide keeps progress alive. Breadth-first search on the small state space confirms the bound n² + 2n is achieved for every n ≥ 1, so it is both necessary and sufficient. Because each jump advances exactly one inversion (a Toad–Frog pair in the wrong order), no solution can be shorter.',
  },
};

export function startBoard(n) {
  return [...Array(n).fill('T'), '_', ...Array(n).fill('F')];
}
export function goalBoard(n) {
  return [...Array(n).fill('F'), '_', ...Array(n).fill('T')];
}
export const boardString = (board) => board.join('');
export const isGoalBoard = (board, n) => boardString(board) === boardString(goalBoard(n));

/** All legal moves from `board`: { from, to, creature, kind: 'slide'|'jump' }. */
export function legalToadFrogMoves(board) {
  const moves = [];
  const len = board.length;
  for (let i = 0; i < len; i++) {
    const ch = board[i];
    if (ch === '_') continue;
    const dir = ch === 'T' ? 1 : -1;
    const one = i + dir;
    if (one < 0 || one >= len) continue;
    if (board[one] === '_') {
      moves.push({ from: i, to: one, creature: ch, kind: 'slide' });
    } else if (board[one] !== ch) {
      const two = i + 2 * dir;
      if (two >= 0 && two < len && board[two] === '_') {
        moves.push({ from: i, to: two, creature: ch, kind: 'jump' });
      }
    }
  }
  return moves;
}

export function applyToadFrogMove(board, move) {
  const next = board.slice();
  next[move.to] = board[move.from];
  next[move.from] = '_';
  return next;
}

/** BFS: { moves, path } shortest solution for n, or null. */
export function solveToadsAndFrogs(n) {
  const start = startBoard(n);
  const goal = boardString(goalBoard(n));
  const prev = new Map([[boardString(start), null]]);
  const via = new Map();
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift();
    if (boardString(cur) === goal) {
      const path = [];
      const moves = [];
      let key = goal;
      while (prev.get(key) != null) {
        const [from, to, creature, kind] = via.get(key);
        moves.push({ from, to, creature, kind });
        path.push(key.split(''));
        key = prev.get(key);
      }
      path.push(start);
      return { moves: moves.length, path: path.reverse(), moveList: moves.reverse() };
    }
    for (const mv of legalToadFrogMoves(cur)) {
      const next = applyToadFrogMove(cur, mv);
      const key = boardString(next);
      if (!prev.has(key)) {
        prev.set(key, boardString(cur));
        via.set(key, [mv.from, mv.to, mv.creature, mv.kind]);
        queue.push(next);
      }
    }
  }
  return null;
}

export const formulaMoves = (n) => n * n + 2 * n;

const SIZES = [2, 3, 4];

export function mount(root, api) {
  let n = 3;
  let board = startBoard(n);
  let selected = null;
  let moves = 0;
  let jumps = 0;
  let slides = 0;
  let history = [];
  let finished = false;
  let deadEndCounted = false;

  const sizeBar = h('div', { class: 'tf-sizes' });
  const boardHost = h('div', { class: 'tf-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function stats() {
    api.setStats([
      { label: 'Moves', value: `${moves}/${formulaMoves(n)}`, tone: moves > formulaMoves(n) ? 'warn' : '' },
      { label: 'Jumps', value: `${jumps}/${n * n}` },
      { label: 'Slides', value: `${slides}/${2 * n}` },
    ]);
  }

  function reset(size = n) {
    n = size;
    board = startBoard(n);
    selected = null;
    moves = 0;
    jumps = 0;
    slides = 0;
    history = [];
    finished = false;
    deadEndCounted = false;
    api.setStatus(`n = ${n}: ${n} toads on the left, ${n} frogs on the right. Every solution takes n² + 2n = ${formulaMoves(n)} moves.`, 'info');
    render();
  }

  function cellClick(i) {
    if (finished) return;
    if (selected == null) {
      if (board[i] === '_') {
        api.setStatus('Select a creature first, then click the empty cell it should move into.', 'warn');
        return;
      }
      selected = i;
      api.setStatus(`Selected ${board[i] === 'T' ? 'toad' : 'frog'} at cell ${i + 1}. Click a highlighted destination.`, 'info');
      render();
      return;
    }
    if (selected === i) {
      selected = null;
      api.setStatus('Selection cleared.', 'info');
      render();
      return;
    }
    if (board[i] !== '_') {
      selected = i;
      api.setStatus(`Selected ${board[i] === 'T' ? 'toad' : 'frog'} at cell ${i + 1}. Click an empty destination.`, 'info');
      render();
      return;
    }
    const legal = legalToadFrogMoves(board).find((m) => m.from === selected && m.to === i);
    if (!legal) {
      const ch = board[selected];
      const dir = ch === 'T' ? 'right' : 'left';
      api.setStatus(`${ch === 'T' ? 'Toads' : 'Frogs'} only move ${dir}, one cell to an empty neighbour or by jumping over one opponent into an empty cell. That move is not legal.`, 'warn');
      return;
    }
    history.push({ board: board.slice(), selected, moves, jumps, slides });
    board = applyToadFrogMove(board, legal);
    moves += 1;
    if (legal.kind === 'jump') jumps += 1; else slides += 1;
    selected = null;
    if (isGoalBoard(board, n)) {
      finished = true;
      const par = formulaMoves(n);
      render();
      api.win({
        moves,
        par,
        detail: `Toads and frogs swapped in ${moves} moves: ${jumps} jump${jumps === 1 ? '' : 's'} (${n}²) and ${slides} slide${slides === 1 ? '' : 's'} (2·${n})${moves === par ? ' — exactly the forced total.' : '.'}`,
        optimal: moves === par,
      });
      return;
    }
    // dead-end check
    if (legalToadFrogMoves(board).length === 0) {
      if (!deadEndCounted) { deadEndCounted = true; api.fail('dead end'); }
      api.setStatus(`No legal moves remain after ${moves} moves (jumps ${jumps}/${n * n}, slides ${slides}/${2 * n}). Undo and try a different slide.`, 'bad');
    } else {
      api.setStatus(`${legal.creature === 'T' ? 'Toad' : 'Frog'} ${legal.kind === 'jump' ? 'jumped' : 'slid'} to cell ${i + 1}. ${moves}/${formulaMoves(n)} moves.`, 'good');
    }
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    board = snap.board; moves = snap.moves; jumps = snap.jumps; slides = snap.slides;
    selected = null;
    deadEndCounted = false;
    api.setStatus('Last move undone.', 'info');
    render();
  }

  function render() {
    clear(sizeBar);
    SIZES.forEach((size) => sizeBar.append(h('button', {
      type: 'button', class: `chip-btn${size === n ? ' selected' : ''}`, 'aria-pressed': String(size === n),
      onClick: () => {
        if (!finished && moves > 0 && !window.confirm('Switch board size and discard the current moves?')) return;
        reset(size);
      },
    }, `n = ${size} · ${formulaMoves(size)} moves`)));

    clear(boardHost);
    const legalTargets = selected == null ? new Map() : new Map(
      legalToadFrogMoves(board).filter((m) => m.from === selected).map((m) => [m.to, m]),
    );
    const row = h('div', { class: 'tf-board', role: 'group', 'aria-label': `Toads and frogs board with ${2 * n + 1} cells` });
    board.forEach((ch, i) => {
      const target = legalTargets.get(i);
      const isSel = selected === i;
      row.append(h('button', {
        type: 'button',
        class: `tf-cell${ch === 'T' ? ' toad' : ch === 'F' ? ' frog' : ' empty'}${isSel ? ' selected' : ''}${target ? ' target' : ''}`,
        disabled: finished,
        'aria-label': `Cell ${i + 1}: ${ch === '_' ? 'empty' : ch === 'T' ? 'toad' : 'frog'}${target ? `, legal ${target.kind} destination` : ''}`,
        onClick: () => cellClick(i),
      }, ch === '_' ? '' : ch === 'T' ? 'T' : 'F'));
    });
    boardHost.append(row);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => {
        if (moves > 0 && !window.confirm('Reset this board and lose your moves?')) return;
        reset(n);
      } }, 'Reset board'),
    );
    note.textContent = finished
      ? `Swapped! ${moves} moves = ${n * n} jumps + ${2 * n} slides.`
      : 'Select a Toad or Frog, then click the highlighted empty cell. Toads move right; Frogs move left; jumps go over one opponent.';
    stats();
  }

  root.append(sizeBar, boardHost, note, controls);
  reset(3);
  return () => {};
}
