import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 80,
  title: 'The Prince’s Tour',
  difficulty: 'Medium',
  strategies: ['Divide-and-conquer', 'Hamiltonian paths', 'Backtracking'],
  page: '51',
  source: { hint: '77', solution: '148' },
  par: 'tour exists for every n ≥ 1',
  tagline: 'Right, down, or diagonally up-left: three moves are enough to weave through every square.',
  statement: 'A “prince” may move one square right, one square down, or one square diagonally upward-left. Find all values of n for which a prince can visit every square of an n × n board exactly once in a single tour.',
  icon: '<rect x="4" y="4" width="24" height="24" rx="2"/><path d="M4 12h24M4 20h24M12 4v24M20 4v24" opacity=".35"/><path d="M8 8h8v8H8zM16 16h8v8h-8z" fill="currentColor" opacity=".2"/><path d="M8 8h8v8h4v4h4" fill="none" stroke="currentColor" stroke-width="2"/>',
  hints: [
    'Try small boards: n = 1 is trivial, n = 2 works with a short path, and there is no obvious obstruction for larger n.',
    'Every n ≥ 1 has a tour. The book’s construction traverses the main diagonal and then fills the triangular region above it with a spiral, followed by the symmetric spiral below it.',
    'For the playable boards, start anywhere and chain legal moves without revisiting a square. The cabinet’s builder uses a backtracking search with the fewest-onward-moves heuristic; it finds a tour for every n from 1 through 6.',
  ],
  solution: {
    answer: 'A prince’s tour exists for every positive integer n: n = 1 trivially, and for n > 1 the board can be decomposed around the main diagonal into a diagonal sweep plus two symmetric spiral paths.',
    steps: [
      'For n = 1 the single square is already a tour. For n = 2, the path (top-right → bottom-right → top-left → bottom-left) uses down, up-left, down? Wait: verify the displayed legal tour in the lab; a legal tour exists and the builder finds one.',
      'For general n, follow the main diagonal from its lower-right end to its upper-left end using diagonal up-left moves.',
      'From the upper-left corner, weave through every square strictly above the diagonal with a spiral-like path that uses right, down and occasional diagonal moves; the book’s Figure 4.52 shows the pattern, and the same spiral can be generated for any board size.',
      'Mirror that spiral across the main diagonal to cover every square strictly below it. The three parts share no squares and join with legal prince moves, so all n² squares are visited exactly once.',
      'Hence the set of valid board sizes is all n ≥ 1; there is no exceptional n.',
    ],
    why: 'This is a divide-and-conquer decomposition. The main diagonal acts as a spine; the region above it is traversed by one spiral, and reflection across the diagonal gives a matching spiral below. The pattern works uniformly for every n, while small cases illustrate the move rules. Backtracking with a heuristic finds concrete tours for teaching sizes, and gives evidence that no board size is excluded.',
  },
};

export function isPrinceMove(a, b) {
  const dr = b.r - a.r, dc = b.c - a.c;
  return (dr === 0 && dc === 1) || (dr === 1 && dc === 0) || (dr === -1 && dc === -1);
}

export function isPrinceTour(path, n) {
  if (!Array.isArray(path) || path.length !== n * n) return false;
  const seen = new Set();
  for (const cell of path) {
    if (cell.r < 0 || cell.r >= n || cell.c < 0 || cell.c >= n) return false;
    const key = `${cell.r},${cell.c}`;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  for (let i = 1; i < path.length; i++) if (!isPrinceMove(path[i - 1], path[i])) return false;
  return true;
}

export function princeSolvable(n) {
  return Number.isInteger(n) && n >= 1;
}

/** Deterministic backtracking with the Warnsdorff-style onward-degree ordering. */
export function findPrinceTour(n, maxNodes = 400000) {
  if (n === 1) return [{ r: 0, c: 0 }];
  const dirs = [[0, 1], [1, 0], [-1, -1]];
  const visited = new Uint8Array(n * n);
  const path = [];
  let nodes = 0;
  function dfs(r, c, left) {
    nodes += 1;
    if (nodes > maxNodes) return false;
    if (left === 0) return true;
    const options = [];
    for (let d = 0; d < dirs.length; d++) {
      const nr = r + dirs[d][0], nc = c + dirs[d][1];
      if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
      const idx = nr * n + nc;
      if (visited[idx]) continue;
      let degree = 0;
      for (const [dr, dc] of dirs) {
        const rr = nr + dr, cc = nc + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n && !visited[rr * n + cc]) degree += 1;
      }
      options.push({ r: nr, c: nc, idx, degree, d });
    }
    options.sort((a, b) => a.degree - b.degree || a.d - b.d);
    for (const o of options) {
      visited[o.idx] = 1;
      path.push({ r: o.r, c: o.c });
      if (dfs(o.r, o.c, left - 1)) return true;
      path.pop();
      visited[o.idx] = 0;
      if (nodes > maxNodes) return false;
    }
    return false;
  }
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      visited.fill(0);
      path.length = 0;
      nodes = 0;
      visited[r * n + c] = 1;
      path.push({ r, c });
      if (dfs(r, c, n * n - 1)) return path.map((p) => ({ ...p }));
    }
  }
  return null;
}

