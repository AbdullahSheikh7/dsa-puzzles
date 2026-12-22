import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 93,
  title: 'Hitting a Battleship',
  difficulty: 'Medium',
  strategies: ['Worst-case analysis', 'Covering designs', 'Pattern construction'],
  page: '55',
  source: { hint: '77', solution: '164' },
  par: '24 shots',
  tagline: 'A 10 × 10 ocean, one hidden 4 × 1 battleship, and a pattern that must hit it every time.',
  statement: 'What is the minimum number of blind shots needed to guarantee hitting a 4 × 1 battleship hidden somewhere on a 10 × 10 board? The ship may be horizontal or vertical and you know no other ships are present. Choose a set of shots that intersects every possible placement.',
  icon: '<rect x="3" y="3" width="26" height="26" rx="2"/><path d="M9.5 3v26M16 3v26M22.5 3v26M3 9.5h26M3 16h26M3 22.5h26"/><rect x="10" y="10" width="12" height="4.5" rx="1.5" fill="currentColor"/>',
  hints: [
    'Mark cells so that every possible 4 × 1 rectangle, horizontal or vertical, contains at least one marked cell.',
    'Try a repeating diagonal pattern. Row 1 can use columns 3 and 7, row 2 columns 4 and 8, row 3 columns 1, 5 and 9, then repeat — 2 or 3 shots per row.',
    'The minimum is 24. One clean pattern shoots every cell with 0-based row r and column c satisfying c ≡ r + 2 (mod 4): row 1 has columns 3, 7; row 2 has 4, 8; row 3 has 1, 5, 9; row 4 has 2, 6, 10; then the cycle repeats.',
  ],
  solution: {
    answer: '24 shots are necessary and sufficient.',
    steps: [
      'Use the repeating diagonal pattern: in row r (numbered 1–10, columns 1–10) shoot every column c with c ≡ r + 2 (mod 4). That is rows 1, 5, 9 → columns 3, 7; rows 2, 6, 10 → columns 4, 8; rows 3, 7 → columns 1, 5, 9; rows 4, 8 → columns 2, 6, 10. Count: 2 + 2 + 3 + 3 + 2 + 2 + 3 + 3 + 2 + 2 = 24.',
      'Every horizontal run of 4 consecutive cells contains exactly one cell of each residue mod 4, so it hits one of the pattern’s columns in that row.',
      'Every vertical run of 4 cells passes through four consecutive rows; their chosen column residues are four consecutive values mod 4, so exactly one of them is the same column. Hence the pattern meets every horizontal and vertical placement — all 140 of them.',
      'For the lower bound, the book’s Figure 4.66 exhibits 24 battleship placements that are pairwise disjoint (they occupy 96 distinct squares). Since one shot can hit at most one of those 24 placements, fewer than 24 shots cannot guarantee a hit.',
    ],
    why: 'This is a worst-case covering problem rather than a probability question. There are 2 × 10 × 7 = 140 possible placements: 70 horizontal and 70 vertical 4-cell runs. The diagonal periodic pattern exploits modular arithmetic: along a row its shots hit every fourth column, and along a column the row-shifted phases hit every column exactly once in any four-row window. The matching lower bound comes from a packing of 24 pairwise non-overlapping placements, so hitting all 140 possibilities really does require 24 shots. The in-game checker tests your shots against every placement, not just a sample.',
  },
};

export const BOARD_SIZE = 10;
export const SHIP_LEN = 4;
export const MIN_SHOTS = 24;

/** All 140 possible placements: { r, c, dir: 'H'|'V', cells: [indices] }. */
export const SHIP_PLACEMENTS = (() => {
  const out = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (c + SHIP_LEN <= BOARD_SIZE) {
        out.push({ r, c, dir: 'H', cells: Array.from({ length: SHIP_LEN }, (_, k) => r * BOARD_SIZE + c + k) });
      }
      if (r + SHIP_LEN <= BOARD_SIZE) {
        out.push({ r, c, dir: 'V', cells: Array.from({ length: SHIP_LEN }, (_, k) => (r + k) * BOARD_SIZE + c) });
      }
    }
  }
  return out;
})();

/** Verify at runtime that the exported list is exactly 140. */
export const PLACEMENT_COUNT = SHIP_PLACEMENTS.length;

export function uncoveredPlacements(shots) {
  const set = shots instanceof Set ? shots : new Set(shots);
  return SHIP_PLACEMENTS.filter((p) => p.cells.every((idx) => !set.has(idx)));
}

