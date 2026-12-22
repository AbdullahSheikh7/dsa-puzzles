import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 145,
  title: 'The Fifteen Puzzle',
  difficulty: 'Harder',
  strategies: ['Invariants', 'Permutation parity', 'Impossibility proofs'],
  page: '68',
  source: { hint: '81', solution: '229' },
  par: 'Impossible by parity',
  tagline: 'The world’s most famous sliding-tile puzzle — in the one arrangement that can never be solved.',
  statement: 'Fifteen square tiles numbered 1 to 15 sit in a 4 × 4 box with one empty square. A move slides a tile adjacent to the empty square into the empty square. Starting from the arrangement below, is it possible to reach the ordered configuration 1, 2, 3, …, 15 with the empty square last? Prove your answer using an invariant.',
  icon: '<rect x="3" y="3" width="26" height="26" rx="2.5"/><path d="M3 12.5h26M3 19.5h26M12.5 3v26M19.5 3v26"/><path d="M9 8h2M15 8h2M21 8h2M9 14h2M15 14h2M9 20h2M21 20h2M15 24h2"/>',
  hints: [
    'Find an invariant that implies the task is impossible for the given configuration. Read the tile numbers row by row and count inversions — pairs that appear in the wrong order.',
    'A horizontal slide does not change the order of the tile numbers; a vertical slide moves one tile past three others, changing the inversion parity. At the same time the blank changes row, so inversion parity together with the blank’s row parity is preserved.',
    'The starting arrangement 1,2,…,13,15,14 has exactly one inversion (odd), while the goal has zero (even). Including the blank’s distance from the bottom row, the starting parity and goal parity disagree — so the puzzle has no solution. (Every even permutation reaching the right blank corner is solvable.)',
  ],
  solution: {
    answer: 'No. The Fifteen Puzzle in the configuration 1,2,…,13,15,14 has an invariant of opposite parity from the goal, so it is unsolvable.',
    steps: [
      'Delete the empty square and read the tile numbers row by row, top to bottom and left to right. The initial list is 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, containing exactly one inversion: the pair (15, 14). Its inversion count is odd. The goal list 1, 2, …, 15 has zero inversions, which is even.',
      'A horizontal slide moves a tile into the blank without changing the left-to-right relative order of the numbered tiles, so the inversion count is unchanged.',
      'A vertical slide moves a tile past exactly three other tiles (because each row has four cells). It is equivalent to three adjacent transpositions, so the inversion count changes by an odd amount and its parity flips.',
      'The blank also moves up or down by one row in a vertical slide, and stays in the same row in a horizontal slide. Therefore the parity of (inversion count + blank’s row distance from the bottom) never changes under any legal move.',
      'Initially the inversion count is odd and the blank is in the bottom row (row distance 1): odd + 1 = even. In the goal the inversion count is even and the blank is again in the bottom row: even + 1 = odd. The invariant has opposite parity in the start and goal, so no sequence of slides can reach the ordered arrangement.',
      'More generally, for a 4 × 4 board a configuration is solvable exactly when this combined parity matches the goal. The puzzle is not merely hard — it is impossible. The cabinet still lets you slide the tiles to feel the obstruction, then asks you to record the proof.',
    ],
    why: 'An invariant is a quantity unchanged by every legal operation. For the Fifteen Puzzle, tile-order (inversion) parity alone is not invariant because vertical slides flip it, but it flips together with the blank’s row parity, so their sum is invariant. The initial and goal states lie in different invariant classes. The book’s solution phrases the same argument by noting that any solution must return the blank to its starting row and column, forcing an even number of vertical and horizontal slides; horizontal slides leave tile parity alone, while each vertical slide flips it, so an even number of vertical slides cannot turn an odd permutation into an even one. This classic parity argument was used to debunk the 1880 $1000 prize offer; every even (solvable) permutation can in fact be solved, though finding shortest solutions for larger boards is NP-complete.',
  },
};

export const WIDTH = 4;
export const GOAL_15 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
export const START_15 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14, 0];

