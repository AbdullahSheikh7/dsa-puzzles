import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 142,
  title: 'Twelve Coins',
  difficulty: 'Harder',
  strategies: ['Information theory', 'Ternary codes', 'Decision trees'],
  page: '68',
  source: { hint: '80', solution: '225' },
  par: '3 weighings',
  tagline: 'Twelve coins, one possible counterfeit of unknown weight, and only three balance-scale weighings.',
  statement: 'There are 12 coins identical in appearance. Either all are genuine, or exactly one is fake; you do not know whether a fake is lighter or heavier than a genuine coin. Using a two-pan balance scale without weights, determine whether all coins are genuine and, if not, identify the fake coin and whether it is lighter or heavier. Design an algorithm that always succeeds in the minimum number of weighings.',
  icon: '<path d="M16 4v24M7 28h18M5 10h22M5 10l-3 7h6zM27 10l-3 7h6z"/><circle cx="16" cy="6" r="2" fill="currentColor"/>',
  hints: [
    'There are 25 possible situations: all 12 coins genuine, or any one of 12 coins being heavy or light. Each weighing has three outcomes, and the minimum number of weighings is three.',
    'For the lower bound, two weighings have only 3² = 9 outcome pairs, far short of 25; three have 3³ = 27. For a strategy, first try 1,2,3,4 against 5,6,7,8 as in the book’s decision tree.',
    'An elegant guaranteed plan is non-adaptive: always use three fixed balanced weighings. The cabinet’s “code weighing” button fills them in: (1) 5,6,7,11 vs 8,9,10,12; (2) 2,3,4,11 vs 5,6,10,12; (3) 1,4,6,10 vs 2,7,9,12. Record each outcome as +, −, or 0; each coin has a distinct three-symbol code up to sign. A matched code means heavy, its opposite means light, and all balances means all genuine.',
  ],
  solution: {
    answer: 'Three weighings are necessary and sufficient. 3² = 9 < 25 ≤ 27 = 3³.',
    steps: [
      'Count hypotheses: H0 = “all genuine”, plus 12 choices of counterfeit coin × 2 possibilities (heavy or light) = 25. Each weighing has three outcomes (<, =, >), so two weighings distinguish at most 9 cases; therefore at least three weighings are required.',
      'The book gives an adaptive decision tree using three weighings, beginning with coins 1,2,3,4 against 5,6,7,8. An equality leaves coins 9–12 suspect along with all-genuine (9 cases); an imbalance leaves eight cases (one of the four coins on the lighter side is light, or one of the four on the heavier side is heavy). Each branch is resolved by two more weighings.',
      'A compact non-adaptive alternative uses three fixed balanced weighings: W1: 5,6,7,11 vs 8,9,10,12; W2: 2,3,4,11 vs 5,6,10,12; W3: 1,4,6,10 vs 2,7,9,12. For each coin i, write its code c(i) ∈ {+, 0, −}³ where + means it is on the left pan, − on the right pan, and 0 means it is left off.',
      'The twelve codes are: c(1)=(0,0,1), c(2)=(0,1,−1), c(3)=(0,1,0), c(4)=(0,1,1), c(5)=(1,−1,0), c(6)=(1,−1,1), c(7)=(1,0,−1), c(8)=(−1,0,0), c(9)=(−1,0,−1), c(10)=(−1,−1,1), c(11)=(1,1,0), c(12)=(−1,−1,−1). No two are equal, no two are negatives of each other, and none is (0,0,0).',
      'Interpret the three outcomes as a vector (>, <, =) ↔ (+, −, 0). If coin i is heavy, the outcome vector equals c(i); if coin i is light, it equals −c(i); if all coins are genuine, it is (0,0,0). Hence every one of the 25 hypotheses gives a different outcome vector, and three weighings always identify the truth.',
    ],
    why: 'This is an information-theoretic lower bound matched by a ternary error-correcting code. The balance scale has three possible outcomes per weighing, so k weighings yield at most 3^k distinguishable transcripts; 25 hypotheses force k ≥ 3. The book’s solution arranges the 25 possibilities in a depth-3 decision tree. The non-adaptive presentation makes the coding idea explicit: each coin is assigned a length-3 vector over {−1, 0, +1}, its heavy and light cases contribute a vector and its negative, and all-genuine contributes zero. Balanced pans require each row to contain equally many +1 and −1 entries; the twelve chosen vectors satisfy that and use twelve of the thirteen available sign-pairs, with zero reserved for all-genuine. Two outcome sequences therefore can never be confused.',
  },
};

