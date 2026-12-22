import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 131,
  title: 'Tait’s Counter Puzzle',
  difficulty: 'Harder',
  strategies: ['Decrease by 4', 'Recursive construction', 'Pattern recognition'],
  page: '65',
  source: { hint: '80', solution: '209' },
  par: 'n moves',
  tagline: 'Slide adjacent pairs of alternating counters until every white stands before every black.',
  statement: 'A line of 2n counters alternates black and white: B W B W … B W, with no gaps. Rearrange them into W W … W B B … B with no gaps. Each move takes any pair of adjacent counters and drops the pair, in the same order, into any two adjacent vacant positions. Solve it in n moves for n ≥ 3.',
  icon: '<circle cx="5" cy="15" r="3" fill="currentColor"/><circle cx="12" cy="15" r="3"/><circle cx="19" cy="15" r="3" fill="currentColor"/><circle cx="26" cy="15" r="3"/><path d="M7 25h18"/>',
  hints: [
    'Solve several small instances first. The n = 3 solution is special: it is the only one that uses four empty spaces to the left of the line; every other instance uses only two. The n = 4 solution contains the key pattern WBBW‿‿BBWW.',
    'For n = 4: move the pair at cells 8–9 to 1–2, then 5–6 to 8–9, then 2–3 to 5–6, then 9–10 to 2–3. Notice the WBBW _ _ BBWW shape that lets two final moves finish the job.',
    'For n ≥ 8 reduce the instance to size n − 4: two moves create WBBW, two blanks, 2n − 8 alternating counters, and BBWW; solve the middle n − 4 instance recursively, then use two finishing moves. For the small cases: n=3 needs 3 moves, n=4 needs 4, n=5 needs 5, n=6 needs 6, n=7 needs 7; the recurrence M(n) = M(n − 4) + 4 gives M(n) = n.',
  ],
  solution: {
    answer: 'Every n ≥ 3 can be solved in exactly n moves, and n moves is optimal because each move can place at most two counters into their final positions.',
    steps: [
      'For n = 3, start with four blank cells, then B W B W B W. Move the pair at cells 6–7 (W B) to cells 3–4, the pair at 9–10 (B W) to cells 6–7, and the pair at 7–8 (W W) to cells 1–2. The result is W W W B B B _ _ _ _. (Equivalently in 0-based pair starts: 5→2, 8→5, 6→0.)',
      'For n = 4, start with two blanks then B W B W B W B W. Moves 8→0 gives W B B W B W B W _ _; 4→7 gives W B B W _ _ B W B W; 1→4 gives W _ _ W W B B W B W; and 8→1 gives W W W W B B B B _ _.',
      'The general reduction for n ≥ 8 is the book’s two-move opening: it produces WBBW followed by two empty spaces, followed by 2n − 8 alternating counters, followed by BBWW. The middle 2n − 8 counters together with the two blanks form an instance of size n − 4.',
      'Solve that smaller instance recursively (it ends with two trailing blanks), then make the two finishing moves: the book’s diagram shows the WBBW…BBWW shell collapses into W^n B^n in two slides, completing the solution.',
      'Thus M(n) = M(n − 4) + 4 for n > 7, with M(n) = n for 3 ≤ n ≤ 7. Strong induction gives M(n) = n for every n ≥ 3. The explicit solutions for n = 3, 4, 5, 6 and 7 are displayed in the book’s solution.',
    ],
    why: 'Each move relocates two counters, and the n counters that finish in new positions can be paired into at most n moves; a counting argument shows n is the minimum. The construction is a decrease-by-4-and-conquer algorithm: the opening two moves peel off a four-counter frame, leaving an alternating instance four counters shorter in the middle; the closing two moves restore the frame around the recursively solved core. Because 4 moves are added per 4 counters removed, the move count follows M(n) = M(n − 4) + 4. For n = 5, 6, 7 the pattern differs slightly, so the book handles those bases explicitly. Tait’s puzzle dates to 1884, and the general solution is also attributed to Henri Delannoy.',
  },
};

const EXTRA = (n) => (n === 3 ? 4 : 2);

/** Initial board: B W alternating at indices extra .. 2n+extra-1. */
export function taitStart(n) {
  const cells = new Array(2 * n + EXTRA(n)).fill('_');
  for (let i = 0; i < 2 * n; i++) cells[EXTRA(n) + i] = i % 2 === 0 ? 'B' : 'W';
  return cells;
}

export function taitGoal(n) {
  const cells = new Array(2 * n + EXTRA(n)).fill('_');
  for (let i = 0; i < n; i++) cells[i] = 'W';
  for (let i = n; i < 2 * n; i++) cells[i] = 'B';
  return cells;
}