export function inversionCount(tiles) {
  const nums = tiles.filter((t) => t !== 0);
  let inv = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] > nums[j]) inv += 1;
    }
  }
  return inv;
}

export function blankRowFromBottom(tiles) {
  const idx = tiles.indexOf(0);
  return WIDTH - Math.floor(idx / WIDTH);
}

/** Combined invariant parity; solvable iff it matches the goal's parity for even width. */
export function combinedParity(tiles) {
  return (inversionCount(tiles) + blankRowFromBottom(tiles)) % 2;
}

export function isSolvable15(tiles) {
  // Goal: inversions 0 (even) + bottom row 1 (odd) => parity 1.
  return combinedParity(tiles) === combinedParity(GOAL_15);
}

export function legalSlides15(tiles) {
  const blank = tiles.indexOf(0);
  const br = Math.floor(blank / WIDTH), bc = blank % WIDTH;
  const out = [];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = br + dr, nc = bc + dc;
    if (nr >= 0 && nr < WIDTH && nc >= 0 && nc < WIDTH) out.push(nr * WIDTH + nc);
  }
  return out;
}

export function slideTile15(tiles, index) {
  if (!legalSlides15(tiles).includes(index)) return null;
  const next = tiles.slice();
  const blank = next.indexOf(0);
  next[blank] = next[index];
  next[index] = 0;
  return next;
}

