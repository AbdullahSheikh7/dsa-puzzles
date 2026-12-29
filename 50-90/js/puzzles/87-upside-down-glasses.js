import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 87,
  title: 'Upside-Down Glasses',
  difficulty: 'Medium',
  strategies: ['Parity invariant', 'Constructive algorithm', 'Lower bounds'],
  page: '53',
  source: { hint: '77', solution: '157' },
  par: 'even n: n moves; odd n: impossible',
  tagline: 'Every move flips exactly n − 1 glasses, so the parity of upside-down glasses never changes when n is odd.',
  statement: 'There are n glasses on a table, all standing upside down. In one move you may turn over exactly n − 1 of them. Determine all values of n for which all glasses can be turned up, and outline an algorithm that does it in the minimum number of moves.',
  icon: '<path d="M5 8h6l1 12H4zM14 8h6l1 12h-8zM23 8h6l1 12h-8z" /><path d="M4 22h27" opacity=".5"/><path d="M8 6l4 4M17 6l4 4" opacity=".6"/>',
  hints: [
    'Count the number of upside-down glasses modulo 2. Initially that number is n.',
    'In one move exactly n − 1 glasses are flipped. If n is odd, n − 1 is even, so the parity of the number of upside-down glasses never changes — it stays odd and can never reach 0. Hence odd n is impossible.',
    'For even n, leave glass 1 untouched and flip the other n − 1; then leave glass 2 untouched, and so on through glass n. After these n moves every glass has been flipped exactly n − 1 times, an odd number, so all n are up. Fewer than n moves cannot work because any two consecutive moves together affect either 0 or 2 glasses, so each glass needs its own “omission” move.',
  ],
  solution: {
    answer: 'A solution exists exactly when n is even. For even n the minimum is n moves: on move i (i = 1, …, n) turn over every glass except glass i.',
    steps: [
      'Represent each glass by 1 if it is upside down and 0 if it is up. Initially all n entries are 1; the goal is all 0.',
      'Each move flips exactly n − 1 entries. If n is odd, then n − 1 is even, so the sum of the entries modulo 2 changes by an even number and therefore stays equal to its initial value n mod 2 = 1. The goal sum is 0 mod 2, so odd n is impossible.',
      'Now suppose n is even. On move i leave glass i alone and turn over the other n − 1 glasses, for i = 1, 2, …, n.',
      'A fixed glass j is untouched on move j and is flipped on each of the other n − 1 moves. Since n is even, n − 1 is odd, so glass j is flipped an odd number of times and ends up right-side up. This holds for every j, so after n moves all glasses are up.',
      'Why can no solution use fewer than n moves? Suppose m moves work, and let xᵢ be the number of moves that omit glass i. Then Σxᵢ = m and glass i is flipped m − xᵢ times, which must be odd for every i. Hence every xᵢ has the same parity as m. If m were odd, every xᵢ would be even, so m = Σxᵢ would be even — a contradiction. Thus m is even, every xᵢ is odd, and therefore xᵢ ≥ 1 for all n glasses. Summing gives m = Σxᵢ ≥ n.',
      'Therefore the minimum is n moves for even n, and no solution exists for odd n.',
    ],
    why: 'The odd case is settled by a parity invariant: flipping an even number of glasses cannot change whether the number of upside-down glasses is odd or even. The even case is constructive: omitting a different glass each time guarantees every glass is flipped n − 1 times, which is odd. The lower bound counts omissions — each glass must be omitted at least once to receive an odd number of flips, requiring n moves.',
  },
};

export function isGlassSolvable(n) {
  return Number.isInteger(n) && n > 0 && n % 2 === 0;
}

export function minGlassMoves(n) {
  return isGlassSolvable(n) ? n : null;
}

export function initialGlasses(n) {
  return new Array(n).fill(true);
}

export function isAllGlassUp(state) {
  return state.every((down) => !down);
}

export function upsideDownCount(state) {
  return state.filter(Boolean).length;
}

/** Flip every glass except the one at index `leave`. */
export function applyGlassMove(state, leave) {
  if (!Number.isInteger(leave) || leave < 0 || leave >= state.length) return state.slice();
  return state.map((down, i) => (i === leave ? down : !down));
}

/** The book's optimal sequence for even n; null for odd n. */
export function solveGlasses(n) {
  if (!isGlassSolvable(n)) return null;
  let state = initialGlasses(n);
  const moves = [];
  for (let leave = 0; leave < n; leave++) {
    moves.push(leave);
    state = applyGlassMove(state, leave);
  }
  return { moves, state };
}

