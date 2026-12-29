import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 97,
  title: 'The Game of Topswops',
  difficulty: 'Medium',
  strategies: ['Termination proofs', 'Monovariants', 'Worst-case analysis'],
  page: '55',
  source: { hint: '78', solution: '169' },
  par: 'Prove termination',
  tagline: 'Turn the top card, reverse that many — and wonder whether a deck can loop forever.',
  statement: 'Thirteen cards, values 1 to 13 (Ace = 1, Jack = 11, Queen = 12, King = 13), are shuffled into a deck. Repeatedly look at the top card: if it is the Ace, stop; otherwise reverse the top k cards, where k is the value of the top card. Does this game always stop after finitely many steps? What is the greatest number of steps any 13-card starting deck can take?',
  icon: '<rect x="7" y="5" width="18" height="24" rx="2.5"/><path d="M11 10l4 4-4 4M17 18l4 4-4 4"/>',
  hints: [
    'Yes — the game always stops. Prove it by bounding how many times each card can ever reach the top of the deck.',
    'The King, once on top, is moved to position 13, where no smaller card can ever dislodge it. By induction, card i can be on top no more than 2^(13−i) times; summing gives at most 2¹² − 1 non-Ace top appearances before the Ace must arrive.',
    'For 13 cards, the longest game takes 80 moves — a computer search established this exact maximum (see Knuth, TAOCP). The Ace guarantees termination, but a deck can wander for a surprisingly long time first.',
  ],
  solution: {
    answer: 'Yes — every initial deck eventually reaches the Ace. The longest possible 13-card game takes 80 moves.',
    steps: [
      'Call an iteration one reversal of the top k cards. The game stops when the top card is the Ace (value 1).',
      'The King (13) can appear on top at most once: reversing the top 13 cards sends it to the bottom position, and no smaller top card ever reverses enough cards to bring it back.',
      'The Queen (12) can appear on top at most twice: after its first appearance it sits at position 12, and only the King on top could move it — and the King appears at most once. Inductively, card i can appear on top at most 2^(13−i) times, because it can only be disturbed from its resting place by cards of larger value.',
      'The total number of non-Ace top appearances is therefore at most 1 + 2 + 4 + … + 2¹¹ = 2¹² − 1 = 4095. After those, the Ace must occupy the top and the game stops. So the game always terminates.',
      'A brute-force computer search (reported in Knuth’s TAOCP) over all 13! deals finds that the maximum number of moves is 80. In this cabinet you can play deals by hand and watch the termination argument in miniature.',
    ],
    why: 'This is a termination proof rather than an efficiency formula. Assign each card a “budget” of top appearances: the King gets 1, the Queen at most 1 + 1 = 2, the Jack at most 1 + (1 + 2) = 4, and in general card i gets at most 1 + 2 + … + 2^(12−i) + 1 = 2^(13−i). The key structural fact is that once a large card is moved into a late position, only strictly larger cards can flip it back toward the top, and those larger cards have already spent part of their own finite budgets. Summing the finite geometric series proves termination for every deal. Finding the exact worst case is a separate, much harder search problem; for 13 cards it is 80.',
  },
};

export const DECK_SIZE = 13;
export const BOOK_DECK = [5, 7, 10, 13, 8, 1, 3, 12, 11, 4, 9, 2, 6];
export const MAX_GAME_13 = 80;

export const cardLabel = (v) => (v === 1 ? 'A' : v === 11 ? 'J' : v === 12 ? 'Q' : v === 13 ? 'K' : String(v));

/** Apply one Topswops move. Returns { deck, reversed, stopped }. */
export function topswopsStep(deck) {
  const k = deck[0];
  if (k === 1) return { deck: deck.slice(), reversed: 0, stopped: true };
  return { deck: [...deck.slice(0, k).reverse(), ...deck.slice(k)], reversed: k, stopped: false };
}

/** Play until 1 reaches the top or maxMoves is hit. */
export function playTopswops(deck, maxMoves = 100000) {
  let cur = deck.slice();
  let moves = 0;
  while (cur[0] !== 1 && moves < maxMoves) {
    cur = topswopsStep(cur).deck;
    moves += 1;
  }
  return { moves, deck: cur, stopped: cur[0] === 1 };
}

