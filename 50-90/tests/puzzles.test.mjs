import test from 'node:test';
import assert from 'node:assert/strict';

import { puzzles } from '../js/manifest.js';
import * as p50 from '../js/puzzles/50-last-ball.js';
import * as p51 from '../js/puzzles/51-missing-number.js';
import * as p52 from '../js/puzzles/52-counting-triangles.js';
import * as p53 from '../js/puzzles/53-spring-scale-coins.js';
import * as p54 from '../js/puzzles/54-cutting-board.js';
import * as p55 from '../js/puzzles/55-odometer.js';
import * as p56 from '../js/puzzles/56-lining-up-recruits.js';
import * as p57 from '../js/puzzles/57-fibonacci-rabbits.js';
import * as p58 from '../js/puzzles/58-sorting-twice.js';
import * as p59 from '../js/puzzles/59-hats-two-colors.js';
import * as p60 from '../js/puzzles/60-squaring-coin-triangle.js';
import * as p61 from '../js/puzzles/61-checkers-diagonal.js';
import * as p62 from '../js/puzzles/62-picking-up-coins.js';
import * as p63 from '../js/puzzles/63-pluses-minuses.js';
import * as p64 from '../js/puzzles/64-creating-octagons.js';
import * as p65 from '../js/puzzles/65-code-guessing.js';
import * as p66 from '../js/puzzles/66-remaining-number.js';
import * as p67 from '../js/puzzles/67-averaging-down.js';
import * as p68 from '../js/puzzles/68-digit-sum.js';
import * as p69 from '../js/puzzles/69-chips-sectors.js';
import * as p70 from '../js/puzzles/70-jumping-pairs.js';
import * as p71 from '../js/puzzles/71-marking-cells-i.js';
import * as p72 from '../js/puzzles/72-marking-cells-ii.js';
import * as p73 from '../js/puzzles/73-rooster-chase.js';
import * as p74 from '../js/puzzles/74-site-selection.js';
import * as p75 from '../js/puzzles/75-gas-station.js';
import * as p76 from '../js/puzzles/76-efficient-rook.js';
import * as p77 from '../js/puzzles/77-searching-pattern.js';
import * as p78 from '../js/puzzles/78-tromino-tiling.js';
import * as p79 from '../js/puzzles/79-locker-doors.js';
import * as p80 from '../js/puzzles/80-princes-tour.js';
import * as p81 from '../js/puzzles/81-celebrity-revisited.js';
import * as p82 from '../js/puzzles/82-heads-up.js';
import * as p83 from '../js/puzzles/83-restricted-hanoi.js';
import * as p84 from '../js/puzzles/84-pancake-sorting.js';
import * as p85 from '../js/puzzles/85-rumor-spreading-i.js';
import * as p86 from '../js/puzzles/86-rumor-spreading-ii.js';
import * as p87 from '../js/puzzles/87-upside-down-glasses.js';
import * as p88 from '../js/puzzles/88-toads-and-frogs.js';
import * as p89 from '../js/puzzles/89-counter-exchange.js';
import * as p90 from '../js/puzzles/90-seating-rearrangements.js';

test('manifest: exactly 41 puzzles (#50–#90), Easier 1 / Medium 40, complete metadata', () => {
  assert.equal(puzzles.length, 41);
  assert.deepEqual(puzzles.map((p) => p.id), Array.from({ length: 41 }, (_, i) => 50 + i));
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
  assert.deepEqual(counts, { Easier: 1, Medium: 40 });
  assert.equal(puzzles[0].difficulty, 'Easier');
  assert.equal(puzzles.slice(1).every((p) => p.difficulty === 'Medium'), true);
});

// ---------- Easier ----------

test('#50 Last Ball: white parity invariant predicts the survivor', () => {
  assert.deepEqual(p50.reducePair(20, 16, 'BB'), { black: 19, white: 16 });
  assert.deepEqual(p50.reducePair(20, 16, 'WW'), { black: 21, white: 14 });
  assert.deepEqual(p50.reducePair(20, 16, 'BW'), { black: 19, white: 16 });
  assert.deepEqual(p50.parityInvariant(20, 16), { white: 0, black: 0, total: 0 });
  assert.equal(p50.predictedLastBall(20, 16), 'black');
  assert.equal(p50.predictedLastBall(20, 15), 'white');
  for (let i = 0; i < 20; i++) {
    for (const [b, w, expected] of [[20, 16, 'black'], [20, 15, 'white']]) {
      const res = p50.simulateLastBall(b, w);
      assert.equal(res.color, expected);
      assert.equal(res.steps.length, b + w - 1);
      assert.equal(res.steps.at(-1).after.black + res.steps.at(-1).after.white, 1);
      // White parity never changes from the initial parity.
      for (const step of res.steps) {
        assert.equal(step.after.white % 2, step.before.white % 2);
      }
    }
  }
});

test('#51 Missing Number: sum and last-two-digits shortcut recover the missing value', () => {
  for (const missing of [1, 17, 42, 50, 99, 100]) {
    const recited = p51.makeRecitation(missing, () => 0.5);
    assert.equal(recited.length, 99);
    assert.equal(new Set(recited).size, 99);
    assert.equal(recited.includes(missing), false);
    assert.ok(recited.every((v) => v >= 1 && v <= 100));
    assert.equal(p51.missingFromRecited(recited, 100), missing);
    assert.equal(p51.missingFromLastTwoDigits(recited, 100), missing);
  }
  const sample = Array.from({ length: 100 }, (_, i) => i + 1).filter((v) => v !== 10);
  assert.equal(p51.missingFromLastTwoDigits(sample, 100), 10);
});

test('#52 Counting Triangles: ring growth 3(n − 1) sums to 3n(n − 1)/2 + 1', () => {
  assert.equal(p52.addedAt(1), 0);
  assert.equal(p52.addedAt(5), 12);
  for (let n = 1; n <= 30; n++) {
    assert.equal(p52.triangleCount(n), p52.triangleCountBySum(n), `n=${n}`);
    assert.equal(p52.triangleCount(n), (3 * n * (n - 1)) / 2 + 1);
  }
  assert.deepEqual([1, 2, 3, 4, 5].map(p52.triangleCount), [1, 4, 10, 19, 31]);
  assert.equal(p52.triangleCount(10), 136);
});

test('#53 Spring-Scale Coins: ⌈log₂ n⌉ weighings and candidate filtering', () => {
  for (let n = 2; n <= 128; n++) {
    assert.equal(p53.optimalWeighings(n), Math.ceil(Math.log2(n)), `n=${n}`);
  }
  assert.equal(p53.optimalWeighings(8), 3);
  assert.equal(p53.optimalWeighings(9), 4);
  assert.equal(p53.GENUINE_WEIGHT, 10);
  const balanced = p53.weighSubset(3, [1, 2], 8);
  assert.equal(balanced.balanced, true);
  assert.deepEqual(p53.filterCandidates([1, 2, 3, 4], [1, 2], true), [3, 4]);
  const unbalanced = p53.weighSubset(3, [1, 2, 3], 8);
  assert.equal(unbalanced.balanced, false);
  assert.deepEqual(p53.filterCandidates([1, 2, 3, 4], [1, 2, 3], false), [1, 2, 3]);
  const evenFake = p53.weighSubset(4, [1, 2, 3, 4], 8);
  assert.equal(evenFake.balanced, false);
  assert.equal(evenFake.total, 4 * p53.GENUINE_WEIGHT + 1);
  // A halving strategy always identifies the fake in ⌈log₂ n⌉ weighings.
  for (const n of [4, 8, 12, 16]) {
    const fake = n - 1;
    let candidates = Array.from({ length: n }, (_, i) => i + 1);
    let count = 0;
    while (candidates.length > 1) {
      const half = Math.floor(candidates.length / 2);
      const subset = candidates.slice(0, half);
      const res = p53.weighSubset(fake, subset, n);
      candidates = p53.filterCandidates(candidates, subset, res.balanced);
      count += 1;
    }
    assert.equal(candidates[0], fake);
    assert.ok(count <= p53.optimalWeighings(n));
  }
});

