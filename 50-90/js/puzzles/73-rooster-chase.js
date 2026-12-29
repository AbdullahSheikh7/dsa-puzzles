import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 73,
  title: 'Rooster Chase',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Greedy strategy', 'Adversarial game'],
  page: '50',
  source: { hint: '76', solution: '141' },
  par: 'Farmer second · max 14 moves',
  tagline: 'A checkerboard parity trap decides who moves first; a shrinking rectangle catches the rooster.',
  statement: 'On an 8 × 8 grid the farmer F starts in the lower-left corner and the rooster R in the upper-right. They alternate moving to an orthogonally neighbouring point. The farmer captures the rooster by moving onto its point. (a) Can the farmer force a capture moving first? (b) Moving second? If so, how many farmer moves can a resisting rooster force at worst?',
  icon: '<rect x="4" y="4" width="24" height="24" rx="2"/><path d="M4 12h24M4 20h24M12 4v24M20 4v24" opacity=".45"/><circle cx="8" cy="24" r="2.4" fill="currentColor"/><circle cx="24" cy="8" r="2.4" fill="currentColor"/><path d="M10 22l12-12" stroke-dasharray="2 3"/>',
  hints: [
    'Colour the grid like a chessboard. Initially the farmer and rooster occupy squares of the same colour. What happens to the colours after each move?',
    'A capture happens when the farmer steps onto a neighbouring rooster square — two adjacent squares have opposite colours. If the farmer moves first, the two counters always stay on the same colour after each full round and never become adjacent at the farmer’s turn.',
    'When the farmer moves second, keep the rooster inside the rectangle whose opposite corners are the farmer and the upper-right corner. Move right if the column gap is larger, otherwise up. The rectangle shrinks one side per farmer move, pushing the rooster to the corner; the worst case is 12 setup moves plus the capture, 14 farmer moves.',
  ],
  solution: {
    answer: '(a) No — moving first, the farmer cannot force a capture. (b) Yes — moving second, the farmer can force capture, and the worst case is 14 farmer moves.',
    steps: [
      'View the grid as the squares of an 8 × 8 chessboard. Initially F and R are on the same colour because (1,1) and (8,8) have the same parity.',
      'A capture occurs on the farmer’s move when the counters are adjacent, and adjacent squares have opposite colours. If the farmer moves first, each full round moves both counters once, so at the start of every farmer turn they still share a colour. They can never be adjacent then: capture is impossible.',
      'If the farmer moves second, consider the rectangle with corners at the farmer and the top-right corner. The rooster is always inside it. The farmer computes the row gap iR − iF and column gap jR − jF and moves to reduce the larger gap: right if the column gap is larger, up otherwise.',
      'Each farmer move shrinks the enclosing rectangle by one side; the rooster cannot cross the farmer or leave the top/right edges. After 12 such moves the rooster is trapped next to the farmer in the upper-right corner, and the farmer captures on move 14 at the latest.',
      'Therefore farmer-first is impossible, farmer-second wins, and the worst-case capture takes 14 farmer moves (the rooster can delay that long).',
    ],
    why: 'The first part is an invariant: checkerboard colour is preserved between the counters at the start of each farmer turn when the farmer moves first, while adjacency requires opposite colours. The second part is a greedy potential function — the maximum coordinate gap shrinks every farmer move, forcing the rooster into a corner. The game of Farmer vs. Rooster is finite once the farmer moves second, so shrinking the bounding rectangle to a single point gives both the strategy and the 14-move bound.',
  },
};

export const SIZE = 8;
export const FARMER_START = { r: 1, c: 1 };
export const ROOSTER_START = { r: 8, c: 8 };
export const CELL = { r: 1, c: 1 };

export function inBounds(pos, n = SIZE) {
  return pos.r >= 1 && pos.r <= n && pos.c >= 1 && pos.c <= n;
}

export function neighbors(pos, n = SIZE) {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dr, dc]) => ({ r: pos.r + dr, c: pos.c + dc }))
    .filter((p) => inBounds(p, n));
}

export function sameSquare(a, b) {
  return a.r === b.r && a.c === b.c;
}

