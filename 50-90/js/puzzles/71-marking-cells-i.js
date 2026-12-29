import { mountMarking, markingSolvable, validMarkingRegion, isContiguous, neighborCounts, neighborCells, keyOf, parseKey } from './_marking.js';

export const meta = {
  id: 71,
  title: 'Marking Cells I',
  difficulty: 'Medium',
  strategies: ['Incremental construction', 'Invariants', 'Case analysis'],
  page: '48',
  source: { hint: '76', solution: '139' },
  par: 'n = 4 or n > 6, n ≠ 9',
  tagline: 'A marked cell wants two or four marked neighbours — and the region must be one connected piece.',
  statement: 'Mark n cells on an infinite sheet of graph paper so that each marked cell has a positive even number of marked neighbours (up, down, left, right), and all marked cells form one contiguous region. For which n can this be done?',
  icon: '<rect x="5" y="5" width="9" height="9"/><rect x="15" y="5" width="9" height="9"/><rect x="5" y="15" width="9" height="9"/><rect x="15" y="15" width="9" height="9"/><path d="M14 5v19M5 14h19M14 14h10M14 14v10"/>',
  hints: [
    'There are six values of n that cannot be solved, three of which are obvious.',
    'n = 1, 2, 3 are clearly impossible, and n = 5, 6, 9 also fail after checking the leftmost column and the possible local shapes. n = 4 works with a 2 × 2 block.',
    'Solutions exist for n = 4 and every n > 6 except 9. For even n ≥ 8, expand a 2 × 2 block into a frame-like loop; for odd n = 7 and n ≥ 11, start from small loops and extend by two cells at a time.',
  ],
  solution: {
    answer: 'A solution exists exactly for n = 4 and for every n > 6 except n = 9. The impossible values are 1, 2, 3, 5, 6 and 9.',
    steps: [
      'n = 1, 2 and 3 are impossible because the region would have a cell with fewer than two neighbours. n = 4 is solved by a 2 × 2 block: every cell has exactly two marked neighbours.',
      'A case check on the topmost-leftmost cell and the possible boundary shapes rules out n = 5, 6 and 9. In each attempted shape either a cell ends up with 1 or 3 neighbours, or adding the last cell breaks a neighbour count.',
      'For every even n ≥ 8, a 2 × 2 starting block can be grown into a narrow frame/loop of the required size: each new cell added along a side keeps both neighbours at two (and corner turns add the needed second neighbour).',
      'For odd n = 7 there is a small loop-like region; for n = 11 there is a larger loop, and inserting two cells along a straight side increases n by 2 while preserving the even-neighbour property. This covers every odd n ≥ 11.',
      'Together these constructions cover n = 4,7,8,10,11,12,… and leave precisely 1,2,3,5,6,9 impossible.',
    ],
    why: 'The “positive even” condition means every marked cell must sit on a cycle or have degree 4 in the induced grid graph. That rules out tiny trees and makes the parity/degree argument restrictive for 5, 6 and 9. The constructive half is incremental: start from a valid seed and add cells in pairs so every affected neighbour count stays even.',
  },
};

export function isMarkingISolvable(n) {
  return markingSolvable(n, 'even');
}

export function validMarkingI(cells) {
  return validMarkingRegion(cells, 'even');
}

export const _shared = { isContiguous, neighborCounts, neighborCells, keyOf, parseKey };

export function mount(root, api) {
  return mountMarking(root, api, 'even');
}
