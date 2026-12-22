import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 41,
  title: 'The Circle of Lights',
  difficulty: 'Easier',
  strategies: ['Invariants', 'Brute-force reasoning', 'Parity'],
  page: '42',
  source: { hint: '74', solution: '115' },
  par: 'n/3 or n flips',
  tagline: 'A ring of bulbs, a switch beside each one, and a three-bulb toggle.',
  statement: 'A circle of n > 2 lights has a switch beside each light. Flipping a switch toggles the light itself and its two neighbours. Starting with every light off, turn them all on using the fewest switch flips. What is the minimum number of flips?',
  icon: '<circle cx="16" cy="16" r="10"/><circle cx="16" cy="6" r="3"/><circle cx="25" cy="11" r="3"/><circle cx="25" cy="21" r="3"/><circle cx="16" cy="26" r="3"/><circle cx="7" cy="21" r="3"/><circle cx="7" cy="11" r="3"/>',
  hints: [
    'Brute-force thinking can work here: the final state depends only on the parity of how many times each switch is flipped, not on the order.',
    'Number the lights around the ring. If switch 1 is flipped, either switches 2 and n are both flipped too (which forces every switch to be flipped), or neither is — and then the pattern forces every third switch.',
    'Flip switches 1, 4, 7, … whenever n is divisible by 3: that uses n/3 flips. Otherwise you can do no better than flipping all n switches. So the minimum is n/3 if 3 | n, and n otherwise.',
  ],
  solution: {
    answer: 'The minimum is n/3 when n is divisible by 3, and n otherwise.',
    steps: [
      'Only the parity of each switch’s number of flips matters: flipping the same switch twice cancels, so any shortest solution flips each switch at most once.',
      'Look at the first light that must finish on. Either its own switch alone among {n, 1, 2} is flipped, or all three are. In the latter case the same reasoning marches around the ring and forces every switch to be flipped once (n flips).',
      'In the former case, switches 2 and n stay untouched and the state of light 2 forces switch 3 off; light 3 then forces switch 4 on; and so on. The flips must be switches 1, 4, 7, …, repeating with period 3.',
      'That pattern closes consistently around the ring exactly when n is a multiple of 3, and it uses n/3 switches. When 3 does not divide n, the only consistent option is to flip all n switches.',
    ],
    why: 'Over GF(2), each switch choice is a binary variable x_i and light i must satisfy x_{i−1} + x_i + x_{i+1} ≡ 1 (mod 2). Order is irrelevant because toggles commute and two toggles cancel. Chasing the recurrence around the cycle leaves just two solutions: the all-ones vector (weight n), and — only when 3 | n — the repeating 100100… vector (weight n/3). Hence the minimum is n/3 if 3 | n and n otherwise. For instance, n = 6 needs just 2 flips (switches 1 and 4), while n = 4 needs all 4.',
  },
};

/** Toggle light i and its two ring neighbours in `state` (array of 0/1); returns a new array. */
export function flipRing(state, i) {
  const n = state.length;
  const next = state.slice();
  next[(i - 1 + n) % n] ^= 1;
  next[i] ^= 1;
  next[(i + 1) % n] ^= 1;
  return next;
}

/** Minimum number of switch flips to turn all lights on from all-off. */
export function minFlips(n) {
  const allOn = (1 << n) - 1;
  let best = Infinity;
  for (let mask = 0; mask <= allOn; mask++) {
    let weight = 0;
    for (let i = 0; i < n; i++) weight += (mask >> i) & 1;
    if (weight >= best) continue;
    const lights = new Array(n).fill(0);
    for (let i = 0; i < n; i++) if ((mask >> i) & 1) {
      lights[(i - 1 + n) % n] ^= 1;
      lights[i] ^= 1;
      lights[(i + 1) % n] ^= 1;
    }
    if (lights.every((v) => v === 1)) best = weight;
  }
  return best;
}

export function formulaMin(n) {
  return n % 3 === 0 ? n / 3 : n;
}

const SIZES = [3, 4, 5, 6, 7, 8, 9, 12];

