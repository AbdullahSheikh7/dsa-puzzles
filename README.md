# Puzzle Cabinet

**Live:** https://puzzle-cabinet-one.vercel.app
**GitHub:** https://github.com/AbdullahSheikh7/dsa-puzzles

Thirty interactive algorithmic puzzles adapted from **Algorithmic Puzzles** by Anany Levitin and Maria Levitin (Oxford University Press, 2011). Each puzzle is rebuilt as its own small interactive machine — not a generic quiz template — with puzzle-specific rules, validation, three progressive hints, and a gated worked solution.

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

The selection covers ten **Easier**, ten **Medium**, and ten **Harder** puzzles from the book’s main puzzle sections. Every page cites its puzzle number and page, plus the book’s hint and solution page numbers.

### Easier

| No. | Puzzle | Interaction and check | Par |
| --- | --- | --- | --- |
| 1 | A Wolf, a Goat, and a Cabbage | Load passengers onto the boat and cross; every bank must remain safe and everyone must reach the far side. | 7 trips |
| 7 | Bridge Crossing at Night | Send one or two walkers across and return the flashlight; validates the full crossing and compares with the optimal time. | 17 min |
| 10 | A Fake Among Eight Coins | Weigh coins on a balance; the cabinet checks the two-weighing strategy that always finds the lighter fake. | 2 weighings |
| 20 | Maximum Sum Descent | Build an apex-to-base path through the triangle; checks adjacency and the dynamic-programming maximum. | Sum 22 |
| 27 | The Icosian Game | Click adjacent dodecahedral cities to form a Hamiltonian cycle that uses all 20 cities and returns home. | 20-city cycle |
| 29 | Magic Square Revisited | Arrange 1–9 so every row, column, and diagonal totals 15; rotating and mirroring collects all eight magic squares. | 8 squares |
| 34 | Coins on a Star | Place coins on points of the star, each new coin continuing a line from an already occupied point; finds the maximum. | 7 coins |
| 35 | Three Jugs | Pour between an 8-, 5-, and 3-pint jug; only legal pours are accepted and the goal is exactly 4 pints. | 6 pours |
| 41 | The Circle of Lights | Toggle a bulb and its two neighbours on the ring; checks the lit ring and compares with the minimum number of switches. | n/3 or n flips |
| 49 | Missionaries and Cannibals | Load one or two people on the boat and cross; checks bank safety after every crossing and finds the 11-crossing solution. | 11 crossings |

### Medium

| No. | Puzzle | Interaction and check | Par |
| --- | --- | --- | --- |
| 43 | Number Placement | Put four numbers into boxes so all three inequality signs hold; checks each sign and the completed placement. | 1 valid placement |
| 47 | Exhibition Planning | Choose a north entrance, a matching route, and a south exit; checks the checkerboard room constraints, 17-door minimum, and feasible pairs. | 17 doors · 8 pairs |
| 48 | McNugget Numbers | Mark all non-representable totals up to 30 from 4, 6, 9, and 20; then build a target total from boxes and find the six gaps. | 6 gaps · box recipe |
| 79 | Locker Doors | Experiment with a smaller locker lab, then mark every open locker after 100 passes; checks the perfect-square set. | ⌊√n⌋ open |
| 83 | Restricted Tower of Hanoi | Move disks legally while every move touches the middle peg; checks the move rule and the 3ⁿ − 1 solution. | 3ⁿ − 1 moves |
| 84 | Pancake Sorting | Flip prefixes of a stack until it is sorted largest-to-smallest; checks sorting and compares with the exact BFS optimum. | 2n − 3 flips |
| 88 | Toads and Frogs | Slide or jump toads right and frogs left; validates each move and compares with the n² + 2n optimum. | n² + 2n moves |
| 93 | Hitting a Battleship | Place shots on a 10 × 10 board so every possible 4 × 1 placement is hit; checks complete coverage with at most 24 shots. | 24 shots |
| 97 | The Game of Topswops | Step through a deck by reversing the top k cards, shuffle deals, and answer the termination and worst-case questions. | Prove termination |
| 105 | The MU Puzzle | Apply the four string-rewriting rules to MI and conclude with the invariant that explains why MU is unreachable. | Prove impossible |

### Harder

