import * as p50 from './puzzles/50-last-ball.js';
import * as p51 from './puzzles/51-missing-number.js';
import * as p52 from './puzzles/52-counting-triangles.js';
import * as p53 from './puzzles/53-spring-scale-coins.js';
import * as p54 from './puzzles/54-cutting-board.js';
import * as p55 from './puzzles/55-odometer.js';
import * as p56 from './puzzles/56-lining-up-recruits.js';
import * as p57 from './puzzles/57-fibonacci-rabbits.js';
import * as p58 from './puzzles/58-sorting-twice.js';
import * as p59 from './puzzles/59-hats-two-colors.js';
import * as p60 from './puzzles/60-squaring-coin-triangle.js';
import * as p61 from './puzzles/61-checkers-diagonal.js';
import * as p62 from './puzzles/62-picking-up-coins.js';
import * as p63 from './puzzles/63-pluses-minuses.js';
import * as p64 from './puzzles/64-creating-octagons.js';
import * as p65 from './puzzles/65-code-guessing.js';
import * as p66 from './puzzles/66-remaining-number.js';
import * as p67 from './puzzles/67-averaging-down.js';
import * as p68 from './puzzles/68-digit-sum.js';
import * as p69 from './puzzles/69-chips-sectors.js';
import * as p70 from './puzzles/70-jumping-pairs.js';
import * as p71 from './puzzles/71-marking-cells-i.js';
import * as p72 from './puzzles/72-marking-cells-ii.js';
import * as p73 from './puzzles/73-rooster-chase.js';
import * as p74 from './puzzles/74-site-selection.js';
import * as p75 from './puzzles/75-gas-station.js';
import * as p76 from './puzzles/76-efficient-rook.js';
import * as p77 from './puzzles/77-searching-pattern.js';
import * as p78 from './puzzles/78-tromino-tiling.js';
import * as p79 from './puzzles/79-locker-doors.js';
import * as p80 from './puzzles/80-princes-tour.js';
import * as p81 from './puzzles/81-celebrity-revisited.js';
import * as p82 from './puzzles/82-heads-up.js';
import * as p83 from './puzzles/83-restricted-hanoi.js';
import * as p84 from './puzzles/84-pancake-sorting.js';
import * as p85 from './puzzles/85-rumor-spreading-i.js';
import * as p86 from './puzzles/86-rumor-spreading-ii.js';
import * as p87 from './puzzles/87-upside-down-glasses.js';
import * as p88 from './puzzles/88-toads-and-frogs.js';
import * as p89 from './puzzles/89-counter-exchange.js';
import * as p90 from './puzzles/90-seating-rearrangements.js';

const modules = [
  p50, p51, p52, p53, p54, p55, p56, p57, p58, p59,
  p60, p61, p62, p63, p64, p65, p66, p67, p68, p69,
  p70, p71, p72, p73, p74, p75, p76, p77, p78, p79,
  p80, p81, p82, p83, p84, p85, p86, p87, p88, p89,
  p90,
];

// Flatten each module's meta onto its exports so the catalog can read id/title/etc. directly,
// while `meta` and `mount` remain available for the puzzle shell.
export const puzzles = modules
  .map((m) => ({ ...m, ...m.meta, meta: m.meta }))
  .sort((a, b) => a.id - b.id);
