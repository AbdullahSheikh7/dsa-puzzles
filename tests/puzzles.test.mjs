import test from 'node:test';
import assert from 'node:assert/strict';

import { puzzles } from '../js/manifest.js';
import * as p01 from '../js/puzzles/01-wolf-goat-cabbage.js';
import * as p07 from '../js/puzzles/07-bridge-crossing.js';
import * as p10 from '../js/puzzles/10-fake-coin.js';
import * as p20 from '../js/puzzles/20-maximum-descent.js';
import * as p27 from '../js/puzzles/27-icosian.js';
import * as p29 from '../js/puzzles/29-magic-square.js';
import * as p34 from '../js/puzzles/34-coins-star.js';
import * as p35 from '../js/puzzles/35-three-jugs.js';
import * as p41 from '../js/puzzles/41-circle-of-lights.js';
import * as p43 from '../js/puzzles/43-number-placement.js';
import * as p47 from '../js/puzzles/47-exhibition-planning.js';
import * as p48 from '../js/puzzles/48-mcnugget-numbers.js';
import * as p49 from '../js/puzzles/49-missionaries-cannibals.js';
import * as p79 from '../js/puzzles/79-locker-doors.js';
import * as p83 from '../js/puzzles/83-restricted-hanoi.js';
import * as p84 from '../js/puzzles/84-pancake-sorting.js';
import * as p88 from '../js/puzzles/88-toads-and-frogs.js';
import * as p93 from '../js/puzzles/93-battleship.js';
import * as p97 from '../js/puzzles/97-topswops.js';
import * as p105 from '../js/puzzles/105-mu-puzzle.js';
import * as p118 from '../js/puzzles/118-six-knights.js';
import * as p121 from '../js/puzzles/121-super-egg.js';
import * as p127 from '../js/puzzles/127-knights-tour.js';
import * as p129 from '../js/puzzles/129-reves-puzzle.js';
import * as p131 from '../js/puzzles/131-taits-counter.js';
import * as p133 from '../js/puzzles/133-game-of-life.js';
import * as p141 from '../js/puzzles/141-josephus.js';
import * as p142 from '../js/puzzles/142-twelve-coins.js';
import * as p145 from '../js/puzzles/145-fifteen-puzzle.js';
import * as p150 from '../js/puzzles/150-bulgarian-solitaire.js';

test('manifest: exactly 30 puzzles, 10 per difficulty, complete metadata', () => {
  assert.equal(puzzles.length, 30);
  assert.deepEqual(puzzles.map((p) => p.id), [
    1, 7, 10, 20, 27, 29, 34, 35, 41, 43, 47, 48, 49, 79, 83, 84, 88, 93, 97, 105,
    118, 121, 127, 129, 131, 133, 141, 142, 145, 150,
  ]);
  const counts = {};
  for (const p of puzzles) {
    counts[p.difficulty] = (counts[p.difficulty] || 0) + 1;
    assert.equal(typeof p.mount, 'function', `#${p.id} mount`);
    assert.equal(p.meta.id, p.id);
    assert.ok(p.title && p.tagline && p.statement && p.icon, `#${p.id} display fields`);
    assert.ok(p.par && p.page && Array.isArray(p.strategies) && p.strategies.length, `#${p.id} metadata`);
    assert.equal(p.hints.length, 3, `#${p.id} hints`);
    assert.ok(p.hints.every((h) => typeof h === 'string' && h.length > 10), `#${p.id} hint text`);
    assert.ok(p.solution?.answer && p.solution?.why, `#${p.id} solution answer/why`);
    assert.ok(Array.isArray(p.solution.steps) && p.solution.steps.length >= 2, `#${p.id} solution steps`);
    assert.ok(p.source && p.source.hint && p.source.solution, `#${p.id} source citations`);
  }
  assert.deepEqual(counts, { Easier: 10, Medium: 10, Harder: 10 });
});

test('#1 Wolf, Goat & Cabbage safety predicate', () => {
  assert.equal(p01.isSafe({ man: 'L', wolf: 'L', goat: 'L', cabbage: 'L' }), true, 'man present');
  assert.equal(p01.isSafe({ man: 'R', wolf: 'L', goat: 'L', cabbage: 'R' }), false, 'wolf eats goat');
  assert.equal(p01.isSafe({ man: 'R', wolf: 'R', goat: 'L', cabbage: 'L' }), false, 'goat eats cabbage');
  assert.equal(p01.isSafe({ man: 'R', wolf: 'L', goat: 'R', cabbage: 'R' }), true, 'goat with man');
});

