import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 34,
  title: 'Coins on a Star',
  difficulty: 'Easier',
  strategies: ['Greedy strategy', 'Graph representation'],
  page: '40',
  source: { hint: '74', solution: '107' },
  par: '7 coins',
  tagline: 'Slide coins along the lines of an eight-pointed star — and find out how many can stay.',
  statement: 'Coins are placed at the points of an eight-pointed star one after another. To place a coin, put it on an unoccupied point and slide it along a line to another unoccupied point. Once positioned, a coin never moves again. What is the largest number of coins that can be placed?',
  icon: '<path d="M16 3l3.2 7.3L27 9l-4.2 6.8L29 20l-8 1.4L16 29l-3.2-7.6L3 20l6.2-4.2L5 9l7.8 1.3z"/>',
  hints: [
    'The puzzle can be solved by applying the greedy strategy or by using the “buttons and strings” method.',
    'Each move uses up a line: once both endpoints of a line hold coins, that line can never be used again. Try to end each new coin on the point from which you started the previous move.',
    'Seven is the maximum. Try: 6 → 1, 3 → 6, 8 → 3, 5 → 8, 2 → 5, 7 → 2, 4 → 7. One point is left, with no free neighbour to slide from.',
  ],
  solution: {
    answer: 'Seven coins — the largest possible.',
    steps: [
      'Slide the coins in this order: 6 → 1, 3 → 6, 8 → 3, 5 → 8, 2 → 5, 7 → 2, 4 → 7.',
      'Each move starts on a free point and ends on a neighbouring free point along a line of the star; the start point becomes free again and the destination is occupied for good.',
      'Seven points are now occupied and only point 4 is free. An eighth coin would need a free point joined to it by a line, so the eighth coin cannot be placed.',
    ],
    why: 'The star is the graph {8/3}: eight vertices, each joined to two others, forming an eight-vertex cycle. A coin placement needs both endpoints of some edge to be free, so you can never fill every vertex — the last free point has no free neighbour. Hence at most 7 coins can ever be placed, and the greedy chain above achieves 7. The “buttons and strings” view unfolds the star into an ordinary 8-cycle, where the same bound is immediate.',
  },
};

export const STAR_EDGES = [[1, 4], [4, 7], [7, 2], [2, 5], [5, 8], [8, 3], [3, 6], [6, 1]];
export const STAR_POINTS = [1, 2, 3, 4, 5, 6, 7, 8];
export const GREEDY_SEQUENCE = [[6, 1], [3, 6], [8, 3], [5, 8], [2, 5], [7, 2], [4, 7]];

export const starNeighbors = (p) => STAR_EDGES.filter(([a, b]) => a === p || b === p).map(([a, b]) => (a === p ? b : a));
export const hasStarEdge = (a, b) => STAR_EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** All legal slides when `occupied` is a Set of occupied point numbers. The destination becomes occupied; the start stays free. */
export function legalStarMoves(occupied) {
  const moves = [];
  for (const [a, b] of STAR_EDGES) {
    if (!occupied.has(a) && !occupied.has(b)) {
      moves.push({ from: a, to: b }, { from: b, to: a });
    }
  }
  return moves;
}

export function maxStarCoins() {
  const seen = new Set([0]);
  const queue = [0];
  let best = 0;
  while (queue.length) {
    const mask = queue.shift();
    let size = 0;
    const occ = new Set();
    for (let i = 0; i < 8; i++) if (mask & (1 << i)) { size++; occ.add(i + 1); }
    best = Math.max(best, size);
    for (const m of legalStarMoves(occ)) {
      const next = mask | (1 << (m.to - 1));
      if (!seen.has(next)) { seen.add(next); queue.push(next); }
    }
  }
  return best;
}