test('#54 Cutting a Rectangular Board: halving cuts reach unit squares in ⌈log₂ m⌉ + ⌈log₂ n⌉ cuts', () => {
  assert.equal(p54.minCuts(6, 5), 6);
  assert.equal(p54.minCuts(4, 4), 4);
  assert.equal(p54.minCuts(1, 1), 0);
  let state = p54.initialCutState(6, 5);
  assert.deepEqual([...state.keys()], ['5,6']);
  assert.equal(p54.pieceTotal(state), 1);
  const cut = p54.cutBoard(state, 'V', 2);
  assert.equal(cut.ok, true);
  assert.equal(p54.pieceTotal(cut.state), 2);
  assert.equal(cut.state.get('2,6'), 1);
  assert.equal(cut.state.get('3,6'), 1);
  assert.equal(p54.maxDimension(cut.state, 'V'), 3);
  assert.equal(p54.cutBoard(state, 'V', 0).ok, false);
  for (const [m, n] of [[4, 4], [6, 5], [8, 7], [5, 3]]) {
    const res = p54.solveCuts(m, n);
    assert.equal(res.count, p54.minCuts(m, n), `${m}x${n}`);
    assert.equal(p54.isUnitBoard(res.state), true, `${m}x${n} unit`);
    assert.equal(p54.pieceTotal(res.state), m * n, `${m}x${n} pieces`);
    assert.equal(res.state.get('1,1'), m * n);
    assert.equal(res.cuts.length, res.count);
  }
});

test('#55 Odometer: 468,559 readings contain a 1; digit 1 appears 600,000 times', () => {
  assert.equal(p55.odometerDigits(42).join(''), '000042');
  assert.equal(p55.containsOne(101111), true);
  assert.equal(p55.containsOne(222222), false);
  assert.equal(p55.countOnesInReading(111111), 6);
  assert.equal(p55.countOnesInReading(121314), 3);
  assert.equal(p55.readingsWithAtLeastOneOne(6), 468559);
  assert.equal(p55.totalDigitOneDisplayed(6), 600000);
  assert.equal(p55.readingsWithAtLeastOneOne(2), 19);
  assert.equal(p55.totalDigitOneDisplayed(2), 20);
  // Verify the complement count directly for three digits.
  let withOne = 0, totalOnes = 0;
  for (let v = 0; v < 1000; v++) {
    const s = String(v).padStart(3, '0');
    if (s.includes('1')) withOne += 1;
    totalOnes += [...s].filter((d) => d === '1').length;
  }
  assert.equal(p55.readingsWithAtLeastOneOne(3), withOne);
  assert.equal(p55.totalDigitOneDisplayed(3), totalOnes);
});

// ---------- Medium ----------

test('#56 Lining Up Recruits: only ascending or descending order minimises absolute variation', () => {
  assert.equal(p56.adjacentVariation([1, 3, 2]), 3);
  assert.equal(p56.signedTelescoping([1, 3, 2]), 1);
  assert.equal(p56.bestVariation([1, 3, 2]), 2);
  assert.equal(p56.isOptimalLine([1, 2, 3]), true);
  assert.equal(p56.isOptimalLine([3, 2, 1]), true);
  assert.equal(p56.isOptimalLine([1, 3, 2]), false);
  assert.equal(p56.isOptimalLine([7]), true);
  assert.equal(p56.minSwapsToOptimal([1, 2, 3]), 0);
  assert.equal(p56.minSwapsToOptimal([3, 2, 1]), 0);
  assert.equal(p56.minSwapsToOptimal([3, 1, 2]), 1);
  const perms = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
  for (const order of perms) {
    const v = p56.adjacentVariation(order);
    const optimum = v === p56.bestVariation(order);
    assert.equal(optimum, order.join('') === '123' || order.join('') === '321');
    const inv = order.reduce((s, a, i) => s + order.slice(i + 1).filter((b) => b < a).length, 0);
    assert.equal(p56.minSwapsToOptimal(order), Math.min(inv, 3 - inv));
  }
});

test('#57 Fibonacci’s Rabbits: R(n) = R(n − 1) + R(n − 2), month 12 gives 233 pairs', () => {
  assert.equal(p57.rabbitPairs(0), 1);
  assert.equal(p57.rabbitPairs(1), 1);
  assert.equal(p57.rabbitPairs(2), 2);
  assert.equal(p57.rabbitPairs(12), 233);
  assert.deepEqual(p57.rabbitSequence(12), [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233]);
  for (let n = 2; n <= 20; n++) {
    assert.equal(p57.rabbitPairs(n), p57.rabbitPairs(n - 1) + p57.rabbitPairs(n - 2), `n=${n}`);
  }
  assert.deepEqual(p57.rabbitBreakdown(12), { month: 12, total: 233, newborns: 89, mature: 144 });
  assert.deepEqual(p57.rabbitBreakdown(0), { month: 0, total: 1, newborns: 0, mature: 1 });
});

test('#58 Sorting Twice: sorting rows then columns leaves every row already sorted', () => {
  const deck = p58.makeDeck();
  assert.equal(deck.length, 52);
  assert.equal(new Set(deck.map(p58.cardId)).size, 52);
  assert.equal(p58.cardLabel({ rank: 1, suit: 0 }), 'A♣');
  assert.equal(p58.cardLabel({ rank: 13, suit: 3 }), 'K♠');
  assert.deepEqual([...p58.SUITS, ...p58.RANKS].length, 17);
  for (const seed of [1, 42, 2026]) {
    const shuffled = p58.seededShuffle(p58.makeDeck(), seed);
    assert.deepEqual(shuffled, p58.seededShuffle(p58.makeDeck(), seed));
    const rows = p58.sortRows(p58.dealTableau(shuffled));
    assert.equal(p58.rowsAreSorted(rows), true);
    assert.equal(rows.length, 4);
    assert.equal(rows[0].length, 13);
    const columns = p58.sortColumns(rows);
    assert.equal(p58.rowsAreSorted(columns), true);
    assert.equal(p58.rowResortSwaps(columns), 0);
    assert.equal(p58.adjacentSwapsToSort(rows[0]), 0);
  }
  assert.equal(p58.adjacentSwapsToSort([{ rank: 3, suit: 0 }, { rank: 1, suit: 0 }, { rank: 2, suit: 0 }]), 2);
  assert.equal(p58.adjacentSwapsToSort([{ rank: 1, suit: 0 }, { rank: 2, suit: 0 }, { rank: 3, suit: 0 }]), 0);
});

test('#59 Hats of Two Colors: black-hat prisoners step on the line-up equal to the black count', () => {
  assert.equal(p59.stepRoundFor(1), 1);
  assert.equal(p59.stepRoundFor(7), 7);
  assert.equal(p59.maxStepRound(12), 11);
  for (let k = 1; k <= 10; k++) {
    const hats = p59.makeHatScenario(12, k);
    assert.equal(hats.length, 12);
    assert.equal(hats.filter((h) => h === 'B').length, k);
    const blacks = hats.map((h, i) => (h === 'B' ? i : -1)).filter((i) => i >= 0);
    assert.deepEqual(p59.prisonersStepping(hats, k), blacks);
    assert.deepEqual(p59.prisonersStepping(hats, k + 1), []);
    if (k > 1) assert.deepEqual(p59.prisonersStepping(hats, k - 1), []);
  }
});

