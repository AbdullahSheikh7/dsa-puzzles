import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 121,
  title: 'Super-Egg Testing',
  difficulty: 'Harder',
  strategies: ['Worst-case analysis', 'Greedy backwards', 'Recurrences'],
  page: '63',
  source: { hint: '79', solution: '197' },
  par: '14 drops',
  tagline: 'Two super-strong eggs, one hundred floors, and an adversary who decides when they crack.',
  statement: 'A firm has invented a super-strong egg. To advertise it, they must determine the highest floor in a 100-story building from which the egg can be dropped without breaking. You have two identical eggs. An egg can be dropped repeatedly until it breaks; once broken it is gone. What is the minimum number of drops that guarantees finding the highest safe floor in every case?',
  icon: '<path d="M16 3c5 8 8 13 8 18a8 8 0 0 1-16 0c0-5 3-10 8-18Z"/><path d="M9 21c2 2 5 3 8 3"/><path d="M16 3v29" stroke-dasharray="2 4"/>',
  hints: [
    'Let H(k) be the largest number of floors for which the problem can be solved using at most k drops. Reason backwards from the budget of drops.',
    'If the first drop is from floor k, then a break leaves one egg and k − 1 drops, so you can afford to have only k − 1 uncertain floors below; a survival leaves k − 1 drops to cover the rest. Inductively H(k) = H(k − 1) + k = k(k + 1)/2.',
    'Find the smallest k with k(k + 1)/2 ≥ 100. Since 13·14/2 = 91 < 100 and 14·15/2 = 105 ≥ 100, the answer is 14. One simple plan drops the first egg from floors 14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100, and uses the second egg sequentially after a break.',
  ],
  solution: {
    answer: '14 drops are necessary and sufficient.',
    steps: [
      'Let H(k) be the maximum number of floors that two eggs can handle with k drops. With one drop (k = 1), you can test one floor: drop from floor 1; if it survives the answer is 1, if it breaks the answer is 0. So H(1) = 1.',
      'For the first drop, choose floor f. If the egg breaks, one egg remains and f − 1 lower floors must be checked one by one: that costs f − 1 further drops, so f − 1 ≤ k − 1, i.e. f ≤ k. If it survives, the remaining k − 1 drops must cover H(k − 1) more floors. The best first drop is therefore f = k, giving H(k) = k + H(k − 1).',
      'Unrolling gives H(k) = k + (k − 1) + · · · + 1 = k(k + 1)/2. We need H(k) ≥ 100. Since 13·14/2 = 91 < 100 and 14·15/2 = 105 ≥ 100, the minimum is k = 14.',
      'A concrete optimal first-egg schedule is 14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100 (jumps of 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 1). When the first egg breaks at one of these floors, test the floors between the previous safe floor and this floor in order with the second egg. The worst case is 14 drops.',
      'The cabinet’s adversary always chooses the outcome (break or survive) that leaves the largest worst-case remainder, so any strategy that uses a suboptimal drop will be pushed past 14.',
    ],
    why: 'This is worst-case analysis with a resource that can be consumed: an egg that breaks is gone. The key is to think of each drop from the first egg as buying a block of floors whose size shrinks by one each time, because one drop has been spent and if the egg breaks the remaining single egg must walk up the block floor by floor. The triangular sum 14 + 13 + … + 1 = 105 is the most that 14 drops can cover, while 13 drops can cover only 91. The minimax adversary in the interactive version makes the bound concrete: it plays the branch with the largest remaining worst-case depth.',
  },
};

export const FLOORS = 100;
export const EGGS = 2;

/** Worst-case minimum drops for threshold in [lo, hi] with `eggs` eggs. */
export function worstDrops(lo, hi, eggs, memo = new Map()) {
  if (lo >= hi) return 0;
  if (eggs <= 0) return Infinity;
  if (eggs === 1) return hi - lo;
  const key = `${lo},${hi},${eggs}`;
  if (memo.has(key)) return memo.get(key);
  let best = Infinity;
  for (let f = lo + 1; f <= hi; f++) {
    const breaks = worstDrops(lo, f - 1, eggs - 1, memo);
    const survives = worstDrops(f, hi, eggs, memo);
    const cost = 1 + Math.max(breaks, survives);
    if (cost < best) best = cost;
  }
  memo.set(key, best);
  return best;
}

export const minDrops = (floors, eggs = 2) => worstDrops(0, floors, eggs);

/** Maximum number of floors coverable with k drops and two eggs (H(k)). */
export const maxFloorsTwoEggs = (k) => (k * (k + 1)) / 2;

