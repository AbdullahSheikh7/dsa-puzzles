import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 50,
  title: 'Last Ball',
  difficulty: 'Easier',
  strategies: ['Invariants', 'Parity'],
  page: '44',
  source: { hint: '75', solution: '122' },
  par: 'Black / White',
  tagline: 'Two balls out, one ball back — one colour count never changes its parity.',
  statement: 'A bag holds 20 black balls and 16 white balls. Repeatedly remove two balls; if they match, return a black ball, and if they differ, return a white ball. Continue until one ball remains. (a) Can you predict its colour? (b) What if the bag starts with 20 black and 15 white balls?',
  icon: '<circle cx="11" cy="12" r="6"/><circle cx="22" cy="20" r="5" fill="currentColor" opacity=".2"/><path d="M7 25h18"/>',
  hints: [
    'Think parities. Watch what happens to the number of white balls after each draw.',
    'The number of white balls changes by 0 or by 2 on every operation, while the total number of balls drops by one. So the parity of the white count is invariant.',
    'With 16 white balls (even), the last ball cannot be white — it must be black. With 15 white balls (odd), the last ball must be white. Black parity flips on every move, so it cannot predict the survivor.',
  ],
  solution: {
    answer: '(a) The last ball is black. (b) The last ball is white.',
    steps: [
      'Classify the three possible draws. Two black balls become one black ball: white count changes by 0. Two white balls become one black ball: white count drops by 2. One of each becomes one white ball: white count stays the same.',
      'In every case the parity (odd/even) of the number of white balls is preserved.',
      'Case (a): 16 is even, so when one ball remains the white count is even. It cannot be 1, hence it is 0 and the final ball is black.',
      'Case (b): 15 is odd, so when one ball remains the white count is odd. Hence it is 1 and the final ball is white. The black count flips parity on every move, which is why it gives no single prediction.',
    ],
    why: 'This is an invariant argument: the operation changes the white count only by an even amount, so its parity survives every step. The total count decreases each time until exactly one ball is left. Matching that final parity with a single ball (white = 1, black = 0) forces the colour. The lab below simulates draws so you can watch the invariant hold.',
  },
};

/** One reduction step for a pair. `kind` is BB, WW or BW. */
export function reducePair(black, white, kind) {
  if (kind === 'BB') return { black: black - 1, white };
  if (kind === 'WW') return { black: black + 1, white: white - 2 };
  if (kind === 'BW') return { black: black - 1, white };
  throw new Error(`unknown pair: ${kind}`);
}

export function parityInvariant(black, white) {
  return { white: white % 2, black: black % 2, total: (black + white) % 2 };
}

export function predictedLastBall(black, white) {
  return white % 2 === 0 ? 'black' : 'white';
}

export function simulateLastBall(black, white, rng = Math.random) {
  let b = black, w = white;
  const steps = [];
  if (b + w < 1) throw new Error('bag is empty');
  while (b + w > 1) {
    const bag = [...Array(b).fill('B'), ...Array(w).fill('W')];
    const i = Math.floor(rng() * bag.length);
    const first = bag.splice(i, 1)[0];
    const j = Math.floor(rng() * bag.length);
    const second = bag.splice(j, 1)[0];
    const kind = first === second ? `${first}${first}` : 'BW';
    const next = reducePair(b, w, kind);
    steps.push({ drawn: kind, before: { black: b, white: w }, after: next });
    b = next.black; w = next.white;
  }
  return { color: b === 1 ? 'black' : 'white', black: b, white: w, steps };
}

