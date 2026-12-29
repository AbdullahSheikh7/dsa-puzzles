# Puzzle Cabinet

**Live:** https://puzzle-cabinet-one.vercel.app
**GitHub:** https://github.com/AbdullahSheikh7/dsa-puzzles

Forty-one interactive algorithmic puzzles (#50–#90) adapted from **Algorithmic Puzzles** by Anany Levitin and Maria Levitin (Oxford University Press, 2011). Each puzzle is rebuilt as its own small interactive machine — not a generic quiz template — with puzzle-specific rules, validation, three progressive hints, and a gated worked solution.

The site is completely static: plain HTML, CSS, and ES modules. There are no dependencies, no build step, and no network requests.

## Run it

You need Node.js 18 or newer (only to run the tiny local static server and the tests).

```bash
npm run serve
# open http://127.0.0.1:8765/
```

`npm run serve` runs `scripts/serve.mjs`, a zero-dependency static file server. Opening `index.html` directly through `file://` will not work because browsers block ES module imports from `file://`; use the server instead. To use a different port:

```bash
node scripts/serve.mjs 8080
```

## What is in the cabinet

The cabinet contains all 41 book puzzles numbered **#50 through #90**: one **Easier** puzzle (#50) and forty **Medium** puzzles (#51–#90). Every page cites its puzzle number and book page, plus the book’s hint and solution page numbers.

### Easier

| No. | Puzzle | Interaction and check | Par |
| --- | --- | --- | --- |
| 50 | Last Ball | Draw pairs from a bag of 20 black and 16 (or 15) white balls; predict the final colour and identify the white-count parity invariant. | Black / White |

### Medium

| No. | Puzzle | Interaction and check | Par |
| --- | --- | --- | --- |
| 51 | Missing Number | Hear 99 shuffled numbers from 1 to 100 and use the sum (or the last-two-digits shortcut) to name the missing number. | 5050 − sum |
| 52 | Counting Triangles | Grow the triangle ring by ring, inspect how many small triangles each iteration adds, and enter T(10) with the general formula. | 3n(n − 1)/2 + 1 |
| 53 | Fake-Coin Detection with a Spring Scale | Choose n = 4, 8, 12, or 16, weigh subsets on an exact scale, eliminate genuine coins, and accuse the fake when only one candidate remains. | ⌈log₂ n⌉ weighings |
| 54 | Cutting a Rectangular Board | Choose vertical or horizontal offset cuts that split every larger stacked piece at once, reducing a 6 × 5 board to unit squares. | ⌈log₂ m⌉ + ⌈log₂ n⌉ cuts |
| 55 | Odometer Puzzle | Spin the six-digit wheels to inspect individual readings, then count readings containing a 1 and the total number of displayed 1s. | 468,559 readings · 600,000 ones |
| 56 | Lining Up Recruits | Select a recruit and move them left or right one place, observing absolute variation versus Schweik’s signed average, until the line is height-ordered. | Sorted by height |
| 57 | Fibonacci’s Rabbits Problem | Advance the rabbit population month by month to month 12, read total/newborn/mature pairs, and choose the recurrence. | 233 pairs after 12 months |
| 58 | Sorting Once, Sorting Twice | Deal a shuffled 52-card deck, sort every row and then every column, and check what a second row sort needs. | 0 swaps |
| 59 | Hats of Two Colors | Advance the line-ups and watch which prisoners step forward; deduce the step round from the number of black hats. | k-th line-up |
| 60 | Squaring a Coin Triangle | Click an overfull row and an underfull row to move one coin at a time, balance all six rows at six coins, and count the minimum-move squares. | ⌊n/2⌋⌈n/2⌉ moves |
| 61 | Checkers on a Diagonal | Select two checkers and move each down one row; reach the bottom row or declare the board impossible based on the parity invariant. | n(n − 1)/4 moves |
| 62 | Picking Up Coins | Step the robot right or down from the top-left cell (and undo the last step) to reach the lower-right cell with the maximum number of coins. | 5 coins |
| 63 | Pluses and Minuses | Click numbers to flip their signs, create a zero-sum expression or declare no solution, and compare flips with the minimum. | n ≡ 0 or 3 (mod 4) |
| 64 | Creating Octagons | Select eight of 24 points, form a simple octagon in angular order, and partition all points into three disjoint octagons. | 250 disjoint octagons |
| 65 | Code Guessing | Ask n-bit queries and read how many positions match the hidden code, then identify the code within a budget of n questions. | n questions |
| 66 | Remaining Number | Select every value that can be the final survivor of repeated absolute-difference operations, with a construction preview for odd targets. | Every odd number 1–49 |
| 67 | Averaging Down | Pick two vessels and average their exact fractional amounts; watch the greedy halvings reduce the original vessel to a/512. | a / 512 |
| 68 | Digit Sum | Switch between smaller ranges to see the general formula in action, then enter the digit-sum total from 1 through 1,000,000. | 27,000,001 |
| 69 | Chips on Sectors | Pair chips on an n-sector ring and move each clockwise or counter-clockwise to a neighbour; collect all chips on one sector or declare impossible. | n odd or 4 \| n |
| 70 | Jumping into Pairs I | Click a single coin, then a single landing coin three occupied positions away; form n/2 pairs for solvable n. | n/2 moves |
| 71 | Marking Cells I | Mark n cells on the grid so the region is connected and every marked cell has a positive even number of marked neighbours, or declare impossible. | n = 4 or n > 6, n ≠ 9 |
| 72 | Marking Cells II | Mark n cells so the region is connected and every marked cell has an odd number of marked neighbours, or declare impossible. | even n only |
| 73 | Rooster Chase | Play farmer against an evasive rooster on the 8 × 8 board from opposite corners; compare farmer-first and farmer-second strategies. | Farmer second · max 14 moves |
| 74 | Site Selection | Place a site on the 10 × 10 grid with eight sample houses and hit the median rectangle that minimises total Manhattan distance. | x and y are medians |
| 75 | Gas Station Inspections | Extend a neighbour-to-neighbour tour from station 1 until station 1 and station n are visited twice and all middle stations are visited equally; meet the shortest tour. | 2n−1 moves (even n); 3n−3 (odd) |
| 76 | Efficient Rook | Click squares in the rook’s row or column to sweep the n × n board while minimising moves. | 2n − 1 moves |
| 77 | Searching for a Pattern | Step decimal and binary repunit squares through k, inspect their digits, and answer where the decimal palindrome breaks and why binary continues. | decimal breaks at k = 10 |
| 78 | Straight Tromino Tiling | Place one monomino and then horizontal or vertical 3 × 1 trominoes to tile an n × n board completely. | one monomino + straight trominoes |
| 79 | Locker Doors | Run locker passes in a small lab, then mark every locker left open after all 100 passes. | ⌊√n⌋ open |
| 80 | The Prince’s Tour | Start anywhere and extend a path with right, down, or up-left moves until every square of the n × n board is visited once. | tour exists for every n ≥ 1 |
| 81 | Celebrity Problem Revisited | Choose a 5- or 6-person case (with or without a celebrity), ask knows questions, and accuse someone or declare that no celebrity exists. | 3n − 4 questions |
| 82 | Heads Up | Click the ends of a contiguous block to flip it; reach all heads and compare the move count with the starting tail-block count. | at most ⌈n/2⌉ moves |
| 83 | Restricted Tower of Hanoi | Move disks between three pegs with every move touching the middle peg; solve n disks in 3ⁿ − 1 moves. | 3ⁿ − 1 moves |
| 84 | Pancake Sorting | Flip prefixes of a stack until it is sorted smallest-to-largest, comparing used flips with the exact breadth-first optimum. | 2n − 3 flips |
| 85 | Rumor Spreading I | Send one-way messages carrying everything the sender knows; make everyone know every rumor in the minimum number of messages. | 2n − 2 messages |
| 86 | Rumor Spreading II | Pair two people in two-way conversations so both exchange all known rumors; reach universal knowledge with the minimum number of calls. | 2n − 4 conversations (n ≥ 4) |
| 87 | Upside-Down Glasses | Click a glass to leave it alone while every other glass flips; turn all glasses up or identify the parity obstruction for odd n. | even n: n moves; odd n: impossible |
| 88 | Toads and Frogs | Slide or jump toads right and frogs left into the single empty cell, swapping the two groups in n² + 2n moves. | n² + 2n moves |
| 89 | Counter Exchange | Slide W counters right/down and B counters left/up (with jumps over the opposite colour) into the empty cell; includes an auto-play button for the optimal plan. | 2n(n + 1)(n + 2) moves |
| 90 | Seating Rearrangements | Generate all n! permutations by adjacent swaps, or step through the Johnson–Trotter order, visiting every arrangement exactly once. | n! − 1 adjacent swaps |

## Hints, solutions, and progress

- **Hints unlock one at a time.** Each puzzle has three progressively stronger hints; only the next unrevealed hint has a button.
- **Solutions are gated.** Opening the Solution tab shows a lock panel, not the answer. Revealing the full solution requires confirmation in a dialog.
- **Revealing a solution never solves the puzzle.** The answer and worked method appear, but the puzzle is only marked solved when its own goal is actually reached.
- **Three failed checks prompt the Solution tab** gently, without forcing it open.
- **Everything persists in `localStorage`:** solved state, best moves/time, attempt count, hints used, solution-seen state, last visited puzzle, and the light/dark theme. A puzzle’s progress can be reset from its page, and the About page offers a full progress reset.
- **Design system shared by all 41 pages:** warm paper-and-ink palette, dark mode, responsive layouts down to 390 px, keyboard-reachable controls, visible focus states, `aria-live` status regions, and reduced-motion support.
- **About page:** includes Abdullah Sheikh’s builder profile alongside the cabinet’s methodology, strategy shelf, and progress controls.

## Project layout

```text
index.html                  App shell, theme toggle, confirm dialog, toast region
css/styles.css              Design system + puzzle-specific and responsive styles
js/app.js                   Router, catalog, puzzle shell, tabs, hints, solution gate, progress UI
js/manifest.js              Imports all 41 puzzle modules and sorts them by book number
js/engine/dom.js            Tiny hyperscript/SVG helpers used by modules
js/engine/store.js          Defensive localStorage persistence
js/puzzles/NN-slug.js       One module per puzzle (#50–#90): metadata, pure helpers, mount(root, api)
js/puzzles/_kit.js          Shared zero-dependency form/fraction controls
js/puzzles/_marking.js      Shared connected-grid editor for Marking Cells I and II
scripts/serve.mjs           Zero-dependency local static server
tests/puzzles.test.mjs      Pure-logic tests for all 41 puzzles and the manifest
tests/smoke-browser.mjs     Headless-Chrome page-load smoke test
tests/qa-browser.mjs        Headless-Chrome UI QA (filters, hints, solution gate, mobile overflow)
```

Each puzzle module exports:

- `meta` — title, difficulty, strategies, book page, source hint/solution pages, par, tagline, statement, icon, three hints, and the worked solution (`answer`, `steps`, `why`);
- pure logic functions used by both the interactive view and the Node tests;
- `mount(root, api)` — builds the interactive puzzle and returns an optional cleanup function.

The shared puzzle API provides `setStatus`, `setStats`/`setStat`, `fail`, `win`, `toast`, `reducedMotion`, and `isSolved()`.

## Tests and quality checks

Pure-logic tests use Node’s built-in test runner and need no browser:

```bash
npm test
```

They cover the manifest contract (41 modules, IDs #50–#90 in order, one Easier and forty Medium puzzles, complete metadata and citations) and every puzzle’s core verifier or solver, including the white-parity invariant for #50, last-two-digits subtraction for #51, exact weighing/cutting strategies for #53–#54, order-statistics after sorting twice for #58, dynamic programming for #62, the halving/zero-sign constructions for #63 and #67, disjoint simple octagons for #64, parity classifications for #69, #71, #72, #87, and #88, BFS-optimal paths for #70, #80, #84, #88, and #89, and the Johnson–Trotter adjacent-swap order for #90.

Browser checks require Google Chrome (or Chromium) and a running server. In one terminal run `npm run serve`; in another:

```bash
npm run smoke   # loads the catalog and all 41 puzzle stages, fails on console errors
npm run qa      # checks filters, hint gating, solution confirmation, and mobile overflow
```

The scripts look for `/usr/bin/google-chrome`; override with `CHROME=/path/to/chrome npm run smoke` or pass a different base URL as the first argument (for example `node tests/smoke-browser.mjs http://127.0.0.1:8080`).

## Scope and attribution

This is a study companion, not a replacement for the book. Statements, hints, solutions, and explanations are paraphrased from *Algorithmic Puzzles* (Levitin & Levitin, 2011); each puzzle page records the original puzzle, hint, and solution page numbers. The remaining code, interactions, visual design, and test suite are original to this project.