/** All floors achieving the minimax value for the current state. */
export function optimalDropFloors(lo, hi, eggs) {
  if (lo >= hi || eggs <= 0) return [];
  const memo = new Map();
  const target = worstDrops(lo, hi, eggs, memo);
  const floors = [];
  for (let f = lo + 1; f <= hi; f++) {
    const cost = 1 + Math.max(
      worstDrops(lo, f - 1, eggs - 1, memo),
      worstDrops(f, hi, eggs, memo),
    );
    if (cost === target) floors.push(f);
  }
  return floors;
}

function outcomeFor(lo, hi, eggs, floor) {
  // Two possible result states after dropping at `floor`.
  const breakState = { lo, hi: floor - 1, eggs: eggs - 1 };
  const surviveState = { lo: floor, hi, eggs };
  const breakWorst = worstDrops(breakState.lo, breakState.hi, breakState.eggs);
  const surviveWorst = worstDrops(surviveState.lo, surviveState.hi, surviveState.eggs);
  // Adversary picks the branch with the larger remaining requirement.
  // On a tie it breaks the egg if that still leaves a solvable state, to keep pressure on.
  const broke = breakWorst >= surviveWorst;
  return { broke, breakWorst, surviveWorst, next: broke ? breakState : surviveState };
}

export function mount(root, api) {
  let lo = 0;
  let hi = FLOORS;
  let eggs = EGGS;
  let drops = 0;
  let history = [];
  let finished = false;
  let failed = false;
  let lastResult = null;
  let dropLog = [];

  const readout = h('div', { class: 'egg-readout' });
  const towerHost = h('div', { class: 'egg-tower-host' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const logHost = h('div', { class: 'egg-log' });

  function stats() {
    api.setStats([
      { label: 'Drops', value: `${drops}${drops > 14 ? ' (over 14)' : ''}/14`, tone: drops > 14 ? 'warn' : '' },
      { label: 'Eggs left', value: eggs },
      { label: 'Possible safe floors', value: hi - lo + 1 },
    ]);
  }

  function reset() {
    lo = 0; hi = FLOORS; eggs = EGGS; drops = 0; history = [];
    finished = false; failed = false; lastResult = null; dropLog = [];
    api.setStatus('Click a floor to drop an egg. The adversary chooses break or survive to make your remaining job as hard as possible.', 'info');
    render();
  }

  function drop(floor) {
    if (finished || failed) return;
    if (floor <= lo) {
      api.setStatus(`Floor ${floor} is already known safe (floor ${lo} or below). Drop on a floor in ${lo + 1}–${hi}.`, 'warn');
      return;
    }
    if (floor > hi) {
      api.setStatus(`Floor ${floor} is already known to break an egg. Choose a floor in ${lo + 1}–${hi}.`, 'warn');
      return;
    }
    history.push({ lo, hi, eggs, drops, lastResult, dropLog: dropLog.slice() });
    const outcome = outcomeFor(lo, hi, eggs, floor);
    drops += 1;
    lastResult = { floor, broke: outcome.broke };
    dropLog.push(lastResult);
    lo = outcome.next.lo;
    hi = outcome.next.hi;
    eggs = outcome.next.eggs;
    if (lo === hi) {
      finished = true;
      const safe = lo;
      const par = 14;
      render();
      api.win({
        moves: drops,
        par,
        detail: `Highest safe floor identified as ${safe} in ${drops} drop${drops === 1 ? '' : 's'}${drops <= par ? ` — within the optimal guarantee of ${par}.` : `; the optimal guarantee is ${par}.`}`,
        optimal: drops <= par,
      });
      return;
    }
    if (eggs <= 0) {
      failed = true;
      api.fail('both eggs broken with floors unresolved');
      api.setStatus(`Both eggs are broken and ${hi - lo + 1} floors (${lo + 1}–${hi}) are still unresolved — you cannot test further. Undo or reset.`, 'bad');
      render();
      return;
    }
    api.setStatus(outcome.broke
      ? `Drop from floor ${floor}: CRACK. That egg is gone. Highest safe floor is now in ${lo}–${hi}.`
      : `Drop from floor ${floor}: survives. Highest safe floor is now in ${lo}–${hi}.`, outcome.broke ? 'warn' : 'good');
    render();
  }

  function undo() {
    if (!history.length || (finished && !failed)) {
      if (finished) api.setStatus('The puzzle is already solved — reset to play another case.', 'info');
      return;
    }
    const snap = history.pop();
    lo = snap.lo; hi = snap.hi; eggs = snap.eggs; drops = snap.drops; lastResult = snap.lastResult;
    dropLog = snap.dropLog;
    finished = false; failed = false;
    api.setStatus('Last drop undone.', 'info');
    render();
  }

  function renderStatsReadout() {
    clear(readout);
    readout.append(
      h('div', { class: 'egg-range' },
        h('span', { class: 'egg-range-label' }, 'Unresolved interval'),
        h('strong', {}, `${lo + 1} … ${hi}`),
        h('small', {}, `known safe ≤ ${lo} · known break > ${hi}`),
      ),
      h('div', { class: 'egg-minimax' },
        h('span', { class: 'egg-range-label' }, 'Worst case from here'),
        h('strong', {}, Number.isFinite(worstDrops(lo, hi, eggs)) ? `${worstDrops(lo, hi, eggs)} more drops` : 'impossible'),
      ),
    );
  }

  function renderTower() {
    clear(towerHost);
    const grid = h('div', { class: 'egg-tower', role: 'group', 'aria-label': 'Floors 1 to 100' });
    // Top row is 100..91, bottom row 1..10.
    for (let row = 9; row >= 0; row--) {
      for (let col = 0; col < 10; col++) {
        const floor = row * 10 + col + 1;
        let state = 'unknown';
        if (floor <= lo) state = 'safe';
        else if (floor > hi) state = 'broken';
        const isLast = lastResult && lastResult.floor === floor;
        grid.append(h('button', {
          type: 'button',
          class: `egg-floor ${state}${isLast ? (lastResult.broke ? ' last-break' : ' last-safe') : ''}`,
          disabled: finished || failed || state !== 'unknown',
          'aria-label': `Floor ${floor}, ${state}`,
          title: `Drop from floor ${floor}`,
          onClick: () => drop(floor),
        }, String(floor)));
      }
    }
    towerHost.append(
      h('div', { class: 'egg-tower-legend' },
        h('span', {}, h('span', { class: 'swatch egg-swatch-safe' }), 'Known safe'),
        h('span', {}, h('span', { class: 'swatch egg-swatch-unknown' }), 'Unknown'),
        h('span', {}, h('span', { class: 'swatch egg-swatch-broken' }), 'Breaks'),
      ),
      grid,
    );
  }

  function renderLog() {
    clear(logHost);
    if (!dropLog.length) {
      logHost.append(h('span', { class: 'note' }, 'No drops yet. Each drop must be at a still-unknown floor.'));
      return;
    }
    const entries = dropLog.map((entry, i) => h('span', { class: `egg-log-row ${entry.broke ? 'broke' : 'survived'}` },
      h('strong', {}, `#${i + 1}`),
      h('span', {}, `floor ${entry.floor}`),
      h('span', { class: 'egg-log-result' }, entry.broke ? 'break' : 'survive'),
    ));
    logHost.append(h('span', { class: 'egg-log-title' }, 'Drop history'), h('div', { class: 'egg-log-rows' }, entries));
  }

  function render() {
    renderStatsReadout();
    renderTower();
    renderLog();
    clear(controls);
    const best = optimalDropFloors(lo, hi, eggs);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: !history.length || (finished && !failed), onClick: undo }, 'Undo drop'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished && !failed, onClick: () => {
        if (drops > 0 && !window.confirm('Start a fresh 100-floor case?')) return;
        reset();
      } }, 'Reset'),
      h('button', {
        type: 'button', class: 'btn ghost', disabled: finished || failed || !best.length,
        onClick: () => {
          // Advice button only nudges: it names the optimal drop floors, not the outcome.
          api.setStatus(`Minimax drop floor${best.length === 1 ? '' : 's'} from this state: ${best.join(', ')}.`, 'info');
        },
      }, 'Show minimax drop'),
    );
    note.textContent = failed
      ? 'Both eggs broke with more than one candidate floor left. Undo the last drop or reset.'
      : finished
        ? `Threshold found: the highest safe floor is ${lo}. Total drops: ${drops}.`
        : `Pick any unknown floor. A green floor is known safe, a red floor is known to break, and the adversary always takes the worse branch. ${lastResult ? (lastResult.broke ? `Last drop at ${lastResult.floor} broke an egg.` : `Last drop at ${lastResult.floor} survived.`) : ''}`;
    stats();
  }

  root.append(readout, towerHost, note, controls, logHost);
  reset();
  return () => {};
}