export function isAdjacent(a, b) {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

export function initialChase() {
  return { farmer: { ...FARMER_START }, rooster: { ...ROOSTER_START } };
}

/** Farmer moves to an orthogonally adjacent square. */
export function applyFarmerMove(state, target, n = SIZE) {
  if (!inBounds(target, n) || !isAdjacent(state.farmer, target)) {
    return { ok: false, reason: 'The farmer must move one square up, down, left or right.' };
  }
  const farmer = { ...target };
  const captured = sameSquare(farmer, state.rooster);
  return { ok: true, state: { farmer, rooster: { ...state.rooster } }, captured };
}

/** Deterministic evasive rooster move: maximise the larger coordinate gap. */
export function evasiveRoosterMove(state, n = SIZE) {
  const options = neighbors(state.rooster, n).filter((p) => !sameSquare(p, state.farmer));
  if (!options.length) return { ...state.rooster };
  const gap = (p) => Math.max(p.r - state.farmer.r, p.c - state.farmer.c);
  options.sort((a, b) => gap(b) - gap(a) || b.r - a.r || b.c - a.c);
  return options[0];
}

export function applyRoosterMove(state, target) {
  return { farmer: { ...state.farmer }, rooster: { ...target } };
}

/** Farmer's greedy chasing move from book: reduce the larger gap. */
export function greedyFarmerMove(state) {
  const rowGap = state.rooster.r - state.farmer.r;
  const colGap = state.rooster.c - state.farmer.c;
  const delta = colGap > rowGap ? { r: 0, c: 1 } : { r: 1, c: 0 };
  const target = { r: state.farmer.r + delta.r, c: state.farmer.c + delta.c };
  if (!inBounds(target)) {
    return colGap > 0 ? { r: state.farmer.r, c: state.farmer.c + 1 } : { r: state.farmer.r + 1, c: state.farmer.c };
  }
  return target;
}

/** Play greedily (farmer second unless farmerFirst=true) against the evasive rooster. */
export function simulateChase({ farmerFirst = false, maxFarmerMoves = 40, n = SIZE } = {}) {
  let state = initialChase();
  let farmerMoves = 0;
  if (!farmerFirst) state = applyRoosterMove(state, evasiveRoosterMove(state, n));
  while (farmerMoves < maxFarmerMoves) {
    const target = greedyFarmerMove(state);
    const res = applyFarmerMove(state, target, n);
    if (!res.ok) break;
    state = res.state;
    farmerMoves += 1;
    if (res.captured) return { captured: true, farmerMoves, state, farmerFirst };
    state = applyRoosterMove(state, evasiveRoosterMove(state, n));
  }
  return { captured: false, farmerMoves, state, farmerFirst };
}

export function mount(root, api) {
  let state = initialChase();
  let mode = 'second'; // 'first' | 'second'
  let farmerMoves = 0;
  let challengeWon = false;
  let answerA = '';
  let answerB = '';
  let answerWorst = '';
  let finished = false;
  let history = [];

  const modeHost = h('div', { class: 'chase-modes' });
  const boardHost = h('div', { class: 'chase-board' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'chase-quiz' });
  const note = h('p', { class: 'note' });
  const feedback = h('p', { class: 'feedback' });

  function reset(nextMode = mode) {
    if (finished) return;
    mode = nextMode;
    state = initialChase();
    farmerMoves = 0;
    challengeWon = false;
    history = [];
    if (mode === 'second') state = applyRoosterMove(state, evasiveRoosterMove(state));
    api.setStatus(mode === 'second'
      ? 'The rooster moves first. Move the farmer; capture it in at most 14 farmer moves.'
      : 'The farmer moves first. Try to capture — and watch the checkerboard colours.', 'info');
    render();
  }

  function moveFarmer(target) {
    if (finished || challengeWon) return;
    const res = applyFarmerMove(state, target);
    if (!res.ok) {
      api.setStatus(res.reason, 'warn');
      return;
    }
    history.push({ state: JSON.parse(JSON.stringify(state)), farmerMoves });
    state = res.state;
    farmerMoves += 1;
    if (res.captured) {
      if (mode === 'second') {
        challengeWon = true;
        api.setStatus(`Captured in ${farmerMoves} farmer move${farmerMoves === 1 ? '' : 's'}. Complete the three predictions to finish.`, 'good');
      } else {
        api.setStatus('Captured! But with best play the rooster can always avoid this when the farmer starts.', 'info');
      }
      render();
      return;
    }
    state = applyRoosterMove(state, evasiveRoosterMove(state));
    if (mode === 'first' && farmerMoves >= 14) {
      api.setStatus('14 rounds and still no capture. With the farmer moving first, the rooster can evade forever by the checkerboard parity invariant.', 'warn');
    } else {
      api.setStatus(`Farmer move ${farmerMoves}. Rooster moved to (${state.rooster.r}, ${state.rooster.c}).`, 'info');
    }
    render();
  }

  function checkQuiz() {
    if (finished) return;
    if (!answerA || !answerB || !answerWorst) {
      api.setStatus('Answer both parts and the worst-case number of farmer moves.', 'warn');
      return;
    }
    const correct = answerA === 'no' && answerB === 'yes' && answerWorst === '14';
    if (!correct) {
      api.fail('incorrect rooster-chase analysis');
      api.setStatus(!answerA || !answerB || !answerWorst
        ? 'Choose every answer first.'
        : 'Not quite — check the colour argument for part (a) and the rectangle-shrinking count for part (b).', 'bad');
      render();
      return;
    }
    finished = true;
    render();
    api.win({
      moves: 1,
      par: 14,
      detail: 'Correct: farmer first cannot force capture; farmer second can, in at most 14 farmer moves. The checkerboard colour is the invariant; the shrinking rectangle is the greedy strategy.',
    });
  }

  function render() {
    clear(modeHost);
    [['first', 'Farmer moves first'], ['second', 'Farmer moves second']].forEach(([value, label]) => {
      modeHost.append(h('button', {
        type: 'button', class: 'chip-btn', 'aria-pressed': String(mode === value),
        disabled: finished || challengeWon, onClick: () => reset(value),
      }, label));
    });

    clear(boardHost);
    const sqs = [];
    for (let r = SIZE; r >= 1; r--) {
      for (let c = 1; c <= SIZE; c++) {
        const isFarmer = sameSquare(state.farmer, { r, c });
        const isRooster = sameSquare(state.rooster, { r, c });
        const canMove = !finished && !challengeWon && mode != null && isAdjacent(state.farmer, { r, c });
        sqs.push(h('button', {
          type: 'button',
          class: `chase-cell${(r + c) % 2 === 0 ? ' dark' : ''}${canMove ? ' reachable' : ''}${isFarmer ? ' farmer' : ''}${isRooster ? ' rooster' : ''}`,
          disabled: finished || challengeWon || !canMove,
          'aria-label': `Row ${r}, column ${c}${isFarmer ? ', farmer' : ''}${isRooster ? ', rooster' : ''}${canMove ? ', legal farmer move' : ''}`,
          onClick: () => moveFarmer({ r, c }),
        }, isFarmer ? 'F' : isRooster ? 'R' : ''));
      }
    }
    boardHost.append(h('div', { class: 'chase-grid', role: 'group', 'aria-label': '8 by 8 rooster chase board' }, sqs));

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length || challengeWon, onClick: () => {
        const snap = history.pop();
        state = snap.state; farmerMoves = snap.farmerMoves;
        api.setStatus('Last round undone.', 'info'); render();
      } }, 'Undo round'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(mode) }, 'Reset chase'),
    );

    clear(quizHost);
    quizHost.append(
      selectField('(a) Farmer moves first: can he force capture?', [['', 'Choose…'], ['yes', 'Yes'], ['no', 'No']], answerA, (v) => { answerA = v; }, { disabled: finished }),
      selectField('(b) Farmer moves second: can he force capture?', [['', 'Choose…'], ['yes', 'Yes'], ['no', 'No']], answerB, (v) => { answerB = v; }, { disabled: finished }),
      selectField('Worst-case farmer moves (farmer second)', [['', 'Choose…'], ['7', '7'], ['12', '12'], ['14', '14'], ['16', '16']], answerWorst, (v) => { answerWorst = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: checkQuiz }, 'Check analysis'),
    );
    feedback.textContent = finished ? 'Correct — parity rules out moving first, and the greedy rectangle strategy wins in at most 14 moves.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    note.textContent = challengeWon
      ? `Capture challenge cleared in ${farmerMoves} farmer moves.`
      : 'Click a highlighted square to move the farmer. In the second-mode challenge, the rooster moves first and after each farmer move.';
    api.setStats([
      { label: 'Farmer moves', value: farmerMoves },
      { label: 'Mode', value: mode === 'first' ? 'Farmer first' : 'Farmer second' },
      { label: 'Capture challenge', value: challengeWon ? 'cleared' : '—' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, '8 × 8 board'), h('strong', {}, 'Colour parity and the shrinking rectangle')),
    modeHost, boardHost, controls, note,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Your analysis'), h('strong', {}, 'Both parts of the question')),
    quizHost, feedback,
  );
  reset('second');
  return () => {};
}