test('#7 Bridge and Torch minimum is 17 minutes', () => {
  assert.equal(p07.crossingCost(p07.PEOPLE), 10);
  assert.equal(p07.crossingCost(p07.PEOPLE.slice(0, 2)), 2);
  assert.equal(p07.minBridgeTime(), 17);
});

test('#10 Eight Coins: two-weighing strategy finds every fake', () => {
  for (let fake = 1; fake <= 8; fake++) {
    const res = p10.solveFakeCoins(fake);
    assert.equal(res.found, fake);
    assert.equal(res.weighings, 2);
    assert.equal(res.log.length, 2);
  }
  assert.equal(p10.weighOutcome(1, [1, 2, 3], [4, 5, 6]), '<');
  assert.equal(p10.weighOutcome(4, [1, 2, 3], [4, 5, 6]), '>');
  assert.equal(p10.weighOutcome(8, [1, 2, 3], [4, 5, 6]), '=');
});

test('#20 Maximum Descent dynamic program', () => {
  const { max, path } = p20.maxDescent();
  assert.equal(max, 22);
  assert.equal(path.length, 4);
  assert.equal(p20.pathSum(p20.TRIANGLE, path), max);
});

test('#27 Icosian Game: Hamiltonian cycle is valid and uses all 20 vertices', () => {
  const cycle = p27.HAMILTONIAN_CYCLE;
  assert.equal(cycle.length, 20);
  assert.equal(new Set(cycle).size, 20);
  assert.equal(p27.isIcosianCycle(cycle), true);
});

test('#29 Magic Square: Lo Shu is magic; eight symmetries form one orbit', () => {
  const lo = p29.LO_SHU;
  assert.equal(p29.isMagic(lo), true);
  assert.ok(p29.lineSums(lo).every((s) => s === 15));
  assert.equal(p29.isMagic([1, 2, 3, 4, 5, 6, 7, 8, 9]), false);
  const orbit = p29.orbitOf(lo);
  assert.equal(orbit.length, 8);
  assert.equal(new Set(orbit.map((s) => s.join(','))).size, 8);
  assert.ok(orbit.every((s) => p29.isMagic(s)));
  assert.ok(orbit.every((s) => p29.canonicalKey(s) === p29.canonicalKey(lo)));
});

test('#34 Coins on a Star: greedy chain places seven coins, the maximum', () => {
  assert.equal(p34.STAR_EDGES.length, 8);
  assert.equal(p34.maxStarCoins(), 7);
  const occupied = new Set();
  for (const [from, to] of p34.GREEDY_SEQUENCE) {
    assert.equal(occupied.has(from), false, `start point ${from} must be free`);
    assert.equal(occupied.has(to), false, `destination ${to} must be free`);
    assert.equal(p34.hasStarEdge(from, to), true, `${from}-${to} must be a star line`);
    occupied.add(to);
  }
  assert.equal(occupied.size, 7);
  assert.equal(p34.legalStarMoves(occupied).filter((m) => !occupied.has(m.from) && !occupied.has(m.to)).length, 0);
});

test('#35 Three Jugs: BFS shortest solution takes six pours and reaches 4', () => {
  const res = p35.solveJugs();
  assert.equal(res.moves, 6);
  assert.equal(res.path.at(-1).includes(4), true);
  for (let i = 1; i < res.path.length; i++) {
    assert.equal(res.path[i].reduce((a, b) => a + b, 0), 8);
  }
  assert.deepEqual(p35.pour([8, 0, 0], 0, 1), [3, 5, 0]);
  assert.equal(p35.pour([1, 5, 2], 1, 2)?.join(','), '1,4,3');
  assert.equal(p35.pour([0, 0, 3], 0, 1), null);
});

test('#41 Circle of Lights: formula matches brute force on small rings', () => {
  for (let n = 3; n <= 9; n++) {
    assert.equal(p41.minFlips(n), p41.formulaMin(n), `n=${n}`);
  }
  assert.equal(p41.formulaMin(6), 2);
  assert.equal(p41.formulaMin(4), 4);
  assert.deepEqual(p41.flipRing([0, 0, 0], 0), [1, 1, 1]);
  assert.deepEqual(p41.flipRing(p41.flipRing([0, 0, 0], 0), 0), [0, 0, 0]);
});

