import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 141,
  title: 'The Josephus Problem',
  difficulty: 'Harder',
  strategies: ['Recurrence relations', 'Parity', 'Simulation'],
  page: '67',
  source: { hint: '80', solution: '223' },
  par: '3 predictions',
  tagline: 'Stand in a circle, count every second person out, and work out who is left standing.',
  statement: 'There are n people numbered 1 to n standing in a circle. Starting the count with person 1, every second person is eliminated until only one remains. Where in the circle should a person stand to be the survivor? Predict the survivor for n = 10, n = 13, and n = 20, using the simulator to check small cases.',
  icon: '<circle cx="16" cy="16" r="10"/><circle cx="16" cy="6" r="2.2" fill="currentColor"/><circle cx="25.5" cy="21.5" r="2.2"/><circle cx="6.5" cy="21.5" r="2.2"/><path d="M12 16h8"/>',
  hints: [
    'Set up two recurrences for the survivor’s position J(n): one for even n and one for odd n. Check the first few values with the simulator: J(1)=1, J(2)=1, J(3)=3, J(4)=1, J(5)=3, J(6)=5, J(7)=7, J(8)=1.',
    'After the first pass every even-numbered person is gone. If n = 2k, relabeling the remaining people gives J(2k) = 2J(k) − 1. If n = 2k + 1, person 1 is also eliminated as the count wraps, leaving a size-k instance: J(2k + 1) = 2J(k) + 1, with J(1) = 1.',
    'These recurrences yield the closed form J(2^p + i) = 2i + 1 for 0 ≤ i < 2^p. Equivalently J(n) = 2(n − 2^⌊log₂ n⌋) + 1. So J(10) = 5, J(13) = 11, and J(20) = 9.',
  ],
  solution: {
    answer: 'The survivor is at position J(n) = 2(n − 2^⌊log₂ n⌋) + 1: J(10) = 5, J(13) = 11, and J(20) = 9.',
    steps: [
      'Let J(n) be the survivor’s original position. For even n = 2k, the first pass eliminates positions 2, 4, …, 2k. What remains is a circle of k people; original position 2j + 1? In the new numbering, person j corresponds to original position 2j − 1. Multiplying the new survivor by 2 and subtracting 1 gives J(2k) = 2J(k) − 1.',
      'For odd n = 2k + 1, the first pass eliminates all even positions 2, 4, …, 2k, and the count continues from 2k + 1 (as 1) to person 1 (as 2), who is eliminated next. The k remaining people occupy original positions 3, 5, …, 2k + 1; the j-th person in this new circle is at original position 2j + 1, so J(2k + 1) = 2J(k) + 1.',
      'With J(1) = 1, these recurrences give J(2) = 1, J(3) = 3, J(4) = 1, J(5) = 3, J(6) = 5, J(7) = 7, J(8) = 1. The pattern between powers of two is: for n = 2^p + i with 0 ≤ i < 2^p, J(n) = 2i + 1.',
      'The formula follows by induction on p, separating even and odd i exactly as in the recurrences. It can be written as J(n) = 2(n − 2^⌊log₂ n⌋) + 1.',
      'Apply it: 10 = 8 + 2 gives J(10) = 2·2 + 1 = 5; 13 = 8 + 5 gives J(13) = 2·5 + 1 = 11; 20 = 16 + 4 gives J(20) = 2·4 + 1 = 9.',
    ],
    why: 'The Josephus recurrence is a divide-and-conquer analysis in disguise. One pass through the circle removes half the people; the remaining problem is the same problem on k = ⌊n/2⌋ people, but with the original position numbers stretched by a factor of two and shifted by ±1. Solving the recurrences reveals that within each block from 2^p to 2^(p+1), the survivor runs through the odd numbers in increasing order: J(2^p) = 1, J(2^p + 1) = 3, …, J(2^(p+1) − 1) = 2^(p+1) − 1. The simulator in the cabinet executes the eliminations one at a time so the recurrences can be tested against small cases before applying the formula.',
  },
};

export const TARGETS = [10, 13, 20];
export const SIM_SIZES = [5, 8, 10, 13, 20];

export function josephusSurvivor(n) {
  const p = Math.floor(Math.log2(n));
  return 2 * (n - 2 ** p) + 1;
}

/** Simulation: returns { eliminated, survivor }. */
export function josephusOrder(n) {
  const alive = Array.from({ length: n }, (_, i) => i + 1);
  const eliminated = [];
  let pointer = 0; // index of the person who receives count 1
  while (alive.length > 1) {
    const out = (pointer + 1) % alive.length;
    eliminated.push(alive[out]);
    alive.splice(out, 1);
    pointer = alive.length ? out % alive.length : 0;
  }
  return { eliminated, survivor: alive[0] };
}

