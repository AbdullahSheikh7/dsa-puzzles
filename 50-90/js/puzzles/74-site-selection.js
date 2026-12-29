import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 74,
  title: 'Site Selection',
  difficulty: 'Medium',
  strategies: ['Transform-and-conquer', 'Order statistics', 'Medians'],
  page: '50',
  source: { hint: '76', solution: '143' },
  par: 'x and y are medians',
  tagline: 'Horizontal and vertical costs separate, and each is minimised in the middle of the sorted coordinates.',
  statement: 'Given n houses at integer grid points (x₁, y₁), …, (xₙ, yₙ), choose a location (x, y) minimising the sum of Manhattan distances |x₁ − x| + |y₁ − y| + … + |xₙ − x| + |yₙ − y|.',
  icon: '<circle cx="7" cy="9" r="2.5"/><circle cx="15" cy="6" r="2.5"/><circle cx="24" cy="11" r="2.5"/><circle cx="11" cy="21" r="2.5"/><circle cx="22" cy="24" r="2.5"/><path d="M11 15l4-4M11 15l6 3M11 15l11-4" opacity=".45"/><circle cx="11" cy="15" r="3" fill="currentColor" opacity=".25"/>',
  hints: [
    'The horizontal and vertical parts of the sum are independent: minimise Σ|xᵢ − x| and Σ|yᵢ − y| separately.',
    'Sort the coordinates on one axis. Pair the smallest with the largest, the second smallest with the second largest, and so on. Each pair’s sum of distances is minimised anywhere between its two endpoints.',
    'For odd n, the unique median is the middle sorted value. For even n, every value between the two middle coordinates is optimal. Here the x-median interval is [4, 5] and the y-median interval is [4, 6]; any grid point in that rectangle minimises the total.',
  ],
  solution: {
    answer: 'Choose x and y equal to medians of the house coordinates: for odd n each is the middle sorted coordinate; for even n any value in the interval between the two middle coordinates. For the sample, every (x, y) with 4 ≤ x ≤ 5 and 4 ≤ y ≤ 6 is optimal.',
    steps: [
      'The objective splits as f(x) + g(y), where f(x) = Σ|xᵢ − x| and g(y) = Σ|yᵢ − y|. Minimise each independently.',
      'Sort x₁ ≤ x₂ ≤ … ≤ xₙ. Pair x₁ with xₙ, x₂ with xₙ₋₁, and so on. For a pair (a, b), |a − x| + |x − b| equals b − a for every x in [a, b] and is larger outside it.',
      'When n is odd, all nested intervals share the middle coordinate x₍ₙ₊₁₎/₂, so f is uniquely minimised there. When n is even, the innermost interval is [xₙ/₂, xₙ/₂₊₁], and every x in it gives the same minimum.',
      'Do the same for the y-coordinates. The optimal sites are the Cartesian product of the two median intervals — a rectangle for even n, or a grid point when needed.',
      'For the sample houses, sorted x = [1, 2, 2, 4, 5, 7, 8, 9] gives [4, 5]; sorted y = [1, 3, 3, 4, 6, 7, 8, 9] gives [4, 6]. Place the stand anywhere in that rectangle to achieve the minimum total distance.',
    ],
    why: 'This is transform-and-conquer: the two-dimensional placement becomes two independent one-dimensional median problems. Median minimisation follows from the pairing argument — distances to paired outer points cancel to a constant across the interval between them. Sorting then selecting the middle order statistic solves the problem; faster selection algorithms can avoid the full sort.',
  },
};

// Eight sample houses, chosen so both median intervals are non-degenerate.
export const SAMPLE_HOUSES = [
  { x: 1, y: 4 }, { x: 2, y: 7 }, { x: 2, y: 3 }, { x: 4, y: 9 },
  { x: 5, y: 1 }, { x: 7, y: 6 }, { x: 8, y: 8 }, { x: 9, y: 3 },
];
export const GRID = 10;

export function medianInterval(values) {
  const s = values.slice().sort((a, b) => a - b);
  const n = s.length;
  if (!n) return [0, 0];
  if (n % 2 === 1) return [s[(n - 1) / 2], s[(n - 1) / 2]];
  return [s[n / 2 - 1], s[n / 2]];
}

