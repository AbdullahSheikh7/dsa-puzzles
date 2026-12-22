import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 47,
  title: 'Exhibition Planning',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Graph coloring', 'Hamilton paths'],
  page: '43',
  source: { hint: '75', solution: '119' },
  par: '17 doors · 8 pairs',
  tagline: 'Sixteen rooms, a checkerboard of constraints, and only certain front-and-back doors can work.',
  statement: 'A museum has 4 × 4 rooms with doors between horizontally or vertically adjacent rooms, plus one outside door from each room on the north and south sides (north doors A1–A4, south doors B1–B4). A visitor must enter through a north door, visit every room exactly once, and leave through a south door. (a) What is the minimum number of doors to open? (b) Which entrance–exit pairs can be open?',
  icon: '<rect x="4" y="4" width="24" height="24" rx="2"/><path d="M12 4v24M20 4v24M4 12h24M4 20h24"/><path d="M4 1v3M12 1v3M20 1v3M28 1v3M4 28v3M12 28v3M20 28v3M28 28v3"/>',
  hints: [
    'Think about coloring the rooms as squares of a 4 × 4 chessboard.',
    'A path entering and leaving each room uses a different door each time. For part (a), count the doors. For part (b), a 16-room path alternates colors, so its first and last rooms must have opposite colours.',
    'Minimum: 15 doors between rooms plus one entrance and one exit = 17. The top room of column c and bottom room of column d have opposite colours exactly when c and d have the same parity — giving 8 pairs: A1–B1, A1–B3, A2–B2, A2–B4, A3–B1, A3–B3, A4–B2, A4–B4.',
  ],
  solution: {
    answer: '(a) 17 doors. (b) The 8 pairs (A1, B1), (A1, B3), (A2, B2), (A2, B4), (A3, B1), (A3, B3), (A4, B2), (A4, B4).',
    steps: [
      'A route visiting 16 rooms exactly once has 15 internal transitions, so it uses 15 room-to-room doors. Add the entrance and exit: at least 15 + 2 = 17 doors must be open. Every valid route achieves exactly 17.',
      'Color the 4 × 4 rooms like a chessboard, alternating black and white. Moving between adjacent rooms always changes colour, so any 16-room route alternates colours and must start and end on opposite colours.',
      'A top-row room in column c has colour parity of c; the bottom-row room in column d has the opposite row parity, so the two are opposite-coloured exactly when c and d have the same parity. That leaves columns 1 and 3 pairing together, and columns 2 and 4 pairing together: eight pairs.',
      'Each of those eight pairs really is achievable by a Hamiltonian path. The board below lets you walk one for each pair; the book’s Figure 4.34 shows four, and the other four follow by left–right symmetry.',
    ],
    why: 'This is a Hamiltonian-path problem on the 4 × 4 grid graph. The checkerboard colouring is a bipartite invariant: every step switches colour, and because 4 × 4 is even, a full tour has 16 vertices and its endpoints must lie in opposite parts. That immediately rules out any entrance–exit pair whose rooms share a colour, and it also explains the minimum door count: each room after the first needs a distinct entering door from a room or outside, and the last room needs one more to exit — 17 in total. The surviving 8 pairs all have explicit Hamiltonian paths, so the parity condition is both necessary and sufficient here.',
  },
};

// Grid coordinates: row 0 is the north row, row 3 is the south row; columns 0..3.
export const roomColor = (r, c) => (r + c) % 2; // 0 or 1

/** Minimum doors open for an r×c grid of rooms visited exactly once with one entrance and one exit. */
export const minExhibitDoors = (rooms = 16) => rooms - 1 + 2;

/** 0-based columns (top, bottom) -> feasible? End rooms must have opposite chessboard colours. */
export function isValidExhibitPair(topCol, bottomCol) {
  return roomColor(0, topCol) !== roomColor(3, bottomCol);
}

export const FEASIBLE_PAIRS = [];
for (let top = 0; top < 4; top++) {
  for (let bottom = 0; bottom < 4; bottom++) {
    if (isValidExhibitPair(top, bottom)) FEASIBLE_PAIRS.push(`A${top + 1}-B${bottom + 1}`);
  }
}

const TOP_LABEL = (c) => `A${c + 1}`;
const BOTTOM_LABEL = (c) => `B${c + 1}`;

