import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 62,
  title: 'Picking Up Coins',
  difficulty: 'Medium',
  strategies: ['Dynamic programming', 'Path reconstruction', 'Optimal substructure'],
  page: '47',
  source: { hint: '76', solution: '132' },
  par: '5 coins',
  tagline: 'Every cell remembers the better of two histories: from above or from the left.',
  statement: 'Coins lie in some cells of an n × m board, at most one per cell. A robot starts in the upper-left cell and must reach the lower-right cell, moving only one cell right or one cell down per step. It picks up a coin whenever it enters a cell containing one. Find a path collecting the maximum number of coins.',
  icon: '<rect x="4" y="5" width="24" height="22" rx="2"/><circle cx="9" cy="10" r="2" fill="currentColor"/><circle cx="15" cy="15" r="2" fill="currentColor"/><circle cx="22" cy="21" r="2" fill="currentColor"/><path d="M9 10h6v5h7v6" opacity=".5"/>',
  hints: [
    'Dynamic programming is the natural fit: the best route to a cell depends only on the best routes to its top and left neighbours.',
    'Let C[i][j] be the most coins collectable on a path from the start to cell (i, j). Then C[i][j] = max(C[i − 1][j], C[i][j − 1]) + c[i][j].',
    'Fill the table row by row from the top-left. The lower-right entry is the maximum (here 5). To recover a path, walk backwards choosing the neighbour that supplied the maximum.',
  ],
  solution: {
    answer: 'Dynamic programming computes C[i][j] = max(C[i − 1][j], C[i][j − 1]) + c[i][j]; the lower-right value is the maximum number of coins, and backtracking through maximizing predecessors gives an optimal path.',
    steps: [
      'For a cell (i, j), every path from the start arrives either from (i − 1, j) or from (i, j − 1). A coin in the current cell is collected regardless, so the best count is the larger of those two previous counts plus c[i][j] (0 or 1).',
      'Initialize the row and column just outside the board to 0. Fill the table in increasing i and j, so both predecessors are ready when needed.',
      'The entry C[n][m] is the maximum number of coins collectable.',
      'To reconstruct a path, start at (n, m) and move to whichever of the top or left predecessor equals C[i][j] − c[i][j]. Reverse the collected cells.',
      'For the board in the lab, the table’s lower-right value is 5, so the maximum is 5 coins.',
    ],
    why: 'This is the textbook optimal-substructure argument. Any optimal path into a cell must use an optimal path into one of its two predecessors; otherwise replacing that prefix would improve it. The DP table evaluates all nm cells once, taking O(nm) time and space, instead of examining exponentially many monotone paths.',
  },
};

// Derived from the DP table in Figure 4.41: 0 = empty, 1 = coin.
export const COIN_GRID = [
  [0, 0, 0, 0, 1, 0],
  [0, 1, 0, 1, 0, 0],
  [0, 0, 0, 1, 0, 1],
  [0, 0, 1, 0, 0, 1],
  [0, 0, 0, 0, 1, 0],
];

export function maxCoins(grid) {
  const rows = grid.length, cols = grid[0].length;
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const up = r > 0 ? dp[r - 1][c] : 0;
      const left = c > 0 ? dp[r][c - 1] : 0;
      dp[r][c] = Math.max(up, left) + grid[r][c];
    }
  }
  return dp[rows - 1][cols - 1];
}

export function maxCoinPath(grid) {
  const rows = grid.length, cols = grid[0].length;
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const up = r > 0 ? dp[r - 1][c] : 0;
      const left = c > 0 ? dp[r][c - 1] : 0;
      dp[r][c] = Math.max(up, left) + grid[r][c];
    }
  }
  const path = [];
  let r = rows - 1, c = cols - 1;
  while (r >= 0 && c >= 0) {
    path.push([r, c]);
    if (r === 0 && c === 0) break;
    const up = r > 0 ? dp[r - 1][c] : -1;
    const left = c > 0 ? dp[r][c - 1] : -1;
    if (up >= left) r -= 1; else c -= 1;
  }
  path.reverse();
  return { max: dp[rows - 1][cols - 1], path };
}