export function mount(root, api) {
  let tiles = START_15.slice();
  let moves = 0;
  let history = [];
  let qSolvable = null;
  let qInvariant = null;
  let finished = false;
  let checks = 0;

  const boardHost = h('div', { class: 'fifteen-host' });
  const readout = h('div', { class: 'fifteen-readout' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const quizHost = h('div', { class: 'fifteen-quiz' });

  function stats() {
    api.setStats([
      { label: 'Moves tried', value: moves },
      { label: 'Inversions', value: `${inversionCount(tiles)} (${inversionCount(tiles) % 2 ? 'odd' : 'even'})` },
      { label: 'Invariant parity', value: combinedParity(tiles) ? 'odd' : 'even' },
    ]);
  }

  function reset() {
    tiles = START_15.slice();
    moves = 0;
    history = [];
    qSolvable = null;
    qInvariant = null;
    finished = false;
    checks = 0;
    api.setStatus('Try sliding a few tiles. Then decide whether this starting arrangement can ever reach 1,2,…,15. The parity readout tracks the invariant.', 'info');
    render();
  }

  function clickTile(index) {
    if (finished) return;
    if (tiles[index] === 0) return;
    const next = slideTile15(tiles, index);
    if (!next) {
      api.setStatus('Only a tile orthogonally adjacent to the empty square can slide into it.', 'warn');
      return;
    }
    history.push({ tiles: tiles.slice(), moves });
    const moved = tiles[index];
    tiles = next;
    moves += 1;
    api.setStatus(`Slid tile ${moved}. After every legal slide, the combined parity stays ${combinedParity(tiles) ? 'odd' : 'even'} — the goal has parity odd.`, 'info');
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    tiles = snap.tiles;
    moves = snap.moves;
    api.setStatus('Last slide undone.', 'info');
    render();
  }

  function choose(key, value) {
    if (finished) return;
    if (key === 'solvable') qSolvable = value; else qInvariant = value;
    render();
  }

  function submit() {
    if (finished) return;
    if (moves === 0) {
      api.setStatus('Slide at least one tile before submitting your conclusion.', 'warn');
      return;
    }
    if (qSolvable == null || qInvariant == null) {
      api.setStatus('Answer both parts — solvability and the invariant — before submitting.', 'warn');
      return;
    }
    checks += 1;
    const aRight = qSolvable === false;
    const bRight = qInvariant === 'combined';
    if (aRight && bRight) {
      finished = true;
      render();
      api.win({
        moves: checks,
        par: 1,
        detail: 'Proof accepted: the puzzle is unsolvable because the parity of (tile inversions + blank row from bottom) differs between start and goal.',
      });
      return;
    }
    api.fail('wrong conclusion');
    const parts = [];
    if (!aRight) parts.push('is this arrangement solvable?');
    if (!bRight) parts.push('which quantity is the invariant?');
    api.setStatus(`Not yet — reconsider ${parts.join(' and ')}. Sliding tiles cannot change the combined parity; compare the start with the goal.`, 'bad');
    render();
  }

  function renderBoard() {
    clear(boardHost);
    const grid = h('div', { class: 'fifteen-grid', role: 'group', 'aria-label': 'Fifteen puzzle board, 4 by 4' });
    const legal = new Set(legalSlides15(tiles));
    tiles.forEach((tile, i) => {
      if (tile === 0) {
        grid.append(h('div', { class: 'fifteen-blank', 'aria-hidden': 'true' }));
        return;
      }
      const canSlide = !finished && legal.has(i);
      grid.append(h('button', {
        type: 'button',
        class: `fifteen-tile${canSlide ? ' movable' : ''}`,
        disabled: finished || !canSlide,
        'aria-label': `Tile ${tile}${canSlide ? ', can slide' : ''}`,
        onClick: () => clickTile(i),
      }, String(tile)));
    });
    boardHost.append(grid);

    clear(readout);
    const inv = inversionCount(tiles);
    const row = blankRowFromBottom(tiles);
    readout.append(
      h('span', {}, `Inversions: ${inv} (${inv % 2 ? 'odd' : 'even'})`),
      h('span', {}, '·'),
      h('span', {}, `Blank row from bottom: ${row} (${row % 2 ? 'odd' : 'even'})`),
      h('span', {}, '·'),
      h('span', { class: 'fifteen-parity' }, `Combined parity: ${combinedParity(tiles) ? 'odd' : 'even'} (goal is odd)`),
    );
  }

  function renderQuiz() {
    clear(quizHost);
    const solOpts = [[true, 'Yes — it can be solved'], [false, 'No — it is impossible']];
    const invOpts = [
      ['combined', 'Parity of (tile inversions + blank row from bottom)'],
      ['inv', 'Parity of tile inversions alone'],
      ['blank', 'Checkerboard colour of the blank square'],
      ['sum', 'Sum of the tiles in the bottom row'],
    ];
    quizHost.append(
      h('div', { class: 'quiz-title' }, h('span', { class: 'eyebrow' }, 'Record your proof'), h('strong', {}, 'Is it solvable — and why?')),
      h('div', { class: 'quiz-q' },
        h('span', { class: 'quiz-label' }, '(a) Can the given arrangement be solved?'),
        h('div', { class: 'opts' }, solOpts.map(([val, label]) => h('button', {
          type: 'button', class: `chip-btn quiz-opt${qSolvable === val ? ' selected' : ''}`, disabled: finished,
          'aria-pressed': String(qSolvable === val), onClick: () => choose('solvable', val),
        }, label))),
      ),
      h('div', { class: 'quiz-q' },
        h('span', { class: 'quiz-label' }, '(b) Which quantity is preserved by every legal move?'),
        h('div', { class: 'opts' }, invOpts.map(([val, label]) => h('button', {
          type: 'button', class: `chip-btn quiz-opt${qInvariant === val ? ' selected' : ''}`, disabled: finished,
          'aria-pressed': String(qInvariant === val), onClick: () => choose('invariant', val),
        }, label))),
      ),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: submit }, 'Submit proof'),
    );
  }

  function render() {
    renderBoard();
    renderQuiz();
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo slide'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset to starting arrangement'),
    );
    note.textContent = finished
      ? 'Proved impossible. Reset if you want to slide the tiles again.'
      : `Moves tried: ${moves}. The starting list is 1,2,…,13,15,14 — compare its invariant with the goal 1,2,…,15.`;
    stats();
  }

  root.append(boardHost, readout, note, controls, quizHost);
  reset();
  return () => {};
}
