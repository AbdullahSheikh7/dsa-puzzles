import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 29,
  title: 'Magic Square Revisited',
  difficulty: 'Easier',
  strategies: ['Combinatorial search', 'Symmetry'],
  page: '39',
  source: { hint: '74', solution: '103' },
  par: '8 squares',
  tagline: 'Arrange 1–9 so every line totals 15 — then rotate and mirror your way to all eight magic squares.',
  statement: 'A magic square of order 3 is a 3 × 3 table filled with the nine distinct integers 1–9 so that every row, every column, and both main diagonals have the same sum. Fill the square with a magic square, then find all the magic squares of order 3.',
  icon: '<rect x="5" y="5" width="22" height="22" rx="2"/><path d="M12.3 5v22M19.7 5v22M5 12.3h22M5 19.7h22"/>',
  hints: [
    'See the discussion of magic square construction in the book’s tutorial on algorithm design strategies.',
    'The common line sum must be 45 ÷ 3 = 15, and the centre cell has to be 5. Place the 1–9 ring by experimenting — then remember that every magic square of order 3 is a rotation or reflection of one square.',
    'One square is: 8 1 6 / 3 5 7 / 4 9 2. Once it is on the grid, use the Rotate and Mirror buttons to visit its eight orientations.',
  ],
  solution: {
    answer: 'There are exactly 8 magic squares — all rotations and reflections of the Lo Shu square.',
    steps: [
      'The line sum must be 15 because all nine numbers total 45 and there are three disjoint lines. Counting the four lines through the centre forces the centre to be 5.',
      'One valid square is 8 1 6 / 3 5 7 / 4 9 2 (the Lo Shu square).',
      'Rotating and reflecting it gives 8 distinct squares; every magic square of order 3 is one of these orientations. The eight are the orbit of the Lo Shu square under the dihedral group of the square.',
    ],
    why: 'Pair the numbers to 10: (1,9), (2,8), (3,7), (4,6), with 5 alone. The centre must be 5, and opposite cells sum to 10. Once the corners are chosen, the rest is forced. Up to rotations and reflections there is only one arrangement, so the full list has 1 × 8 = 8 squares. The paired-sum structure is also what makes transformations (rotating or mirroring) preserve the magic property.',
  },
};

export const LO_SHU = [8, 1, 6, 3, 5, 7, 4, 9, 2];
export const MAGIC_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const LINE_NAMES = ['top row', 'middle row', 'bottom row', 'left column', 'middle column', 'right column', 'main diagonal', 'other diagonal'];

export function lineSums(sq) {
  return MAGIC_LINES.map((idx) => idx.reduce((sum, i) => sum + sq[i], 0));
}

export function isMagic(sq) {
  if (!Array.isArray(sq) || sq.length !== 9) return false;
  if (new Set(sq).size !== 9) return false;
  if (!sq.every((n) => Number.isInteger(n) && n >= 1 && n <= 9)) return false;
  return lineSums(sq).every((s) => s === 15);
}

export const rotateCW = (sq) => [sq[6], sq[3], sq[0], sq[7], sq[4], sq[1], sq[8], sq[5], sq[2]];
export const mirrorLR = (sq) => [sq[2], sq[1], sq[0], sq[5], sq[4], sq[3], sq[8], sq[7], sq[6]];

export function orbitOf(sq) {
  const seen = new Map();
  const queue = [sq.slice()];
  seen.set(sq.join(','), sq.slice());
  while (queue.length) {
    const cur = queue.shift();
    for (const next of [rotateCW(cur), mirrorLR(cur)]) {
      const key = next.join(',');
      if (!seen.has(key)) { seen.set(key, next); queue.push(next); }
    }
  }
  return [...seen.values()];
}

export const canonicalKey = (sq) => orbitOf(sq).map((g) => g.join(',')).sort()[0];