test('#60 Squaring a Coin Triangle: minimum moves ⌊n/2⌋⌈n/2⌉ and square counts', () => {
  assert.deepEqual(p60.triangleRowCounts(6), [1, 3, 5, 7, 9, 11]);
  assert.equal(p60.rowExcess([1, 3, 5, 7, 9, 11], 6), 9);
  assert.equal(p60.minCoinMoves(6), 9);
  assert.equal(p60.minCoinMoves(5), 6);
  assert.equal(p60.minCoinMoves(4), 4);
  assert.equal(p60.minimumSquareCount(2), 3);
  assert.equal(p60.minimumSquareCount(4), 2);
  assert.equal(p60.minimumSquareCount(6), 2);
  assert.equal(p60.minimumSquareCount(5), 1);
  assert.equal(p60.minimumSquareCount(7), 1);
  assert.equal(p60.isBalancedRows([6, 6, 6, 6, 6, 6], 6), true);
  assert.equal(p60.isBalancedRows([1, 3, 5, 7, 9, 11], 6), false);
  assert.deepEqual(p60.applyRowMove([1, 3, 5, 7, 9, 11], 5, 0, 6), { ok: true, counts: [2, 3, 5, 7, 9, 10] });
  assert.equal(p60.applyRowMove([1, 3, 5, 7, 9, 11], 0, 5, 6).ok, false);
  assert.equal(p60.applyRowMove([1, 3, 5, 7, 9, 11], 5, 5, 6).ok, false);
  // Pair longest and shortest rows greedily until balanced.
  for (const n of [4, 5, 6, 7]) {
    let counts = p60.triangleRowCounts(n);
    let moves = 0;
    while (!p60.isBalancedRows(counts, n)) {
      const from = counts.findIndex((c) => c > n);
      const to = counts.findIndex((c) => c < n);
      const res = p60.applyRowMove(counts, from, to, n);
      assert.equal(res.ok, true);
      counts = res.counts;
      moves += 1;
    }
    assert.equal(moves, p60.minCoinMoves(n), `n=${n}`);
  }
});

test('#61 Checkers on a Diagonal: solvable iff n(n − 1)/2 even, in n(n − 1)/4 moves', () => {
  assert.equal(p61.totalSquaresBelow(4), 6);
  assert.equal(p61.totalSquaresBelow(8), 28);
  for (let n = 4; n <= 40; n++) {
    const expected = n % 4 === 0 || n % 4 === 1;
    assert.equal(p61.checkersSolvable(n), expected, `n=${n}`);
    assert.equal(p61.minCheckerMoves(n), expected ? (n * (n - 1)) / 4 : null, `n=${n}`);
  }
  assert.equal(p61.checkersSolvable(1), false);
  assert.equal(p61.checkersSolvable(3), false);
  assert.deepEqual(p61.initialCheckerRows(4), [0, 1, 2, 3]);
  assert.equal(p61.checkersAtGoal([3, 3, 3, 3]), true);
  assert.equal(p61.checkersAtGoal([0, 1, 2, 3]), false);
  let rows = p61.initialCheckerRows(4);
  for (const pair of [[0, 1], [0, 2], [0, 1]]) {
    const res = p61.applyCheckerPair(rows, pair);
    assert.equal(res.ok, true);
    rows = res.rows;
  }
  assert.deepEqual(rows, [3, 3, 3, 3]);
  assert.equal(p61.checkersAtGoal(rows), true);
  assert.equal(p61.applyCheckerPair([3, 3, 3, 3], [0, 1]).ok, false);
  assert.equal(p61.applyCheckerPair([0, 1, 2, 3], [0, 0]).ok, false);
  assert.equal(p61.applyCheckerPair([0, 1, 2, 3], [0]).ok, false);
});

test('#62 Picking Up Coins: dynamic program finds five coins and a valid optimal path', () => {
  assert.equal(p62.maxCoins(p62.COIN_GRID), 5);
  const { max, path } = p62.maxCoinPath(p62.COIN_GRID);
  assert.equal(max, 5);
  assert.equal(path[0].join(','), '0,0');
  assert.equal(path.at(-1).join(','), '4,5');
  assert.equal(p62.isValidRobotStep(path), true);
  assert.equal(p62.pathCoins(p62.COIN_GRID, path), 5);
  assert.equal(p62.pathCoins(p62.COIN_GRID, [[0, 0]]), 0);
  assert.equal(p62.isValidRobotStep([[0, 0], [0, 1], [1, 1]]), true);
  assert.equal(p62.isValidRobotStep([[0, 0], [1, 1]]), false);
  assert.equal(p62.isValidRobotStep([[1, 1], [0, 1]]), false);
  assert.equal(p62.isValidRobotStep([[0, 0], [0, 1], [0, 1]]), false);
  assert.equal(p62.maxCoins([[1, 2], [3, 4]]), 8);
});

test('#63 Pluses and Minuses: zero signing exists iff n ≡ 0 or 3 (mod 4)', () => {
  for (let n = 1; n <= 40; n++) {
    const expected = n % 4 === 0 || n % 4 === 3;
    assert.equal(p63.canZeroBySigns(n), expected, `n=${n}`);
    const signs = p63.signSolution(n);
    if (expected) {
      assert.equal(signs.length, n);
      assert.equal(p63.signedSum(signs), 0, `n=${n}`);
      assert.ok(signs.every((s) => s === 1 || s === -1));
      assert.notEqual(p63.minFlipsToZero(n), null);
    } else {
      assert.equal(signs, null);
      assert.equal(p63.minFlipsToZero(n), null);
    }
  }
  assert.equal(p63.minFlipsToZero(3), 1);
  assert.equal(p63.minFlipsToZero(4), 2);
  assert.equal(p63.minFlipsToZero(7), 3);
  assert.equal(p63.minFlipsToZero(12), 4);
  // Minimum flips equals the fewest numbers summing to half the total.
  for (const n of [3, 4, 7, 8, 11, 12, 15, 16]) {
    const target = (n * (n + 1)) / 4;
    let best = Infinity;
    for (let mask = 0; mask < 1 << n; mask++) {
      let sum = 0, bits = 0;
      for (let i = 0; i < n; i++) if (mask & (1 << i)) { sum += i + 1; bits += 1; }
      if (sum === target) best = Math.min(best, bits);
    }
    assert.equal(p63.minFlipsToZero(n), best, `n=${n}`);
  }
});

test('#64 Creating Octagons: x-presort and groups of eight give disjoint simple octagons', () => {
  assert.equal(p64.OCTAGON_POINTS.length, 24);
  assert.equal(new Set(p64.OCTAGON_POINTS.map((p) => p.id)).size, 24);
  const sorted = p64.pointsSortedByX(p64.OCTAGON_POINTS);
  for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i - 1].x <= sorted[i].x);
  const octagons = p64.mountedOctagons(p64.OCTAGON_POINTS);
  assert.equal(octagons.length, 3);
  const used = new Set();
  for (const poly of octagons) {
    assert.equal(poly.length, 8);
    assert.equal(p64.polygonIsSimple(poly), true);
    for (const p of poly) {
      assert.equal(used.has(p.id), false, `point ${p.id} reused`);
      used.add(p.id);
    }
  }
  assert.equal(used.size, 24);
  for (let i = 0; i < octagons.length; i++) {
    for (let j = i + 1; j < octagons.length; j++) {
      assert.equal(p64.polygonsDisjoint(octagons[i], octagons[j]), true, `${i} vs ${j}`);
    }
  }
  assert.equal(p64.segmentsIntersect({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 1, y: 0 }), true);
  assert.equal(p64.segmentsIntersect({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }), false);
  const square = [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }];
  assert.equal(p64.polygonIsSimple(square), true);
  assert.equal(p64.pointInPolygon({ x: 1, y: 1 }, square), true);
  assert.equal(p64.pointInPolygon({ x: 3, y: 1 }, square), false);
  const bowtie = [{ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 2, y: 0 }, { x: 0, y: 2 }];
  assert.equal(p64.polygonIsSimple(bowtie), false);
});