/** Explicit optimal pair-move paths [fromPairStart, toPairStart] for n = 3..7 (left index, 0-based). */
export const TAIT_REFERENCE = {
  3: [[5, 2], [8, 5], [6, 0]],
  4: [[7, 0], [4, 7], [1, 4], [8, 1]],
  5: [[9, 0], [4, 9], [7, 4], [1, 7], [10, 1]],
  6: [[11, 0], [8, 11], [3, 8], [7, 3], [1, 7], [12, 1]],
  7: [[9, 0], [6, 9], [13, 6], [4, 13], [10, 4], [1, 10], [14, 1]],
};

export function legalTaitMoves(cells) {
  const out = [];
  const occ = [];
  const empty = [];
  for (let i = 0; i + 1 < cells.length; i++) {
    if (cells[i] !== '_' && cells[i + 1] !== '_') occ.push(i);
    if (cells[i] === '_' && cells[i + 1] === '_') empty.push(i);
  }
  for (const from of occ) {
    for (const to of empty) {
      if (from !== to) out.push({ from, to });
    }
  }
  return out;
}

export function applyTaitMove(cells, from, to) {
  const next = cells.slice();
  const a = cells[from], b = cells[from + 1];
  next[from] = '_'; next[from + 1] = '_';
  next[to] = a; next[to + 1] = b;
  return next;
}

export function isTaitSolved(cells, n) {
  const goal = taitGoal(n);
  return cells.length === goal.length && cells.every((ch, i) => ch === goal[i]);
}

/** Replay a reference path from taitStart(n). */
export function applyTaitPath(n, path) {
  let cells = taitStart(n);
  for (const [from, to] of path) cells = applyTaitMove(cells, from, to);
  return cells;
}

