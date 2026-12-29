import { h, clear } from '../engine/dom.js';
import { numberInput } from './_kit.js';

export const meta = {
  id: 58,
  title: 'Sorting Once, Sorting Twice',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Order statistics', 'Presorting'],
  page: '46',
  source: { hint: '75', solution: '128' },
  par: '0 swaps',
  tagline: 'Sort every row, then every column — the rows are already sorted again.',
  statement: 'Deal a shuffled 52-card deck face up into 4 rows and 13 columns. Sort each row by rank (ties by clubs, diamonds, hearts, spades), then sort each column the same way. If you now sort each row again, what is the largest number of pairs of cards that must be swapped?',
  icon: '<rect x="3" y="7" width="7" height="18" rx="1.5"/><rect x="12.5" y="7" width="7" height="18" rx="1.5"/><rect x="22" y="7" width="7" height="18" rx="1.5"/><path d="M6 11h1M15.5 11h1M25 11h1"/>',
  hints: [
    'Solve the problem for a small two-dimensional array of numbers first. What does sorting rows followed by columns do?',
    'After the rows are sorted, every row is nondecreasing from left to right. Sorting columns rearranges within each column. Use the order-statistics property: if aᵢ ≤ bᵢ for every position, the sorted version of A is elementwise ≤ the sorted version of B.',
    'Compare any two columns k < l after the first sort. In every row, the k-th card is ≤ the l-th card. After sorting each column, the ith entry of column k is the ith smallest of its column, so it stays ≤ the ith entry of column l. Thus every row is already sorted: 0 swaps.',
  ],
  solution: {
    answer: 'Zero. After sorting rows and then columns, every row is already sorted, so no swaps are needed.',
    steps: [
      'After the first sort, each row is nondecreasing. Therefore, for any two columns k < l and every row r, the card in column k is less than or equal to the card in column l.',
      'Let A be the multiset of cards in column k and B the multiset in column l. After sorting each column, the entry in row i of column k is the ith smallest element of A, and row i of column l is the ith smallest element of B.',
      'Lemma: if sequences A and B can be paired so that each A-element is at most its paired B-element, then the ith smallest element of A is at most the ith smallest element of B. Otherwise, at least i elements of A would exceed bᵢ, forcing at least i + 1 elements of B above bᵢ — impossible.',
      'Apply the lemma to columns k < l. In every row i, the entry in column k is ≤ the entry in column l. Since k and l were arbitrary, every row is nondecreasing after the column sort.',
      'The ties rule gives a total order (rank, then suit), so “nondecreasing” here also respects tie-breaking. Hence re-sorting each row needs 0 swaps.',
    ],
    why: 'This is an order-statistics invariant. Column sorting takes the ith smallest card from each column and puts it in row i; the elementwise domination between earlier and later columns survives. The surprising conclusion holds for every initial deck, not just most decks, which is why the largest required number of swaps is also 0.',
  },
};

