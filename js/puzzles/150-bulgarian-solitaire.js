import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 150,
  title: 'Bulgarian Solitaire',
  difficulty: 'Harder',
  strategies: ['Termination proofs', 'Monovariants', 'Diagonals'],
  page: '70',
  source: { hint: '81', solution: '238' },
  par: 'reach k…1',
  tagline: 'Take one coin from every pile, make a new pile — and watch every partition of a triangular number settle.',
  statement: 'Start with n coins, where n = 1 + 2 + … + k is a triangular number, divided arbitrarily into one or more piles. Repeatedly perform this operation: take one coin from each existing pile and form a new pile from the coins taken. Show that, no matter how the coins were divided, after finitely many iterations the piles are exactly of sizes k, k − 1, …, 1. In the cabinet, choose a triangular number and an initial partition, then run the process until it settles.',
  icon: '<circle cx="6" cy="25" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="12" cy="25" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="12" cy="13" r="2.2"/><circle cx="18" cy="25" r="2.2"/><circle cx="18" cy="19" r="2.2"/><circle cx="18" cy="13" r="2.2"/><circle cx="18" cy="7" r="2.2"/><path d="M23 9h5M23 15h5M23 21h5"/>',
  hints: [
    'First keep the piles in nonincreasing order of size. Show that the algorithm produces a loop of partitions, and that in a loop containing more than one partition no “sorting” of piles happens.',
    'Assign each coin a weight equal to its stack number plus its position in its stack from the bottom. The total weight is unchanged by an unsorted iteration but decreases whenever sorting is needed; hence no sorting can occur inside a loop. In an unsorted trajectory every coin travels along a diagonal, so only the largest diagonal can contain gaps.',
    'If n = 1 + 2 + … + k, the k diagonals must all be full: a missing k-th diagonal gives at most 1 + … + (k − 1) coins, and a coin on diagonal k + 1 forces all lower diagonals full and gives more than n coins. Hence the only possible loop is the single partition (k, k − 1, …, 1), and since the state space is finite the process must enter it.',
  ],
  solution: {
    answer: 'Every initial partition of the triangular number n = k(k + 1)/2 reaches the fixed partition (k, k − 1, …, 1) after finitely many iterations, and then stays there.',
    steps: [
      'Think of each pile as a stack of coins. On each iteration remove the bottom coin from every stack and place the collected coins in a new stack; then sort the stacks in nonincreasing order of size. Sorting is only a presentational convenience for the proof.',
      'The number of partitions of n is finite, so the process eventually repeats a partition — it enters a loop. The goal is to show the only possible loop is the single stable partition (k, k − 1, …, 1).',
      'First, no sorting can occur inside a loop. Give a coin in stack i at height j from the bottom weight i + j, and let the partition’s weight be the total. An unsorted iteration preserves every coin’s weight: bottom coins go to a new stack s + 1 at height 1, and other coins drop one level, i + j → (i + 1) + (j − 1). If moving the new stack into sorted position reorders stacks, the total weight strictly decreases. Therefore a loop cannot contain a step that needs sorting.',
      'Second, in a sorted-loop trajectory every coin moves along a diagonal of the staircase diagram (the diagonal tracks stack number + height). If there were an empty spot on diagonal d − 1 while a coin existed on diagonal d, those two would eventually collide at the same height — forcing a sort. Hence only the largest occupied diagonal may have empty spots.',
      'If n = 1 + 2 + … + k: there cannot be a coin on diagonal k + 1, because then all lower diagonals would be full and n would exceed 1 + … + k. There must be a coin on diagonal k, because otherwise at most 1 + … + (k − 1) coins fit. Thus diagonal k exists, all lower diagonals are full, and the only gaps allowed are none: the k diagonals contain exactly 1, 2, …, k coins. The partition is therefore (k, k − 1, …, 1).',
      'That partition is fixed: taking one coin from the piles k, k − 1, …, 1 leaves k − 1, k − 2, …, 0 and creates a new pile of size k, restoring the same multiset. Since the process must enter a loop and the only loop is this one-state loop, it reaches the stable partition after finitely many iterations. (The book notes the sharper bound of at most k² − k iterations.)',
    ],
    why: 'This is a termination proof by a monovariant plus a finite-state argument. The weight sum i + j turns “sorting happened” into a strictly decreasing quantity, which rules out sorting inside any cycle. Without sorting, each coin’s stack-plus-height changes predictably: on the staircase diagram every coin marches along a diagonal. If two diagonals are both partially filled, the coins and empty spots on adjacent diagonals eventually line up at equal height and force a sort — impossible in a cycle. For a triangular number the diagonal sizes are exactly 1 through k, so the only gap-free configuration is the staircase (k, k − 1, …, 1), which reproduces itself. Bulgarian solitaire was popularised by Martin Gardner; the proof paraphrased here follows the book’s solution and comments.',
  },
};