export function mount(root, api) {
  let n = 4;
  let cells = taitStart(n);
  let selected = null; // source pair left index
  let moves = 0;
  let history = [];
  let finished = false;
  let hintPair = null; // { from, to } highlighted reference next move

  const sizeBar = h('div', { class: 'tait-sizes' });
  const boardHost = h('div', { class: 'tait-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const legend = h('div', { class: 'legend' },
    h('span', {}, h('span', { class: 'swatch tait-swatch-b' }), 'Black counter'),
    h('span', {}, h('span', { class: 'swatch tait-swatch-w' }), 'White counter'),
    h('span', {}, h('span', { class: 'swatch tait-swatch-empty' }), 'Empty cell'),
  );

  function stats() {
    api.setStats([
      { label: 'Moves', value: `${moves}/${n}`, tone: moves > n ? 'warn' : '' },
      { label: 'Counters', value: 2 * n },
      { label: 'Empty cells', value: cells.filter((c) => c === '_').length },
    ]);
  }

  function reset(size = n) {
    n = size;
    cells = taitStart(n);
    selected = null;
    moves = 0;
    history = [];
    finished = false;
    hintPair = null;
    api.setStatus(`n = ${n}. Click an adjacent pair of counters to lift it, then click two adjacent empty cells to drop it there without reversing the pair.`, 'info');
    render();
  }

  function clickCell(i) {
    if (finished) return;
    hintPair = null;
    // Choosing a destination when a pair is selected.
    if (selected != null) {
      let dest = null;
      if (i + 1 < cells.length && cells[i] === '_' && cells[i + 1] === '_') dest = i;
      else if (i > 0 && cells[i - 1] === '_' && cells[i] === '_') dest = i - 1;
      if (dest != null) {
        if (dest === selected) {
          selected = null;
          api.setStatus('Pair put back. Choose a source pair again.', 'info');
          render();
          return;
        }
        const a = cells[selected], b = cells[selected + 1];
        history.push({ cells: cells.slice(), moves });
        cells = applyTaitMove(cells, selected, dest);
        const from = selected;
        selected = null;
        moves += 1;
        if (isTaitSolved(cells, n)) {
          finished = true;
          render();
          api.win({
            moves,
            par: n,
            detail: `Rearranged in ${moves} move${moves === 1 ? '' : 's'}${moves === n ? ` — exactly the optimal n = ${n}.` : `; the optimal count is n = ${n}.`}`,
            optimal: moves === n,
          });
          return;
        }
        api.setStatus(`Moved pair ${a}${b} from cells ${from + 1}–${from + 2} to cells ${dest + 1}–${dest + 2}. ${moves}/${n} moves.`, 'good');
        render();
        return;
      }
      // If the click is on occupied cells, allow switching the chosen source pair.
      const newSource = sourcePairAt(i);
      if (newSource != null) {
        selected = newSource;
        api.setStatus(`Lifted pair ${cells[newSource]}${cells[newSource + 1]} at cells ${newSource + 1}–${newSource + 2}. Now click two adjacent empty cells.`, 'info');
        render();
        return;
      }
      api.setStatus('A pair can only be dropped into two adjacent empty cells. Click an empty pair, or click another occupied pair to change your selection.', 'warn');
      return;
    }
    // No source selected: pick the adjacent occupied pair containing the clicked cell.
    const source = sourcePairAt(i);
    if (source == null) {
      api.setStatus('That cell is not part of an adjacent occupied pair. Select two neighbouring counters.', 'warn');
      return;
    }
    selected = source;
    api.setStatus(`Lifted pair ${cells[source]}${cells[source + 1]} at cells ${source + 1}–${source + 2}. Click two adjacent empty cells to drop it.`, 'info');
    render();
  }

  function sourcePairAt(i) {
    if (i + 1 < cells.length && cells[i] !== '_' && cells[i + 1] !== '_') return i;
    if (i > 0 && cells[i - 1] !== '_' && cells[i] !== '_') return i - 1;
    return null;
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    cells = snap.cells;
    moves = snap.moves;
    selected = null;
    hintPair = null;
    api.setStatus('Last move undone.', 'info');
    render();
  }

  function showReferenceNext() {
    if (finished) return;
    const ref = TAIT_REFERENCE[n];
    if (!ref) {
      api.setStatus('No reference path is stored for this size — use the hints to build one recursively.', 'info');
      return;
    }
    // Find whether the current board is a state on the reference path (prefix).
    let cur = taitStart(n);
    for (let k = 0; k <= ref.length; k++) {
      if (cur.every((c, idx) => c === cells[idx])) {
        if (k === ref.length) {
          api.setStatus('Reference solution complete.', 'good');
          return;
        }
        const [from, to] = ref[k];
        hintPair = { from, to };
        selected = null;
        api.setStatus(`Reference next move: cells ${from + 1}–${from + 2} → cells ${to + 1}–${to + 2}. (Highlighted; ${ref.length - k} move${ref.length - k === 1 ? '' : 's'} remain on this path.)`, 'info');
        render();
        return;
      }
      if (k < ref.length) cur = applyTaitMove(cur, ref[k][0], ref[k][1]);
    }
    api.setStatus('Your board is off the stored reference path. Undo, reset, or keep solving your own way — the goal checker accepts any legal solution.', 'warn');
  }

  function render() {
    clear(sizeBar);
    for (let size = 3; size <= 7; size++) {
      sizeBar.append(h('button', {
        type: 'button',
        class: `chip-btn${size === n ? ' selected' : ''}`,
        'aria-pressed': String(size === n),
        disabled: finished,
        title: size === 3 ? 'Uses four spaces to the left' : 'Uses two spaces to the left',
        onClick: () => {
          if (!finished && moves > 0 && !window.confirm(`Switch to n = ${size} and discard this board?`)) return;
          reset(size);
        },
      }, `n = ${size}`));
    }

    clear(boardHost);
    const emptyPairStarts = new Set();
    for (let i = 0; i + 1 < cells.length; i++) {
      if (cells[i] === '_' && cells[i + 1] === '_') emptyPairStarts.add(i);
    }
    const canDrop = selected != null ? new Set() : new Set();
    if (selected != null) {
      for (const j of emptyPairStarts) if (j !== selected) canDrop.add(j);
    }
    const board = h('div', { class: 'tait-board', role: 'group', 'aria-label': `Tait counter board for n = ${n}, ${cells.length} cells` });
    cells.forEach((ch, i) => {
      const inSelected = selected != null && (i === selected || i === selected + 1);
      const inDest = canDrop.has(i) || (canDrop.has(i - 1));
      const inHintFrom = hintPair && (i === hintPair.from || i === hintPair.from + 1);
      const inHintTo = hintPair && (i === hintPair.to || i === hintPair.to + 1);
      board.append(h('button', {
        type: 'button',
        class: `tait-cell${ch === '_' ? ' empty' : ch === 'B' ? ' black' : ' white'}${inSelected ? ' selected' : ''}${inDest ? ' target' : ''}${inHintFrom ? ' hint-from' : ''}${inHintTo ? ' hint-to' : ''}`,
        disabled: finished,
        'aria-label': `Cell ${i + 1}: ${ch === '_' ? 'empty' : ch === 'B' ? 'black counter' : 'white counter'}${inSelected ? ', selected pair' : ''}`,
        onClick: () => clickCell(i),
      }, ch === '_' ? '' : ch));
    });
    boardHost.append(board);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: showReferenceNext }, 'Show reference next move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => {
        if (moves > 0 && !window.confirm('Reset this board?')) return;
        reset(n);
      } }, 'Reset board'),
    );
    note.textContent = finished
      ? `Target W…WB…B reached in ${moves} moves. Optimal for n = ${n}: ${n}.`
      : selected != null
        ? `Pair selected at cells ${selected + 1}–${selected + 2}. Click any two adjacent empty cells (highlighted) to drop it there, preserving the pair’s order.`
        : 'Click a counter to lift the adjacent occupied pair containing it, then click two adjacent empty cells as the destination.';
    stats();
  }

  root.append(sizeBar, legend, boardHost, note, controls);
  reset(4);
  return () => {};
}
