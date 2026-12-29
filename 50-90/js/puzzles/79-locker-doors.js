import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 79,
  title: 'Locker Doors',
  difficulty: 'Medium',
  strategies: ['Divisor counting', 'Number theory', 'Invariants'],
  page: '51',
  source: { hint: '77', solution: '148' },
  par: '⌊√n⌋ open',
  tagline: 'A hundred lockers, a hundred passes, and one perfect-square secret.',
  statement: 'A hallway has 100 lockers, all closed. On pass i (from 1 to 100) you toggle every i-th locker: 2, 4, 6, … on pass 2, then 3, 6, 9, … on pass 3, and so on. After pass 100, which lockers are open, and how many are open?',
  icon: '<rect x="5" y="4" width="22" height="24" rx="2"/><path d="M5 12h22M5 20h22M12 8h2M12 16h2M12 24h2"/>',
  hints: [
    'Trace the algorithm by hand for, say, n = 10, and look at which doors survive open.',
    'Locker i is toggled once for every divisor of i. Divisors usually come in pairs j and i/j — except when i is a perfect square and its square root is its own partner.',
    'Only perfect squares have an odd number of divisors, so exactly the square-numbered lockers stay open. For 100 lockers that is 1, 4, 9, 16, 25, 36, 49, 64, 81, 100 — ten lockers, equal to ⌊√100⌋.',
  ],
  solution: {
    answer: 'The open lockers are exactly the perfect squares: 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100. There are 10 open lockers.',
    steps: [
      'Locker i starts closed and is toggled on pass j exactly when j divides i. So after all 100 passes, locker i is open iff i has an odd number of positive divisors.',
      'Pair each divisor j of i with i/j. All divisors pair off unless j = i/j, i.e. unless i is a perfect square and j = √i.',
      'Therefore an odd number of divisors occurs exactly for perfect squares. Below 100 these are 1², 2², …, 10²: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.',
      'In general, for n lockers the open ones are the squares k² ≤ n, and their number is ⌊√n⌋.',
    ],
    why: 'The key observation is that the order of the passes does not matter for the final state — each pass either toggles a door or does not, and toggling twice cancels. The final state of door i depends only on the parity of d(i), its divisor count. The pairing argument (j ↔ i/j) shows d(i) is odd precisely when i is a square. In algorithmic terms, tracing n = 10 reveals the pattern and the divisor argument proves it; counting squares up to n is just the integer square root ⌊√n⌋. The lab below lets you watch the passes for small n.',
  },
};

/** Simulate one pass: toggle lockers whose 1-based number is a multiple of `pass`. */
export function lockerPass(doors, pass) {
  const next = doors.slice();
  for (let i = pass; i <= next.length; i += pass) next[i - 1] ^= 1;
  return next;
}

/** Simulate all n passes from all-closed; returns array of 0/1 final states. */
export function simulateLockers(n) {
  let doors = new Array(n).fill(0);
  for (let pass = 1; pass <= n; pass++) doors = lockerPass(doors, pass);
  return doors;
}

export function openLockersFromSimulation(n) {
  return simulateLockers(n).map((v, i) => (v ? i + 1 : null)).filter((v) => v != null);
}

export function perfectSquaresUpTo(n) {
  const out = [];
  for (let k = 1; k * k <= n; k++) out.push(k * k);
  return out;
}

export function openCount(n) {
  return Math.floor(Math.sqrt(n));
}

export const MAIN_N = 100;
const LAB_SIZES = [10, 16, 25];
const ANSWER = new Set(perfectSquaresUpTo(MAIN_N));

