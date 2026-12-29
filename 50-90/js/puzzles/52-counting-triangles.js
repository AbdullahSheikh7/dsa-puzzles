import { h, clear } from '../engine/dom.js';
import { numberInput, selectField } from './_kit.js';

export const meta = {
  id: 52,
  title: 'Counting Triangles',
  difficulty: 'Medium',
  strategies: ['Analysis of algorithms', 'Arithmetic series', 'Induction'],
  page: '45',
  source: { hint: '75', solution: '124' },
  par: '3n(n − 1)/2 + 1',
  tagline: 'A triangle grows a ring at a time — three new triangles for every old step.',
  statement: 'Start with one equilateral triangle. On each iteration add new small triangles all around the outside. After the nth iteration, how many small triangles are there?',
  icon: '<path d="M16 4l12 22H4z"/><path d="M16 15l5 9h-10z" fill="currentColor" opacity=".25"/><path d="M11 15l5-11 5 11"/>',
  hints: [
    'Use the pattern in the number of small triangles added on each iteration. It grows linearly.',
    'Iteration n adds 3(n − 1) new triangles for n > 1. Sum those additions from 1 to n − 1.',
    'T(n) = 1 + 3(1 + 2 + … + (n − 1)) = 1 + 3n(n − 1)/2. Check: T(2) = 4, T(3) = 10, T(4) = 19.',
  ],
  solution: {
    answer: 'After the nth iteration there are T(n) = 3n(n − 1)/2 + 1 small triangles.',
    steps: [
      'T(1) = 1. From iteration 1 to 2, three triangles are added; from 2 to 3, six are added; from 3 to 4, nine are added.',
      'The number added on iteration n is 3(n − 1), because the new outer ring has three sides and each side gains n − 1 small triangles.',
      'Sum the additions: T(n) = 1 + 3·1 + 3·2 + … + 3(n − 1) = 1 + 3·(n − 1)n/2.',
      'The formula gives 1, 4, 10, 19, 31, … for n = 1, 2, 3, 4, 5, …',
    ],
    why: 'Growing a picture iteration by iteration turns the counting problem into summing an arithmetic progression. The pattern 3, 6, 9, … is visible from the first few iterations and proved by induction: going from n − 1 to n adds one ring with 3(n − 1) triangles, none of which were counted before.',
  },
};

export function addedAt(n) {
  return n > 1 ? 3 * (n - 1) : 0;
}

export function triangleCount(n) {
  return (3 * n * (n - 1)) / 2 + 1;
}

export function triangleCountBySum(n) {
  let total = 1;
  for (let k = 2; k <= n; k++) total += addedAt(k);
  return total;
}

export function mount(root, api) {
  let n = 1;
  let answer = '';
  let formula = '';
  let finished = false;
  let maxN = 8;

  const labHost = h('div', { class: 'tri-lab' });
  const labControls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'tri-quiz' });
  const feedback = h('p', { class: 'feedback' });

  function check() {
    if (finished) return;
    const value = Number(answer);
    if (!Number.isInteger(value) || !formula) {
      api.setStatus('Enter the count for n = 10 and choose the general formula.', 'warn');
      return;
    }
    if (value === triangleCount(10) && formula === '3n(n-1)/2+1') {
      finished = true;
      render();
      api.win({ moves: 1, par: 1, detail: 'T(10) = 3·10·9/2 + 1 = 136. Each ring adds 3(n − 1), and those additions sum to an arithmetic series.' });
    } else {
      api.fail('incorrect triangle count');
      api.setStatus(value !== triangleCount(10) ? 'Not the right count for n = 10 — check 1 + 3(1 + 2 + … + 9).' : 'The growth term is 3(n − 1), not a different pattern.', 'bad');
      render();
    }
  }

  function render() {
    clear(labHost);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 320 340');
    svg.setAttribute('class', 'svg-board tri-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Triangle iteration ${n} with ${triangleCount(n)} small triangles`);
    const cx = 160, cy = 166;
    const poly = (pts, cls) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      el.setAttribute('points', pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
      el.setAttribute('class', `tri-cell ${cls || ''}`);
      return el;
    };
    const triangleAt = (x, y, radius, angle, cls) => {
      const pts = [0, 1, 2].map((j) => {
        const a = angle + (j * 2 * Math.PI) / 3;
        return [x + radius * Math.cos(a), y + radius * Math.sin(a)];
      });
      return poly(pts, cls);
    };
    // Central triangle: the single triangle of iteration 1.
    svg.append(triangleAt(cx, cy, 12, -Math.PI / 2, n === 1 ? 'new' : ''));
    // Iteration k >= 2 adds 3(k-1) triangles: k-1 along each side of an expanding triangle.
    for (let k = 2; k <= n; k++) {
      const R = 14 + (k - 1) * 18;
      const verts = [0, 1, 2].map((s) => {
        const a = -Math.PI / 2 + (s * 2 * Math.PI) / 3;
        return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      });
      const perSide = k - 1;
      const cls = k === n ? 'new' : '';
      for (let side = 0; side < 3; side++) {
        const a = verts[side];
        const b = verts[(side + 1) % 3];
        for (let t = 0; t < perSide; t++) {
          const f = (t + 0.5) / perSide;
          const x = a[0] + f * (b[0] - a[0]);
          const y = a[1] + f * (b[1] - a[1]);
          const angle = Math.atan2(y - cy, x - cx);
          const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const size = Math.min(10, seg * 0.28);
          svg.append(triangleAt(x, y, size, angle, cls));
        }
      }
    }
    labHost.append(svg, h('div', { class: 'tri-legend' },
      h('span', { class: 'tri-key' }, h('i', { class: 'swatch' }), 'previous rings'),
      h('span', { class: 'tri-key' }, h('i', { class: 'swatch new' }), `new ring: ${addedAt(n)}`),
    ));
    clear(labControls);
    labControls.append(
      h('button', { type: 'button', class: 'btn small ghost', disabled: n <= 1, onClick: () => { n -= 1; render(); } }, '← n − 1'),
      h('span', { class: 'tri-readout' }, `n = ${n} · ${triangleCount(n)} triangles`),
      h('button', { type: 'button', class: 'btn small primary', disabled: n >= maxN, onClick: () => { n += 1; render(); } }, 'n + 1 →'),
    );

    clear(quizHost);
    const input = numberInput({ value: answer, placeholder: 'count', min: 1, onEnter: check, ariaLabel: 'Triangles at n = 10' });
    input.addEventListener('input', () => { answer = input.value; });
    input.disabled = finished;
    quizHost.append(
      h('label', { class: 'field' }, 'Triangles after n = 10 iterations', input),
      selectField('General formula', [
        ['', 'Choose…'],
        ['3n(n-1)/2+1', '3n(n − 1)/2 + 1'],
        ['n^2', 'n²'],
        ['3n(n+1)/2', '3n(n + 1)/2'],
        ['2n(n-1)+1', '2n(n − 1) + 1'],
      ], formula, (v) => { formula = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check answer'),
    );
    feedback.textContent = finished ? 'Correct: T(10) = 136.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Iteration', value: n },
      { label: 'Triangles', value: triangleCount(n) },
    ]);
  }

  root.append(
    h('section', { class: 'tri-section' },
      h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Growth lab'), h('strong', {}, 'Watch the rings accumulate')),
      labHost, labControls,
    ),
    h('section', { class: 'tri-section' },
      h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Generalise'), h('strong', {}, 'Jump to n = 10')),
      quizHost, feedback,
    ),
  );
  render();
  return () => {};
}