export const SUITS = ['♣', '♦', '♥', '♠'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function cardId(card) {
  return card.rank * 4 + card.suit;
}

export function cardLabel(card) {
  return `${RANKS[card.rank - 1]}${SUITS[card.suit]}`;
}

export function compareCards(a, b) {
  return cardId(a) - cardId(b);
}

export function makeDeck() {
  const deck = [];
  for (let suit = 0; suit < 4; suit++) {
    for (let rank = 1; rank <= 13; rank++) deck.push({ rank, suit });
  }
  return deck;
}

export function seededShuffle(deck, seed = 2026) {
  const a = deck.slice();
  let state = seed >>> 0;
  const next = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function dealTableau(deck) {
  return [0, 1, 2, 3].map((r) => deck.slice(r * 13, r * 13 + 13));
}

export function sortRows(tableau) {
  return tableau.map((row) => row.slice().sort(compareCards));
}

export function sortColumns(tableau) {
  const rows = tableau.map((row) => row.slice());
  for (let c = 0; c < rows[0].length; c++) {
    const column = rows.map((row) => row[c]).sort(compareCards);
    column.forEach((card, r) => { rows[r][c] = card; });
  }
  return rows;
}

export function rowsAreSorted(tableau) {
  return tableau.every((row) => row.every((card, i) => i === 0 || compareCards(row[i - 1], card) <= 0));
}

export function adjacentSwapsToSort(row) {
  const vals = row.map(cardId);
  let swaps = 0;
  for (let i = 0; i < vals.length; i++) {
    for (let j = i + 1; j < vals.length; j++) if (vals[i] > vals[j]) swaps += 1;
  }
  return swaps;
}

export function rowResortSwaps(tableau) {
  return tableau.reduce((sum, row) => sum + adjacentSwapsToSort(row), 0);
}

export function mount(root, api) {
  let tableau = dealTableau(seededShuffle(makeDeck()));
  let stage = 0;
  let answer = '';
  let finished = false;

  const tableHost = h('div', { class: 'card-tableau' });
  const controls = h('div', { class: 'controls' });
  const quiz = h('div', { class: 'sort-quiz' });
  const feedback = h('p', { class: 'feedback' });
  const note = h('p', { class: 'note' });

  function deal() {
    if (finished) return;
    tableau = dealTableau(seededShuffle(makeDeck(), (Date.now() % 100000) + 7));
    stage = 0;
    answer = '';
    api.setStatus('A fresh deck is dealt. Sort each row, then each column, and watch what happens to the rows.', 'info');
    render();
  }

  function sortRowStep() {
    if (finished || stage !== 0) return;
    tableau = sortRows(tableau);
    stage = 1;
    api.setStatus('Rows sorted by rank, then suit. Now sort each column the same way.', 'info');
    render();
  }

  function sortColumnStep() {
    if (finished || stage !== 1) return;
    tableau = sortColumns(tableau);
    stage = 2;
    api.setStatus(`Columns sorted. Look at the rows: ${rowsAreSorted(tableau) ? 'every row is already in order.' : 'something is out of order.'}`, 'good');
    render();
  }

  function check() {
    if (finished) return;
    if (stage < 2) {
      api.setStatus('Run both sorts first: sort the rows, then sort the columns.', 'warn');
      return;
    }
    const value = Number(answer);
    if (answer === '' || !Number.isFinite(value)) {
      api.setStatus('Enter the largest number of swaps needed for the second row sort.', 'warn');
      return;
    }
    if (value === 0) {
      finished = true;
      render();
      api.win({ moves: 2, par: 0, detail: 'Zero swaps. Sorting the columns of a row-sorted tableau always leaves every row sorted.' });
    } else {
      api.fail('incorrect swap count');
      api.setStatus('Not quite. Compare any two columns after the column sort — the order-statistics lemma says the left column stays elementwise ≤ the right one.', 'bad');
      render();
    }
  }

  function render() {
    clear(tableHost);
    tableau.forEach((row, r) => row.forEach((card, c) => {
      const sorted = stage === 2 && rowsAreSorted(tableau);
      tableHost.append(h('span', {
        class: `playing-card suit-${card.suit}${card.rank > 10 ? ' face' : ''}${sorted ? ' in-order' : ''}`,
        title: `${RANKS[card.rank - 1]} of ${['clubs', 'diamonds', 'hearts', 'spades'][card.suit]}`,
      }, cardLabel(card)));
    }));
    clear(controls);
    controls.append(
      stage === 0 ? h('button', { type: 'button', class: 'btn primary', onClick: sortRowStep }, '1 · Sort each row') : null,
      stage === 1 ? h('button', { type: 'button', class: 'btn primary', onClick: sortColumnStep }, '2 · Sort each column') : null,
      stage === 2 ? h('span', { class: 'pill solved' }, 'Both sorts complete') : null,
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: deal }, 'Deal a new deck'),
    );
    clear(quiz);
    const input = numberInput({ value: answer, placeholder: 'swaps', min: 0, onEnter: check, ariaLabel: 'Largest number of swaps for the second row sort' });
    input.addEventListener('input', () => { answer = input.value; });
    input.disabled = finished;
    quiz.append(
      h('label', { class: 'field' }, 'Largest number of swaps needed to sort the rows again', input),
      h('button', { type: 'button', class: 'btn accent', disabled: finished || stage < 2, onClick: check }, 'Check answer'),
    );
    note.textContent = stage === 0
      ? 'First sort: each row, left to right, by rank then ♣ ♦ ♥ ♠.'
      : stage === 1
        ? 'Second sort: each column, top to bottom, by the same ordering.'
        : `Rows checked left to right: ${rowsAreSorted(tableau) ? 'all 4 are sorted — that is the invariant.' : 'not sorted yet.'}`;
    feedback.textContent = finished ? 'Correct — the answer is 0 for every possible deal.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Stage', value: stage === 0 ? 'Dealt' : stage === 1 ? 'Rows sorted' : 'Columns sorted' },
      { label: 'Resort swaps', value: stage === 2 ? rowResortSwaps(tableau) : '—' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'The 4 × 13 tableau'), h('strong', {}, 'Sort rows → sort columns → inspect rows')),
    tableHost, controls, note, quiz, feedback,
  );
  render();
  return () => {};
}