/** Exhaustive max moves for small decks 1..n (values 1..n) — used by tests. */
export function maxTopswopsSmall(n) {
  const used = new Array(n + 1).fill(false);
  const perm = [];
  let best = 0;
  function rec() {
    if (perm.length === n) {
      best = Math.max(best, playTopswops(perm).moves);
      return;
    }
    for (let v = 1; v <= n; v++) {
      if (used[v]) continue;
      used[v] = true; perm.push(v);
      rec();
      perm.pop(); used[v] = false;
    }
  }
  rec();
  return best;
}

function shuffledDeck() {
  const a = Array.from({ length: DECK_SIZE }, (_, i) => i + 1);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function mount(root, api) {
  let deck = BOOK_DECK.slice();
  let moves = 0;
  let longestSeen = 0;
  let hasStepped = false;
  let deckCount = 1;
  let timer = null;
  let finished = false;
  let qAlways = null;
  let qLongest = null;

  const deckHost = h('div', { class: 'ts-deck-host' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'ts-quiz' });
  const statusNote = h('p', { class: 'note' });

  function stopped() { return deck[0] === 1; }

  function stats() {
    api.setStats([
      { label: 'Moves', value: moves },
      { label: 'Top card', value: cardLabel(deck[0]) },
      { label: 'Longest seen', value: longestSeen },
    ]);
  }

  function stopTimer() {
    if (timer != null) { clearInterval(timer); timer = null; }
  }

  function step(silent = false) {
    if (finished) return;
    if (stopped()) {
      if (!silent) api.setStatus(`The Ace is on top — this game stopped after ${moves} move${moves === 1 ? '' : 's'}. Shuffle a new deck to try another.`, 'info');
      stopTimer();
      render();
      return;
    }
    const k = deck[0];
    deck = topswopsStep(deck).deck;
    moves += 1;
    hasStepped = true;
    longestSeen = Math.max(longestSeen, moves);
    if (stopped()) {
      stopTimer();
      api.setStatus(`Reversed the top ${cardLabel(k)} cards — the Ace reached the top! Game over after ${moves} moves.`, 'good');
      if (moves >= 80) api.toast('80 moves — you found a maximal-length game!', 'good');
    } else if (!silent) {
      api.setStatus(`Top card was ${cardLabel(k)}; reversed the top ${k} cards. ${moves} move${moves === 1 ? '' : 's'} so far.`, 'info');
    }
    render();
  }

  function toggleAuto() {
    if (finished) return;
    if (timer != null) {
      stopTimer();
      api.setStatus('Auto-play paused.', 'info');
      render();
      return;
    }
    if (stopped()) {
      api.setStatus('The game is already over — shuffle a new deck first.', 'warn');
      return;
    }
    step();
    if (stopped() || finished) return;
    timer = setInterval(() => {
      step(true);
      if (stopped() || finished) {
        stopTimer();
        render();
      }
    }, api.reducedMotion ? 420 : 170);
    api.setStatus('Auto-playing… watch the top card reverse its prefix.', 'info');
    render();
  }

  function newDeck(random = true) {
    if (finished) return;
    stopTimer();
    deck = random ? shuffledDeck() : BOOK_DECK.slice();
    moves = 0;
    deckCount += 1;
    api.setStatus(`${random ? 'Shuffled a new deck' : 'Book example loaded'}. Top card is ${cardLabel(deck[0])}. Step through to see if it reaches the Ace.`, 'info');
    render();
  }

  function chooseAnswer(key, value) {
    if (finished) return;
    if (key === 'always') qAlways = value; else qLongest = value;
    render();
  }

  function submitQuiz() {
    if (finished) return;
    if (!hasStepped) {
      api.setStatus('Run at least one step of the game before submitting your conclusion.', 'warn');
      return;
    }
    if (qAlways == null || qLongest == null) {
      api.setStatus('Answer both parts of the question before submitting.', 'warn');
      return;
    }
    const aRight = qAlways === true;
    const bRight = qLongest === '80';
    if (aRight && bRight) {
      stopTimer();
      finished = true;
      render();
      api.win({
        moves: deckCount,
        par: 1,
        detail: 'Both conclusions are right: every 13-card deal stops, and the longest game takes exactly 80 moves.',
      });
      return;
    }
    api.fail('quiz');
    const parts = [];
    if (!aRight) parts.push('(a) termination is not decided correctly');
    if (!bRight) parts.push('(b) the exact maximum is not right');
    api.setStatus(`Not quite — ${parts.join('; ')}. Keep experimenting, or revisit the hints.`, 'bad');
    render();
  }

  function renderQuiz() {
    clear(quizHost);
    const alwaysOpts = [[true, 'Yes — every deal stops'], [false, 'No — some deal loops forever']];
    const longestOpts = [['13', '13 moves'], ['80', '80 moves'], ['169', '169 moves'], ['unbounded', 'Unbounded']];
    quizHost.append(
      h('div', { class: 'ts-quiz-title' }, h('span', { class: 'eyebrow' }, 'Your conclusion'), h('strong', {}, 'Does it always stop — and for how long at most?')),
      h('div', { class: 'ts-quiz-q' },
        h('span', { class: 'ts-quiz-label' }, '(a) Does every 13-card starting deck eventually reach the Ace?'),
        h('div', { class: 'ts-opts' }, alwaysOpts.map(([val, label]) => h('button', {
          type: 'button', class: `chip-btn ts-opt${qAlways === val ? ' selected' : ''}`, disabled: finished,
          'aria-pressed': String(qAlways === val), onClick: () => chooseAnswer('always', val),
        }, label))),
      ),
      h('div', { class: 'ts-quiz-q' },
        h('span', { class: 'ts-quiz-label' }, '(b) What is the maximum number of moves over all 13! deals?'),
        h('div', { class: 'ts-opts' }, longestOpts.map(([val, label]) => h('button', {
          type: 'button', class: `chip-btn ts-opt${qLongest === val ? ' selected' : ''}`, disabled: finished,
          'aria-pressed': String(qLongest === val), onClick: () => chooseAnswer('longest', val),
        }, label))),
      ),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: submitQuiz }, 'Submit conclusion'),
    );
  }

  function render() {
    clear(deckHost);
    const row = h('div', { class: 'ts-deck', role: 'group', 'aria-label': `Deck from top: ${deck.map(cardLabel).join(', ')}` });
    deck.forEach((v, i) => {
      row.append(h('div', {
        class: `ts-card${i === 0 ? ' top' : ''}${v === 1 ? ' ace' : ''}${i === 0 && stopped() ? ' done' : ''}`,
        'aria-label': `${i === 0 ? 'Top card, ' : ''}${cardLabel(v)}`,
      }, h('span', { class: 'ts-card-corner' }, cardLabel(v)), h('span', { class: 'ts-card-suit', 'aria-hidden': 'true' }, '♠')));
    });
    deckHost.append(
      h('div', { class: 'ts-topmark' }, stopped() ? 'Stopped — Ace on top' : `Top card: ${cardLabel(deck[0])} · reverses the first ${deck[0]} cards`),
      row,
    );
    statusNote.textContent = stopped()
      ? `Game over after ${moves} move${moves === 1 ? '' : 's'}. Longest game seen so far: ${longestSeen}.`
      : 'The leftmost card is the top. Step reverses that many cards from the left. Keep going until the Ace (A) is on top.';

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || stopped(), onClick: () => step() }, stopped() ? 'Ace on top' : `Step · reverse top ${deck[0]}`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || stopped(), onClick: toggleAuto }, timer != null ? 'Pause auto-play' : 'Auto-play'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => newDeck(true) }, 'Shuffle new deck'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || (moves === 0 && deck.join() === BOOK_DECK.join()), onClick: () => newDeck(false) }, 'Book example'),
    );
    renderQuiz();
    stats();
  }

  root.append(deckHost, statusNote, controls, quizHost);
  render();
  api.setStatus('Step through the deck until the Ace reaches the top, then decide whether every deal stops and what the maximum length is.', 'info');
  return () => stopTimer();
}
