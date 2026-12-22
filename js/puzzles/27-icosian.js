import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 27,
  title: 'The Icosian Game',
  difficulty: 'Easier',
  strategies: ['Backtracking', 'Graph search', 'Invariants'],
  page: '38',
  source: { hint: '73', solution: '100' },
  par: '20-city cycle',
  tagline: 'Hamilton’s 19th-century board game: tour twenty dodecahedral cities and return home.',
  statement: 'A dodecahedron has twenty vertices joined by thirty edges. Find a circular route that passes through all twenty vertices exactly once before returning to the starting point — a Hamiltonian cycle.',
  icon: '<path d="M16 3l11 8-4 13H9L5 11z"/><path d="M16 3v8m0 0l8 4m-8-4l-8 4m0 0l4 10m12-10l-4 10m-8 0h12M9 21l7-6 7 6"/>',
  hints: [
    'Keep in mind that your path does not need to traverse every edge; it just needs to visit all the vertices. You may use backtracking here, but prepare to be lucky or very patient.',
    'The graph is the dodecahedral graph: an outer 10-cycle, an inner 10-star, and ten spokes joining them. Start on the outer ring and keep track of vertices that would be left stranded.',
    'One working cycle is 1 → 2 → 3 → 4 → 5 → 6 → 16 → 14 → 12 → 20 → 18 → 8 → 7 → 17 → 15 → 13 → 11 → 19 → 9 → 10 → back to 1.',
  ],
  solution: {
    answer: 'Yes — a Hamiltonian cycle exists (in fact there are many).',
    steps: [
      'Number the outer ring 1–10 clockwise and the inner star 11–20 directly beneath them; each outer vertex is joined to the next on the ring, to its inner partner, and each inner vertex is joined to the inner vertex two steps around.',
      'Follow the route 1, 2, 3, 4, 5, 6, 16, 14, 12, 20, 18, 8, 7, 17, 15, 13, 11, 19, 9, 10.',
      'Every consecutive pair is joined by an edge, and vertex 10 is joined back to vertex 1 — all twenty cities visited exactly once.',
    ],
    why: 'Finding a Hamiltonian cycle is a classic backtracking search: extend a path through an unused neighbour, and retreat as soon as a move strands part of the graph. Hamilton turned this particular graph into a game. Unlike the puzzle of tracing every edge once (Euler), here only the vertices matter — each city is visited once and the route closes. No polynomial-time algorithm is known for deciding whether a general graph has a Hamiltonian cycle; the Icosian Game is a small, friendly instance.',
  },
};

const N = 10;
export const ICOSIAN_VERTICES = [
  ...Array.from({ length: N }, (_, i) => `u${i}`),
  ...Array.from({ length: N }, (_, i) => `v${i}`),
];
export const ICOSIAN_EDGES = (() => {
  const edges = new Set();
  const add = (a, b) => edges.add(a < b ? `${a}|${b}` : `${b}|${a}`);
  for (let i = 0; i < N; i++) {
    add(`u${i}`, `u${(i + 1) % N}`);
    add(`v${i}`, `v${(i + 2) % N}`);
    add(`u${i}`, `v${i}`);
  }
  return [...edges];
})();
const EDGE_SET = new Set(ICOSIAN_EDGES);
export const hasIcosianEdge = (a, b) => EDGE_SET.has(a < b ? `${a}|${b}` : `${b}|${a}`);
export const vertexLabel = (v) => (v[0] === 'u' ? Number(v.slice(1)) + 1 : Number(v.slice(1)) + 11);