test('#65 Code Guessing: n suggested queries decode every n-bit code', () => {
  assert.equal(p65.matchCount('01011', '11001'), 3);
  assert.deepEqual(p65.suggestedQueries(5), ['00000', '10000', '11000', '11100', '11110']);
  assert.equal(p65.codeStrings(3).length, 8);
  assert.equal(new Set(p65.codeStrings(4)).size, 16);
  for (const n of [1, 2, 3, 4, 5]) {
    const queries = p65.suggestedQueries(n);
    assert.equal(queries.length, n);
    for (const code of p65.codeStrings(n)) {
      const res = p65.solveCode(code);
      assert.deepEqual(res.queries, queries);
      assert.equal(res.answers.length, n);
      assert.equal(res.guess, code, `n=${n} code=${code}`);
      assert.equal(p65.decodeSuggested(res.answers, n), code);
    }
  }
});

test('#66 Remaining Number: every odd value 1…49 is attainable and no even value is', () => {
  assert.deepEqual(p66.remainingValues(), Array.from({ length: 25 }, (_, i) => 2 * i + 1));
  assert.equal(p66.totalParityInvariant(50), 1);
  assert.equal(p66.totalParityInvariant(10), (10 * 11 / 2) % 2);
  assert.deepEqual(p66.applyDifference([1, 2, 3], 1, 3), [2, 2]);
  assert.deepEqual(p66.applyDifference([1, 1, 2], 1, 1), [2, 0]);
  for (let k = 1; k <= 49; k += 2) {
    const res = p66.constructRemaining(k);
    assert.notEqual(res, null, `k=${k}`);
    assert.equal(res.ops.length, 49, `k=${k} ops`);
    assert.deepEqual(res.board, [k], `k=${k} final`);
    const start = Array.from({ length: 50 }, (_, i) => i + 1);
    assert.deepEqual(p66.simulateDifferenceOps(start, res.ops), [k], `k=${k} replay`);
  }
  assert.equal(p66.constructRemaining(2), null);
  assert.equal(p66.constructRemaining(0), null);
  assert.equal(p66.constructRemaining(50), null);
});

test('#67 Averaging Down: nine greedy halvings reduce the original vessel to a/512', () => {
  const initial = p67.initialVessels(10);
  assert.equal(initial.length, 10);
  assert.deepEqual(initial[0], { num: 1, den: 1 });
  assert.deepEqual(initial[1], { num: 0, den: 1 });
  assert.equal(p67.greedyAveragingPlan(10).length, 9);
  const first = p67.applyAveragingMove(initial, 0, 1);
  assert.equal(first.ok, true);
  assert.deepEqual(first.vessels[0], { num: 1, den: 2 });
  assert.deepEqual(first.vessels[1], { num: 1, den: 2 });
  assert.equal(p67.applyAveragingMove(initial, 0, 0).ok, false);
  const final = p67.simulateAveraging(initial, p67.greedyAveragingPlan(10));
  assert.deepEqual(final[0], p67.minimumAmount(10));
  assert.deepEqual(p67.minimumAmount(10), { num: 1, den: 512 });
  assert.deepEqual(p67.minimumAmount(4), { num: 1, den: 8 });
});

test('#68 Digit Sum: 1 through 1,000,000 sum to 27,000,001', () => {
  assert.equal(p68.digitSumToPowerOfTen(1), 46);
  assert.equal(p68.digitSumToPowerOfTen(6), 27000001);
  for (const n of [1, 2, 3]) {
    assert.equal(p68.digitSumToPowerOfTen(n), p68.bruteDigitSum(10 ** n), `n=${n}`);
    assert.equal(p68.digitSumToPowerOfTen(n), p68.pairedDigitSum(n), `n=${n}`);
  }
  assert.equal(p68.digitSumToPowerOfTen(2), 901);
  assert.equal(p68.digitSumToPowerOfTen(3), 13501);
});

test('#69 Chips on Sectors: reachable exactly for odd n or 4 | n', () => {
  assert.equal(p69.chipsSolvable(2), false);
  assert.equal(p69.chipsSolvable(6), false);
  assert.equal(p69.chipsSolvable(10), false);
  assert.equal(p69.chipsSolvable(3), true);
  assert.equal(p69.chipsSolvable(4), true);
  assert.equal(p69.chipsSolvable(5), true);
  for (let n = 1; n <= 60; n++) {
    assert.equal(p69.chipsSolvable(n), n > 1 && (n % 2 === 1 || n % 4 === 0), `n=${n}`);
  }
  assert.equal(p69.weightedSectorSum(p69.initialChips(4)), 10);
  assert.equal(p69.neighbor(0, -1, 4), 3);
  assert.equal(p69.neighbor(3, 1, 4), 0);
  assert.equal(p69.isChipsCollected([0, 3, 0]), true);
  assert.equal(p69.isChipsCollected([1, 1, 1]), false);
  // Odd n = 3: chips on sectors 1 and 3 step toward the middle sector.
  const collected = p69.moveChipPair([1, 1, 1], 0, 2, 1, -1);
  assert.equal(collected.ok, true);
  assert.deepEqual(collected.counts, [0, 3, 0]);
  // Pair jump from a double sector.
  const pairMove = p69.moveChipPair([2, 0, 0, 0], 0, 0, 1, 1);
  assert.deepEqual(pairMove.counts, [0, 2, 0, 0]);
  assert.equal(p69.moveChipPair([1, 0, 0, 0], 0, 0, 1, 1).ok, false);
  // Every legal move preserves the parity of the weighted sector sum.
  let counts = p69.initialChips(6);
  const startParity = p69.weightedSectorSum(counts) % 2;
  for (let step = 0; step < 30; step++) {
    const from = step % 6;
    const to = (from + 1) % 6;
    if ((from === to && counts[from] < 2) || (from !== to && (counts[from] < 1 || counts[to] < 1))) continue;
    const moved = p69.moveChipPair(counts, from, to, 1, 1);
    assert.equal(moved.ok, true);
    assert.equal(p69.weightedSectorSum(moved.counts) % 2, startParity);
    counts = moved.counts;
  }
});

test('#70 Jumping into Pairs I: solvable for even n ≥ 8 in n/2 jumps', () => {
  for (let n = 2; n <= 30; n += 2) {
    assert.equal(p70.jumpingPairsSolvable(n), n >= 8, `n=${n}`);
  }
  assert.equal(p70.jumpingPairsSolvable(7), false);
  assert.equal(p70.jumpingPairsSolvable(9), false);
  assert.equal(p70.solveJumpingPairs(6), null);
  assert.equal(p70.solveJumpingPairs(9), null);
  for (let n = 8; n <= 20; n += 2) {
    const moves = p70.solveJumpingPairs(n);
    assert.equal(moves.length, n / 2, `n=${n} moves`);
    const sim = p70.simulatePairMoves(n, moves);
    assert.equal(sim.ok, true, `n=${n} legal`);
    assert.equal(p70.isPairedBoard(sim.board), true, `n=${n} paired`);
    assert.equal(p70.pairCount(sim.board), n / 2, `n=${n} pairs`);
    assert.equal(sim.history.length, n / 2 + 1);
  }
  assert.deepEqual(p70.solveJumpingPairs(8), p70.BASE_8);
  assert.ok(p70.legalPairMoves(p70.initialPairsBoard(8)).some((m) => m.from === 3 && m.to === 6));
  assert.equal(p70.applyPairJump(p70.initialPairsBoard(8), 0, 2).ok, false);
  assert.equal(p70.applyPairJump(p70.initialPairsBoard(8), 3, 6).ok, true);
});