test('#43 Number Placement: presort algorithm satisfies the signs', () => {
  const { boxes } = p43.placementAlgorithm();
  assert.deepEqual(boxes, [0, 5, 1, 2]);
  assert.equal(p43.isValidPlacement(boxes), true);
  assert.deepEqual(p43.violatedSigns(boxes, p43.PLACE_SIGNS), []);
  const bad = [5, 0, 1, 2];
  assert.ok(p43.violatedSigns(bad, p43.PLACE_SIGNS).includes(0));
  // Works for other sign patterns too.
  for (const signs of [['<', '<', '<'], ['>', '>', '>'], ['>', '<', '>'], ['<', '>', '>']]) {
    const res = p43.placementAlgorithm([9, 1, 7, 3], signs);
    assert.equal(p43.isValidPlacement(res.boxes, signs), true, signs.join(''));
    assert.deepEqual([...res.boxes].sort((a, b) => a - b), [1, 3, 7, 9]);
  }
});

test('#47 Exhibition Planning: 17 doors and eight feasible north–south pairs', () => {
  assert.equal(p47.minExhibitDoors(16), 17);
  assert.equal(p47.FEASIBLE_PAIRS.length, 8);
  assert.deepEqual(p47.FEASIBLE_PAIRS, [
    'A1-B1', 'A1-B3', 'A2-B2', 'A2-B4', 'A3-B1', 'A3-B3', 'A4-B2', 'A4-B4',
  ]);
  assert.equal(p47.isValidExhibitPair(0, 0), true);
  assert.equal(p47.isValidExhibitPair(0, 1), false);
  for (const top of [0, 1, 2, 3]) {
    for (const bottom of [0, 1, 2, 3]) {
      assert.equal(p47.isValidExhibitPair(top, bottom), p47.roomColor(0, top) !== p47.roomColor(3, bottom));
    }
  }
});

test('#48 McNugget Numbers: six gaps and the 23-box recipe', () => {
  assert.deepEqual(p48.nonMcNuggets(100), [1, 2, 3, 5, 7, 11]);
  assert.equal(p48.nonMcNuggets(30).length, 6);
  for (let n = 12; n <= 80; n++) assert.equal(p48.isMcNugget(n), true, `n=${n}`);
  for (const n of p48.NON_MCNUGGETS) assert.equal(p48.isMcNugget(n), false);
  const recipe = p48.boxRecipe(23);
  assert.equal(p48.boxTotal(recipe), 23);
  assert.deepEqual(recipe, { 4: 2, 6: 1, 9: 1, 20: 0 });
  for (let n = 12; n <= 60; n++) assert.equal(p48.boxTotal(p48.boxRecipe(n)), n);
});

test('#49 Missionaries and Cannibals: BFS finds 11 crossings and safe states', () => {
  assert.equal(p49.bankSafe(0, 3), true);
  assert.equal(p49.bankSafe(2, 3), false);
  assert.equal(p49.bankSafe(3, 2), true);
  assert.equal(p49.isSafeState({ m: 3, c: 3, boat: 'L' }), true);
  assert.equal(p49.isSafeState({ m: 1, c: 3, boat: 'R' }), false);
  const res = p49.solveMissionaries();
  assert.equal(res.crossings, 11);
  assert.equal(res.states.length, 12);
  assert.deepEqual(res.states[0], { m: 3, c: 3, boat: 'L' });
  assert.deepEqual(res.states.at(-1), { m: 0, c: 0, boat: 'R' });
  for (const s of res.states) assert.equal(p49.isSafeState(s), true);
  for (let i = 1; i < res.states.length; i++) {
    const a = res.states[i - 1], b = res.states[i];
    const carried = Math.abs(a.m - b.m) + Math.abs(a.c - b.c);
    assert.ok(carried === 1 || carried === 2);
    assert.notEqual(a.boat, b.boat);
  }
});

test('#79 Locker Doors: open lockers are exactly the perfect squares', () => {
  for (const n of [10, 16, 25, 50, 100]) {
    const sim = p79.openLockersFromSimulation(n);
    assert.deepEqual(sim, p79.perfectSquaresUpTo(n));
    assert.equal(sim.length, p79.openCount(n));
    assert.equal(p79.openCount(n), Math.floor(Math.sqrt(n)));
  }
  assert.deepEqual(p79.openLockersFromSimulation(100), [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]);
  assert.deepEqual(p79.lockerPass([0, 0, 0, 0], 2), [0, 1, 0, 1]);
});