export function mount(root, api) {
  let n = 6;
  let lights = new Array(n).fill(0);
  let flips = 0;
  let finished = false;
  let flipLog = [];

  const bars = h('div', { class: 'ring-bars' });
  const boardHost = h('div', { class: 'ring-board' });
  const controls = h('div', { class: 'controls' });

  function target() { return formulaMin(n); }

  function stats() {
    const on = lights.filter(Boolean).length;
    api.setStats([
      { label: 'Lights on', value: `${on}/${n}` },
      { label: 'Flips', value: flips, tone: flips > target() ? 'warn' : '' },
      { label: 'Minimum', value: target(), tone: 'good' },
    ]);
  }

  function selectSize(size) {
    n = size;
    lights = new Array(n).fill(0);
    flips = 0;
    flipLog = [];
    finished = false;
    api.setStatus(`${n} lights around the circle. Minimum for this size: ${target()} flip${target() === 1 ? '' : 's'}. Click a switch to toggle it and its two neighbours.`, 'info');
    render();
  }

  function flip(i) {
    if (finished) return;
    lights = flipRing(lights, i);
    flips += 1;
    flipLog.push(i);
    if (lights.every(Boolean)) {
      finished = true;
      const par = target();
      render();
      api.win({
        moves: flips,
        par,
        detail: `All ${n} lights are on after ${flips} flip${flips === 1 ? '' : 's'}${flips === par ? ` — the minimum for n = ${n}.` : `; the minimum for n = ${n} is ${par}.`}`,
        optimal: flips <= par,
      });
      return;
    }
    api.setStatus(`Switch ${i + 1} flipped: lights ${((i - 1 + n) % n) + 1}, ${i + 1} and ${((i + 1) % n) + 1} toggled. ${flips} flip${flips === 1 ? '' : 's'} so far.`, 'info');
    render();
  }

  function undo() {
    if (!flipLog.length || finished) return;
    const last = flipLog.pop();
    lights = flipRing(lights, last);
    flips -= 1;
    api.setStatus('Last flip undone.', 'info');
    render();
  }

  function render() {
    clear(bars);
    SIZES.forEach((size) => {
      bars.append(h('button', {
        type: 'button',
        class: `chip-btn${size === n ? ' selected' : ''}`,
        'aria-pressed': String(size === n),
        onClick: () => selectSize(size),
      }, String(size)));
    });

    clear(boardHost);
    const SIZE = 420, C = 210, R = 142;
    const svg = svgBoard(`0 0 ${SIZE} ${SIZE}`, { role: 'group', 'aria-label': `Circle of ${n} lights` });
    svg.append(s('circle', { cx: C, cy: C, r: R, fill: 'none', stroke: 'var(--line-2)', 'stroke-width': 10 }));
    for (let i = 0; i < n; i++) {
      const a = (-90 + (360 / n) * i) * Math.PI / 180;
      const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
      const on = lights[i] === 1;
      const g = s('g', { class: 'cx ring-switch', role: 'button', tabindex: '0', 'aria-label': `Switch ${i + 1}, light ${on ? 'on' : 'off'}` });
      if (on) g.append(s('circle', { cx: x, cy: y, r: 37, fill: 'var(--gold-soft)', opacity: .5 }));
      g.append(
        s('circle', { cx: x, cy: y, r: 26, fill: on ? 'var(--gold)' : 'var(--card)', stroke: on ? 'var(--gold)' : 'var(--ink-3)', 'stroke-width': 3 }),
        s('circle', { cx: x, cy: y, r: on ? 10 : 7, fill: on ? '#fff' : 'transparent', stroke: on ? 'var(--gold)' : 'var(--ink-3)', 'stroke-width': 2 }),
        s('text', { x, y: y + 44, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: 'var(--ink-2)' }, String(i + 1)),
      );
      press(g, () => flip(i), `Switch ${i + 1}`);
      svg.append(g);
    }
    svg.append(s('text', { x: C, y: C + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: 'var(--ink-3)' }, `${lights.filter(Boolean).length} / ${n} on`));
    boardHost.append(svg);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: !flipLog.length || finished, onClick: undo }, 'Undo last flip'),
      h('button', { type: 'button', class: 'btn ghost', onClick: () => selectSize(n) }, 'Reset'),
    );
    stats();
  }

  root.append(bars, boardHost, controls);
  api.setStatus('6 lights around the circle. Click a switch to toggle it and its two neighbours — light all six.', 'info');
  render();
  return () => {};
}
