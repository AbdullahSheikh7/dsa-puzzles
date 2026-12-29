import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 64,
  title: 'Creating Octagons',
  difficulty: 'Medium',
  strategies: ['Presorting', 'Divide-and-conquer', 'Computational geometry'],
  page: '47',
  source: { hint: '76', solution: '134' },
  par: '250 disjoint octagons',
  tagline: 'Presort by x, then cut off eight points at a time: separate strips can never intersect.',
  statement: 'There are 2000 points in the plane, no three of them on the same line. Construct 250 octagons whose vertices are these points. Each octagon must be simple (its boundary cannot cross itself), and no two octagons may share a point.',
  icon: '<path d="M10 4h12l5 5v14l-5 5H10l-5-5V9z"/><circle cx="10" cy="4" r="1.6" fill="currentColor"/><circle cx="22" cy="4" r="1.6" fill="currentColor"/><circle cx="27" cy="9" r="1.6" fill="currentColor"/><circle cx="27" cy="23" r="1.6" fill="currentColor"/><circle cx="22" cy="28" r="1.6" fill="currentColor"/><circle cx="10" cy="28" r="1.6" fill="currentColor"/><circle cx="5" cy="23" r="1.6" fill="currentColor"/><circle cx="5" cy="9" r="1.6" fill="currentColor"/>',
  hints: [
    'Solve the problem for one group of eight points first. What order of connecting them guarantees a simple octagon?',
    'Sort all points by x-coordinate. Take the first eight points as one group, the next eight as another, and so on. For each group, connect the points in order of angle around their centroid.',
    'Because each group lies in its own vertical strip, different octagons cannot intersect. With 2000 points, grouping in eights yields 2000 / 8 = 250 octagons. The lab uses 24 points so you can build three.',
  ],
  solution: {
    answer: 'Sort the points by x-coordinate and group consecutive points in eights. Connect each group in angular order around its centroid. Consecutive groups occupy disjoint vertical strips, so the 250 octagons are simple and pairwise disjoint.',
    steps: [
      'Sort the points by x-coordinate (break ties by y). Relabel them p₁, p₂, …, p₂₀₀₀ in that order.',
      'For each k = 0, 1, …, 249, take the block p₈ₖ₊₁, …, p₈ₖ₊₈.',
      'For one block, sort its eight points by polar angle around their centroid and join them in that cyclic order. With no three points collinear, the angular order gives a simple polygon.',
      'All points of block k have x-coordinates no larger than all points of block k + 1. Hence every octagon lies inside its own vertical strip between consecutive block boundaries (up to shared boundary x-values, where the strict ordering still separates interiors).',
      'The octagons therefore have disjoint interiors and no shared vertices. The total number is 2000 / 8 = 250.',
    ],
    why: 'The construction combines presorting with decrease-by-conquer. Presorting by x turns the global non-intersection requirement into a local one: once the points are partitioned into consecutive x-blocks, disjointness is automatic and only eight points need to be handled at a time. The same angular-order idea works for any block of eight in general position.',
  },
};

export const OCTAGON_POINTS = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  x: i * 4 + 2,
  y: [34, 12, 66, 22, 78, 46, 8, 58, 30, 84, 18, 50, 70, 38, 6, 62, 90, 26, 54, 14, 74, 42, 82, 48][i],
}));

export function pointsSortedByX(points) {
  return points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
}

export function angularPolygon(points) {
  const cx = points.reduce((s, p) => s + p.x, 0) / points.length;
  const cy = points.reduce((s, p) => s + p.y, 0) / points.length;
  return points.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
}

function orient(a, b, c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a, b, p) {
  return Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x)
    && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y)
    && Math.abs(orient(a, b, p)) < 1e-9;
}

export function segmentsIntersect(a, b, c, d) {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return true;
  if (Math.abs(o1) < 1e-9 && onSegment(a, b, c)) return true;
  if (Math.abs(o2) < 1e-9 && onSegment(a, b, d)) return true;
  if (Math.abs(o3) < 1e-9 && onSegment(c, d, a)) return true;
  if (Math.abs(o4) < 1e-9 && onSegment(c, d, b)) return true;
  return false;
}

export function polygonIsSimple(poly) {
  const n = poly.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    for (let j = i + 1; j < n; j++) {
      const c = poly[j], d = poly[(j + 1) % n];
      if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
      if (segmentsIntersect(a, b, c, d)) return false;
    }
  }
  return true;
}