export function mount(root, api) {
  let preds = { 10: '', 13: '', 20: '' };
  let checks = 0;
  let finished = false;

  // simulator state
  let simN = 10;
  let alive = Array.from({ length: simN }, (_, i) => i + 1);
  let eliminated = [];
  let pointer = 0;
  let lastOut = null;
  let history = [];
  let timer = null;

  const guessHost = h('div', { class: 'josephus-guesses' });
  const simHead = h('div', { class: 'josephus-sim-head' });
  const simHost = h('div', { class: 'josephus-sim-host' });
  const simControls = h('div', { class: 'controls' });
  const simNote = h('p', { class: 'note' });
  const controls = h('div', { class: 'controls' });
  const orderHost = h('div', { class: 'josephus-order' });

  function stop() {
    if (timer != null) { clearInterval(timer); timer = null; }
  }

  function stats() {
    const setCount = TARGETS.filter((t) => preds[t] !== '').length;
    api.setStats([
      { label: 'Predictions chosen', value: `${setCount}/3` },
      { label: 'Sim circle', value: simN },
      { label: 'Sim survivor', value: alive.length === 1 ? alive[0] : '—' },
    ]);
  }

  function resetSim(n = simN) {
    stop();
    simN = n;
    alive = Array.from({ length: simN }, (_, i) => i + 1);
    eliminated = [];
    pointer = 0;
    lastOut = null;
    history = [];
    api.setStatus(`Simulating n = ${simN}. Click “Eliminate next” or Auto-play to remove every second person, starting the count at person 1.`, 'info');
    render();
  }

  function simStep() {
    if (finished || alive.length <= 1) return;
    history.push({ alive: alive.slice(), pointer, eliminated: eliminated.slice(), lastOut });
    const out = (pointer + 1) % alive.length;
    const person = alive[out];
    eliminated.push(person);
    alive.splice(out, 1);
    pointer = alive.length ? out % alive.length : 0;
    lastOut = person;
    if (alive.length === 1) {
      stop();
      api.setStatus(`Elimination order: ${eliminated.join(', ')}. Survivor: person ${alive[0]}.`, 'good');
    } else {
      api.setStatus(`Person ${person} is eliminated. Next count starts at person ${alive[pointer]}.`, 'info');
    }
    render();
  }

  function simUndo() {
    if (finished || !history.length) return;
    stop();
    const snap = history.pop();
    alive = snap.alive; pointer = snap.pointer; eliminated = snap.eliminated; lastOut = snap.lastOut;
    api.setStatus('Last elimination undone.', 'info');
    render();
  }

  function simAuto() {
    if (finished) return;
    if (timer != null) {
      stop();
      api.setStatus('Auto-play paused.', 'info');
      render();
      return;
    }
    if (alive.length <= 1) {
      api.setStatus('This circle is finished — reset or choose another size.', 'warn');
      return;
    }
    timer = setInterval(() => {
      simStep();
      if (finished || alive.length <= 1) { stop(); render(); }
    }, api.reducedMotion ? 650 : 360);
    api.setStatus('Auto-playing the eliminations…', 'info');
    render();
  }

  function setPred(target, value) {
    if (finished) return;
    preds[target] = value;
    render();
  }

  function submitPreds() {
    if (finished) return;
    const missing = TARGETS.filter((t) => preds[t] === '');
    if (missing.length) {
      api.setStatus(`Choose a survivor for every circle — still missing n = ${missing.join(', n = ')}.`, 'warn');
      return;
    }
    checks += 1;
    const wrong = TARGETS.filter((t) => Number(preds[t]) !== josephusSurvivor(t));
    if (wrong.length === 0) {
      finished = true;
      stop();
      render();
      api.win({
        moves: checks,
        par: 1,
        detail: 'All three predictions correct: J(10) = 5, J(13) = 11 and J(20) = 9 — from J(n) = 2(n − 2^⌊log₂ n⌋) + 1.',
      });
      return;
    }
    api.fail('wrong prediction');
    api.setStatus(`${TARGETS.length - wrong.length} of 3 correct. Recheck the formula J(2^p + i) = 2i + 1, or test smaller circles in the simulator — wrong for n = ${wrong.join(', n = ')}.`, 'bad');
    render();
  }

  function renderGuesses() {
    clear(guessHost);
    TARGETS.forEach((t) => {
      const sel = h('select', {
        class: 'josephus-select',
        disabled: finished,
        'aria-label': `Predicted survivor for n = ${t}`,
        onChange: (e) => setPred(t, e.target.value),
      },
        h('option', { value: '' }, 'Choose…'),
        Array.from({ length: t }, (_, i) => h('option', { value: String(i + 1) }, String(i + 1))),
      );
      sel.value = preds[t];
      guessHost.append(h('label', { class: 'josephus-guess' },
        h('span', {}, `Circle of ${t}`),
        sel,
      ));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: submitPreds }, 'Check predictions'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => { preds = { 10: '', 13: '', 20: '' }; api.setStatus('Predictions cleared.', 'info'); render(); } }, 'Clear predictions'),
    );
  }

  function renderSim() {
    clear(simHead);
    SIM_SIZES.forEach((n) => {
      simHead.append(h('button', {
        type: 'button',
        class: `chip-btn${n === simN ? ' selected' : ''}`,
        'aria-pressed': String(n === simN),
        disabled: finished,
        onClick: () => resetSim(n),
      }, `n = ${n}`));
    });

    clear(simHost);
    const W = 390, H = 390, cx = 195, cy = 195, rad = 150;
    const svg = svgBoard(`0 0 ${W} ${H}`, { role: 'group', 'aria-label': `Josephus circle for n = ${simN}` });
    svg.append(s('circle', { cx, cy, r: rad + 28, fill: 'none', stroke: 'var(--line-2)', 'stroke-width': 1.5, 'stroke-dasharray': '5 6' }));
    const aliveSet = new Set(alive);
    const pointerPerson = alive[pointer];
    for (let i = 0; i < simN; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / simN;
      const x = cx + rad * Math.cos(angle);
      const y = cy + rad * Math.sin(angle);
      const person = i + 1;
      const isAlive = aliveSet.has(person);
      const isPointer = isAlive && person === pointerPerson;
      const isLast = person === lastOut;
      const g = s('g', { class: `josephus-node${isAlive ? '' : ' out'}${isPointer ? ' pointer' : ''}${isLast ? ' last-out' : ''}` });
      g.append(
        s('circle', { cx: x, cy: y, r: 17, fill: isAlive ? (isPointer ? 'var(--accent)' : 'var(--card)') : 'var(--paper-2)', stroke: isAlive ? (isPointer ? 'var(--accent)' : 'var(--teal)') : 'var(--line)', 'stroke-width': isAlive ? 2.4 : 1.2 }),
        s('text', { x, y: y + 4.5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: isAlive ? (isPointer ? '#fff' : 'var(--ink)') : 'var(--ink-3)' }, String(person)),
      );
      if (!isAlive) g.append(s('text', { x: x + 13, y: y - 12, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: 'var(--red)' }, '✕'));
      press(g, () => {
        if (finished || alive.length <= 1) return;
        api.setStatus(isAlive ? `Person ${person} is still in the circle.${isPointer ? ' The next count starts here.' : ''}` : `Person ${person} was already eliminated.`, 'info');
      }, `Person ${person}${isAlive ? '' : ', eliminated'}`);
      svg.append(g);
    }
    svg.append(s('text', { x: cx, y: cy - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: 'var(--ink-3)' }, 'COUNT STARTS AT'));
    svg.append(s('text', { x: cx, y: cy + 20, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: 'var(--ink)' }, alive.length === 1 ? `Survivor ${alive[0]}` : `Person ${pointerPerson}`));
    simHost.append(svg);

    clear(simControls);
    simControls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || alive.length <= 1 || timer != null, onClick: simStep }, alive.length <= 1 ? 'Circle finished' : `Eliminate person ${alive[(pointer + 1) % alive.length]}`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || alive.length <= 1, onClick: simAuto }, timer != null ? 'Pause' : 'Auto-play'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: simUndo }, 'Undo'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => resetSim(simN) }, 'Reset circle'),
    );
    clear(orderHost);
    orderHost.textContent = eliminated.length
      ? `Eliminated: ${eliminated.join(', ')}${alive.length === 1 ? ` · survivor ${alive[0]}` : ''}`
      : 'No eliminations yet.';
    simNote.textContent = alive.length === 1
      ? `For n = ${simN}, the simulator leaves person ${alive[0]} standing. Does that match J(${simN}) = ${josephusSurvivor(simN)}?`
      : 'The highlighted person is where the next count of 1 begins; the next person clockwise is eliminated.';
    stats();
  }

  function render() {
    renderGuesses();
    renderSim();
  }

  root.append(
    h('section', { class: 'josephus-predict' },
      h('div', { class: 'section-title-row' }, h('span', { class: 'eyebrow' }, 'Predict'), h('strong', {}, 'Where should the survivor stand?')),
      guessHost,
      controls,
    ),
    h('section', { class: 'josephus-sim' },
      h('div', { class: 'section-title-row' }, h('span', { class: 'eyebrow' }, 'Simulate'), h('strong', {}, 'Watch the circle thin out')),
      simHead,
      simHost,
      orderHost,
      simNote,
      simControls,
    ),
  );
  api.setStatus('Predict survivors for circles of 10, 13, and 20. Use the simulator to test small cases and see the pattern.', 'info');
  render();
  return () => stop();
}
