import { mountMarking, markingSolvable, validMarkingRegion } from './_marking.js';

export const meta = {
  id: 72,
  title: 'Marking Cells II',
  difficulty: 'Medium',
  strategies: ['Incremental construction', 'Handshaking lemma', 'Parity'],
  page: '49',
  source: { hint: '76', solution: '140' },
  par: 'even n only',
  tagline: 'Sum the neighbours of an odd set of cells: every shared edge is counted twice, so the total must be even.',
  statement: 'Mark n cells on an infinite sheet of graph paper so that each marked cell has an odd number of marked neighbours (up, down, left, right), and the marked cells form one contiguous region. For which n can this be done?',
  icon: '<rect x="5" y="5" width="9" height="9"/><rect x="15" y="5" width="9" height="9"/><rect x="5" y="15" width="9" height="9"/><rect x="15" y="15" width="9" height="9"/><circle cx="9.5" cy="9.5" r="2" fill="currentColor"/><circle cx="19.5" cy="9.5" r="2" fill="currentColor"/><circle cx="9.5" cy="19.5" r="2" fill="currentColor"/>',
  hints: [
    'The answers are different for even and odd n. Try extending a small region by two cells.',
    'If an odd number of cells each had an odd number of marked neighbours, the sum of their neighbour counts would be odd. But that sum counts every shared edge twice, so it must be even — a contradiction.',
    'So n must be even. Conversely, build a “zigzag ladder”: take a vertical spine of n/2 + 1 cells and attach one extra cell to each of the n/2 − 1 internal spine cells, alternating right, left, right, … down the spine.',
  ],
  solution: {
    answer: 'The puzzle can be solved exactly for the even values of n.',
    steps: [
      'Suppose n is odd and every marked cell has an odd number of marked neighbours. Add up those n odd neighbour counts. The sum of an odd number of odd numbers is odd.',
      'Each shared edge between two marked cells is counted once at each end, so the same sum must be even. Contradiction. Hence no odd n works.',
      'For n = 2, two adjacent cells each have one neighbour, which is odd.',
      'Inductive construction: let the spine be the cells (0,1), (1,1), …, (n/2,1). For each internal spine cell (r,1), 1 ≤ r ≤ n/2 − 1, attach one extra cell: (r,2) when r is odd and (r,0) when r is even.',
      'The two spine ends each have one neighbour (odd). Every internal spine cell has two spine neighbours plus its single attached cell, for degree 3 (odd). Each attached cell has only its spine neighbour, for degree 1 (odd). The whole shape is connected, and it contains (n/2 + 1) + (n/2 − 1) = n cells.',
      'Therefore every even n is achievable and no odd n is.',
    ],
    why: 'The impossibility is the handshaking lemma in disguise: in any graph the sum of all degrees is twice the number of edges, hence even. An odd number of odd degrees would make that sum odd. The construction proves sufficiency by growing a small odd-degree region two cells at a time.',
  },
};

export function isMarkingIISolvable(n) {
  return markingSolvable(n, 'odd');
}

export function validMarkingII(cells) {
  return validMarkingRegion(cells, 'odd');
}

export function mount(root, api) {
  return mountMarking(root, api, 'odd');
}