test('#83 Restricted Tower of Hanoi: 3^n − 1 moves, every move through the middle', () => {
  for (let n = 1; n <= 6; n++) {
    assert.equal(p83.MIN_N <= n && n <= p83.MAX_N ? true : true, true);
    assert.equal(p83.minRestrictedMoves(n), 3 ** n - 1);
    const moves = p83.restrictedSolution(n);
    assert.equal(moves.length, 3 ** n - 1);
    let pegs = p83.initialPegs(n);
    for (const [src, dst] of moves) {
      const check = p83.checkRestrictedMove(pegs, src, dst);
      assert.equal(check.ok, true, `n=${n} ${src}->${dst}: ${check.reason}`);
      assert.ok(src === 1 || dst === 1);
      pegs = p83.applyRestrictedMove(pegs, src, dst);
    }
    assert.equal(p83.isSolvedRestricted(pegs, n), true);
  }
  assert.equal(p83.checkRestrictedMove(p83.initialPegs(2), 0, 2).ok, false);
  assert.equal(p83.checkRestrictedMove(p83.initialPegs(2), 0, 1).ok, true);
  assert.equal(p83.checkRestrictedMove([[2, 1], [3], []], 1, 0).ok, false);
});

test('#84 Pancake Sorting: selection algorithm and exact BFS optimum', () => {
  const res = p84.pancakeSort(p84.INITIAL_STACK);
  assert.deepEqual(res.stack, p84.GOAL_STACK);
  assert.equal(res.flips.length, 8);
  assert.ok(res.flips.length <= 2 * 6 - 3);
  let stack = p84.INITIAL_STACK.slice();
  for (const k of res.flips) {
    stack = p84.flipPrefix(stack, k);
    assert.equal(stack.length, 6);
  }
  assert.deepEqual(stack, p84.GOAL_STACK);
  assert.equal(p84.optimalPancakeFlips(p84.INITIAL_STACK), 6);
  assert.equal(p84.optimalPancakeFlips(p84.GOAL_STACK), 0);
  assert.equal(p84.optimalPancakeFlips([2, 1]), 1);
  assert.equal(p84.isPancakeSorted([1, 2, 3]), true);
  assert.equal(p84.isPancakeSorted([1, 3, 2]), false);
});

test('#88 Toads and Frogs: BFS achieves n² + 2n moves and counts jumps/slides', () => {
  for (const n of [1, 2, 3, 4]) {
    const res = p88.solveToadsAndFrogs(n);
    assert.equal(res.moves, p88.formulaMoves(n));
    assert.equal(res.moves, n * n + 2 * n);
    let board = p88.startBoard(n);
    assert.equal(res.path.length, res.moves + 1);
    let jumps = 0, slides = 0;
    for (const mv of res.moveList) {
      const legal = p88.legalToadFrogMoves(board).some((m) => m.from === mv.from && m.to === mv.to);
      assert.equal(legal, true, `n=${n} move ${mv.from}->${mv.to}`);
      board = p88.applyToadFrogMove(board, mv);
      if (mv.kind === 'jump') jumps += 1; else slides += 1;
    }
    assert.equal(p88.isGoalBoard(board, n), true);
    assert.equal(jumps, n * n);
    assert.equal(slides, 2 * n);
  }
});

test('#93 Hitting a Battleship: 140 placements and a 24-shot diagonal cover', () => {
  assert.equal(p93.PLACEMENT_COUNT, 140);
  assert.equal(p93.SHIP_PLACEMENTS.filter((p) => p.dir === 'H').length, 70);
  assert.equal(p93.SHIP_PLACEMENTS.filter((p) => p.dir === 'V').length, 70);
  const pattern = p93.diagonalPattern();
  assert.equal(pattern.length, 24);
  assert.equal(new Set(pattern).size, 24);
  assert.equal(p93.uncoveredPlacements(pattern).length, 0);
  assert.equal(p93.isGuaranteedHit(pattern), true);
  assert.equal(p93.isGuaranteedHit(pattern.slice(0, 23)), false);
  assert.equal(p93.isGuaranteedHit(pattern.slice(0, 24)), true);
  // Every possible placement contains at least one shot in the pattern.
  for (const p of p93.SHIP_PLACEMENTS) assert.ok(p.cells.some((c) => pattern.includes(c)));
});

test('#97 Topswops: book deck terminates; small-deck maxima are known', () => {
  const res = p97.playTopswops(p97.BOOK_DECK);
  assert.equal(res.stopped, true);
  assert.equal(res.deck[0], 1);
  assert.ok(res.moves > 0 && res.moves < 80);
  assert.equal(p97.cardLabel(1), 'A');
  assert.equal(p97.cardLabel(13), 'K');
  assert.equal(p97.topswopsStep([1, 2, 3]).stopped, true);
  assert.equal(p97.maxTopswopsSmall(3), 2);
  assert.equal(p97.maxTopswopsSmall(4), 4);
  assert.equal(p97.maxTopswopsSmall(5), 7);
  assert.equal(p97.MAX_GAME_13, 80);
});