export function mount(root, api) {
  let scenario = 'a';
  let lab = { black: 20, white: 16, color: null, steps: 0, random: false };
  let predictionA = '';
  let predictionB = '';
  let invariant = '';
  let finished = false;

  const labHost = h('div', { class: 'lastball-bag' });
  const labControls = h('div', { class: 'controls' });
  const predictionHost = h('div', { class: 'lastball-predictions' });
  const checkHost = h('div', { class: 'controls' });
  const feedback = h('p', { class: 'feedback' });

  function startLab(which) {
    scenario = which;
    lab = which === 'a'
      ? { black: 20, white: 16, color: null, steps: 0, random: false }
      : { black: 20, white: 15, color: null, steps: 0, random: false };
    api.setStatus(which === 'a' ? 'Case (a): 20 black, 16 white. Draw pairs and watch the white count.' : 'Case (b): 20 black, 15 white. Draw pairs and watch the white count.', 'info');
    render();
  }

  function drawOne(useRandom) {
    if (finished || (lab.black + lab.white <= 1 && !lab.random)) return;
    if (lab.random) {
      while (lab.black + lab.white > 1) {
        const bag = [...Array(lab.black).fill('B'), ...Array(lab.white).fill('W')];
        const i = Math.floor(Math.random() * bag.length);
        const a = bag.splice(i, 1)[0];
        const j = Math.floor(Math.random() * bag.length);
        const b = bag.splice(j, 1)[0];
        const kind = a === b ? `${a}${a}` : 'BW';
        const next = reducePair(lab.black, lab.white, kind);
        lab.black = next.black; lab.white = next.white; lab.steps += 1;
      }
      lab.color = lab.black === 1 ? 'black' : 'white';
      lab.random = false;
    } else {
      const kind = drawKind();
      const next = reducePair(lab.black, lab.white, kind);
      lab.black = next.black; lab.white = next.white; lab.steps += 1;
      lab.color = lab.black + lab.white === 1 ? (lab.black === 1 ? 'black' : 'white') : null;
    }
    api.setStatus(`Draw ${lab.steps} used a ${lab.random ? 'pair' : 'pair'}: black ${lab.black}, white ${lab.white}.`, 'info');
    render();
  }

  function drawKind() {
    const types = [];
    if (lab.black >= 2) types.push('BB');
    if (lab.white >= 2) types.push('WW');
    if (lab.black >= 1 && lab.white >= 1) types.push('BW');
    return types[Math.floor(Math.random() * types.length)];
  }

  function finishAll() {
    if (lab.black + lab.white <= 1) return;
    while (lab.black + lab.white > 1) {
      const next = reducePair(lab.black, lab.white, drawKind());
      lab.black = next.black; lab.white = next.white; lab.steps += 1;
    }
    lab.color = lab.black === 1 ? 'black' : 'white';
  }

  function check() {
    if (finished) return;
    if (!predictionA || !predictionB || !invariant) {
      api.setStatus('Choose a final colour for both cases and pick the invariant before checking.', 'warn');
      render();
      return;
    }
    const ok = predictionA === 'black' && predictionB === 'white' && invariant === 'white';
    if (ok) {
      finished = true;
      render();
      api.win({ moves: 1, par: 1, detail: 'Both predictions and the invariant are right: white parity survives, so even → black and odd → white.' });
    } else {
      api.fail('incorrect last-ball prediction');
      api.setStatus(!predictionA || !predictionB || !invariant ? 'Answer every part first.' : 'Not quite — recheck which colour count changes only by an even amount.', 'bad');
      render();
    }
  }

  function render() {
    clear(labHost);
    const total = lab.black + lab.white;
    labHost.append(
      h('div', { class: 'lastball-case' }, scenario === 'a' ? 'Case (a)' : 'Case (b)'),
      h('div', { class: 'lastball-counts' },
        h('span', { class: 'lastball-pill black' }, h('strong', {}, String(lab.black)), ' black'),
        h('span', { class: 'lastball-pill white' }, h('strong', {}, String(lab.white)), ' white'),
      ),
      h('p', { class: 'note' }, lab.color
        ? `One ball remains: ${lab.color}. White count is ${lab.white} (${lab.white % 2 === 0 ? 'even' : 'odd'}).`
        : `${total} balls remain. Operations used: ${lab.steps}.`),
    );
    clear(labControls);
    labControls.append(
      h('button', { type: 'button', class: 'btn small primary', disabled: finished || total <= 1, onClick: () => drawOne(false) }, 'Draw one pair'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished || total <= 1, onClick: () => drawOne(true) }, 'Run to the end'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished, onClick: () => startLab(scenario) }, 'Reset bag'),
    );

    clear(predictionHost);
    predictionHost.append(
      h('div', { class: 'lastball-case-switch' },
        h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(scenario === 'a'), disabled: finished, onClick: () => startLab('a') }, 'Case (a)'),
        h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(scenario === 'b'), disabled: finished, onClick: () => startLab('b') }, 'Case (b)'),
      ),
      selectField('(a) 20 black, 16 white — last ball', [['', 'Choose…'], ['black', 'Black'], ['white', 'White']], predictionA, (v) => { predictionA = v; }, { disabled: finished }),
      selectField('(b) 20 black, 15 white — last ball', [['', 'Choose…'], ['black', 'Black'], ['white', 'White']], predictionB, (v) => { predictionB = v; }, { disabled: finished }),
      selectField('What stays invariant?', [
        ['', 'Choose…'],
        ['white', 'Parity of the white count'],
        ['black', 'Parity of the black count'],
        ['total', 'Parity of the total count'],
      ], invariant, (v) => { invariant = v; }, { disabled: finished }),
    );

    clear(checkHost);
    checkHost.append(h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check predictions'));
    feedback.textContent = finished ? 'Correct — the white parity is the key.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Lab draws', value: lab.steps },
      { label: 'White parity', value: lab.white % 2 === 0 ? 'even' : 'odd' },
    ]);
  }

  root.append(
    h('section', { class: 'lastball-lab' },
      h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Parity lab'), h('strong', {}, 'Draw pairs and watch the bag')),
      labHost, labControls,
    ),
    h('section', { class: 'lastball-quiz' },
      h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Your predictions'), h('strong', {}, 'Both cases, and the reason why')),
      predictionHost, checkHost, feedback,
    ),
  );
  startLab('a');
  return () => {};
}