export const LEVELS = [
  { n: 10, k: 4 },
  { n: 15, k: 5 },
  { n: 21, k: 6 },
  { n: 28, k: 7 },
];

export const PRESETS = {
  10: [[6, 4], [10], [7, 3], [4, 4, 2]],
  15: [[15], [8, 7], [6, 5, 4], [5, 5, 5]],
  21: [[21], [10, 6, 5], [8, 7, 6], [9, 7, 5]],
  28: [[28], [12, 9, 7], [8, 7, 6, 4, 3]],
};

export function triangularK(n) {
  let k = 1;
  while ((k * (k + 1)) / 2 < n) k++;
  return (k * (k + 1)) / 2 === n ? k : null;
}

export const stablePartition = (k) => Array.from({ length: k }, (_, i) => k - i);

export function bulgarianStep(piles) {
  const s = piles.length;
  const next = piles.map((p) => p - 1).filter((p) => p > 0);
  next.push(s);
  next.sort((a, b) => b - a);
  return next;
}

export function isStableBulgarian(piles, k = triangularK(piles.reduce((a, b) => a + b, 0))) {
  if (!k) return false;
  const target = stablePartition(k);
  if (piles.length !== target.length) return false;
  return piles.every((p, i) => p === target[i]);
}

export function bulgarianRun(start, maxSteps = 1000) {
  let cur = start.slice().sort((a, b) => b - a);
  const states = [cur];
  for (let i = 0; i < maxSteps; i++) {
    if (isStableBulgarian(cur)) return { states, iterations: i, stable: true };
    cur = bulgarianStep(cur);
    states.push(cur);
    if (states.length > 200 && states.slice(0, -1).some((s) => s.join(',') === cur.join(','))) {
      return { states, iterations: i + 1, stable: false, loop: cur };
    }
  }
  return { states, iterations: maxSteps, stable: isStableBulgarian(cur) };
}