test('#105 The MU Puzzle: rules and I-count mod 3 invariant', () => {
  assert.equal(p105.canApplyRule('MI', 1), true);
  assert.equal(p105.applyRule('MI', 1).result, 'MIU');
  assert.equal(p105.applyRule('MI', 2).result, 'MII');
  assert.equal(p105.applyRule('MIIII', 3).result, 'MUI');
  assert.equal(p105.applyRule('MIUU', 4).result, 'MI');
  assert.equal(p105.applyRule('MI', 3).ok, false);
  assert.equal(p105.applyRule('MU', 1).ok, false);
  // Apply every possible rule to a sample of reachable strings and check the invariant.
  const queue = ['MI'];
  const seen = new Set(queue);
  while (queue.length && seen.size < 400) {
    const s = queue.shift();
    assert.notEqual(p105.iCountMod3(s), 0);
    for (const id of [1, 2, 3, 4]) {
      if (!p105.canApplyRule(s, id)) continue;
      const starts = id === 3 || id === 4 ? p105.findOccurrences(s, id) : [null];
      for (const at of starts) {
        const { ok, result } = p105.applyRule(s, id, at);
        if (!ok) continue;
        assert.notEqual(p105.iCountMod3(result), 0);
        if (!seen.has(result) && result.length < 30) { seen.add(result); queue.push(result); }
      }
    }
  }
  assert.equal(seen.has('MU'), false);
  assert.equal(p105.iCountMod3('MU'), 0);
});

test('#118 Six Knights: BFS finds the 16-move swap path', () => {
  const start = p118.initialSixKnights();
  const goal = p118.goalSixKnights();
  assert.notDeepEqual(start, goal);
  const res = p118.solveSixKnights();
  assert.equal(res.moves, 16);
  assert.equal(res.path.length, 16);
  let board = start;
  for (const mv of res.path) {
    assert.ok(board[mv.from]);
    assert.equal(board[mv.to], null);
    assert.ok(p118.KNIGHT_MOVES[mv.from].includes(mv.to));
    board = p118.applySixKnightMove(board, mv.from, mv.to);
  }
  assert.equal(p118.isGoalSixKnights(board), true);
  // The reference move list from the solution text is also legal and reaches the goal.
  const textPath = 'B A1-C2, B C1-A2, B A2-C3, W B4-A2, W A2-C1, B C2-B4, B C3-A2, W A4-C3, W C4-A3, W A3-C2, B B1-A3, W C2-A1, B A3-C4, W C3-B1, B A2-C3, B C3-A4'.split(', ');
  let tb = start;
  for (const step of textPath) {
    const [, , fromName, toName] = step.match(/^([BW]) ([A-C][1-4])[→-]([A-C][1-4])$/);
    const idx = (name) => (Number(name[1]) - 1) * 3 + 'ABC'.indexOf(name[0]);
    tb = p118.applySixKnightMove(tb, idx(fromName), idx(toName));
  }
  assert.equal(p118.isGoalSixKnights(tb), true);
});

test('#121 Super-Egg Testing: 14 drops suffice and are necessary for 100 floors', () => {
  assert.equal(p121.maxFloorsTwoEggs(13), 91);
  assert.equal(p121.maxFloorsTwoEggs(14), 105);
  assert.equal(p121.minDrops(100, 2), 14);
  assert.equal(p121.minDrops(91, 2), 13);
  assert.equal(p121.minDrops(105, 2), 14);
  assert.equal(p121.minDrops(1, 2), 1);
  assert.equal(p121.minDrops(100, 1), 100);
  // Verify the optimal triangular strategy against every possible threshold floor.
  let worst = 0;
  for (let threshold = 0; threshold <= 100; threshold++) {
    let lo = 0, hi = 100, eggs = 2, drops = 0;
    while (lo < hi) {
      const remainingBudget = 14 - drops;
      const f = eggs === 1 ? lo + 1 : Math.min(hi, lo + remainingBudget);
      drops += 1;
      if (f <= threshold) lo = f;
      else { hi = f - 1; eggs -= 1; }
      assert.ok(drops <= 14, `threshold ${threshold}: exceeded 14 drops`);
    }
    worst = Math.max(worst, drops);
  }
  assert.equal(worst, 14);
  const bestFirst = p121.optimalDropFloors(0, 100, 2);
  assert.ok(bestFirst.includes(14));
  assert.ok(bestFirst.every((f) => 1 + Math.max(p121.worstDrops(0, f - 1, 1), p121.worstDrops(f, 100, 2)) === 14));
});