export const HAMILTONIAN_CYCLE = ['u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'v5', 'v3', 'v1', 'v9', 'v7', 'u7', 'u6', 'v6', 'v4', 'v2', 'v0', 'v8', 'u8', 'u9'];

export function isIcosianCycle(seq) {
  if (!Array.isArray(seq) || seq.length !== ICOSIAN_VERTICES.length) return false;
  if (new Set(seq).size !== ICOSIAN_VERTICES.length) return false;
  if (!seq.every((v) => ICOSIAN_VERTICES.includes(v))) return false;
  for (let i = 0; i < seq.length; i++) {
    if (!hasIcosianEdge(seq[i], seq[(i + 1) % seq.length])) return false;
  }
  return true;
}

export function mount(root, api) {
  let path = [];
  let finished = false;
  const wrap = h('div', { class: 'icosian-wrap' });
  const controls = h('div', { class: 'controls' });
  const legend = h('div', { class: 'icosian-legend' });

  const SIZE = 460, CX = 230, CY = 232;
  const POS = {};
  for (let i = 0; i < N; i++) {
    const a = (-90 + i * 36) * Math.PI / 180;
    POS[`u${i}`] = { x: CX + 194 * Math.cos(a), y: CY + 194 * Math.sin(a) };
    POS[`v${i}`] = { x: CX + 108 * Math.cos(a), y: CY + 108 * Math.sin(a) };
  }

  function stats() {
    api.setStats([
      { label: 'Cities visited', value: `${path.length}/20` },
      { label: 'Start', value: path.length ? vertexLabel(path[0]) : '—' },
    ]);
  }

  function attempt(v) {
    if (finished) return;
    if (path.length === 0) {
      path = [v];
      api.setStatus(`Starting at city ${vertexLabel(v)}. Now walk along an edge to an unvisited city.`, 'info');
      render();
      return;
    }
    if (path.length === ICOSIAN_VERTICES.length) {
      api.setStatus('All twenty cities are already used. Undo or restart to adjust the ending.', 'warn');
      return;
    }
    if (path.includes(v)) {
      api.setStatus(`City ${vertexLabel(v)} is already on your route — no revisiting.`, 'warn');
      return;
    }
    const last = path[path.length - 1];
    if (!hasIcosianEdge(last, v)) {
      api.setStatus(`There is no edge from ${vertexLabel(last)} to ${vertexLabel(v)}. Follow the lines.`, 'warn');
      return;
    }
    path.push(v);
    if (path.length === ICOSIAN_VERTICES.length) {
      if (hasIcosianEdge(v, path[0])) {
        finished = true;
        render();
        api.win({ detail: `Hamiltonian cycle found: all 20 cities, each once, closing from ${vertexLabel(v)} back to ${vertexLabel(path[0])}.` });
        return;
      }
      api.fail('not closed');
      api.setStatus(`All twenty cities are visited, but city ${vertexLabel(v)} is not joined to your start (${vertexLabel(path[0])}). Undo and choose a different ending.`, 'bad');
      render();
      return;
    }
    api.setStatus(`City ${vertexLabel(v)} added (${path.length}/20). Continue to a neighbour of ${vertexLabel(v)}.`, 'good');
    render();
  }

  function undo() {
    if (finished || !path.length) return;
    const removed = path.pop();
    api.setStatus(`Removed city ${vertexLabel(removed)}.`, 'info');
    render();
  }

  function reset() {
    path = [];
    finished = false;
    api.setStatus('Click any city to start, then click adjacent cities to walk a cycle through all twenty.', 'info');
    render();
  }

  function render() {
    clear(wrap);
    const svg = svgBoard(`0 0 ${SIZE} ${SIZE}`, { role: 'group', 'aria-label': 'Dodecahedral graph of the Icosian Game' });
    for (const e of ICOSIAN_EDGES) {
      const [a, b] = e.split('|');
      svg.append(s('line', { x1: POS[a].x, y1: POS[a].y, x2: POS[b].x, y2: POS[b].y, stroke: 'var(--line)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    }
    for (let i = 0; i < path.length - 1; i++) {
      const a = POS[path[i]], b = POS[path[i + 1]];
      svg.append(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'var(--accent)', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    }
    if (finished) {
      const a = POS[path[path.length - 1]], b = POS[path[0]];
      svg.append(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'var(--green)', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    }
    for (const v of ICOSIAN_VERTICES) {
      const { x, y } = POS[v];
      const idx = path.indexOf(v);
      const visited = idx >= 0;
      const isLast = path.length && path[path.length - 1] === v;
      const isStart = path.length && path[0] === v;
      const g = s('g', { class: 'cx icosian-node', role: 'button', tabindex: '0', 'aria-label': `City ${vertexLabel(v)}${visited ? `, visited at step ${idx + 1}` : ''}` });
      g.append(
        s('circle', { cx: x, cy: y, r: 16, fill: isLast ? 'var(--accent)' : visited ? (isStart ? 'var(--teal)' : 'var(--gold-soft)') : 'var(--card)', stroke: visited ? (isStart ? 'var(--teal)' : 'var(--accent)') : 'var(--ink-3)', 'stroke-width': visited ? 3 : 1.8 }),
        s('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: isLast ? '#fff' : 'var(--ink)' }, String(vertexLabel(v))),
      );
      press(g, () => attempt(v), `City ${vertexLabel(v)}`);
      svg.append(g);
    }
    wrap.append(svg);

    clear(legend);
    legend.append(
      h('span', {}, `Path: ${path.length ? path.map(vertexLabel).join(' → ') : '—'}`),
      path.length ? h('span', { class: 'pill' }, `${path.length}/20 visited`) : null,
    );

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !path.length, onClick: undo }, 'Undo last'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Restart'),
    );
    stats();
  }

  root.append(wrap, legend, controls);
  render();
  api.setStatus('Click any city to start; then click adjacent cities to make a cycle through all twenty.', 'info');
  return () => {};
}