test('#71 Marking Cells I: solvable for n = 4 and n > 6 except n = 9', () => {
  for (let n = 1; n <= 30; n++) {
    assert.equal(p71.isMarkingISolvable(n), n === 4 || (n > 6 && n !== 9), `n=${n}`);
  }
  const key = (cells) => cells.map(([r, c]) => `${r},${c}`);
  const block = key([[0, 0], [0, 1], [1, 0], [1, 1]]);
  assert.equal(p71.validMarkingI(block), true);
  assert.equal(p71.validMarkingI(key([[0, 0]])), false);
  assert.equal(p71.validMarkingI(key([[0, 0], [0, 1]])), false);
  assert.equal(p71.validMarkingI(key([[0, 0], [0, 1], [1, 1]])), false);
  // Ring of eight cells: every cell has exactly two marked neighbours.
  const ring = key([[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]]);
  assert.equal(p71.validMarkingI(ring), true);
  // Two disjoint 2×2 blocks: all degrees are even but the region is disconnected.
  const split = key([[0, 0], [0, 1], [1, 0], [1, 1], [4, 4], [4, 5], [5, 4], [5, 5]]);
  assert.equal(p71.validMarkingI(split), false);
});

test('#72 Marking Cells II: solvable exactly for even n, via a zigzag ladder', () => {
  for (let n = 1; n <= 30; n++) {
    assert.equal(p72.isMarkingIISolvable(n), n >= 2 && n % 2 === 0, `n=${n}`);
  }
  const key = (cells) => cells.map(([r, c]) => `${r},${c}`);
  assert.equal(p72.validMarkingII(key([[0, 0], [0, 1]])), true);
  assert.equal(p72.validMarkingII(key([[0, 0]])), false);
  assert.equal(p72.validMarkingII(key([[0, 0], [0, 1], [0, 2]])), false);
  for (let n = 2; n <= 16; n += 2) {
    const cells = [];
    for (let r = 0; r <= n / 2; r++) cells.push([r, 1]);
    for (let r = 1; r <= n / 2 - 1; r++) cells.push([r, r % 2 === 1 ? 2 : 0]);
    assert.equal(cells.length, n, `n=${n} cell count`);
    assert.equal(p72.validMarkingII(key(cells)), true, `n=${n} ladder`);
  }
  // An odd-sized region can never work: three cells in an L have degree 2 on the corner.
  assert.equal(p72.validMarkingII(key([[0, 0], [0, 1], [1, 0]])), false);
});

test('#73 Rooster Chase: farmer-first cannot capture; farmer-second captures within 14 moves', () => {
  assert.equal(p73.inBounds({ r: 1, c: 1 }), true);
  assert.equal(p73.inBounds({ r: 0, c: 1 }), false);
  assert.equal(p73.inBounds({ r: 8, c: 8 }), true);
  assert.equal(p73.inBounds({ r: 9, c: 8 }), false);
  assert.equal(p73.neighbors({ r: 1, c: 1 }).length, 2);
  assert.equal(p73.neighbors({ r: 4, c: 4 }).length, 4);
  assert.equal(p73.sameSquare({ r: 2, c: 2 }, { r: 2, c: 2 }), true);
  assert.equal(p73.isAdjacent({ r: 2, c: 2 }, { r: 2, c: 3 }), true);
  assert.equal(p73.isAdjacent({ r: 2, c: 2 }, { r: 3, c: 3 }), false);
  const start = p73.initialChase();
  assert.equal(p73.sameSquare(start.farmer, p73.FARMER_START), true);
  assert.equal(p73.sameSquare(start.rooster, p73.ROOSTER_START), true);
  assert.equal(p73.applyFarmerMove(start, { r: 2, c: 1 }).ok, true);
  assert.equal(p73.applyFarmerMove(start, { r: 3, c: 1 }).ok, false);
  assert.equal(p73.applyFarmerMove(start, { r: 8, c: 8 }).ok, false);
  const adjacent = { farmer: { r: 7, c: 8 }, rooster: { r: 8, c: 8 } };
  const capture = p73.applyFarmerMove(adjacent, { r: 8, c: 8 });
  assert.equal(capture.ok, true);
  assert.equal(capture.captured, true);
  assert.equal(p73.applyFarmerMove(adjacent, { r: 7, c: 7 }).captured, false);
  assert.equal(p73.simulateChase({ farmerFirst: true }).captured, false);
  const second = p73.simulateChase({ farmerFirst: false });
  assert.equal(second.captured, true);
  assert.ok(second.farmerMoves <= 14, `farmer moves ${second.farmerMoves}`);
});

test('#74 Site Selection: Manhattan sum is minimised on the medians’ rectangle', () => {
  assert.deepEqual(p74.medianInterval([1, 2, 3]), [2, 2]);
  assert.deepEqual(p74.medianInterval([1, 2, 3, 4]), [2, 3]);
  assert.deepEqual(p74.medianInterval([9, 1, 5]), [5, 5]);
  assert.equal(p74.SAMPLE_HOUSES.length, 8);
  const site = p74.optimalSite(p74.SAMPLE_HOUSES);
  assert.deepEqual(site, { xLo: 4, xHi: 5, yLo: 4, yHi: 6 });
  assert.equal(p74.isOptimalSite(p74.SAMPLE_HOUSES, 4, 4), true);
  assert.equal(p74.isOptimalSite(p74.SAMPLE_HOUSES, 5, 6), true);
  assert.equal(p74.isOptimalSite(p74.SAMPLE_HOUSES, 4, 5), true);
  assert.equal(p74.isOptimalSite(p74.SAMPLE_HOUSES, 3, 4), false);
  assert.equal(p74.isOptimalSite(p74.SAMPLE_HOUSES, 4, 7), false);
  const best = p74.minimumManhattan(p74.SAMPLE_HOUSES);
  assert.equal(p74.manhattanSum(p74.SAMPLE_HOUSES, 4, 4), best);
  assert.equal(p74.manhattanSum(p74.SAMPLE_HOUSES, 5, 5), best);
  assert.equal(p74.manhattanSum(p74.SAMPLE_HOUSES, 5, 6), best);
  assert.ok(p74.manhattanSum(p74.SAMPLE_HOUSES, 3, 4) > best);
});

test('#75 Gas Station Inspections: optimal tours for even (2n − 1) and odd (3n − 3) n', () => {
  assert.equal(p75.gasPar(1), 0);
  assert.equal(p75.gasPar(2), 3);
  assert.equal(p75.gasPar(4), 7);
  assert.equal(p75.gasPar(6), 11);
  assert.equal(p75.gasPar(3), 6);
  assert.equal(p75.gasPar(5), 12);
  assert.equal(p75.gasPar(7), 18);
  for (let n = 2; n <= 10; n++) {
    const tour = p75.optimalGasTour(n);
    assert.equal(p75.isValidGasTour(tour, n), true, `n=${n} valid`);
    assert.equal(tour.length - 1, p75.gasPar(n), `n=${n} length`);
    assert.equal(p75.isShortestGasTour(tour, n), true, `n=${n} shortest`);
    const counts = p75.visitCounts(tour, n);
    assert.equal(counts[0], 2);
    assert.equal(counts[n - 1], 2);
    const middle = counts.slice(1, -1);
    assert.ok(middle.every((c) => c === middle[0]));
  }
  assert.equal(p75.isValidGasTour([1, 2, 3], 3), false);
  assert.equal(p75.isValidGasTour([1, 2, 1, 2], 4), false);
  assert.equal(p75.isValidGasTour([2, 1, 2], 2), false);
  assert.equal(p75.isShortestGasTour([1, 2, 1, 2, 3, 2, 3, 2, 1], 3), false);
});