export function mount(root, api) {
  let n = 4;
  let state = initialGlasses(n);
  let moves = 0;
  let history = [];
  let verdictParity = '';
  let verdictMoves = '';
  let verdictOk = false;
  let finished = false;

  const sizeHost = h('div', { class: 'glasses-sizes' });
  const boardHost = h('div', { class: 'glasses-board' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'glasses-quiz' });
  const feedback = h('p', { class: 'feedback' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    state = initialGlasses(n);
    moves = 0;
    history = [];
    api.setStatus(`n = ${n}: click a glass to leave it untouched — all the other n − 1 glasses turn over.`, 'info');
    render();
  }

  function tryWin() {
    if (finished) return false;
    if (verdictOk && isAllGlassUp(state)) {
      finished = true;
      render();
      api.win({
        moves,
        par: n,
        optimal: moves === n,
        detail: `Even n = ${n}: all glasses turned up in ${moves} move${moves === 1 ? '' : 's'} (minimum n = ${n}). Parity verdict confirmed.`,
      });
      return true;
    }
    return false;
  }

  function leaveGlass(index) {
    if (finished) return;
    history.push(state.slice());
    state = applyGlassMove(state, index);
    moves += 1;
    if (isAllGlassUp(state)) {
      if (verdictOk) { tryWin(); return; }
      api.setStatus(`All glasses are up in ${moves} moves! Now state the parity verdict and check it.`, 'good');
    } else {
      api.setStatus(`Left glass ${index + 1} untouched; the other ${n - 1} flipped. Upside-down: ${upsideDownCount(state)} (parity ${upsideDownCount(state) % 2 === 0 ? 'even' : 'odd'}).`, 'info');
    }
    render();
  }

  function checkVerdict() {
    if (finished) return;
    if (!verdictParity || !verdictMoves) {
      api.setStatus('Choose both the solvability condition and the minimum move count.', 'warn');
      return;
    }
    const correctParity = verdictParity === 'even';
    const correctMoves = verdictMoves === 'n';
    if (!correctParity || !correctMoves) {
      verdictOk = false;
      api.fail('incorrect parity verdict');
      feedback.textContent = !correctParity
        ? 'Not quite: check what happens to the parity of the number of upside-down glasses when n is odd and n − 1 is even.'
        : 'The condition is right, but the minimum number of moves for even n needs another look at the omission argument.';
      feedback.className = 'feedback';
      render();
      return;
    }
    verdictOk = true;
    feedback.textContent = 'Correct verdict: solvable exactly for even n, in the minimum of n moves. Now solve the even board above to finish.';
    feedback.className = 'feedback good';
    if (!tryWin()) render();
  }

  function render() {
    clear(sizeHost);
    [4, 5, 6, 7].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `n = ${size}`)));

    clear(boardHost);
    boardHost.style.setProperty('--n', String(n));
    state.forEach((down, i) => boardHost.append(h('button', {
      type: 'button',
      class: `glass${down ? ' down' : ' up'}`,
      disabled: finished,
      'aria-label': `Glass ${i + 1}: ${down ? 'upside down' : 'up'}; click to leave it untouched and flip the other ${n - 1}`,
      onClick: () => leaveGlass(i),
    }, h('span', { class: 'glass-shape' }, down ? '∪' : '∩'), h('small', {}, String(i + 1)))));

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        state = history.pop(); moves -= 1; render();
      } }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Reset glasses'),
    );

    clear(quizHost);
    quizHost.append(
      selectField('For which n is a solution possible?', [['', 'Choose…'], ['even', 'Exactly even n'], ['odd', 'Exactly odd n'], ['all', 'All n'], ['none', 'No n']], verdictParity, (v) => { verdictParity = v; }, { disabled: finished }),
      selectField('Minimum moves when solvable', [['', 'Choose…'], ['n', 'n moves'], ['n-1', 'n − 1 moves'], ['2n', '2n moves'], ['n/2', 'n/2 moves']], verdictMoves, (v) => { verdictMoves = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: checkVerdict }, 'Check parity verdict'),
    );

    note.textContent = finished
      ? `Solved: even n works in n moves; odd n is impossible by parity.`
      : `${n} glasses, ${upsideDownCount(state)} upside down (parity ${upsideDownCount(state) % 2 === 0 ? 'even' : 'odd'}). Each move flips exactly ${n - 1} glasses.`;
    api.setStats([
      { label: 'Upside down', value: `${upsideDownCount(state)} / ${n}` },
      { label: 'Moves', value: moves },
      { label: 'Solvable', value: isGlassSolvable(n) ? `yes (n = ${n})` : 'no (odd n)' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Glass table'), h('strong', {}, 'Turn over exactly n − 1 glasses each move')),
    sizeHost, boardHost, controls, note,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Parity analysis'), h('strong', {}, 'Which n work, and how many moves?')),
    quizHost, feedback,
  );
  reset(4);
  return () => {};
}