export const COIN_COUNT = 12;
export const HYPOTHESES = [
  { id: 'genuine', coin: null, kind: 'genuine', label: 'All 12 coins are genuine' },
  ...Array.from({ length: COIN_COUNT }, (_, idx) => {
    const coin = idx + 1;
    return [
      { id: `${coin}+`, coin, kind: 'heavy', label: `Coin ${coin} is heavy` },
      { id: `${coin}-`, coin, kind: 'light', label: `Coin ${coin} is light` },
    ];
  }).flat(),
];

/** Non-adaptive ternary code per coin: +1 = left pan, -1 = right pan, 0 = off. */
export const COIN_CODES = [
  [0, 0, 1], [0, 1, -1], [0, 1, 0], [0, 1, 1],
  [1, -1, 0], [1, -1, 1], [1, 0, -1], [-1, 0, 0],
  [-1, 0, -1], [-1, -1, 1], [1, 1, 0], [-1, -1, -1],
];

export const CODE_WEIGHINGS = [0, 1, 2].map((row) => ({
  left: COIN_CODES.map((code, i) => (code[row] === 1 ? i + 1 : null)).filter(Boolean),
  right: COIN_CODES.map((code, i) => (code[row] === -1 ? i + 1 : null)).filter(Boolean),
}));

export function validateWeighing(left, right) {
  const l = [...left], r = [...right];
  if (l.length !== r.length) return { ok: false, reason: 'Put the same number of coins on each pan.' };
  if (l.length === 0) return { ok: false, reason: 'Place at least one coin on each pan.' };
  if (l.length > 6) return { ok: false, reason: 'At most six coins fit on each pan.' };
  const all = [...l, ...r];
  if (new Set(all).size !== all.length) return { ok: false, reason: 'A coin cannot be on both pans or placed twice.' };
  if (all.some((c) => !Number.isInteger(c) || c < 1 || c > COIN_COUNT)) return { ok: false, reason: 'Unknown coin.' };
  return { ok: true };
}

/** Outcome of weighing `left` vs `right` if `hypothesis` is true: '>', '<' or '='. */
export function weighingOutcome(left, right, hypothesis) {
  if (!hypothesis || hypothesis.kind === 'genuine') return '=';
  const { coin, kind } = hypothesis;
  const onLeft = left.includes(coin);
  const onRight = right.includes(coin);
  if (!onLeft && !onRight) return '=';
  // A heavy coin makes its pan heavier; a light coin makes its pan lighter.
  const factor = kind === 'heavy' ? 1 : -1;
  const side = onLeft ? 1 : -1; // +1 left, -1 right
  return side * factor > 0 ? '>' : '<';
}

export function consistentHypotheses(history) {
  return HYPOTHESES.filter((hyp) => history.every((w) => weighingOutcome(w.left, w.right, hyp) === w.outcome));
}

/** Outcome triple for one of the three code weighings under every hypothesis. */
export function codeOutcomeVector(hyp) {
  return CODE_WEIGHINGS.map((w) => weighingOutcome(w.left, w.right, hyp)).join('');
}