test('#76 The Efficient Rook: greedy tour covers the board in 2n − 1 moves', () => {
  assert.deepEqual(p76.rookPathCells({ r: 0, c: 0 }, { r: 0, c: 3 }), [[0, 1], [0, 2], [0, 3]]);
  assert.deepEqual(p76.rookPathCells({ r: 0, c: 0 }, { r: 2, c: 0 }), [[1, 0], [2, 0]]);
  assert.equal(p76.rookPathCells({ r: 0, c: 0 }, { r: 1, c: 1 }), null);
  assert.equal(p76.isValidRookStep({ r: 0, c: 0 }, { r: 0, c: 2 }), true);
  assert.equal(p76.isValidRookStep({ r: 0, c: 0 }, { r: 2, c: 0 }), true);
  assert.equal(p76.isValidRookStep({ r: 0, c: 0 }, { r: 2, c: 2 }), false);
  assert.equal(p76.isValidRookStep({ r: 0, c: 0 }, { r: 0, c: 0 }), false);
  assert.equal(p76.isRookTour([[0, 0]], 1), true);
  for (const n of [2, 3, 5, 6, 8]) {
    const path = p76.greedyRookTour(n);
    assert.equal(p76.rookCoverage(path, n).size, n * n, `n=${n} coverage`);
    assert.equal(p76.isRookTour(path, n), true, `n=${n} tour`);
    assert.equal(path.length - 1, 2 * n - 1, `n=${n} moves`);
  }
  assert.equal(p76.rookCoverage([[0, 0], [1, 1]], 2).size, 0);
  assert.equal(p76.isRookTour([[0, 0], [1, 1]], 2), false);
  assert.equal(p76.isRookTour([[0, 0]], 2), false);
});

test('#77 Searching for a Pattern: decimal palindromes hold through k = 9, binary for all k', () => {
  assert.equal(p77.repunit(3, 10), 111n);
  assert.equal(p77.repunitSquare(3, 10), 12321n);
  assert.equal(p77.repunitSquareString(3, 10), '12321');
  assert.equal(p77.decimalPalindrome(3), '12321');
  assert.equal(p77.decimalPalindrome(9), '12345678987654321');
  for (let k = 1; k <= 9; k++) {
    assert.equal(p77.decimalPatternHolds(k), true, `k=${k}`);
    assert.equal(p77.repunitSquareString(k, 10), p77.decimalPalindrome(k));
  }
  assert.equal(p77.decimalPatternHolds(10), false);
  assert.equal(p77.decimalPatternHolds(11), false);
  assert.equal(p77.TENTH_DECIMAL_SQUARE, '1234567900987654321');
  assert.equal(p77.repunitSquareString(10, 10), p77.TENTH_DECIMAL_SQUARE);
  assert.equal(p77.binaryPatternString(1), '1');
  assert.equal(p77.binaryPatternString(4), '11100001');
  for (let k = 1; k <= 16; k++) {
    assert.equal(p77.binaryPatternHolds(k), true, `binary k=${k}`);
    assert.equal(p77.repunitSquareString(k, 2), p77.binaryPatternString(k));
  }
});

test('#78 Straight Tromino Tiling: one monomino tiles every n > 3 not divisible by 3', () => {
  for (const n of [4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 20, 22, 23]) {
    const tiles = p78.tileBoard(n);
    assert.notEqual(tiles, null, `n=${n}`);
    assert.equal(p78.isValidTiling(n, tiles), true, `n=${n}`);
    assert.equal(tiles.filter((t) => t.type === 'mono').length, 1, `n=${n} monomino`);
    assert.equal(tiles.length, (n * n - 1) / 3 + 1, `n=${n} tile count`);
  }
  for (const n of [1, 2, 3, 6, 9, 12]) {
    assert.equal(p78.tileBoard(n), null, `n=${n}`);
  }
  assert.equal(p78.isValidTiling(4, []), false);
  const good = p78.tileBoard(4);
  assert.equal(p78.isValidTiling(4, good.slice(1)), false);
  assert.equal(p78.isValidTiling(4, [...good, { type: 'h', r: 0, c: 0 }]), false);
  assert.equal(p78.isValidTiling(4, [{ type: 'mono', r: 0, c: 0 }, { type: 'h', r: 0, c: 0 }]), false);
});

test('#79 Locker Doors: open lockers are exactly the perfect squares (⌊√n⌋ open)', () => {
  for (const n of [10, 16, 25, 50, 100]) {
    const sim = p79.openLockersFromSimulation(n);
    assert.deepEqual(sim, p79.perfectSquaresUpTo(n));
    assert.equal(sim.length, p79.openCount(n));
    assert.equal(p79.openCount(n), Math.floor(Math.sqrt(n)));
  }
  assert.deepEqual(p79.openLockersFromSimulation(100), [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]);
  assert.deepEqual(p79.lockerPass([0, 0, 0, 0], 2), [0, 1, 0, 1]);
  assert.equal(p79.simulateLockers(10).reduce((a, b) => a + b, 0), 3);
  assert.equal(p79.MAIN_N, 100);
});

test('#80 The Prince’s Tour: legal tours found for every tested board size', () => {
  assert.equal(p80.isPrinceMove({ r: 0, c: 0 }, { r: 0, c: 1 }), true);
  assert.equal(p80.isPrinceMove({ r: 0, c: 0 }, { r: 1, c: 0 }), true);
  assert.equal(p80.isPrinceMove({ r: 1, c: 1 }, { r: 0, c: 0 }), true);
  assert.equal(p80.isPrinceMove({ r: 0, c: 0 }, { r: 0, c: 0 }), false);
  assert.equal(p80.isPrinceMove({ r: 0, c: 0 }, { r: 1, c: 1 }), false);
  assert.equal(p80.isPrinceMove({ r: 1, c: 0 }, { r: 0, c: 1 }), false);
  assert.equal(p80.isPrinceMove({ r: 1, c: 1 }, { r: 1, c: 2 }), true);
  for (let n = 1; n <= 6; n++) assert.equal(p80.princeSolvable(n), true, `n=${n}`);
  assert.equal(p80.princeSolvable(0), false);
  assert.equal(p80.princeSolvable(-2), false);
  assert.equal(p80.princeSolvable(2.5), false);
  assert.deepEqual(p80.findPrinceTour(1), [{ r: 0, c: 0 }]);
  for (const n of [2, 3, 4]) {
    const path = p80.findPrinceTour(n, 200000);
    assert.notEqual(path, null, `n=${n}`);
    assert.equal(path.length, n * n, `n=${n} cells`);
    assert.equal(p80.isPrinceTour(path, n), true, `n=${n} tour`);
  }
  const bad = p80.findPrinceTour(2).slice();
  bad[1] = { ...bad[0] };
  assert.equal(p80.isPrinceTour(bad, 2), false);
  assert.equal(p80.isPrinceTour([{ r: 0, c: 0 }], 2), false);
});