export function mount(root, api) {
  let grid = Array(9).fill(null);
  let selected = null;
  let phase = 'fill';
  let collected = [];
  let finished = false;

  const boardHost = h('div', { class: 'magic-board' });
  const trayHost = h('div', { class: 'magic-tray' });
  const orbitHost = h('div', { class: 'magic-orbit' });
  const controls = h('div', { class: 'controls' });

  function stats() {
    api.setStats([
      { label: 'Phase', value: phase === 'orbit' ? 'Orbit' : 'Fill' },
      { label: 'Squares found', value: `${phase === 'orbit' ? collected.length : 0}/8` },
    ]);
  }

  function gameOver() { return finished; }

  function cellClick(i) {
    if (gameOver() || phase === 'orbit') return;
    const prev = grid[i];
    if (selected == null) {
      if (prev != null) {
        grid[i] = null;
        api.setStatus(`Removed ${prev}. Pick a number, then a cell.`, 'info');
      } else {
        api.setStatus('Pick a number chip first, then tap a cell.', 'warn');
      }
    } else {
      grid[i] = selected;
      selected = null;
      if (grid.every((v) => v != null)) {
        if (isMagic(grid)) {
          phase = 'orbit';
          collected = [grid.slice()];
          api.setStatus('A magic square! Every line totals 15. Now rotate and mirror it to collect all 8 orientations.', 'good');
          api.toast('Magic square — the orbit is unlocked', 'good');
        } else {
          const sums = lineSums(grid);
          const bad = sums.map((s, k) => (s !== 15 ? `${LINE_NAMES[k]} makes ${s}` : null)).filter(Boolean);
          api.fail('not magic');
          api.setStatus(`Every line must total 15 — ${bad.slice(0, 2).join(', ')}${bad.length > 2 ? ', …' : ''}. Swap a few numbers.`, 'bad');
        }
      } else {
        api.setStatus(`${prev != null ? 'Moved a number. ' : ''}Filled ${grid.filter((v) => v != null).length}/9 cells.`, 'info');
      }
    }
    render();
  }

  function transform(fn) {
    if (gameOver()) return;
    grid = fn(grid);
    const key = canonicalKey(grid);
    if (collected.some((g) => canonicalKey(g) === key)) {
      api.setStatus('That orientation is already in your collection — try the other button.', 'warn');
    } else {
      collected.push(grid.slice());
      api.toast(`New magic square (${collected.length}/8)`, 'good');
      if (collected.length === 8) {
        finished = true;
        render();
        api.win({ detail: 'All 8 magic squares found — every rotation and reflection of the Lo Shu square.' });
        return;
      }
      api.setStatus(`New orientation collected: ${collected.length}/8. Keep transforming.`, 'good');
    }
    render();
  }

  function reset() {
    grid = Array(9).fill(null);
    selected = null;
    phase = 'fill';
    collected = [];
    finished = false;
    api.setStatus('Pick a number chip, then tap a cell. Click a placed number to take it back.', 'info');
    render();
  }

  function renderBoard() {
    clear(boardHost);
    const gridEl = h('div', { class: 'magic-grid', role: 'group', 'aria-label': '3 by 3 magic square' });
    grid.forEach((v, i) => {
      gridEl.append(h('button', {
        type: 'button',
        class: `magic-cell${v != null ? ' filled' : ''}`,
        disabled: phase === 'orbit' || finished,
        'aria-label': `Cell ${Math.floor(i / 3) + 1}, ${i % 3 + 1}: ${v == null ? 'empty' : v}`,
        onClick: () => cellClick(i),
      }, v == null ? '' : String(v)));
    });
    boardHost.append(gridEl);
  }

  function renderTray() {
    clear(trayHost);
    if (phase !== 'fill') return;
    const used = new Set(grid.filter((v) => v != null));
    for (let n = 1; n <= 9; n++) {
      trayHost.append(h('button', {
        type: 'button',
        class: `chip-btn${selected === n ? ' selected' : ''}`,
        disabled: used.has(n) || finished,
        'aria-pressed': String(selected === n),
        'aria-label': `Number ${n}`,
        onClick: () => { selected = selected === n ? null : n; render(); },
      }, String(n)));
    }
  }

  function miniGrid(sq) {
    const g = h('div', { class: 'magic-mini', 'aria-hidden': 'true' });
    sq.forEach((v) => g.append(h('span', {}, String(v))));
    return g;
  }

  function renderOrbit() {
    clear(orbitHost);
    if (phase !== 'orbit') {
      orbitHost.append(h('p', { class: 'note' }, 'Fill the grid to unlock the Lo Shu orbit — there are eight orientations to collect.'));
      return;
    }
    for (let i = 0; i < 8; i++) {
      orbitHost.append(h('div', { class: `magic-slot${collected[i] ? ' found' : ''}` },
        collected[i] ? miniGrid(collected[i]) : h('span', { class: 'magic-slot-empty', 'aria-hidden': 'true' }, '?'),
        h('small', {}, collected[i] ? `Square ${i + 1}` : 'undiscovered'),
      ));
    }
  }

  function renderControls() {
    clear(controls);
    if (phase === 'orbit') {
      controls.append(
        h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: () => transform(rotateCW) }, '↻ Rotate clockwise'),
        h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: () => transform(mirrorLR) }, '↔ Mirror'),
      );
    }
    controls.append(h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Start over'));
  }

  function render() {
    renderBoard();
    renderTray();
    renderOrbit();
    renderControls();
    stats();
  }

  root.append(boardHost, trayHost, orbitHost, controls);
  render();
  api.setStatus('Pick a number chip, then tap a cell. Every row, column and diagonal should total 15.', 'info');
  return () => {};
}