export function mount(root, api) {
  const marked = new Set();
  let finished = false;
  let checks = 0;

  // Lab state
  let labN = 10;
  let labDoors = new Array(10).fill(0);
  let labPass = 0;

  const labHead = h('div', { class: 'locker-lab-head' });
  const labGrid = h('div', { class: 'locker-lab-grid' });
  const labControls = h('div', { class: 'controls' });
  const labNote = h('div', { class: 'locker-lab-note' });
  const mainGrid = h('div', { class: 'locker-main-grid' });
  const mainReadout = h('div', { class: 'locker-readout' });
  const controls = h('div', { class: 'controls' });

  function stats() {
    api.setStats([
      { label: 'Marked open', value: `${marked.size}/100` },
      { label: 'Checks', value: checks },
    ]);
  }

  function resetLab(n = labN) {
    labN = n;
    labDoors = new Array(n).fill(0);
    labPass = 0;
    renderLab();
  }

  function nextPass() {
    if (labPass >= labN) return;
    labPass += 1;
    labDoors = lockerPass(labDoors, labPass);
    renderLab();
  }

  function runAll() {
    while (labPass < labN) { labPass += 1; labDoors = lockerPass(labDoors, labPass); }
    renderLab();
  }

  function renderLab() {
    clear(labHead);
    LAB_SIZES.forEach((size) => {
      labHead.append(h('button', {
        type: 'button',
        class: `chip-btn${size === labN ? ' selected' : ''}`,
        disabled: finished,
        'aria-pressed': String(size === labN),
        onClick: () => resetLab(size),
      }, `n = ${size}`));
    });
    clear(labGrid);
    labGrid.style.setProperty('--cols', String(labN === 25 ? 5 : labN === 16 ? 4 : 5));
    labDoors.forEach((v, i) => {
      labGrid.append(h('span', { class: `locker-lab-door${v ? ' open' : ''}`, title: `Locker ${i + 1}` }, String(i + 1)));
    });
    clear(labNote);
    const openNow = labDoors.map((v, i) => (v ? i + 1 : null)).filter(Boolean);
    labNote.append(
      h('span', {}, labPass === 0
        ? 'All doors closed. Step through the passes to watch the toggles.'
        : labPass >= labN
          ? `After all ${labN} passes, open lockers: ${openNow.join(', ')}.`
          : `After pass ${labPass} (multiples of ${labPass} toggled): ${openNow.length} open.`),
    );
    clear(labControls);
    labControls.append(
      h('button', { type: 'button', class: 'btn small primary', disabled: finished || labPass >= labN, onClick: nextPass }, labPass >= labN ? 'Lab finished' : `Run pass ${labPass + 1} →`),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished || labPass >= labN, onClick: runAll }, 'Run all passes'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished || labPass === 0, onClick: () => resetLab(labN) }, 'Reset lab'),
    );
  }

  function toggleLocker(n) {
    if (finished) return;
    if (marked.has(n)) marked.delete(n); else marked.add(n);
    api.setStatus(`${marked.size} locker${marked.size === 1 ? '' : 's'} marked as open.`, 'info');
    render();
  }

  function checkPrediction() {
    if (finished) return;
    if (marked.size === 0) {
      api.setStatus('Mark the lockers you believe are open before checking.', 'warn');
      return;
    }
    const hit = [...marked].filter((n) => ANSWER.has(n)).length;
    const extra = marked.size - hit;
    const missing = ANSWER.size - hit;
    checks += 1;
    if (extra === 0 && missing === 0) {
      finished = true;
      render();
      api.win({
        moves: checks,
        par: 1,
        detail: `Correct — exactly the 10 perfect squares up to 100 stay open: ${[...ANSWER].join(', ')}.`,
      });
      return;
    }
    api.fail('incorrect locker set');
    api.setStatus(`Not quite. ${hit} of your marked lockers are truly open, ${extra} are not, and you are missing ${missing} open locker${missing === 1 ? '' : 's'}.`, 'bad');
    render();
  }

  function clearMarks() {
    if (finished) return;
    marked.clear();
    api.setStatus('All locker marks cleared.', 'info');
    render();
  }

  function render() {
    renderLab();

    clear(mainGrid);
    for (let n = 1; n <= MAIN_N; n++) {
      const on = marked.has(n);
      mainGrid.append(h('button', {
        type: 'button',
        class: `locker-main-door${on ? ' marked' : ''}`,
        disabled: finished,
        'aria-pressed': String(on),
        'aria-label': `Locker ${n}${on ? ', marked as open' : ''}`,
        onClick: () => toggleLocker(n),
      }, String(n)));
    }
    clear(mainReadout);
    mainReadout.append(
      h('span', { class: 'locker-readout-main' }, `Marked open: ${marked.size}`),
      h('span', { class: 'note left' }, 'Tap a locker to mark or unmark it. When you have the complete set for n = 100, check it.'),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: checkPrediction }, 'Check open lockers'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || marked.size === 0, onClick: clearMarks }, 'Clear marks'),
    );
    stats();
  }

  root.append(
    h('section', { class: 'locker-lab' },
      h('div', { class: 'locker-section-title' }, h('span', { class: 'eyebrow' }, 'Discovery lab'), h('strong', {}, 'Watch the passes on a smaller hall')),
      labHead, labGrid, labNote, labControls,
    ),
    h('section', { class: 'locker-main' },
      h('div', { class: 'locker-section-title' }, h('span', { class: 'eyebrow' }, 'Your prediction · n = 100'), h('strong', {}, 'Which doors are open after pass 100?')),
      mainGrid, mainReadout, controls,
    ),
  );
  api.setStatus('Use the small lab to discover the pattern, then mark every open locker in the 100-door grid.', 'info');
  render();
  return () => {};
}