test('#81 Celebrity Problem Revisited: 3n − 4 worst-case questions, celebrity or none', () => {
  assert.equal(p81.maxCelebrityQuestions(1), 0);
  assert.equal(p81.maxCelebrityQuestions(2), 2);
  assert.equal(p81.maxCelebrityQuestions(5), 11);
  assert.equal(p81.maxCelebrityQuestions(8), 20);
  for (let n = 2; n <= 20; n++) {
    assert.equal(p81.maxCelebrityQuestions(n), 3 * n - 4, `n=${n}`);
  }
  const withCeleb = p81.buildKnows(5, 2);
  assert.equal(p81.isCelebrity(withCeleb, 2), true);
  for (let i = 0; i < 5; i++) if (i !== 2) assert.equal(p81.isCelebrity(withCeleb, i), false);
  const noCeleb = p81.buildKnows(5, null);
  for (let i = 0; i < 5; i++) assert.equal(p81.isCelebrity(noCeleb, i), false);
  assert.equal(p81.celebrityByElimination(withCeleb), 2);
  assert.equal(p81.celebrityByElimination(noCeleb), -1);
  assert.equal(p81.solveCelebrity(withCeleb).celebrity, 2);
  assert.equal(p81.solveCelebrity(noCeleb).celebrity, -1);
  for (let n = 1; n <= 8; n++) {
    for (const c of [...new Set([0, n >> 1, n - 1])]) {
      const res = p81.solveCelebrity(p81.buildKnows(n, c));
      assert.equal(res.celebrity, c, `n=${n} c=${c}`);
      assert.ok(res.questions <= p81.maxCelebrityQuestions(n), `n=${n} c=${c}: ${res.questions}`);
    }
    if (n >= 2) {
      const none = p81.solveCelebrity(p81.buildKnows(n, null));
      assert.equal(none.celebrity, -1, `n=${n} no celebrity`);
      assert.ok(none.questions <= p81.maxCelebrityQuestions(n), `n=${n} none: ${none.questions}`);
    }
  }
  assert.deepEqual(p81.solveCelebrity([[]]), { celebrity: 0, questions: 0 });
});

test('#82 Heads Up: minimum moves is the tail-block count, worst case ⌈n/2⌉', () => {
  assert.equal(p82.tailBlockCount(['T', 'H', 'T', 'T', 'H']), 2);
  assert.equal(p82.tailBlockCount(['H', 'H', 'H']), 0);
  assert.equal(p82.tailBlockCount(p82.alternatingWorst(5)), 3);
  assert.equal(p82.isAllHeads(['H', 'H']), true);
  assert.equal(p82.isAllHeads(['H', 'T']), false);
  for (let n = 1; n <= 12; n++) {
    assert.equal(p82.worstCaseMoves(n), Math.ceil(n / 2), `n=${n}`);
    assert.equal(p82.tailBlockCount(p82.alternatingWorst(n)), Math.ceil(n / 2));
  }
  assert.deepEqual(p82.flipBlock(['H', 'T', 'H'], 0, 2), ['T', 'H', 'T']);
  assert.deepEqual(p82.flipBlock(['H', 'T', 'H'], 0, 0), ['T', 'T', 'H']);
  assert.deepEqual(p82.flipBlock(['H', 'T'], -1, 0), ['H', 'T']);
  assert.equal(p82.greedyFlip(['H', 'H']), null);
  const samples = [p82.alternatingWorst(7), ['T', 'T', 'H', 'T', 'H', 'H', 'T'], ['H', 'T', 'T', 'H'], ['T'], ['H']];
  for (const coins of samples) {
    const res = p82.solveGreedy(coins);
    assert.equal(res.moves.length, p82.minimumMoves(coins));
    assert.equal(p82.isAllHeads(res.coins), true);
    let cur = coins.slice();
    for (const mv of res.moves) {
      cur = p82.flipBlock(cur, mv.left, mv.right);
    }
    assert.deepEqual(cur, res.coins);
  }
});