export function isValidRobotStep(path) {
  for (let i = 1; i < path.length; i++) {
    const dr = path[i][0] - path[i - 1][0];
    const dc = path[i][1] - path[i - 1][1];
    if (dr + dc !== 1 || dr < 0 || dc < 0) return false;
  }
  return true;
}

export function pathCoins(grid, path) {
  return path.reduce((sum, [r, c]) => sum + (grid[r]?.[c] || 0), 0);
}

export function mount(root, api) {
  const rows = COIN_GRID.length, cols = COIN_GRID[0].length;
  const best = maxCoins(COIN_GRID);
  let path = [[0, 0]];
  let finished = false;

  const boardHost = h('div', { class: 'coin-path-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset() {
    if (finished) return;
    path = [[0, 0]];
    api.setStatus('Step right or down from the robot’s current cell. Try to finish with the most coins.', 'info');
    render();
  }

  function clickCell(r, c) {
    if (finished) return;
    const [hr, hc] = path.at(-1);
    if (r === hr && c === hc) return;
    // Clicking the previous cell undoes the last step.
    if (path.length > 1) {
      const [pr, pc] = path[path.length - 2];
      if (r === pr && c === pc) {
        path.pop();
        api.setStatus('Last step undone.', 'info');
        render();
        return;
      }
    }
    if (!((r === hr + 1 && c === hc) || (r === hr && c === hc + 1))) {
      api.setStatus('The robot can only move one cell right or one cell down from its current cell.', 'warn');
      return;
    }
    path.push([r, c]);
    if (r === rows - 1 && c === cols - 1) {
      const got = pathCoins(COIN_GRID, path);
      if (got === best) {
        finished = true;
        render();
        api.win({ moves: path.length - 1, par: rows + cols - 2, detail: `Route collected ${got} coins — the dynamic-programming maximum. Every optimal route uses ${rows + cols - 2} steps.` });
        return;
      }
      api.fail('suboptimal coin route');
      api.setStatus(`You reached the bottom-right with ${got} coins, but ${best} are possible. Undo steps or restart and try another route.`, 'bad');
    } else {
      const got = pathCoins(COIN_GRID, path);
      api.setStatus(`Robot at row ${r + 1}, column ${c + 1}. Coins collected so far: ${got}.`, 'info');
    }
    render();
  }

  function render() {
    const onPath = new Map(path.map(([r, c], i) => [`${r},${c}`, i]));
    clear(boardHost);
    boardHost.style.setProperty('--cols', String(cols));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const key = `${r},${c}`;
        const idx = onPath.get(key);
        const isHead = path.at(-1)[0] === r && path.at(-1)[1] === c;
        const prev = idx != null && idx === path.length - 2;
        const reachable = !finished && ((r === path.at(-1)[0] + 1 && c === path.at(-1)[1]) || (r === path.at(-1)[0] && c === path.at(-1)[1] + 1) || prev);
        boardHost.append(h('button', {
          type: 'button',
          class: `coin-path-cell${COIN_GRID[r][c] ? ' has-coin' : ''}${idx != null ? ' on-path' : ''}${isHead ? ' robot' : ''}${reachable ? ' reachable' : ''}`,
          disabled: finished,
          'aria-label': `Row ${r + 1} column ${c + 1}${COIN_GRID[r][c] ? ', coin' : ''}${idx != null ? ', on path' : ''}`,
          onClick: () => clickCell(r, c),
        },
          h('span', { class: 'coin-path-num' }, idx != null ? String(idx + 1) : ''),
          COIN_GRID[r][c] ? h('i', { class: 'coin-dot' }) : null,
          isHead ? h('span', { class: 'coin-robot' }, 'R') : null,
        ));
      }
    }
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || path.length <= 1, onClick: () => { path.pop(); render(); } }, 'Undo step'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Restart route'),
    );
    note.textContent = 'Coins are gold dots. Click a numbered predecessor to undo, or a highlighted neighbouring cell to step. Reaching the end with the maximum wins.';
    api.setStats([
      { label: 'Coins on route', value: pathCoins(COIN_GRID, path) },
      { label: 'Maximum', value: best },
      { label: 'Steps', value: `${path.length - 1} / ${rows + cols - 2}` },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Robot grid · 5 × 6'), h('strong', {}, 'Collect as many coins as possible on the way to the bottom-right')),
    boardHost, controls, note,
  );
  render();
  return () => {};
}