export function pointInPolygon(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (Math.abs(orient(a, b, p)) < 1e-9 && onSegment(a, b, p)) return true;
    const crosses = (a.y > p.y) !== (b.y > p.y)
      && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function polygonsDisjoint(polyA, polyB) {
  const idsA = new Set(polyA.map((p) => p.id));
  if (polyB.some((p) => idsA.has(p.id))) return false;
  for (let i = 0; i < polyA.length; i++) {
    const a = polyA[i], b = polyA[(i + 1) % polyA.length];
    for (let j = 0; j < polyB.length; j++) {
      const c = polyB[j], d = polyB[(j + 1) % polyB.length];
      if (segmentsIntersect(a, b, c, d)) return false;
    }
  }
  if (polyA.some((p) => pointInPolygon(p, polyB))) return false;
  if (polyB.some((p) => pointInPolygon(p, polyA))) return false;
  return true;
}

export function mountedOctagons(points, groups = 3) {
  const sorted = pointsSortedByX(points);
  const out = [];
  for (let g = 0; g < groups; g++) out.push(angularPolygon(sorted.slice(g * 8, g * 8 + 8)));
  return out;
}

export function mount(root, api) {
  const points = OCTAGON_POINTS;
  const colors = ['var(--accent)', 'var(--teal)', 'var(--violet)'];
  let selected = [];
  let octagons = [];
  let finished = false;

  const svgHost = h('div', { class: 'oct-svg-host' });
  const listHost = h('div', { class: 'oct-points' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset() {
    selected = [];
    octagons = [];
    finished = false;
    api.setStatus('Select eight unused points, then form an octagon. Build three disjoint octagons from the 24 points.', 'info');
    render();
  }

  function togglePoint(id) {
    if (finished || octagons.some((poly) => poly.some((p) => p.id === id))) return;
    if (selected.includes(id)) selected = selected.filter((x) => x !== id);
    else if (selected.length < 8) selected = [...selected, id];
    else {
      api.setStatus('An octagon has exactly eight vertices. Form it or deselect a point first.', 'warn');
      return;
    }
    render();
  }

  function formOctagon() {
    if (finished) return;
    if (selected.length !== 8) {
      api.setStatus(`Select exactly eight points first (${selected.length}/8 selected).`, 'warn');
      return;
    }
    const chosen = points.filter((p) => selected.includes(p.id));
    const poly = angularPolygon(chosen);
    if (!polygonIsSimple(poly)) {
      api.setStatus('Those points do not form a simple polygon in angular order — try another group.', 'warn');
      return;
    }
    for (const old of octagons) {
      if (!polygonsDisjoint(old, poly)) {
        api.setStatus('That octagon overlaps or shares a point with an earlier one. Presorted consecutive groups of eight avoid this.', 'warn');
        return;
      }
    }
    octagons.push(poly);
    selected = [];
    if (octagons.length === 3) {
      finished = true;
      render();
      api.win({ moves: 3, par: 3, detail: 'Three simple pairwise-disjoint octagons from 24 points. Scaling the same group-of-eight construction to 2000 points gives 250 octagons.' });
      return;
    }
    api.setStatus(`Octagon ${octagons.length} formed and checked for simplicity and disjointness. ${3 - octagons.length} to go.`, 'good');
    render();
  }

  function render() {
    clear(svgHost);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'svg-board oct-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Scatter plot of 24 labelled points with constructed octagons');
    // Light vertical block guides every 8 points.
    for (let i = 1; i < 3; i++) {
      const x = i * 32;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', String(x)); line.setAttribute('x2', String(x));
      line.setAttribute('y1', '0'); line.setAttribute('y2', '100');
      line.setAttribute('class', 'oct-guide');
      svg.append(line);
    }
    octagons.forEach((poly, gi) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      el.setAttribute('points', poly.map((p) => `${p.x},${100 - p.y}`).join(' '));
      el.setAttribute('fill', colors[gi]);
      el.setAttribute('class', 'oct-poly');
      svg.append(el);
    });
    points.forEach((p) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', String(p.x));
      circle.setAttribute('cy', String(100 - p.y));
      circle.setAttribute('r', selected.includes(p.id) ? '2.3' : '1.6');
      circle.setAttribute('class', `oct-dot${selected.includes(p.id) ? ' selected' : ''}${octagons.some((poly) => poly.some((q) => q.id === p.id)) ? ' used' : ''}`);
      svg.append(circle);
    });
    svgHost.append(svg);
    clear(listHost);
    points.forEach((p, idx) => {
      const used = octagons.some((poly) => poly.some((q) => q.id === p.id));
      listHost.append(h('button', {
        type: 'button',
        class: `oct-point${selected.includes(p.id) ? ' selected' : ''}${used ? ' used' : ''}`,
        disabled: finished || used,
        'aria-pressed': String(selected.includes(p.id)),
        onClick: () => togglePoint(p.id),
      }, h('strong', {}, `p${idx + 1}`), h('small', {}, `(${p.x}, ${p.y})`)));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || selected.length !== 8, onClick: formOctagon }, `Form octagon (${selected.length}/8)`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || selected.length === 0, onClick: () => { selected = []; render(); } }, 'Clear selection'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Start over'),
    );
    note.textContent = `Build ${3 - octagons.length} more. The quick route is the first 8 points, the next 8, then the last 8 — three separate vertical strips.`;
    api.setStats([
      { label: 'Octagons', value: `${octagons.length} / 3` },
      { label: 'Selected', value: `${selected.length} / 8` },
      { label: 'Scaled to 2000', value: '250 octagons' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, '24 presorted points · 3 octagons'), h('strong', {}, 'Group eight points at a time, left to right')),
    svgHost, listHost, controls, note,
  );
  render();
  return () => {};
}
