import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 133,
  title: 'The Game of Life',
  difficulty: 'Harder',
  strategies: ['Simulation', 'Spatial patterns', 'Discovery'],
  page: '65',
  source: { hint: '80', solution: '214' },
  par: '4 · 3 · 5 live cells',
  tagline: 'Conway’s universe in a box: build a still life, a blinker, and a glider from scratch.',
  statement: 'Cells on an infinite square grid are live or dead. At each generation every cell counts its eight neighbours and updates simultaneously: a live cell with fewer than two live neighbours dies of underpopulation; a live cell with more than three dies of overcrowding; a live cell with two or three lives on; a dead cell with exactly three live neighbours becomes alive. Find the smallest initial live-cell configurations that produce (a) a still life (never changes), (b) an oscillator (period 2), and (c) a spaceship (a pattern that translates itself).',
  icon: '<rect x="4" y="4" width="10" height="10" rx="2" fill="currentColor"/><rect x="18" y="4" width="10" height="10" rx="2"/><rect x="11" y="11" width="10" height="10" rx="2"/><rect x="18" y="18" width="10" height="10" rx="2" fill="currentColor"/>',
  hints: [
    'The minimum numbers of live cells for still lifes, oscillators, and spaceships are 4, 3, and 5, respectively.',
    'Think of the smallest named patterns: a 2 × 2 block of live cells stays put; three cells in a row flip to three in a column and back (a blinker); five cells in the familiar glider shape walk diagonally across the board every four generations.',
    'Still life: a 2×2 block (or the 4-cell “tub”). Oscillator: three collinear cells (blinker, period 2). Spaceship: the 5-cell glider — for example cells (0,1), (1,2), (2,0), (2,1), (2,2) in a 3×3 box; after four steps it is the same shape shifted by (+1,+1).',
  ],
  solution: {
    answer: 'The minimum sizes are 4 live cells for a still life (the block or tub), 3 for an oscillator (the blinker), and 5 for a spaceship (the glider).',
    steps: [
      'Still life with four cells: a 2 × 2 block. Each live cell has exactly three live neighbours, so all survive; every dead neighbour has at most two live neighbours, so none is born. The configuration is unchanged. (The four-cell “tub” works too.) Fewer than four live cells cannot be stable: with one or two cells all die, and with three a live cell can have at most two neighbours while some dead cell adjacent to all three would be born, changing the set.',
      'Oscillator with three cells: three live cells in a horizontal row. Each has one live neighbour and dies, while the two cells directly above and below the middle cell each have three live neighbours and are born. The result is a vertical three-cell column; the next step returns to the horizontal row. That is period 2. No one- or two-cell pattern can oscillate.',
      'Spaceship with five cells: the glider, for example live cells at (0,1), (1,2), (2,0), (2,1), (2,2). Simulating generations gives a 5-cell shape at each step; after four generations the configuration equals the original translated by one cell down and one cell right. No smaller pattern can move: with at most four cells a pattern either dies or stabilises quickly.',
      'The cabinet checks each discovery from the live cells and their simulated evolution, so any valid block/tub, blinker, and five-cell glider is accepted.',
    ],
    why: 'The Game of Life is a cellular automaton: a local rule applied simultaneously everywhere. Small patterns are best found by analysing local neighbour counts. A still life needs every live cell to have exactly 2 or 3 live neighbours and every boundary dead cell to avoid exactly 3; the minimal stable dense configuration is the 2 × 2 block. An oscillator needs a shape that alternates between two distinct configurations; three collinear cells give the minimal flip. A spaceship must recreate itself away from its origin; the glider achieves this in four generations, moving one step diagonally. Conway’s rules make these the smallest examples of each behaviour.',
  },
};

/** Cells are strings "r,c" in a Set; coordinates are integers on an infinite grid. */
export function lifeKey(r, c) { return `${r},${c}`; }

export function parseLifeKey(key) {
  const [r, c] = key.split(',').map(Number);
  return [r, c];
}

export function stepLife(live) {
  const src = live instanceof Set ? live : new Set(live);
  const counts = new Map();
  for (const key of src) {
    const [r, c] = parseLifeKey(key);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nk = lifeKey(r + dr, c + dc);
        counts.set(nk, (counts.get(nk) || 0) + 1);
      }
    }
  }
  const next = new Set();
  for (const [key, n] of counts) {
    if (src.has(key)) {
      if (n === 2 || n === 3) next.add(key);
    } else if (n === 3) {
      next.add(key);
    }
  }
  return next;
}

