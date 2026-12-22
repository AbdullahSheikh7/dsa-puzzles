import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 20,
  title: 'Maximum Sum Descent',
  difficulty: 'Easier',
  strategies: ['Dynamic programming', 'Optimal substructure'],
  page: '36',
  source: { hint: '73', solution: '95' },
  par: 'Sum 22',
  tagline: 'Build a greedy descent down a number triangle — then discover why local greed can fail.',
  statement: 'Some positive integers are arranged in a triangle: row 1 is 2; row 2 is 5, 4; row 3 is 3, 4, 7; row 4 is 1, 6, 9, 6. Find a descent from the apex to the base, stepping to an adjacent number on each level, with the largest possible sum.',
  icon: '<path d="M16 4l12 24H4z"/><path d="M16 4v24M10 16h12"/>',
  hints: [
    'Use the dynamic programming strategy.',
    'A greedy choice from the top fails: the largest child of 2 is 5, but the best descent starts 2 → 4 → 7 → 9. Work backwards from the base, keeping the best sum obtainable below each number.',
    'Bottom-up, the best sums are: base 1, 6, 9, 6; above them 3+6=9, 4+9=13, 7+9=16; then 5+13=18, 4+16=20; top 2+20=22. The path is 2 → 4 → 7 → 9.',
  ],
  solution: {
    answer: 'The maximum descent sum is 22: 2 → 4 → 7 → 9.',
    steps: [
      'For each number, compute the best sum reachable from it down to the base. The base numbers already carry 1, 6, 9, 6.',
      'One row up: 3 + max(1, 6) = 9; 4 + max(6, 9) = 13; 7 + max(9, 6) = 16.',
      'Next row up: 5 + max(9, 13) = 18; 4 + max(13, 16) = 20.',
      'Apex: 2 + max(18, 20) = 22, choosing 4, then 7, then 9.',
    ],
    why: 'Dynamic programming works because the best path from any number uses the best path from one of its two children. Filling those best sums bottom-up takes O(n²) additions for an n-row triangle and avoids enumerating all 2ⁿ⁻¹ descents. Notice that choosing the larger number at each step greedily would start 2 → 5 and top out at 20.',
  },
};

export const TRIANGLE = [[2], [5, 4], [3, 4, 7], [1, 6, 9, 6]];

/** Returns { max, path } where path is a list of [row, col] from apex to base. */
export function maxDescent(triangle = TRIANGLE) {
  const rows = triangle.length;
  const best = triangle.map((row) => row.map(() => 0));
  const takeRight = triangle.map((row) => row.map(() => false));
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = 0; c < triangle[r].length; c++) {
      if (r === rows - 1) best[r][c] = triangle[r][c];
      else {
        const left = triangle[r][c] + best[r + 1][c];
        const right = triangle[r][c] + best[r + 1][c + 1];
        best[r][c] = Math.max(left, right);
        takeRight[r][c] = right > left;
      }
    }
  }
  const path = [];
  let c = 0;
  for (let r = 0; r < rows; r++) {
    path.push([r, c]);
    if (r < rows - 1 && takeRight[r][c]) c += 1;
  }
  return { max: best[0][0], path };
}

export function pathSum(triangle, path) {
  return path.reduce((sum, [r, c]) => sum + triangle[r][c], 0);
}

