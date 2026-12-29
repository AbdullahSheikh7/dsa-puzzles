import * as p01 from './puzzles/01-wolf-goat-cabbage.js';
import * as p07 from './puzzles/07-bridge-crossing.js';
import * as p10 from './puzzles/10-fake-coin.js';
import * as p20 from './puzzles/20-maximum-descent.js';
import * as p27 from './puzzles/27-icosian.js';
import * as p29 from './puzzles/29-magic-square.js';
import * as p34 from './puzzles/34-coins-star.js';
import * as p35 from './puzzles/35-three-jugs.js';
import * as p41 from './puzzles/41-circle-of-lights.js';
import * as p43 from './puzzles/43-number-placement.js';
import * as p47 from './puzzles/47-exhibition-planning.js';
import * as p48 from './puzzles/48-mcnugget-numbers.js';
import * as p49 from './puzzles/49-missionaries-cannibals.js';
import * as p79 from './puzzles/79-locker-doors.js';
import * as p83 from './puzzles/83-restricted-hanoi.js';
import * as p84 from './puzzles/84-pancake-sorting.js';
import * as p88 from './puzzles/88-toads-and-frogs.js';
import * as p93 from './puzzles/93-battleship.js';
import * as p97 from './puzzles/97-topswops.js';
import * as p105 from './puzzles/105-mu-puzzle.js';
import * as p118 from './puzzles/118-six-knights.js';
import * as p121 from './puzzles/121-super-egg.js';
import * as p127 from './puzzles/127-knights-tour.js';
import * as p129 from './puzzles/129-reves-puzzle.js';
import * as p131 from './puzzles/131-taits-counter.js';
import * as p133 from './puzzles/133-game-of-life.js';
import * as p141 from './puzzles/141-josephus.js';
import * as p142 from './puzzles/142-twelve-coins.js';
import * as p145 from './puzzles/145-fifteen-puzzle.js';
import * as p150 from './puzzles/150-bulgarian-solitaire.js';

const modules = [
  p01, p07, p10, p20, p27, p29, p34, p35, p41, p43,
  p47, p48, p49, p79, p83, p84, p88, p93, p97, p105,
  p118, p121, p127, p129, p131, p133, p141, p142, p145, p150,
];

// Flatten each module's meta onto its exports so the catalog can read id/title/etc. directly,
// while `meta` and `mount` remain available for the puzzle shell.
export const puzzles = modules
  .map((m) => ({ ...m, ...m.meta, meta: m.meta }))
  .sort((a, b) => a.id - b.id);