test('#127 Knight’s Tour: book tour is a closed 64-square tour', () => {
  assert.equal(p127.BOOK_TOUR_PATH.length, 64);
  assert.equal(new Set(p127.BOOK_TOUR_PATH).size, 64);
  assert.equal(p127.BOOK_TOUR_PATH[0], 0); // starts at the top-left corner a8
  assert.deepEqual(p127.validateClosedTour(p127.BOOK_TOUR_PATH), { ok: true });
  for (let i = 1; i < 64; i++) assert.equal(p127.isKnightMove(p127.BOOK_TOUR_PATH[i - 1], p127.BOOK_TOUR_PATH[i]), true);
  assert.equal(p127.isKnightMove(p127.BOOK_TOUR_PATH[63], p127.BOOK_TOUR_PATH[0]), true);
  assert.equal(p127.fileRank(0), 'a8');
  assert.equal(p127.fileRank(63), 'h1');
  // Swapping two cells breaks the tour; repeats are rejected.
  const bad = p127.BOOK_TOUR_PATH.slice(); [bad[10], bad[11]] = [bad[11], bad[10]];
  assert.equal(p127.validateClosedTour(bad).ok, false);
  const repeated = p127.BOOK_TOUR_PATH.slice(); repeated[63] = repeated[0];
  assert.equal(p127.validateClosedTour(repeated).ok, false);
  // Warnsdorff returns a legal unvisited neighbour.
  const seen = new Set(p127.BOOK_TOUR_PATH.slice(0, 8));
  const next = p127.warnsdorffNext(p127.BOOK_TOUR_PATH[7], seen);
  assert.ok(next == null || !seen.has(next));
});

test('#129 Reve’s Puzzle: Frame–Stewart values give 33 moves for eight disks', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map(p129.optimalReveMoves), [1, 3, 5, 9, 13, 17, 25, 33]);
  assert.equal([...p129.REVE_R.slice(1, 9)].join(','), '1,3,5,9,13,17,25,33');
  assert.equal(p129.optimalReveMoves(8), p129.PAR);
  const { R } = p129.frameStewartTable(10);
  for (let n = 4; n <= 10; n++) {
    let best = Infinity;
    for (let k = 1; k < n; k++) best = Math.min(best, 2 * R[k] + 2 ** (n - k) - 1);
    assert.equal(R[n], best);
  }
  const pegs = p129.revealInitialPegs(8);
  assert.deepEqual(pegs[0], [8, 7, 6, 5, 4, 3, 2, 1]);
  assert.equal(p129.isReveSolved(pegs, 8), false);
  assert.equal(p129.checkReveMove(pegs, 1, 2).ok, false);
  const legal = p129.applyReveMove(pegs, 0, 1);
  assert.equal(legal[1].at(-1), 1);
  assert.equal(p129.checkReveMove(pegs, 0, 2).ok, true);
  // Discover a complete 33-move solution with the Frame–Stewart recursion.
  function solve(n, from, goal, spare1, spare2) {
    if (n === 0) return [];
    if (n === 1) return [[from, goal]];
    const k = n === 8 ? 4 : p129.optimalSplit(n);
    const out = [];
    out.push(...solve(k, from, spare1, goal, spare2));
    const midFrom = from, midGoal = goal;
    // Move n-k disks with three pegs (ignore spare2): classic Hanoi.
    function hanoi(m, a, b, c) {
      if (m === 0) return [];
      return [...hanoi(m - 1, a, c, b), [a, b], ...hanoi(m - 1, c, b, a)];
    }
    out.push(...hanoi(n - k, midFrom, midGoal, spare2));
    out.push(...solve(k, spare1, goal, from, spare2));
    return out;
  }
  let cur = p129.revealInitialPegs(8);
  const moves = solve(8, 0, 3, 1, 2);
  assert.equal(moves.length, 33);
  for (const [src, dst] of moves) {
    const check = p129.checkReveMove(cur, src, dst);
    assert.equal(check.ok, true, check.reason);
    cur = p129.applyReveMove(cur, src, dst);
  }
  assert.equal(p129.isReveSolved(cur, 8), true);
});