| No. | Puzzle | Interaction and check | Par |
| --- | --- | --- | --- |
| 118 | Six Knights | Move knights in L-shapes to empty squares on the 4 × 3 board; checks the colour swap through BFS-derived optimal paths. | 16 knight moves |
| 121 | Super-Egg Testing | Choose drop floors against a worst-case adversary that always picks the harder break/survive branch; guarantees the optimal 14-drop bound. | 14 drops |
| 127 | The Knight’s Tour | Click legal unvisited destinations on an 8 × 8 board and close the tour; validates a 64-square closed knight’s tour. | 63 moves · closed |
| 129 | Reve’s Puzzle | Move disks between four pegs under legal stacking rules; solves the eight-disk instance in 33 moves. | 33 moves |
| 131 | Tait’s Counter Puzzle | Lift an adjacent counter pair and drop it into a two-cell gap; checks the alternating-to-blocked goal in n moves for n = 3…7. | n moves |
| 133 | The Game of Life | Paint live cells and step or play Conway’s rules; discovers a still life, a blinker, and a glider. | 4 · 3 · 5 live cells |
| 141 | The Josephus Problem | Predict survivors for circles of 10, 13, and 20, and inspect the elimination order in an animated simulator. | 3 predictions |
| 142 | Twelve Coins | Load the pans, perform up to three weighings, and accuse one of the 25 possible hypotheses (all genuine or a lighter/heavier coin). | 3 weighings |
| 145 | The Fifteen Puzzle | Slide tiles in the starting arrangement, then decide solvability; the cabinet checks the inversion-plus-blank-row parity invariant. | Impossible by parity |
| 150 | Bulgarian Solitaire | Choose triangular coin totals, presets, or random partitions, then iterate Bulgarian solitaire and watch it settle at (k, k−1, …, 1). | reach k…1 |

## Hints, solutions, and progress

- **Hints unlock one at a time.** Each puzzle has three progressively stronger hints; only the next unrevealed hint has a button.
- **Solutions are gated.** Opening the Solution tab shows a lock panel, not the answer. Revealing the full solution requires confirmation in a dialog.
- **Revealing a solution never solves the puzzle.** The answer and worked method appear, but the puzzle is only marked solved when its own goal is actually reached.
- **Three failed checks prompt the Solution tab** gently, without forcing it open.
- **Everything persists in `localStorage`:** solved state, best moves/time, attempt count, hints used, solution-seen state, last visited puzzle, and the light/dark theme. A puzzle’s progress can be reset from its page, and the About page offers a full progress reset.
- **Design system shared by all 30 pages:** warm paper-and-ink palette, dark mode, responsive layouts down to 390 px, keyboard-reachable controls, visible focus states, `aria-live` status regions, and reduced-motion support.
- **About page:** includes Abdullah Sheikh’s builder profile alongside the cabinet’s methodology, strategy shelf, and progress controls.

## Project layout

```text
index.html                  App shell, theme toggle, confirm dialog, toast region
css/styles.css              Design system + puzzle-specific and responsive styles
js/app.js                   Router, catalog, puzzle shell, tabs, hints, solution gate, progress UI
js/manifest.js              Imports all 30 puzzle modules and sorts them by book number
js/engine/dom.js            Tiny hyperscript/SVG helpers used by modules
js/engine/store.js          Defensive localStorage persistence
js/puzzles/NN-slug.js       One module per puzzle: metadata, pure helpers, mount(root, api)
scripts/serve.mjs           Zero-dependency local static server
tests/puzzles.test.mjs      Pure-logic tests for all 30 puzzles and the manifest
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

They cover the manifest contract, every puzzle’s core solver or verifier, and reference solutions/optima, including BFS shortest paths for #49, #84, #88, #118, and #129; minimax egg dropping for #121; Frame–Stewart values for #129; the 64-square knight’s tour for #127; the 25-hypothesis code for #142; the parity invariant for #145; and convergence of every Bulgarian Solitaire preset for #150.

Browser checks require Google Chrome (or Chromium) and a running server. In one terminal run `npm run serve`; in another:

```bash
npm run smoke   # loads the catalog and all 30 puzzle stages, fails on console errors
npm run qa      # checks filters, hint gating, solution confirmation, and mobile overflow
```

The scripts look for `/usr/bin/google-chrome`; override with `CHROME=/path/to/chrome npm run smoke` or pass a different base URL as the first argument (for example `node tests/smoke-browser.mjs http://127.0.0.1:8080`).

## Scope and attribution

This is a study companion, not a replacement for the book. Statements, hints, solutions, and explanations are paraphrased from *Algorithmic Puzzles* (Levitin & Levitin, 2011); each puzzle page records the original puzzle, hint, and solution page numbers. The remaining code, interactions, visual design, and test suite are original to this project.