export function mount(root, api) {
  let occupied = new Set();
  let start = null;
  let stuck = false;
  let finished = false;

  const wrap = h('div', { class: 'star-wrap' });
  const controls = h('div', { class: 'controls' });

  const SIZE = 420, C = 210, R = 152;
  const POS = {};
  for (const p of STAR_POINTS) {
    const deg = -67.5 + (p - 1) * 45;
    const a = deg * Math.PI / 180;
    POS[p] = { x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
  }

  function stats() {
    api.setStats([
      { label: 'Coins placed', value: `${occupied.size}/7` },
      { label: 'Free points', value: `${8 - occupied.size}` },
    ]);
  }

  function clickPoint(p) {
    if (finished || stuck) return;
    if (occupied.has(p)) {
      api.setStatus(`Point ${p} already holds a coin — coins never move again.`, 'warn');
      return;
    }
    if (start == null) {
      const target = starNeighbors(p).find((q) => !occupied.has(q));
      if (target == null) {
        api.setStatus(`Point ${p} has no free neighbour, so no coin can slide from here.`, 'warn');
        return;
      }
      start = p;
      api.setStatus(`A hand places a coin on point ${p}. Click an adjacent free point to slide it along a line.`, 'info');
      render();
      return;
    }
    if (start === p) {
      start = null;
      api.setStatus('Coin lifted back. Choose a starting point.', 'info');
      render();
      return;
    }
    if (!hasStarEdge(start, p)) {
      api.setStatus(`There is no line joining ${start} to ${p}. Pick a neighbour of ${start}.`, 'warn');
      return;
    }
    // Slide start → p: p becomes permanently occupied; start is free again.
    occupied.add(p);
    start = null;
    const moves = legalStarMoves(occupied);
    if (occupied.size === 7) {
      finished = true;
      api.setStatus('Seven coins are on the star and no legal move remains. That is the maximum!', 'good');
      render();
      api.win({ moves: 7, par: 7, detail: 'Seven coins placed — the maximum. One point remains free with no free neighbour to slide from.' });
      return;
    }
    if (moves.length === 0) {
      stuck = true;
      api.fail('stuck');
      api.setStatus(`No legal slide remains with only ${occupied.size} coins placed. The maximum is 7 — reset and try chaining destinations into new starts.`, 'bad');
      render();
      return;
    }
    api.setStatus(`Coin slid to point ${p}. ${occupied.size} placed. ${moves.length / 2} line${moves.length === 2 ? '' : 's'} still usable.`, 'good');
    render();
  }

  function reset() {
    occupied = new Set();
    start = null;
    stuck = false;
    finished = false;
    api.setStatus('Click any point to place a coin there, then click an adjacent free point to slide it along a line.', 'info');
    render();
  }

  function render() {
    clear(wrap);
    const svg = svgBoard(`0 0 ${SIZE} ${SIZE}`, { role: 'group', 'aria-label': 'Eight-pointed star with numbered points' });
    for (const [a, b] of STAR_EDGES) {
      svg.append(s('line', { x1: POS[a].x, y1: POS[a].y, x2: POS[b].x, y2: POS[b].y, stroke: 'var(--line)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    }
    const legalTargets = new Set(start == null ? [] : starNeighbors(start).filter((q) => !occupied.has(q)));
    for (const p of STAR_POINTS) {
      const { x, y } = POS[p];
      const isOcc = occupied.has(p);
      const isStart = start === p;
      const isTarget = legalTargets.has(p);
      const g = s('g', { class: 'cx star-node', role: 'button', tabindex: '0', 'aria-label': `Point ${p}${isOcc ? ', occupied by a coin' : ', free'}${isTarget ? ', legal destination' : ''}` });
      if (isStart) g.append(s('circle', { cx: x, cy: y, r: 31, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
      else if (isTarget) g.append(s('circle', { cx: x, cy: y, r: 31, fill: 'var(--teal-soft)', stroke: 'var(--teal)', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
      if (isStart) g.append(s('circle', { cx: x, cy: y - 4, r: 12, fill: 'var(--gold)', stroke: 'var(--gold)', 'stroke-width': 2 }));
      g.append(
        s('circle', { cx: x, cy: y, r: 21, fill: isOcc ? 'var(--gold-soft)' : 'var(--card)', stroke: isOcc ? 'var(--gold)' : 'var(--ink-3)', 'stroke-width': isOcc ? 4 : 2 }),
        s('circle', { cx: x, cy: y, r: isOcc ? 15 : 12, fill: 'none', stroke: isOcc ? 'var(--gold)' : 'transparent', 'stroke-width': 1, opacity: .7 }),
        s('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: 'var(--ink)' }, String(p)),
      );
      press(g, () => clickPoint(p), `Point ${p}`);
      svg.append(g);
    }
    wrap.append(svg);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset star'),
    );
    stats();
  }

  root.append(wrap, controls);
  render();
  api.setStatus('Click a free point to place a coin, then click an adjacent free point to slide it along a star line.', 'info');
  return () => {};
}