export function mount(root, api) {
  const target = maxDescent(TRIANGLE);
  let path = [];
  let finished = false;
  const boardHost = h('div', { class: 'descent-board' });
  const readout = h('div', { class: 'descent-readout' });
  const controls = h('div', { class: 'controls' });

  const rows = TRIANGLE.length;
  const W = 500, H = 390;
  const coords = TRIANGLE.map((row, r) => row.map((_, c) => ({
    x: 250 + (c - r / 2) * 96,
    y: 54 + r * 92,
  })));

  function sum() { return pathSum(TRIANGLE, path); }

  function attempt(r, c) {
    if (finished) return;
    if (!path.length) {
      if (r !== 0 || c !== 0) {
        api.setStatus('Start at the apex (2).', 'warn');
        return;
      }
      path.push([r, c]);
      api.setStatus('Apex chosen. Now step down to an adjacent child on the next row.', 'info');
      render();
      return;
    }
    const [lr, lc] = path[path.length - 1];
    const atBase = lr === rows - 1;
    if (atBase) {
      api.setStatus('You’re on the base — undo a step to try another descent.', 'warn');
      return;
    }
    if (r === lr + 1 && (c === lc || c === lc + 1)) {
      path.push([r, c]);
      if (r === rows - 1) {
        const total = sum();
        if (total === target.max) {
          finished = true;
          render();
          api.win({ detail: `Descent ${path.map(([rr, cc]) => TRIANGLE[rr][cc]).join(' → ')} totals ${total} — the maximum.` });
          return;
        }
        api.fail('suboptimal descent');
        api.setStatus(`That descent totals ${total}. The maximum is ${target.max} — undo and look for a heavier route.`, 'bad');
        render();
        return;
      }
      api.setStatus(`Path sum so far: ${sum()}. Keep descending.`, 'good');
      render();
      return;
    }
    api.setStatus('From the last number you can only move to one of the two numbers directly below it.', 'warn');
  }

  function undo() {
    if (finished || !path.length) return;
    path.pop();
    api.setStatus(path.length ? 'Step undone. Choose a different child.' : 'Cleared. Start again at the apex.', 'info');
    render();
  }

  function reset() {
    path = [];
    finished = false;
    api.setStatus('Start at the apex (2).', 'info');
    render();
  }

  function stats() {
    api.setStats([
      { label: 'Path sum', value: path.length ? sum() : 0, tone: path.length && path[path.length - 1][0] === rows - 1 ? (sum() === target.max ? 'good' : 'warn') : '' },
      { label: 'Depth', value: `${path.length}/${rows}` },
    ]);
  }

  function renderBoard() {
    clear(boardHost);
    const onPath = new Set(path.map(([r, c]) => `${r}:${c}`));
    const svg = svgBoard(`0 0 ${W} ${H}`);
    // edges
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c <= r; c++) {
        for (const dc of [0, 1]) {
          const a = coords[r][c], b = coords[r + 1][c + dc];
          const used = path.some(([pr, pc], i) => i < path.length - 1 && pr === r && pc === c && path[i + 1][0] === r + 1 && path[i + 1][1] === c + dc);
          svg.append(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: used ? 'var(--accent)' : 'var(--line)', 'stroke-width': used ? 4 : 2, 'stroke-linecap': 'round' }));
        }
      }
    }
    // nodes
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= r; c++) {
        const { x, y } = coords[r][c];
        const isOn = onPath.has(`${r}:${c}`);
        const isLast = path.length && path[path.length - 1][0] === r && path[path.length - 1][1] === c;
        const g = s('g', { class: 'cx descent-node' + (isOn ? ' on' : '') + (isLast ? ' last' : ''), role: 'button', tabindex: '0', 'aria-label': `Row ${r + 1}, number ${TRIANGLE[r][c]}${isOn ? ', on your path' : ''}` });
        g.append(
          s('circle', { cx: x, cy: y, r: 27, fill: isLast ? 'var(--accent)' : isOn ? 'var(--gold-soft)' : 'var(--card)', stroke: isOn ? 'var(--accent)' : 'var(--line)', 'stroke-width': isOn ? 3 : 2 }),
          s('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: isLast ? '#fff' : 'var(--ink)' }, String(TRIANGLE[r][c])),
        );
        press(g, () => attempt(r, c));
        svg.append(g);
      }
    }
    boardHost.append(svg);
  }

  function render() {
    renderBoard();
    clear(readout);
    readout.append(
      h('span', { class: 'descent-sum' }, 'Path sum ', h('strong', {}, String(path.length ? sum() : '—'))),
      h('span', { class: 'descent-path' }, path.length ? path.map(([r, c]) => TRIANGLE[r][c]).join(' → ') : 'no path yet'),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !path.length, onClick: undo }, 'Undo step'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Restart'),
    );
    stats();
  }

  root.append(boardHost, readout, controls);
  render();
  api.setStatus('Start at the apex (2), then step to an adjacent number on the row below until you reach the base.', 'info');
  return () => {};
}
