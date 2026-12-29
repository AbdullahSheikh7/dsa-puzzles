import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 78,
  title: 'Straight Tromino Tiling',
  difficulty: 'Medium',
  strategies: ['Divide-and-conquer', 'Constructive tiling', 'Decrease-by-three'],
  page: '51',
  source: { hint: '76', solution: '147' },
  par: 'one monomino + straight trominoes',
  tagline: 'Peel off strips of width three until a 4×4 or 5×5 corner shows the way.',
  statement: 'A straight tromino is a 3 × 1 tile. Tiling an n × n board is trivial when n is divisible by 3. Is it true that for every n > 3 not divisible by 3, one can tile an n × n square with straight trominoes and a single 1 × 1 monomino? Explain how.',
  icon: '<rect x="4" y="5" width="24" height="22" rx="2"/><path d="M12 5v22M20 5v22M4 12h24M4 20h24" opacity=".35"/><rect x="4.5" y="5.5" width="15" height="6" fill="currentColor" opacity=".25"/><rect x="20.5" y="13" width="7" height="14" fill="currentColor" opacity=".2"/>',
  hints: [
    'The answer is yes. Reduce a large board to a small base case by slicing off strips whose width is a multiple of three.',
    'If n = 4 + 3k, split the board into a 4 × 4 corner, a 4 × 3k strip, and a 3k × n strip. The two strips tile trivially because one side is divisible by 3; the 4 × 4 corner needs one monomino.',
    'If n = 5 + 3k, use a 5 × 5 base for the monomino and tile the remaining 5 × 3k and 3k × n strips with straight trominoes. In the 4 × 4 base put the monomino in a corner; in the 5 × 5 base it goes in the centre, and the rest fills with 3 × 1 bars.',
  ],
  solution: {
    answer: 'Yes. For n = 4 + 3k, combine a tilted 4 × 4 base with strips of width 3k; for n = 5 + 3k, use a 5 × 5 base plus width-3k strips. The base contains one monomino and the rest tiles by straight trominoes.',
    steps: [
      'Write n = 4 + 3k when n ≡ 1 (mod 3), or n = 5 + 3k when n ≡ 2 (mod 3). Since n > 3, k ≥ 0.',
      'For n = 4 + 3k, partition the n × n board into a 4 × 4 upper-left corner, a 4 × 3k rectangle to its right, and a 3k × n rectangle below. Every rectangle with a side divisible by 3 is tiled by horizontal or vertical straight trominoes.',
      'The 4 × 4 corner has 16 cells, so one monomino leaves 15 = 5·3 cells; place the monomino in a corner and tile the remainder with five straight trominoes.',
      'For n = 5 + 3k, use a 5 × 5 base, a 5 × 3k rectangle, and a 3k × n rectangle. The 5 × 5 base has 25 cells; with the monomino at its centre, 24 = 8·3 cells remain and can be tiled with eight straight trominoes. (A corner monomino does not work here; the 3-colouring argument forces it to the centre of the 5 × 5 base.)',
      'Hence every n > 3 with n not divisible by 3 admits such a tiling, and n divisible by 3 needs no monomino at all.',
    ],
    why: 'This is decrease-by-three combined with divide-and-conquer: strips of width 3k are trivially tileable, so all the difficulty is pushed into fixed 4 × 4 or 5 × 5 base boards. The same construction is the constructive half of a tiling theorem; a 3-colouring of the board by diagonals shows a monomino is necessary when n is not divisible by 3, and the bases show one monomino is also sufficient.',
  },
};

export function tileCells(tile) {
  if (tile.type === 'mono') return [[tile.r, tile.c]];
  if (tile.type === 'h') return [[tile.r, tile.c], [tile.r, tile.c + 1], [tile.r, tile.c + 2]];
  if (tile.type === 'v') return [[tile.r, tile.c], [tile.r + 1, tile.c], [tile.r + 2, tile.c]];
  return [];
}

export function isValidTiling(n, tiles) {
  const covered = new Set();
  let monos = 0;
  for (const tile of tiles) {
    if (!['mono', 'h', 'v'].includes(tile.type)) return false;
    const cells = tileCells(tile);
    if (cells.length !== (tile.type === 'mono' ? 1 : 3)) return false;
    if (tile.type === 'mono') monos += 1;
    for (const [r, c] of cells) {
      if (r < 0 || r >= n || c < 0 || c >= n) return false;
      const key = `${r},${c}`;
      if (covered.has(key)) return false;
      covered.add(key);
    }
  }
  return monos === 1 && covered.size === n * n;
}

// Base tilings for 4×4 (monomino in a corner) and 5×5 (monomino at the centre).
const BASE4 = [
  { type: 'mono', r: 0, c: 0 },
  { type: 'h', r: 0, c: 1 }, { type: 'h', r: 1, c: 0 }, { type: 'v', r: 1, c: 3 },
  { type: 'h', r: 2, c: 0 }, { type: 'h', r: 3, c: 0 },
];
const BASE5 = [
  { type: 'mono', r: 2, c: 2 },
  { type: 'h', r: 0, c: 0 }, { type: 'v', r: 0, c: 3 }, { type: 'v', r: 0, c: 4 },
  { type: 'h', r: 1, c: 0 }, { type: 'v', r: 2, c: 0 }, { type: 'v', r: 2, c: 1 },
  { type: 'h', r: 3, c: 2 }, { type: 'h', r: 4, c: 2 },
];