/** The 24-shot diagonal pattern from the hints/solution (0-based c ≡ r + 2 mod 4). */
export function diagonalPattern() {
  const cells = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (((c - (r + 2)) % 4 + 4) % 4 === 0) cells.push(r * BOARD_SIZE + c);
    }
  }
  return cells;
}

export function isGuaranteedHit(shots) {
  const set = shots instanceof Set ? shots : new Set(shots);
  return set.size <= MIN_SHOTS && uncoveredPlacements(set).length === 0;
}

export function mount(root, api) {
  const shots = new Set();
  let finished = false;
  let checks = 0;

  const gridHost = h('div', { class: 'bs-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function stats() {
    api.setStats([
      { label: 'Shots', value: `${shots.size}/24`, tone: shots.size === 24 ? 'good' : '' },
      { label: 'Checks', value: checks },
    ]);
  }

  function toggle(idx) {
    if (finished) return;
    if (shots.has(idx)) {
      shots.delete(idx);
      api.setStatus(`Shot at r${Math.floor(idx / 10) + 1}, c${(idx % 10) + 1} removed. ${shots.size} shots placed.`, 'info');
    } else {
      if (shots.size >= MIN_SHOTS) {
        api.setStatus('All 24 shots are already placed. Remove one before choosing a different square.', 'warn');
        return;
      }
      shots.add(idx);
      api.setStatus(`Shot ${shots.size} placed at row ${Math.floor(idx / 10) + 1}, column ${(idx % 10) + 1}.`, 'info');
    }
    render();
  }

  function check() {
    if (finished) return;
    checks += 1;
    const uncovered = uncoveredPlacements(shots);
    if (uncovered.length === 0 && shots.size <= MIN_SHOTS) {
      finished = true;
      render();
      api.win({
        moves: shots.size,
        par: MIN_SHOTS,
        detail: `${shots.size} shots cover all 140 possible ship placements — the minimum.`,
        optimal: shots.size <= MIN_SHOTS,
      });
      return;
    }
    api.fail('not all placements covered');
    api.setStatus(shots.size < MIN_SHOTS
      ? `Only ${shots.size} shot${shots.size === 1 ? '' : 's'} placed — at least 24 are needed, and ${uncovered.length} of the 140 placements still avoid every shot.`
      : `Not yet: ${uncovered.length} of the 140 possible ship placements avoid all your shots.`, 'bad');
    render();
  }

  function reset() {
    shots.clear();
    finished = false;
    checks = 0;
    api.setStatus('Click cells to place shots. Every possible 4 × 1 horizontal or vertical ship must contain at least one shot.', 'info');
    render();
  }

  function render() {
    clear(gridHost);
    const grid = h('div', { class: 'bs-grid', role: 'group', 'aria-label': '10 by 10 battleship board' });
    grid.append(h('span', { class: 'bs-corner', 'aria-hidden': 'true' }));
    for (let c = 0; c < 10; c++) grid.append(h('span', { class: 'bs-col-label', 'aria-hidden': 'true' }, String(c + 1)));
    for (let r = 0; r < 10; r++) {
      grid.append(h('span', { class: 'bs-row-label', 'aria-hidden': 'true' }, String(r + 1)));
      for (let c = 0; c < 10; c++) {
        const idx = r * 10 + c;
        const on = shots.has(idx);
        grid.append(h('button', {
          type: 'button',
          class: `bs-cell${on ? ' shot' : ''}`,
          disabled: finished,
          'aria-pressed': String(on),
          'aria-label': `Row ${r + 1}, column ${c + 1}${on ? ', shot' : ', empty'}`,
          onClick: () => toggle(idx),
        }, on ? '•' : ''));
      }
    }
    gridHost.append(grid);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check coverage of all 140 placements'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || shots.size === 0, onClick: () => { shots.clear(); api.setStatus('Board cleared.', 'info'); render(); } }, 'Clear shots'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset'),
    );
    note.textContent = finished
      ? 'Target hit — every possible horizontal and vertical 4 × 1 ship placement meets at least one of your 24 shots.'
      : 'Click a cell to place or remove a shot. The checker tests all 70 horizontal and 70 vertical placements; a guarantee needs at least 24 shots.';
    stats();
  }

  root.append(gridHost, note, controls);
  api.setStatus('Place up to 24 shots on the 10 × 10 board, then test whether every possible 4 × 1 ship would be hit.', 'info');
  render();
  return () => {};
}