export function sameLife(a, b) {
  if (a.size !== b.size) return false;
  for (const k of a) if (!b.has(k)) return false;
  return true;
}

export function translateLife(live, dr, dc) {
  const out = new Set();
  for (const key of live) {
    const [r, c] = parseLifeKey(key);
    out.add(lifeKey(r + dr, c + dc));
  }
  return out;
}

/** If b is a translation of a by a nonzero vector, return { dr, dc }; else null. */
export function lifeTranslation(a, b) {
  if (!a.size || a.size !== b.size) return null;
  const [ar, ac] = parseLifeKey(a.values().next().value);
  for (const key of b) {
    const [br, bc] = parseLifeKey(key);
    const dr = br - ar, dc = bc - ac;
    if (dr === 0 && dc === 0) continue;
    if (sameLife(translateLife(a, dr, dc), b)) return { dr, dc };
  }
  return null;
}

export function isStillLifeMin(live) {
  return live.size === 4 && sameLife(stepLife(live), live);
}

export function isBlinkerState(live) {
  if (live.size !== 3) return false;
  const n1 = stepLife(live);
  if (n1.size !== 3 || sameLife(n1, live)) return false;
  return sameLife(stepLife(n1), live);
}

export function isGliderState(live) {
  if (live.size !== 5) return false;
  let cur = live;
  for (let g = 1; g <= 4; g++) {
    cur = stepLife(cur);
    if (cur.size !== 5) return false;
    const tr = lifeTranslation(live, cur);
    if (tr) return true;
  }
  return false;
}

export const GRID = 14;
export const ORIGIN = 5;

const MINI_PATTERNS = {
  still: { rows: 2, cols: 2, live: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  blinker: { rows: 3, cols: 3, live: [[1, 0], [1, 1], [1, 2]] },
  glider: { rows: 3, cols: 3, live: [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]] },
};