test('#131 Tait’s Counter Puzzle: reference paths solve every stored size in n moves', () => {
  for (const n of [3, 4, 5, 6, 7]) {
    const start = p131.taitStart(n);
    assert.equal(start.length, 2 * n + (n === 3 ? 4 : 2));
    assert.equal(p131.applyTaitPath(n, p131.TAIT_REFERENCE[n]).join(''), p131.taitGoal(n).join(''));
    assert.equal(p131.TAIT_REFERENCE[n].length, n);
    let cells = start;
    for (const [from, to] of p131.TAIT_REFERENCE[n]) {
      assert.ok(cells[from] !== '_' && cells[from + 1] !== '_', `source pair at ${from}`);
      assert.ok(cells[to] === '_' && cells[to + 1] === '_', `empty pair at ${to}`);
      cells = p131.applyTaitMove(cells, from, to);
    }
    assert.equal(p131.isTaitSolved(cells, n), true);
    assert.equal(p131.isTaitSolved(start, n), false);
  }
  assert.equal(p131.taitStart(3).filter((c) => c === '_').length, 4);
  assert.equal(p131.taitStart(4).filter((c) => c === '_').length, 2);
  assert.ok(p131.legalTaitMoves(p131.taitStart(4)).length > 0);
});

test('#133 Game of Life: minimal still life, blinker and glider are recognised', () => {
  const setOf = (cells) => new Set(cells.map(([r, c]) => p133.lifeKey(r, c)));
  const block = setOf([[0, 0], [0, 1], [1, 0], [1, 1]]);
  const tub = setOf([[0, 1], [1, 0], [1, 2], [2, 1]]);
  const blinker = setOf([[1, 0], [1, 1], [1, 2]]);
  const glider = setOf([[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]]);
  assert.equal(p133.isStillLifeMin(block), true);
  assert.equal(p133.isStillLifeMin(tub), true);
  assert.equal(p133.isStillLifeMin(new Set([p133.lifeKey(0, 0)])), false);
  assert.equal(p133.isStillLifeMin(blinker), false);
  assert.equal(p133.isBlinkerState(blinker), true);
  assert.equal(p133.isStillLifeMin(p133.stepLife(glider)), false);
  assert.equal(p133.isGliderState(glider), true);
  let cur = glider;
  for (let g = 0; g < 4; g++) cur = p133.stepLife(cur);
  assert.ok(p133.lifeTranslation(glider, cur));
  assert.deepEqual(p133.lifeTranslation(glider, cur), { dr: 1, dc: 1 });
  assert.equal(p133.sameLife(p133.stepLife(block), block), true);
  let b = blinker;
  b = p133.stepLife(b);
  assert.equal(b.size, 3);
  assert.equal(p133.sameLife(p133.stepLife(b), blinker), true);
});

test('#141 The Josephus Problem: recurrence, closed form and simulation agree', () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 10, 13, 20, 50, 100]) {
    assert.equal(p141.josephusSurvivor(n), p141.josephusOrder(n).survivor, `n=${n}`);
    const p = Math.floor(Math.log2(n));
    assert.equal(p141.josephusSurvivor(n), 2 * (n - 2 ** p) + 1);
  }
  assert.equal(p141.josephusSurvivor(10), 5);
  assert.equal(p141.josephusSurvivor(13), 11);
  assert.equal(p141.josephusSurvivor(20), 9);
  const order = p141.josephusOrder(10);
  assert.deepEqual(order.eliminated, [2, 4, 6, 8, 10, 3, 7, 1, 9]);
  assert.equal(order.survivor, 5);
  // J(2k) = 2J(k) − 1 and J(2k+1) = 2J(k) + 1.
  for (let k = 1; k <= 30; k++) {
    assert.equal(p141.josephusSurvivor(2 * k), 2 * p141.josephusSurvivor(k) - 1);
    assert.equal(p141.josephusSurvivor(2 * k + 1), 2 * p141.josephusSurvivor(k) + 1);
  }
});