export function mount(root, api) {
  let n = 10;
  let k = 4;
  let piles = [6, 4];
  let iterations = 0;
  let history = [];
  let finished = false;
  let timer = null;
  let lastNew = null;
  let presetIndex = 0;

  const levelBar = h('div', { class: 'bg-levels' });
  const presetBar = h('div', { class: 'bg-presets' });
  const targetHost = h('div', { class: 'bg-target' });
  const pilesHost = h('div', { class: 'bg-piles-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const logHost = h('div', { class: 'bg-log' });

  function stop() {
    if (timer != null) { clearInterval(timer); timer = null; }
  }

  function stats() {
    api.setStats([
      { label: 'Iterations', value: iterations },
      { label: 'Piles', value: `${piles.length}/${k}` },
      { label: 'Coins', value: n },
    ]);
  }

  function randomPartition(coins) {
    const maxPiles = Math.max(2, Math.floor(Math.sqrt(2 * coins)));
    let parts;
    let guard = 0;
    do {
      const s = 2 + Math.floor(Math.random() * Math.max(1, maxPiles - 2));
      parts = new Array(s).fill(1);
      let left = coins - s;
      while (left > 0) {
        const idx = Math.floor(Math.random() * s);
        const add = Math.floor(Math.random() * Math.min(left, Math.max(1, Math.ceil(coins / s)))) + 1;
        parts[idx] += Math.min(add, left);
        left -= Math.min(add, left);
      }
      parts.sort((a, b) => b - a);
      guard += 1;
    } while (isStableBulgarian(parts, triangularK(coins)) && guard < 20);
    if (isStableBulgarian(parts, triangularK(coins))) parts = [coins, 1].slice(0, coins > 1 ? 2 : 1);
    return parts;
  }

  function setStart(coins, preset, index = 0, random = false) {
    stop();
    n = coins;
    k = triangularK(n);
    piles = preset.slice().sort((a, b) => b - a);
    iterations = 0;
    history = [];
    finished = false;
    lastNew = null;
    presetIndex = random ? -1 : index;
    api.setStatus(`${n} coins in ${piles.length} pile${piles.length === 1 ? '' : 's'}: ${piles.join(' + ')}. Target is the staircase ${stablePartition(k).join(' + ')}.`, 'info');
    render();
  }

  function selectLevel(level, random = false) {
    if (random) {
      setStart(level.n, randomPartition(level.n), -1, true);
    } else {
      const preset = PRESETS[level.n][0];
      setStart(level.n, preset, 0, false);
    }
  }

  function nextIteration(silent = false) {
    if (finished) return;
    const s = piles.length;
    history.push({ piles: piles.slice(), iterations, lastNew });
    const next = bulgarianStep(piles);
    piles = next;
    iterations += 1;
    lastNew = s;
    if (isStableBulgarian(piles, k)) {
      stop();
      finished = true;
      const bound = k * k - k;
      render();
      api.win({
        moves: iterations,
        detail: `Settled into the staircase ${stablePartition(k).join(' + ')} after ${iterations} iteration${iterations === 1 ? '' : 's'}${iterations <= bound ? ` (within the k² − k = ${bound} bound).` : '.'}`,
        optimal: iterations <= bound,
      });
      return;
    }
    if (!silent) {
      api.setStatus(`Took one coin from each of ${s} pile${s === 1 ? '' : 's'} and made a new pile of ${s}. Now: ${piles.join(' + ')}.`, 'info');
    }
    render();
  }

  function togglePlay() {
    if (finished) return;
    if (timer != null) {
      stop();
      api.setStatus('Auto-play paused.', 'info');
      render();
      return;
    }
    timer = setInterval(() => {
      if (finished) { stop(); return; }
      // silent step; render inside
      const s = piles.length;
      history.push({ piles: piles.slice(), iterations, lastNew });
      piles = bulgarianStep(piles);
      iterations += 1;
      lastNew = s;
      if (isStableBulgarian(piles, k)) {
        stop();
        finished = true;
        render();
        api.win({
          moves: iterations,
          detail: `Settled into the staircase ${stablePartition(k).join(' + ')} after ${iterations} iterations.`,
          optimal: iterations <= k * k - k,
        });
        return;
      }
      render();
    }, api.reducedMotion ? 700 : 520);
    api.setStatus('Auto-playing Bulgarian solitaire…', 'info');
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    stop();
    const snap = history.pop();
    piles = snap.piles;
    iterations = snap.iterations;
    lastNew = snap.lastNew;
    api.setStatus('Last iteration undone.', 'info');
    render();
  }

  function renderLevels() {
    clear(levelBar);
    LEVELS.forEach((level) => {
      levelBar.append(h('button', {
        type: 'button',
        class: `chip-btn${level.n === n ? ' selected' : ''}`,
        'aria-pressed': String(level.n === n),
        disabled: finished,
        onClick: () => {
          if (!finished && iterations > 0 && !window.confirm(`Switch to ${level.n} coins and start over?`)) return;
          selectLevel(level, false);
        },
      }, `${level.n} coins · k=${level.k}`));
    });
  }

  function renderPresets() {
    clear(presetBar);
    const presets = PRESETS[n];
    presets.forEach((preset, i) => {
      presetBar.append(h('button', {
        type: 'button',
        class: `bg-preset${presetIndex === i && !finished ? ' selected' : ''}`,
        disabled: finished,
        'aria-pressed': String(presetIndex === i),
        onClick: () => {
          if (!finished && iterations > 0 && !window.confirm('Load this starting partition and discard current progress?')) return;
          setStart(n, preset, i);
        },
      }, preset.join(' + ')));
    });
    presetBar.append(h('button', {
      type: 'button', class: 'bg-preset ghost', disabled: finished,
      onClick: () => {
        if (!finished && iterations > 0 && !window.confirm('Replace this run with a random starting partition?')) return;
        selectLevel({ n, k }, true);
      },
    }, 'Random partition'));
  }

  function renderPiles() {
    clear(pilesHost);
    const stage = h('div', { class: 'bg-piles', role: 'group', 'aria-label': `Current piles: ${piles.join(', ')}` });
    let newHighlighted = false;
    piles.forEach((size, idx) => {
      const highlight = !newHighlighted && lastNew != null && size === lastNew && idx < Math.max(1, piles.filter((p) => p === lastNew).length);
      if (highlight) newHighlighted = true;
      const stack = h('div', { class: `bg-pile${highlight ? ' new-pile' : ''}`, title: `Pile of ${size} coins` });
      stack.append(h('span', { class: 'bg-pile-size' }, String(size)));
      const coins = h('div', { class: 'bg-coins' });
      for (let c = 0; c < size; c++) coins.append(h('span', { class: 'bg-coin' }));
      stack.append(coins);
      stage.append(stack);
    });
    pilesHost.append(stage);
    clear(targetHost);
    targetHost.append(
      h('span', { class: 'pill accent' }, `Target · k = ${k}`),
      h('strong', {}, stablePartition(k).join(' + ')),
      h('span', { class: 'note' }, finished ? '— stable: one iteration returns the same pile sizes.' : '— the unique fixed partition of this triangular number.'),
    );
  }

  function renderLog() {
    clear(logHost);
    if (iterations === 0 && !history.length) {
      logHost.append(h('span', { class: 'note' }, 'No iterations yet.'));
      return;
    }
    logHost.append(h('span', { class: 'bg-log-title' }, `History (${iterations} iteration${iterations === 1 ? '' : 's'})`),
      h('div', { class: 'bg-log-rows' },
        history.slice(-12).map((snap, i) => h('span', { class: 'bg-log-row' }, `${snap.iterations + 1}: ${snap.piles.join(' + ')} → ${bulgarianStep(snap.piles).join(' + ')}`)),
      ));
  }

  function render() {
    renderLevels();
    renderPresets();
    renderPiles();
    renderLog();

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: () => nextIteration(false) }, finished ? 'Settled' : 'Next iteration →'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: togglePlay }, timer != null ? 'Pause' : 'Auto-play'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => setStart(n, PRESETS[n][0], 0) }, 'Reset preset'),
    );
    note.textContent = finished
      ? `Stable! ${piles.join(' + ')} is the staircase for ${n} coins. The process settled in ${iterations} iteration${iterations === 1 ? '' : 's'}.`
      : 'Each iteration removes one coin from every pile and creates a new pile whose size equals the old number of piles. Piles are shown sorted nonincreasing, left to right; the highlighted pile is the newest one.';
    stats();
  }

  root.append(levelBar, presetBar, targetHost, pilesHost, note, controls, logHost);
  selectLevel(LEVELS[0], false);
  return () => stop();
}