export function mount(root, api) {
  let timeline = [new Set()];
  let timer = null;
  let finished = false;
  let found = { still: false, blinker: false, glider: false };

  const boardHost = h('div', { class: 'life-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const cardsHost = h('div', { class: 'life-cards' });

  function current() { return timeline[timeline.length - 1]; }
  function generation() { return timeline.length - 1; }
  function stop() { if (timer != null) { clearInterval(timer); timer = null; } }

  function stats() {
    api.setStats([
      { label: 'Generation', value: generation() },
      { label: 'Live cells', value: current().size },
      { label: 'Discoveries', value: `${Object.values(found).filter(Boolean).length}/3` },
    ]);
  }

  function discover() {
    let changed = false;
    if (!found.still && isStillLifeMin(current())) { found.still = true; changed = true; }
    if (!found.blinker) {
      for (let i = 2; i < timeline.length; i++) {
        if (isBlinkerState(timeline[i - 2]) && sameLife(timeline[i], timeline[i - 2]) && sameLife(stepLife(timeline[i - 2]), timeline[i - 1])) {
          found.blinker = true; changed = true; break;
        }
      }
    }
    if (!found.glider) {
      for (let i = 0; i < timeline.length; i++) {
        if (timeline[i].size !== 5) continue;
        let cur = timeline[i];
        for (let g = 1; g <= 4; g++) {
          cur = stepLife(cur);
          if (cur.size !== 5) break;
          if (lifeTranslation(timeline[i], cur)) { found.glider = true; changed = true; break; }
        }
        if (found.glider) break;
      }
    }
    if (changed) {
      const count = Object.values(found).filter(Boolean).length;
      if (!finished && count === 3) {
        finished = true;
        stop();
        api.win({
          detail: 'All three minimal Life patterns discovered: a 4-cell still life, a 3-cell blinker, and a 5-cell glider.',
        });
      } else if (!finished) {
        api.toast(`Discovery ${count}/3 recorded`, 'good');
      }
    }
  }

  function afterStateChange(status) {
    discover();
    if (status) api.setStatus(status, 'info');
    render();
  }

  function toggleCell(r, c) {
    if (finished) return;
    stop();
    const live = new Set(current());
    const key = lifeKey(r, c);
    if (live.has(key)) live.delete(key); else live.add(key);
    timeline = [live];
    afterStateChange(`Toggled cell (row ${r + 1}, col ${c + 1}). Paint the still life (4), blinker (3), or glider (5), then press Step.`);
  }

  function clearBoard() {
    if (finished) return;
    stop();
    timeline = [new Set()];
    afterStateChange('Board cleared. Paint live cells to build a pattern.');
  }

  function step() {
    if (finished) return;
    const next = stepLife(current());
    if (sameLife(next, current())) {
      afterStateChange('The pattern is unchanged — that is a still life if it has exactly 4 live cells.');
      return;
    }
    timeline.push(next);
    if (timeline.length > 80) timeline.shift();
    afterStateChange(`Generation ${generation()}: ${current().size} live cell${current().size === 1 ? '' : 's'}.`);
  }

  function togglePlay() {
    if (finished) return;
    if (timer != null) {
      stop();
      api.setStatus('Simulation paused.', 'info');
      render();
      return;
    }
    timer = setInterval(() => {
      if (finished) { stop(); return; }
      const next = stepLife(current());
      timeline.push(next);
      if (timeline.length > 80) timeline.shift();
      discover();
      render();
      if (finished) stop();
    }, api.reducedMotion ? 500 : 230);
    api.setStatus('Running the Game of Life…', 'info');
    render();
  }

  function undo() {
    if (finished) return;
    if (timeline.length <= 1) {
      api.setStatus('Nothing to undo — paint or step first.', 'info');
      return;
    }
    stop();
    timeline.pop();
    api.setStatus('Went back one generation.', 'info');
    render();
  }

  function renderCards() {
    clear(cardsHost);
    const defs = [
      ['still', 'Still life', '4 cells · block or tub'],
      ['blinker', 'Oscillator', '3 cells · blinker'],
      ['glider', 'Spaceship', '5 cells · glider'],
    ];
    defs.forEach(([key, title, sub]) => {
      const mini = MINI_PATTERNS[key];
      const miniGrid = h('div', { class: 'life-mini', style: { gridTemplateColumns: `repeat(${mini.cols}, 1fr)` } });
      const live = new Set(mini.live.map(([r, c]) => `${r},${c}`));
      for (let r = 0; r < mini.rows; r++) for (let c = 0; c < mini.cols; c++) {
        miniGrid.append(h('span', { class: live.has(`${r},${c}`) ? 'on' : '' }));
      }
      cardsHost.append(h('div', { class: `life-card${found[key] ? ' found' : ''}` },
        miniGrid,
        h('div', {}, h('strong', {}, title), h('small', {}, sub), h('span', { class: 'pill' }, found[key] ? 'Found ✓' : 'Not yet')),
      ));
    });
  }

  function render() {
    clear(boardHost);
    const grid = h('div', { class: 'life-grid', role: 'group', 'aria-label': 'Game of Life grid, 14 by 14' });
    const live = current();
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const on = live.has(lifeKey(r - 0, c - 0));
        grid.append(h('button', {
          type: 'button',
          class: `life-cell${on ? ' alive' : ''}`,
          disabled: finished,
          'aria-pressed': String(on),
          'aria-label': `Row ${r + 1}, column ${c + 1}, ${on ? 'alive' : 'dead'}`,
          onClick: () => toggleCell(r, c),
        }));
      }
    }
    boardHost.append(grid);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: step }, 'Step'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: togglePlay }, timer != null ? 'Pause' : 'Play'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || timeline.length <= 1, onClick: undo }, 'Undo step'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: clearBoard }, 'Clear'),
    );
    note.textContent = finished
      ? 'All three minimal Life patterns discovered.'
      : `Paint cells, then Step or Play. The board is an infinite-grid simulation cropped to 14×14; keep patterns near the centre so they have room. Discoveries: ${Object.values(found).filter(Boolean).length}/3.`;
    renderCards();
    stats();
  }

  root.append(cardsHost, boardHost, note, controls);
  api.setStatus('Paint live cells and discover the smallest still life (4 cells), oscillator (3), and spaceship (5).', 'info');
  render();
  return () => stop();
}