test('#83 Restricted Tower of Hanoi: every move touches the middle peg; 3ⁿ − 1 moves', () => {
  for (let n = 1; n <= 6; n++) {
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
  assert.equal(p83.checkRestrictedMove([[2, 1], [], []], 0, 0).ok, false);
  assert.equal(p83.checkRestrictedMove([[], [], []], 0, 1).ok, false);
  assert.equal(p83.applyRestrictedMove(p83.initialPegs(2), 0, 2), null);
});

test('#84 Pancake Sorting: selection algorithm uses 8 flips; exact BFS optimum is 6', () => {
  const res = p84.pancakeSort(p84.INITIAL_STACK);
  assert.deepEqual(res.stack, p84.GOAL_STACK);
  assert.equal(res.flips.length, 8);
  assert.ok(res.flips.length <= 2 * 6 - 3);
  let stack = p84.INITIAL_STACK.slice();
  for (const k of res.flips) {
    assert.ok(k >= 2 && k <= stack.length);
    stack = p84.flipPrefix(stack, k);
    assert.equal(stack.length, 6);
  }
  assert.deepEqual(stack, p84.GOAL_STACK);
  assert.equal(p84.optimalPancakeFlips(p84.INITIAL_STACK), 6);
  assert.equal(p84.optimalPancakeFlips(p84.GOAL_STACK), 0);
  assert.equal(p84.optimalPancakeFlips([2, 1]), 1);
  assert.equal(p84.optimalPancakeFlips([2, 3, 1]), 2);
  assert.equal(p84.isPancakeSorted([1, 2, 3]), true);
  assert.equal(p84.isPancakeSorted([1, 3, 2]), false);
  assert.deepEqual(p84.flipPrefix([1, 2, 3, 4], 3), [3, 2, 1, 4]);
  const sorted = p84.pancakeSort([3, 1, 2]);
  assert.deepEqual(sorted.stack, [1, 2, 3]);
  assert.equal(sorted.flips.length <= 2 * 3 - 3, true);
});

test('#85 Rumor Spreading I: gather at a hub then broadcast takes 2n − 2 messages', () => {
  assert.equal(p85.minRumorMessages(1), 0);
  assert.equal(p85.minRumorMessages(2), 2);
  assert.equal(p85.minRumorMessages(5), 8);
  for (let n = 1; n <= 10; n++) {
    assert.equal(p85.minRumorMessages(n), n <= 1 ? 0 : 2 * n - 2, `n=${n}`);
    const messages = p85.optimalRumorOne(n);
    assert.equal(messages.length, p85.minRumorMessages(n), `n=${n} count`);
    const final = p85.simulateMessages(n, messages);
    assert.equal(p85.isRumorComplete(final), true, `n=${n} complete`);
  }
  const initial = p85.initialRumors(3);
  const after = p85.sendMessage(initial, 0, 1);
  assert.deepEqual([...after[1]].sort(), [0, 1]);
  assert.deepEqual([...initial[1]], [1]);
  assert.equal(p85.isRumorComplete(initial), false);
  const gatherOnly = p85.simulateMessages(3, [[1, 0], [2, 0]]);
  assert.equal(p85.isRumorComplete(gatherOnly), false);
  assert.equal(p85.sendMessage(initial, 0, 0)[0].size, 1);
});

test('#86 Rumor Spreading II: two-way conversations need 0, 1, 3, or 2n − 4 calls', () => {
  assert.equal(p86.minRumorConversations(1), 0);
  assert.equal(p86.minRumorConversations(2), 1);
  assert.equal(p86.minRumorConversations(3), 3);
  assert.equal(p86.minRumorConversations(4), 4);
  assert.equal(p86.minRumorConversations(5), 6);
  assert.equal(p86.minRumorConversations(8), 12);
  for (let n = 5; n <= 20; n++) {
    assert.equal(p86.minRumorConversations(n), 2 * n - 4, `n=${n}`);
  }
  for (let n = 1; n <= 10; n++) {
    const calls = p86.optimalRumorConversations(n);
    assert.equal(calls.length, p86.minRumorConversations(n), `n=${n} count`);
    const final = p86.simulateConversations(n, calls);
    assert.equal(p86.isRumorComplete(final), true, `n=${n} complete`);
    assert.ok(final.every((s) => s.size === n));
  }
  const initial = p86.initialRumors(3);
  const exchanged = p86.exchangeRumors(initial, 0, 1);
  assert.deepEqual([...exchanged[0]].sort(), [0, 1]);
  assert.deepEqual([...exchanged[1]].sort(), [0, 1]);
  assert.deepEqual([...initial[0]], [0]);
  assert.equal(p86.isRumorComplete(initial), false);
  assert.deepEqual(p86.exchangeRumors(initial, 0, 0), initial);
});

test('#87 Upside-Down Glasses: odd n impossible; even n solved optimally in n moves', () => {
  for (let n = 1; n <= 20; n++) {
    assert.equal(p87.isGlassSolvable(n), n % 2 === 0, `n=${n}`);
    assert.equal(p87.minGlassMoves(n), n % 2 === 0 ? n : null, `n=${n}`);
  }
  assert.equal(p87.isGlassSolvable(0), false);
  assert.equal(p87.isGlassSolvable(-4), false);
  const initial = p87.initialGlasses(4);
  assert.deepEqual(initial, [true, true, true, true]);
  assert.equal(p87.upsideDownCount(initial), 4);
  assert.equal(p87.isAllGlassUp(initial), false);
  assert.deepEqual(p87.applyGlassMove([true, true, false], 0), [true, false, true]);
  for (const n of [2, 4, 6, 8, 10]) {
    const res = p87.solveGlasses(n);
    assert.notEqual(res, null);
    assert.equal(res.moves.length, n, `n=${n} moves`);
    let state = p87.initialGlasses(n);
    for (const leave of res.moves) {
      const next = p87.applyGlassMove(state, leave);
      assert.notEqual(next, state);
      state = next;
    }
    assert.equal(p87.isAllGlassUp(state), true, `n=${n}`);
    assert.equal(p87.isAllGlassUp(res.state), true, `n=${n} result state`);
  }
  assert.equal(p87.solveGlasses(3), null);
  assert.equal(p87.solveGlasses(5), null);
});

test('#88 Toads and Frogs: BFS achieves n² + 2n moves with n² jumps and 2n slides', () => {
  for (const n of [1, 2, 3, 4]) {
    const res = p88.solveToadsAndFrogs(n);
    assert.equal(res.moves, p88.formulaMoves(n));
    assert.equal(res.moves, n * n + 2 * n);
    let board = p88.startBoard(n);
    assert.equal(res.path.length, res.moves + 1);
    assert.equal(res.moveList.length, res.moves);
    let jumps = 0, slides = 0;
    for (const mv of res.moveList) {
      const legal = p88.legalToadFrogMoves(board).some((m) => m.from === mv.from && m.to === mv.to && m.kind === mv.kind);
      assert.equal(legal, true, `n=${n} move ${mv.from}->${mv.to}`);
      board = p88.applyToadFrogMove(board, mv);
      if (mv.kind === 'jump') jumps += 1; else slides += 1;
    }
    assert.equal(p88.isGoalBoard(board, n), true);
    assert.equal(p88.isGoalBoard(p88.startBoard(n), n), false);
    assert.equal(jumps, n * n, `n=${n} jumps`);
    assert.equal(slides, 2 * n, `n=${n} slides`);
  }
  assert.equal(p88.legalToadFrogMoves(p88.startBoard(1)).length, 2);
  assert.equal(p88.legalToadFrogMoves(p88.goalBoard(1)).length, 0);
  assert.equal(p88.isGoalBoard(p88.goalBoard(3), 3), true);
});

test('#89 Counter Exchange: reduction solves the board in 2n(n + 1)(n + 2) legal moves', () => {
  for (let n = 1; n <= 5; n++) {
    assert.equal(p89.counterSize(n), 2 * n + 1);
    assert.equal(p89.counterPar(n), 2 * n * (n + 1) * (n + 2));
    const board = p89.initialCounterBoard(n);
    assert.equal(board.length, (2 * n + 1) ** 2);
    assert.equal(board.filter((c) => c === '.').length, 1);
    assert.equal(p89.isCounterGoal(board, n), false);
    assert.equal(p89.isCounterGoal(p89.counterGoal(n), n), true);
    const legal = p89.legalCounterMoves(board, n);
    assert.ok(legal.length > 0, `n=${n} has legal moves`);
    for (const mv of legal) {
      assert.ok(mv.kind === 'slide' || mv.kind === 'jump');
      assert.equal(p89.applyCounterMove(board, n, mv) !== null, true);
    }
    assert.equal(p89.applyCounterMove(board, n, { from: legal[0].from, to: { r: -1, c: -1 } }), null);
  }
  assert.equal(p89.counterPar(1), 12);
  assert.equal(p89.counterPar(2), 48);
  assert.equal(p89.counterPar(3), 120);
  for (const n of [1, 2, 3]) {
    const res = p89.solveCounterExchange(n);
    assert.equal(res.legal, true, `n=${n} legal`);
    assert.equal(res.solved, true, `n=${n} solved`);
    assert.equal(res.moves.length, p89.counterPar(n), `n=${n} count`);
    assert.equal(res.par, p89.counterPar(n));
    let board = p89.initialCounterBoard(n);
    for (const mv of res.moves) {
      const next = p89.applyCounterMove(board, n, mv);
      assert.notEqual(next, null, `n=${n} move (${mv.from.r},${mv.from.c})->(${mv.to.r},${mv.to.c})`);
      board = next;
    }
    assert.equal(p89.isCounterGoal(board, n), true, `n=${n} final`);
    assert.deepEqual(board, p89.counterGoal(n));
  }
});

test('#90 Seating Rearrangements: adjacent-swap order visits all n! permutations in n! − 1 swaps', () => {
  assert.equal(p90.factorial(0), 1);
  assert.equal(p90.factorial(1), 1);
  assert.equal(p90.factorial(5), 120);
  assert.equal(p90.isAdjacentSwap([1, 2, 3], [2, 1, 3]), true);
  assert.equal(p90.isAdjacentSwap([1, 2, 3], [1, 3, 2]), true);
  assert.equal(p90.isAdjacentSwap([1, 2, 3], [3, 2, 1]), false);
  assert.equal(p90.isAdjacentSwap([1, 2, 3], [1, 2, 4]), false);
  assert.equal(p90.isAdjacentSwap([1, 2], [1, 2, 3]), false);
  assert.deepEqual(p90.swapAdjacent([1, 2, 3], 0), [2, 1, 3]);
  assert.deepEqual(p90.swapAdjacent([1, 2, 3], 2), [1, 2, 3]);
  for (let n = 1; n <= 6; n++) {
    const { permutations, swaps } = p90.adjacentPermutationPath(n);
    assert.equal(permutations.length, p90.factorial(n), `n=${n} permutations`);
    assert.equal(swaps.length, p90.factorial(n) - 1, `n=${n} swaps`);
    assert.equal(new Set(permutations.map((p) => p.join(','))).size, p90.factorial(n), `n=${n} unique`);
    assert.equal(p90.isHamiltonianPermutationPath(permutations, n), true, `n=${n} path`);
    for (let i = 0; i < swaps.length; i++) {
      assert.deepEqual(p90.swapAdjacent(permutations[i], swaps[i]), permutations[i + 1], `n=${n} swap ${i}`);
    }
  }
  const { permutations } = p90.adjacentPermutationPath(3);
  assert.equal(p90.isHamiltonianPermutationPath(permutations.slice(1), 3), false);
  assert.equal(p90.isHamiltonianPermutationPath([permutations[0], permutations[0]], 3), false);
});