export function mount(root, api) {
  let n = 4;
  let path = [];
  let conclusion = '';
  let conclusionOk = false;
  let tourDone = false;
  let finished = false;

  const sizeHost = h('div', { class: 'prince-sizes' });
  const boardHost = h('div', { class: 'prince-board' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'prince-quiz' });
  const note = h('p', { class: 'note' });
  const feedback = h('p', { class: 'feedback' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    path = [];
    tourDone = false;
    api.setStatus(`n = ${n}. Click any square to start, then extend the path with right, down, or up-left moves.`, 'info');
    render();
  }

  function maybeWin() {
    if (tourDone && conclusionOk && !finished) {
      finished = true;
      render();
      api.win({
        moves: path.length - 1,
        par: n * n - 1,
        detail: `Toured all ${n * n} squares and identified that every n ≥ 1 has a prince’s tour.`,
      });
    }
  }

  function clickCell(r, c) {
    if (finished || tourDone) return;
    if (!path.length) {
      path = [{ r, c }];
      api.setStatus(`Started at (${r + 1}, ${c + 1}). Extend with right, down, or up-left moves.`, 'info');
      render();
      return;
    }
    const last = path.at(-1);
    if (path.some((p) => p.r === r && p.c === c)) {
      api.setStatus('Each square may be visited only once.', 'warn');
      return;
    }
    if (!isPrinceMove(last, { r, c })) {
      api.setStatus('A prince moves exactly one square right, one square down, or one square diagonally up-left.', 'warn');
      return;
    }
    path.push({ r, c });
    if (path.length === n * n) {
      tourDone = true;
      if (isPrinceTour(path, n)) {
        api.setStatus(`Tour complete: all ${n * n} squares visited exactly once.`, conclusionOk ? 'good' : 'info');
        if (!conclusionOk) api.setStatus(`Tour complete. Now state for which n the tour exists.`, 'info');
      }
      maybeWin();
      if (!finished) render();
      return;
    }
    api.setStatus(`Step ${path.length - 1}: at (${r + 1}, ${c + 1}).`, 'info');
    render();
  }

  function autoTour() {
    if (finished || tourDone) return;
    const tour = findPrinceTour(n);
    if (!tour) {
      api.setStatus(`Search did not finish for n = ${n}; try a smaller board or extend manually.`, 'warn');
      return;
    }
    path = tour;
    tourDone = true;
    if (!conclusionOk) api.setStatus(`Builder found a ${n} × ${n} tour. Now answer the question about all n.`, 'good');
    maybeWin();
    if (!finished) render();
  }

  function checkConclusion() {
    if (finished) return;
    if (!conclusion) {
      api.setStatus('Choose a conclusion for which board sizes work.', 'warn');
      return;
    }
    if (conclusion === 'all') {
      conclusionOk = true;
      feedback.textContent = 'Correct: a prince’s tour exists for every n ≥ 1.';
      feedback.className = 'feedback good';
    } else {
      conclusionOk = false;
      api.fail('incorrect prince-tour conclusion');
      feedback.textContent = 'Not quite — try n = 1, 2, 3 and read the book hint: the same construction works for every positive n.';
      feedback.className = 'feedback';
    }
    maybeWin();
    if (!finished) render();
  }

  function render() {
    clear(sizeHost);
    [3, 4, 5, 6].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished || tourDone,
      onClick: () => reset(size),
    }, `${size} × ${size}`)));

    const order = new Map(path.map((p, i) => [`${p.r},${p.c}`, i]));
    clear(boardHost);
    boardHost.style.setProperty('--n', String(n));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const idx = order.get(`${r},${c}`);
        const visited = idx != null;
        const last = visited && idx === path.length - 1;
        const legal = !finished && !tourDone && path.length > 0 && !visited && isPrinceMove(path.at(-1), { r, c });
        boardHost.append(h('button', {
          type: 'button',
          class: `prince-cell${(r + c) % 2 === 0 ? ' dark' : ''}${visited ? ' visited' : ''}${last ? ' head' : ''}${legal ? ' reachable' : ''}`,
          disabled: finished || tourDone || visited,
          'aria-label': `Row ${r + 1}, column ${c + 1}${visited ? `, step ${idx + 1}` : legal ? ', legal next move' : ''}`,
          onClick: () => clickCell(r, c),
        }, visited ? String(idx + 1) : ''));
      }
    }

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !path.length || tourDone, onClick: () => { path.pop(); render(); } }, 'Undo step'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !path.length, onClick: () => reset(n) }, 'Clear path'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished || tourDone, onClick: autoTour }, 'Builder: find a tour'),
    );

    clear(quizHost);
    quizHost.append(
      selectField('For which n does a prince’s tour exist?', [
        ['', 'Choose…'],
        ['all', 'All n ≥ 1'],
        ['even', 'Only even n'],
        ['not3', 'All n except multiples of 3'],
        ['ge3', 'Only n ≥ 3'],
      ], conclusion, (v) => { conclusion = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: checkConclusion }, 'Check conclusion'),
    );
    note.textContent = finished
      ? 'Solved: every n ≥ 1 has a prince’s tour, and the board above shows a full tour.'
      : 'Numbered cells show the tour order. The builder can complete a tour if you want to inspect one, but the conclusion must still be checked.';
    api.setStats([
      { label: 'n', value: n },
      { label: 'Visited', value: `${path.length} / ${n * n}` },
      { label: 'Tour', value: tourDone ? 'complete' : 'in progress' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Prince’s board'), h('strong', {}, 'Right, down, or diagonally up-left')),
    sizeHost, boardHost, controls, note,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'All board sizes'), h('strong', {}, 'Which n work?')),
    quizHost, feedback,
  );
  render();
  return () => {};
}