export function mount(root, api) {
  let entrance = null; // 0-based column, or null
  let exit = null; // 0-based column, or null
  let path = []; // array of [r, c]
  let found = new Set(); // pair strings like A1-B1
  let finished = false;

  const boardHost = h('div', { class: 'exhibit-host' });
  const ledger = h('div', { class: 'exhibit-ledger' });
  const controls = h('div', { class: 'controls' });

  function visitedSet() { return new Set(path.map(([r, c]) => `${r}:${c}`)); }

  function stats() {
    api.setStats([
      { label: 'Pairs recorded', value: `${found.size}/8` },
      { label: 'Route rooms', value: `${path.length}/16` },
      { label: 'Doors open', value: found.size || path.length === 16 ? '17' : '—' },
    ]);
  }

  function resetRoute() {
    path = [];
    entrance = null;
    exit = null;
  }

  function chooseEntrance(col) {
    if (finished) return;
    entrance = col;
    exit = null;
    path = [[0, col]];
    api.setStatus(`Entrance ${TOP_LABEL(col)} chosen. Now click an adjacent room to walk; visit every room once and end at the south side.`, 'info');
    render();
  }

  function chooseExit(col) {
    if (finished) return;
    if (entrance == null) {
      api.setStatus('Choose an entrance door on the north side first.', 'warn');
      return;
    }
    if (!isValidExhibitPair(entrance, col)) {
      api.fail('colour-incompatible entrance and exit');
      api.setStatus(`${TOP_LABEL(entrance)} and ${BOTTOM_LABEL(col)} lead into rooms of the same chessboard colour. A 16-room path alternates colours, so it cannot start and end there — try another exit.`, 'bad');
      exit = null;
      render();
      return;
    }
    exit = col;
    const key = `${TOP_LABEL(entrance)}-${BOTTOM_LABEL(col)}`;
    if (found.has(key)) {
      api.setStatus(`Pair ${key} is already in your ledger. Choose a different exit to find a new pair.`, 'info');
      render();
      return;
    }
    if (path.length === 16 && path[path.length - 1][0] === 3 && path[path.length - 1][1] === col) {
      completePair();
      return;
    }
    api.setStatus(`Exit ${BOTTOM_LABEL(col)} selected. Walk from ${TOP_LABEL(entrance)} through all 16 rooms and finish in the bottom room of column ${col + 1}.`, 'info');
    render();
  }

  function completePair() {
    if (finished) return;
    const key = `${TOP_LABEL(entrance)}-${BOTTOM_LABEL(exit)}`;
    if (found.has(key)) {
      api.setStatus(`Pair ${key} was already recorded. Pick another entrance or exit for a new pair.`, 'info');
      render();
      return;
    }
    found.add(key);
    if (found.size === 8) {
      finished = true;
      render();
      api.win({
        moves: 8,
        par: 8,
        detail: 'All 8 feasible entrance–exit pairs found. Each route opens 15 room doors plus one entrance and one exit — 17 doors, the minimum.',
      });
      return;
    }
    api.toast(`Route complete: ${key} recorded (${found.size}/8)`, 'good');
    api.setStatus(`Route ${key} visits all 16 rooms and uses 17 doors. Recorded! ${8 - found.size} pair${found.size === 7 ? '' : 's'} to go — choose another entrance door.`, 'good');
    // Keep the finished path visible this moment; next entrance click starts a new route.
    render();
  }

  function roomClick(r, c) {
    if (finished) return;
    if (entrance == null || path.length === 0) {
      api.setStatus('Start by choosing a north entrance door (A1–A4) above the grid.', 'warn');
      return;
    }
    if (path.length === 16) {
      const [lr, lc] = path[path.length - 1];
      if (lr === 3 && exit === lc && entrance != null) {
        // Should already have completed, but tolerate the case where exit was chosen just after.
        if (!found.has(`${TOP_LABEL(entrance)}-${BOTTOM_LABEL(exit)}`)) { completePair(); return; }
      }
      api.setStatus('All 16 rooms are visited. Use “Undo step” to change the ending, or start again from another entrance door.', 'warn');
      return;
    }
    const [lr, lc] = path[path.length - 1];
    if (Math.abs(r - lr) + Math.abs(c - lc) !== 1) {
      api.setStatus('You can only step to a horizontally or vertically adjacent room.', 'warn');
      return;
    }
    if (visitedSet().has(`${r}:${c}`)) {
      api.setStatus('That room is already on the route — no revisiting rooms.', 'warn');
      return;
    }
    path.push([r, c]);
    if (path.length === 16) {
      if (r === 3) {
        if (exit == null) {
          api.setStatus(`All 16 rooms visited! Now choose a south exit door under the bottom room of column ${c + 1} to finish the route.`, 'info');
        } else if (exit === c) {
          completePair();
          return;
        } else {
          api.fail('exit does not match final room');
          api.setStatus(`Your route ends in column ${c + 1}, but the chosen exit is ${BOTTOM_LABEL(exit)}. Choose B${c + 1} as the exit, or undo and end elsewhere.`, 'bad');
        }
      } else {
        api.fail('ended away from south row');
        api.setStatus('All 16 rooms are visited, but you did not finish on the south row. Undo steps and plan the ending.', 'bad');
      }
    } else if (path.length === 15 && r === 3 && c === 3) {
      // no special case; just keep general message
      api.setStatus(`${path.length}/16 rooms visited. Keep going.`, 'info');
    } else {
      api.setStatus(`Room ${String.fromCharCode(65 + r)}${c + 1} added (${path.length}/16).`, 'good');
    }
    render();
  }

  function undo() {
    if (finished || path.length <= 1) return;
    path.pop();
    exit = null;
    api.setStatus('Last room removed. Exit choice cleared so you can end somewhere else.', 'info');
    render();
  }

  function resetAll() {
    resetRoute();
    found = new Set();
    finished = false;
    api.setStatus('Board and ledger cleared. Choose a north entrance door to begin.', 'info');
    render();
  }

  function render() {
    clear(boardHost);
    const grid = h('div', { class: 'exhibit-grid', role: 'group', 'aria-label': 'Floor plan of 16 rooms' });
    // Top entrance doors row
    const topRow = h('div', { class: 'exhibit-door-row top' });
    for (let c = 0; c < 4; c++) {
      topRow.append(h('button', {
        type: 'button',
        class: `exhibit-door top${entrance === c ? ' active' : ''}`,
        disabled: finished,
        title: `Entrance A${c + 1}`,
        'aria-label': `Entrance door A${c + 1}`,
        onClick: () => chooseEntrance(c),
      }, h('span', { class: 'door-arrow' }, '↓'), `A${c + 1}`));
    }
    grid.append(h('div', { class: 'exhibit-row topdoors' }, h('span', {}), topRow));

    const visited = visitedSet();
    for (let r = 0; r < 4; r++) {
      const row = h('div', { class: 'exhibit-row rooms' });
      row.append(h('span', { class: 'exhibit-rowlabel' }, `R${r + 1}`));
      for (let c = 0; c < 4; c++) {
        const idx = path.findIndex(([pr, pc]) => pr === r && pc === c);
        const on = idx >= 0;
        const isLast = on && idx === path.length - 1;
        const isStart = on && idx === 0;
        const color = roomColor(r, c);
        row.append(h('button', {
          type: 'button',
          class: `exhibit-room ${color === 0 ? 'dark' : 'light'}${on ? ' on-path' : ''}${isLast ? ' last' : ''}${isStart ? ' start' : ''}`,
          disabled: finished,
          'aria-label': `Room row ${r + 1}, column ${c + 1}${on ? `, step ${idx + 1}` : ', unvisited'}`,
          onClick: () => roomClick(r, c),
        }, on ? String(idx + 1) : ''));
      }
      grid.append(row);
    }

    const bottomRow = h('div', { class: 'exhibit-door-row bottom' });
    for (let c = 0; c < 4; c++) {
      bottomRow.append(h('button', {
        type: 'button',
        class: `exhibit-door bottom${exit === c ? ' active' : ''}`,
        disabled: finished,
        title: `Exit B${c + 1}`,
        'aria-label': `Exit door B${c + 1}`,
        onClick: () => chooseExit(c),
      }, `B${c + 1}`, h('span', { class: 'door-arrow' }, '↑')));
    }
    grid.append(h('div', { class: 'exhibit-row bottomdoors' }, h('span', {}), bottomRow));
    boardHost.append(grid);

    clear(ledger);
    ledger.append(h('div', { class: 'exhibit-ledger-head' },
      h('span', {}, 'Recorded pairs'),
      h('span', { class: 'pill' }, `${found.size}/8`),
    ), h('div', { class: 'exhibit-pair-grid' },
      Array.from({ length: 8 }, (_, i) => {
        const key = [...found][i];
        return h('span', { class: `exhibit-pair-slot${key ? ' found' : ''}` }, key || '?');
      }),
    ));

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || path.length <= 1, onClick: undo }, 'Undo step'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => {
        resetRoute();
        api.setStatus('Route cleared. Choose a north entrance door.', 'info');
        render();
      } }, 'Clear route'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: resetAll }, 'Reset all'),
    );
    stats();
  }

  root.append(
    h('p', { class: 'note' }, 'Start at a north door, walk orthogonally through all 16 rooms once, and finish at a south door. Record all 8 feasible entrance–exit pairs.'),
    boardHost,
    ledger,
    controls,
  );
  render();
  api.setStatus('Choose a north entrance door (A1–A4) above the grid, then walk to an adjacent room.', 'info');
  return () => {};
}