export function mount(root, api) {
  let hidden = HYPOTHESES[0];
  let pans = new Map(); // coin -> 'L' | 'R'
  let history = [];
  let finished = false;
  let checks = 0;
  let lastOutcome = null;
  let accusation = '';

  const scaleHost = h('div', { class: 'tc-scale' });
  const coinHost = h('div', { class: 'tc-coins' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });
  const logHost = h('div', { class: 'tc-log' });
  const accuseHost = h('div', { class: 'tc-accuse' });

  function stats() {
    const candidates = consistentHypotheses(history);
    api.setStats([
      { label: 'Weighings', value: `${history.length}/3`, tone: history.length > 3 ? 'warn' : '' },
      { label: 'Consistent cases', value: candidates.length },
      { label: 'Checks', value: checks },
    ]);
  }

  function reset() {
    // Pick a hidden case uniformly from the 25 possibilities (including all-genuine).
    hidden = HYPOTHESES[Math.floor(Math.random() * HYPOTHESES.length)];
    pans = new Map();
    history = [];
    finished = false;
    checks = 0;
    lastOutcome = null;
    accusation = '';
    api.setStatus('Place coins on the left and right pans, then press Weigh. You have at most 3 weighings to identify the case (or prove all genuine).', 'info');
    render();
  }

  function clickCoin(coin) {
    if (finished) return;
    if (history.length >= 3) {
      api.setStatus('Three weighings used — make your accusation below, or reset for a new hidden case.', 'warn');
      return;
    }
    const cur = pans.get(coin) || null;
    const next = cur == null ? 'L' : cur === 'L' ? 'R' : null;
    if (next) {
      const side = [...pans.entries()].filter(([c, v]) => v === next && c !== coin).length;
      if (side >= 6) {
        api.setStatus(`The ${next === 'L' ? 'left' : 'right'} pan already holds six coins — the maximum.`, 'warn');
        return;
      }
    }
    if (next == null) pans.delete(coin); else pans.set(coin, next);
    api.setStatus(cur == null
      ? `Coin ${coin} placed on the ${next === 'L' ? 'left' : 'right'} pan.`
      : cur === 'L' ? `Coin ${coin} moved to the right pan.` : `Coin ${coin} taken off the scale.`, 'info');
    render();
  }

  function splitPans() {
    const left = [], right = [];
    for (const [coin, side] of pans) (side === 'L' ? left : right).push(coin);
    left.sort((a, b) => a - b); right.sort((a, b) => a - b);
    return { left, right };
  }

  function weigh() {
    if (finished) return;
    if (history.length >= 3) {
      api.setStatus('Three weighings are the maximum. Make your final accusation or reset.', 'warn');
      return;
    }
    const { left, right } = splitPans();
    const valid = validateWeighing(left, right);
    if (!valid.ok) {
      api.setStatus(valid.reason, 'warn');
      return;
    }
    const outcome = weighingOutcome(left, right, hidden);
    history.push({ left, right, outcome });
    lastOutcome = { left, right, outcome };
    pans = new Map();
    const candidates = consistentHypotheses(history);
    const which = outcome === '=' ? 'balance' : outcome === '>' ? 'left pan heavier' : 'left pan lighter';
    if (candidates.length === 0) {
      api.setStatus('Something is inconsistent with the recorded outcomes — reset the case.', 'bad');
    } else if (history.length === 3) {
      api.setStatus(`Weighing 3: ${which}. ${candidates.length === 1 ? 'One case remains consistent — record your accusation below.' : `${candidates.length} cases remain consistent; these weighings do not determine the truth.`}`, candidates.length === 1 ? 'good' : 'warn');
    } else {
      api.setStatus(`Weighing ${history.length}: ${which}. ${candidates.length} of the 25 cases remain possible. Set up weighing ${history.length + 1}.`, 'info');
    }
    render();
  }

  function loadCodeWeighing() {
    if (finished || history.length >= 3) return;
    const w = CODE_WEIGHINGS[history.length];
    pans = new Map();
    // Because each pan gets at most 6, add all left then right.
    for (const c of w.left) pans.set(c, 'L');
    for (const c of w.right) pans.set(c, 'R');
    api.setStatus(`Code weighing ${history.length + 1}: left ${w.left.join(', ')} vs right ${w.right.join(', ')}. Press Weigh.`, 'info');
    render();
  }

  function clearPans() {
    if (finished || history.length >= 3) return;
    pans = new Map();
    api.setStatus('Both pans cleared.', 'info');
    render();
  }

  function undoWeigh() {
    if (finished || !history.length) return;
    history.pop();
    lastOutcome = null;
    pans = new Map();
    api.setStatus('Last weighing undone — set up the pans again.', 'info');
    render();
  }

  function accuse() {
    if (finished) return;
    if (history.length < 3) {
      api.setStatus(`Use all three weighings before accusing (${history.length}/3 used).`, 'warn');
      return;
    }
    const choice = accusation;
    if (!choice) {
      api.setStatus('Choose “all genuine” or a specific coin and whether it is heavy or light.', 'warn');
      return;
    }
    checks += 1;
    const candidates = consistentHypotheses(history);
    if (candidates.length !== 1) {
      api.fail('inconclusive');
      api.setStatus(`Your weighings leave ${candidates.length} cases consistent — this is not a guaranteed identification. Reset to try a strategy that separates all cases.`, 'bad');
      render();
      return;
    }
    if (choice !== candidates[0].id) {
      api.fail('wrong accusation');
      api.setStatus('That accusation does not match the recorded outcomes. Check the remaining possibilities or reset.', 'bad');
      render();
      return;
    }
    finished = true;
    render();
    api.win({
      moves: history.length,
      par: 3,
      detail: candidates[0].id === 'genuine'
        ? 'All 12 coins are genuine — proved in exactly 3 weighings.'
        : `Identified coin ${hidden.coin} as ${hidden.kind}, using exactly 3 weighings.`,
      optimal: true,
    });
  }

  function renderScale() {
    clear(scaleHost);
    const { left, right } = splitPans();
    const pan = (side, coins, title) => h('div', { class: `tc-pan tc-pan-${side}` },
      h('strong', {}, title),
      h('div', { class: 'tc-pan-coins' }, coins.length ? coins.map((c) => h('span', { class: 'tc-mini-coin' }, String(c))) : h('span', { class: 'tc-empty' }, 'empty')),
      h('small', {}, `${coins.length} coin${coins.length === 1 ? '' : 's'}`),
    );
    scaleHost.append(
      pan('left', left, 'Left pan'),
      h('div', { class: 'tc-vs' }, lastOutcome ? ({ '>': 'Left heavier', '<': 'Left lighter', '=': 'Balance' })[lastOutcome.outcome] : 'vs'),
      pan('right', right, 'Right pan'),
    );
  }

  function renderCoins() {
    clear(coinHost);
    for (let c = 1; c <= COIN_COUNT; c++) {
      const side = pans.get(c);
      const used = history.length >= 3;
      coinHost.append(h('button', {
        type: 'button',
        class: `tc-coin${side === 'L' ? ' on-left' : side === 'R' ? ' on-right' : ''}`,
        disabled: finished || used,
        'aria-pressed': side ? 'true' : 'false',
        'aria-label': `Coin ${c}${side === 'L' ? ', on left pan' : side === 'R' ? ', on right pan' : ', off scale'} — click to cycle`,
        onClick: () => clickCoin(c),
      },
      h('span', { class: 'tc-face' }, String(c)),
      side ? h('span', { class: 'tc-side-tag' }, side) : null));
    }
  }

  function renderLog() {
    clear(logHost);
    if (!history.length) {
      logHost.append(h('span', { class: 'note' }, 'No weighings yet.'));
      return;
    }
    history.forEach((w, i) => {
      const symbol = w.outcome === '>' ? '>' : w.outcome === '<' ? '<' : '=';
      logHost.append(h('div', { class: 'tc-log-row' },
        h('strong', {}, `#${i + 1}`),
        h('span', { class: 'tc-log-pans' }, `${w.left.join(', ')}  vs  ${w.right.join(', ')}`),
        h('span', { class: 'tc-log-out' }, symbol),
      ));
    });
  }

  function renderAccuse() {
    clear(accuseHost);
    const candidates = consistentHypotheses(history);
    const sel = h('select', {
      class: 'tc-accuse-select',
      disabled: finished,
      'aria-label': 'Your conclusion',
      onChange: (e) => { accusation = e.target.value; },
    },
      h('option', { value: '' }, 'Choose a conclusion…'),
      HYPOTHESES.map((hyp) => h('option', { value: hyp.id }, hyp.label)),
    );
    sel.value = accusation;
    accuseHost.append(
      h('div', { class: 'tc-accuse-head' }, h('strong', {}, 'Final accusation')),
      h('p', { class: 'note' }, history.length < 3
        ? `Use all 3 weighings first (${history.length}/3 used).`
        : candidates.length === 1
          ? 'Exactly one case remains consistent. Read it off your three outcomes (or use the hints) and accuse.'
          : `${candidates.length} cases remain consistent — your strategy has not separated them.`),
      h('div', { class: 'tc-accuse-row' },
        sel,
        h('button', { type: 'button', class: 'btn accent', disabled: finished || history.length < 3, onClick: accuse }, 'Accuse'),
      ),
    );
  }

  function render() {
    renderScale();
    renderCoins();
    renderLog();
    renderAccuse();

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || history.length >= 3, onClick: weigh }, 'Weigh'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || history.length >= 3, onClick: loadCodeWeighing }, `Load code weighing ${Math.min(history.length + 1, 3)}`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || history.length >= 3 || pans.size === 0, onClick: clearPans }, 'Clear pans'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || history.length === 0, onClick: undoWeigh }, 'Undo weighing'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => {
        if (history.length && !window.confirm('Reset and pick a new hidden case?')) return;
        reset();
      } }, 'Reset'),
    );
    note.textContent = finished
      ? 'Case closed in 3 weighings.'
      : 'Click a coin to cycle it through left pan → right pan → off the scale. Both pans must hold the same number of coins (1–6). Three weighs is the maximum.';
    stats();
  }

  root.append(scaleHost, coinHost, logHost, controls, note, accuseHost);
  api.setStatus('Set up your first weighing. Remember: a fake may be heavy or light, and all 12 might be genuine.', 'info');
  reset();
  return () => {};
}