/** Book construction: base block (4×4 or 5×5) plus width-3 strips. */
export function tileBoard(n) {
  if (!Number.isInteger(n) || n <= 3 || n % 3 === 0) return null;
  const base = n % 3 === 1 ? 4 : 5;
  const tiles = (base === 4 ? BASE4 : BASE5).map((t) => ({ ...t }));
  // Top-right strip: base rows × (n − base) columns, laid horizontally.
  for (let r = 0; r < base; r++) {
    for (let c = base; c + 2 < n; c += 3) tiles.push({ type: 'h', r, c });
  }
  // Bottom strip: (n − base) rows × n columns, laid vertically.
  for (let c = 0; c < n; c++) {
    for (let r = base; r + 2 < n; r += 3) tiles.push({ type: 'v', r, c });
  }
  return tiles;
}

export function mount(root, api) {
  let n = 4;
  let tiles = [];
  let tool = 'mono';
  let finished = false;
  let history = [];

  const sizeHost = h('div', { class: 'tromino-sizes' });
  const toolHost = h('div', { class: 'seg tromino-tools', role: 'group', 'aria-label': 'Tile tool' });
  const boardHost = h('div', { class: 'tromino-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    tiles = [];
    tool = 'mono';
    history = [];
    api.setStatus(`n = ${n}. Place the single monomino, then tile every remaining cell with 3 × 1 bars.`, 'info');
    render();
  }

  function coveredSet(list = tiles) {
    const set = new Set();
    list.forEach((t) => tileCells(t).forEach(([r, c]) => set.add(`${r},${c}`)));
    return set;
  }

  function place(r, c) {
    if (finished) return;
    const occupied = coveredSet();
    const cells = tileCells({ type: tool, r, c });
    if (cells.some(([rr, cc]) => rr < 0 || rr >= n || cc < 0 || cc >= n)) {
      api.setStatus('That tile would hang off the board. Pick a different anchor cell.', 'warn');
      return;
    }
    if (cells.some(([rr, cc]) => occupied.has(`${rr},${cc}`))) {
      api.setStatus('Those cells are already covered. Choose an empty anchor cell.', 'warn');
      return;
    }
    if (tool === 'mono' && tiles.some((t) => t.type === 'mono')) {
      api.setStatus('There can be only one monomino. Use a horizontal or vertical tromino tool.', 'warn');
      return;
    }
    history.push(tiles.map((t) => ({ ...t })));
    tiles.push({ type: tool, r, c });
    if (coveredSet().size === n * n) {
      if (isValidTiling(n, tiles)) {
        finished = true;
        render();
        api.win({
          moves: tiles.length,
          par: (n * n - 1) / 3 + 1,
          detail: `Tiled the ${n} × ${n} board with one monomino and ${(n * n - 1) / 3} straight trominoes.`,
        });
        return;
      }
      tiles.pop();
      history.pop();
      api.setStatus('That filled the board, but not with one monomino and straight trominoes only.', 'warn');
    } else {
      api.setStatus(`Placed a ${tool === 'mono' ? 'monomino' : tool === 'h' ? 'horizontal' : 'vertical' + ' tromino'}. Cells covered: ${coveredSet().size}/${n * n}.`, 'info');
    }
    render();
  }

  function autoTile() {
    if (finished) return;
    const solution = tileBoard(n);
    if (!solution) {
      api.setStatus('This size has no monomino tiling in the puzzle’s range.', 'warn');
      return;
    }
    tiles = solution.map((t) => ({ ...t }));
    history = [];
    finished = true;
    render();
    api.win({
      moves: tiles.length,
      par: (n * n - 1) / 3 + 1,
      detail: `Book construction for n = ${n}: one corner monomino plus ${(n * n - 1) / 3} straight trominoes, built from a 4×4 or 5×5 base and width-3k strips.`,
    });
  }

  function undo() {
    if (finished || !history.length) return;
    tiles = history.pop();
    api.setStatus('Last tile removed.', 'info');
    render();
  }

  function render() {
    clear(sizeHost);
    [4, 5, 7, 8].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `${size} × ${size}`)));

    clear(toolHost);
    [['mono', 'Monomino · 1×1'], ['h', 'Horizontal · 3×1'], ['v', 'Vertical · 1×3']].forEach(([value, label]) => toolHost.append(h('button', {
      type: 'button', 'aria-pressed': String(tool === value), disabled: finished,
      onClick: () => { tool = value; render(); },
    }, label)));

    const colors = new Map();
    const palette = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    tiles.forEach((t, i) => tileCells(t).forEach(([r, c]) => colors.set(`${r},${c}`, t.type === 'mono' ? 'mono' : palette[i % palette.length])));
    clear(boardHost);
    boardHost.style.setProperty('--n', String(n));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const tag = colors.get(`${r},${c}`);
        boardHost.append(h('button', {
          type: 'button',
          class: `tromino-cell${tag ? ` filled tone-${tag}` : ''}`,
          disabled: finished,
          'aria-label': `Row ${r + 1}, column ${c + 1}${tag ? ', covered' : ', empty'}`,
          onClick: () => place(r, c),
        }, tag === 'mono' ? '◆' : ''));
      }
    }
    const covered = coveredSet().size;
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo tile'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !tiles.length, onClick: () => { tiles = []; history = []; render(); } }, 'Clear board'),
      h('button', { type: 'button', class: 'btn', disabled: finished, onClick: autoTile }, 'Auto-tile (book construction)'),
    );
    note.textContent = finished
      ? `Tiling complete for n = ${n}: one monomino and ${(n * n - 1) / 3} trominoes.`
      : 'Click the anchor cell of a tile. A horizontal bar covers rightwards; a vertical bar covers downwards. There is exactly one monomino.';
    api.setStats([
      { label: 'Size', value: `${n} × ${n}` },
      { label: 'Covered', value: `${covered} / ${n * n}` },
      { label: 'Tiles', value: tiles.length },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Tromino workbench'), h('strong', {}, 'One monomino, all the rest 3 × 1 bars')),
    sizeHost, toolHost, boardHost, controls, note,
  );
  render();
  return () => {};
}