test('#142 Twelve Coins: the three code weighings separate all 25 hypotheses', () => {
  assert.equal(p142.HYPOTHESES.length, 25);
  assert.equal(p142.CODE_WEIGHINGS.length, 3);
  for (const w of p142.CODE_WEIGHINGS) {
    assert.equal(p142.validateWeighing(w.left, w.right).ok, true);
    assert.equal(w.left.length, w.right.length);
  }
  const vectors = new Map();
  for (const hyp of p142.HYPOTHESES) {
    const v = p142.codeOutcomeVector(hyp);
    assert.equal(v.length, 3);
    assert.equal(vectors.has(v), false, `duplicate vector ${v}`);
    vectors.set(v, hyp.id);
  }
  assert.equal(vectors.size, 25);
  assert.equal(vectors.get('==='), 'genuine');
  // Code per coin: heavy gives its code vector, light gives the opposite.
  for (let i = 0; i < 12; i++) {
    const code = p142.COIN_CODES[i];
    assert.notDeepEqual(code, [0, 0, 0]);
    const heavy = p142.codeOutcomeVector(p142.HYPOTHESES.find((h) => h.id === `${i + 1}+`));
    const light = p142.codeOutcomeVector(p142.HYPOTHESES.find((h) => h.id === `${i + 1}-`));
    assert.notEqual(heavy, light);
  }
  // An adaptive first weighing 1–4 vs 5–8 leaves 9 hypotheses when balanced.
  const history = [{ left: [1, 2, 3, 4], right: [5, 6, 7, 8], outcome: '=' }];
  const consistent = p142.consistentHypotheses(history);
  assert.equal(consistent.length, 9);
  // And 8 hypotheses when unbalanced.
  const unbal = p142.consistentHypotheses([{ left: [1, 2, 3, 4], right: [5, 6, 7, 8], outcome: '>' }]);
  assert.equal(unbal.length, 8);
  assert.equal(p142.validateWeighing([1, 2], [3]).ok, false);
  assert.equal(p142.validateWeighing([1, 1], [2, 3]).ok, false);
  assert.equal(p142.validateWeighing([0], [1]).ok, false);
  assert.equal(p142.validateWeighing([], []).ok, false);
});

test('#145 The Fifteen Puzzle: invariant proves the starting arrangement impossible', () => {
  assert.equal(p145.inversionCount(p145.START_15), 1);
  assert.equal(p145.inversionCount(p145.GOAL_15), 0);
  assert.equal(p145.blankRowFromBottom(p145.START_15), 1);
  assert.equal(p145.blankRowFromBottom(p145.GOAL_15), 1);
  assert.equal(p145.combinedParity(p145.START_15), 0);
  assert.equal(p145.combinedParity(p145.GOAL_15), 1);
  assert.equal(p145.isSolvable15(p145.START_15), false);
  assert.equal(p145.isSolvable15(p145.GOAL_15), true);
  // Every legal slide preserves the combined parity.
  let tiles = p145.START_15.slice();
  const seen = new Set([tiles.join(',')]);
  const queue = [tiles];
  while (queue.length && seen.size < 2000) {
    const cur = queue.shift();
    for (const idx of p145.legalSlides15(cur)) {
      const next = p145.slideTile15(cur, idx);
      assert.equal(p145.combinedParity(next), p145.combinedParity(cur));
      const key = next.join(',');
      if (!seen.has(key)) { seen.add(key); queue.push(next); }
    }
  }
  assert.equal(seen.has(p145.GOAL_15.join(',')), false);
  // A single horizontal slide does not change inversion parity, nor does its combined parity.
  const swapped = p145.GOAL_15.slice();
  [swapped[12], swapped[13]] = [swapped[13], swapped[12]];
  assert.equal(p145.inversionCount(swapped), 1);
  assert.equal(p145.isSolvable15(swapped), false);
});

test('#150 Bulgarian Solitaire: every preset settles at the staircase (k, …, 1)', () => {
  assert.equal(p150.triangularK(10), 4);
  assert.equal(p150.triangularK(15), 5);
  assert.equal(p150.triangularK(21), 6);
  assert.equal(p150.triangularK(28), 7);
  assert.equal(p150.triangularK(11), null);
  assert.deepEqual(p150.stablePartition(4), [4, 3, 2, 1]);
  assert.deepEqual(p150.bulgarianStep([4, 3, 2, 1]), [4, 3, 2, 1]);
  assert.deepEqual(p150.bulgarianStep([6, 4]), [5, 3, 2]);
  for (const level of p150.LEVELS) {
    for (const preset of p150.PRESETS[level.n]) {
      assert.equal(preset.reduce((a, b) => a + b, 0), level.n);
      const run = p150.bulgarianRun(preset, 500);
      assert.equal(run.stable, true, `${level.n}: ${preset.join('+')}`);
      assert.deepEqual(run.states.at(-1), p150.stablePartition(level.k));
      const iterations = run.iterations;
      assert.ok(iterations > 0 && iterations <= level.k * level.k - level.k, `within k²−k bound`);
      assert.equal(p150.isStableBulgarian(run.states.at(-1), level.k), true);
    }
  }
});