export function optimalSite(houses = SAMPLE_HOUSES) {
  const [xLo, xHi] = medianInterval(houses.map((p) => p.x));
  const [yLo, yHi] = medianInterval(houses.map((p) => p.y));
  return { xLo, xHi, yLo, yHi };
}

export function manhattanSum(houses, x, y) {
  return houses.reduce((sum, p) => sum + Math.abs(p.x - x) + Math.abs(p.y - y), 0);
}

export function isOptimalSite(houses, x, y) {
  const { xLo, xHi, yLo, yHi } = optimalSite(houses);
  return x >= xLo && x <= xHi && y >= yLo && y <= yHi;
}

export function minimumManhattan(houses = SAMPLE_HOUSES) {
  const { xLo, yLo } = optimalSite(houses);
  return manhattanSum(houses, xLo, yLo);
}

export function mount(root, api) {
  let candidate = { x: 1, y: 1 };
  let checks = 0;
  let finished = false;
  let showBand = false;

  const boardHost = h('div', { class: 'site-board' });
  const readout = h('div', { class: 'site-readout' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const opt = optimalSite(SAMPLE_HOUSES);
  const best = minimumManhattan(SAMPLE_HOUSES);

  function selectSite(x, y) {
    if (finished) return;
    candidate = { x, y };
    api.setStatus(`Candidate (${x}, ${y}): total Manhattan distance ${manhattanSum(SAMPLE_HOUSES, x, y)}.`, 'info');
    render();
  }

  function check() {
    if (finished) return;
    checks += 1;
    if (isOptimalSite(SAMPLE_HOUSES, candidate.x, candidate.y)) {
      finished = true;
      render();
      api.win({
        moves: 1,
        par: 1,
        detail: `(${candidate.x}, ${candidate.y}) lies in the median rectangle 4 ≤ x ≤ 5, 4 ≤ y ≤ 6, with the minimum total distance ${best}.`,
      });
    } else {
      api.fail('non-optimal site');
      api.setStatus(`Total distance at (${candidate.x}, ${candidate.y}) is ${manhattanSum(SAMPLE_HOUSES, candidate.x, candidate.y)}; the minimum is ${best}. Try moving toward the middle of the x- and y-coordinates.`, 'bad');
      render();
    }
  }

  function render() {
    clear(boardHost);
    const houseSet = new Set(SAMPLE_HOUSES.map((p) => `${p.x},${p.y}`));
    for (let y = GRID; y >= 1; y--) {
      for (let x = 1; x <= GRID; x++) {
        const house = houseSet.has(`${x},${y}`);
        const chosen = candidate.x === x && candidate.y === y;
        const inBand = showBand && isOptimalSite(SAMPLE_HOUSES, x, y);
        boardHost.append(h('button', {
          type: 'button',
          class: `site-cell${house ? ' house' : ''}${chosen ? ' chosen' : ''}${inBand ? ' median-band' : ''}`,
          disabled: finished,
          'aria-label': `Grid point ${x}, ${y}${house ? ', house' : ''}${chosen ? ', chosen site' : ''}`,
          onClick: () => selectSite(x, y),
        }, chosen ? '★' : house ? '⌂' : ''));
      }
    }
    clear(readout);
    const current = manhattanSum(SAMPLE_HOUSES, candidate.x, candidate.y);
    readout.append(
      h('span', { class: 'pill accent' }, `Site (${candidate.x}, ${candidate.y})`),
      h('span', { class: `pill${current === best ? ' solved' : ''}` }, `Distance ${current}${current === best ? ' = minimum' : ` · minimum ${best}`}`),
      h('span', { class: 'pill' }, `Median x: [${opt.xLo}, ${opt.xHi}] · y: [${opt.yLo}, ${opt.yHi}]`),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => { showBand = !showBand; render(); } }, showBand ? 'Hide median band' : 'Show median band'),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check this site'),
    );
    note.textContent = 'Houses are marked ⌂. Click any grid point to place the stand; the total Manhattan distance updates immediately.';
    api.setStats([
      { label: 'Candidate', value: `(${candidate.x}, ${candidate.y})` },
      { label: 'Total distance', value: current },
      { label: 'Minimum', value: best },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Ten-by-ten street grid'), h('strong', {}, 'Place the stand at an optimal site')),
    boardHost, readout, controls, note,
  );
  render();
  return () => {};
}
