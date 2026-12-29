import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 49,
  title: 'Missionaries and Cannibals',
  difficulty: 'Easier',
  strategies: ['State-space search', 'Breadth-first search'],
  page: '44',
  source: { hint: '75', solution: '121' },
  par: '11 crossings',
  tagline: 'Three missionaries, three cannibals, one two-seat boat — keep everyone outnumbered-free.',
  statement: 'Three missionaries and three cannibals must cross a river. Their boat holds at most two people and cannot travel empty; anyone can row. On either bank, if missionaries are present, cannibals must never outnumber them. How can all six cross in the fewest crossings?',
  icon: '<path d="M3 20h26l-4 7H7z"/><path d="M8 20V8M24 20V8"/><circle cx="12" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><path d="M3 26c4 2 8 2 12 0s8-2 14 0"/>',
  hints: [
    'Model a state by how many missionaries and cannibals are on each bank plus the boat’s side, and search the state-space graph breadth-first.',
    'Remember that a bank with zero missionaries is always safe, even with cannibals. A good opening is to send two cannibals over, bring one back, then send two cannibals again.',
    'One shortest sequence is CC →, C ←, CC →, C ←, MM →, MC ←, MM →, C ←, CC →, C ←, CC → (11 crossings), where C = cannibal and M = missionary. The full state list is in the solution.',
  ],
  solution: {
    answer: 'Yes — in 11 crossings, which is the minimum.',
    steps: [
      'Write (M, C) for the numbers left on the starting bank, with the boat side in brackets. Begin (3, 3)[L]. Send two cannibals: (1, 3)[R]. One returns: (2, 3)[L]. Two cannibals go again: (0, 3)[R]. One returns: (1, 3)[L].',
      'Two missionaries cross: (1, 1)[R]. A missionary and a cannibal return together: (2, 2)[L]. Two missionaries cross: (0, 2)[R]. One cannibal returns: (0, 3)[L].',
      'Two cannibals cross: (0, 1)[R]. One cannibal returns: (0, 2)[L]. Two cannibals cross: (0, 0)[R].',
      'In arrow form: CC →, C ←, CC →, C ←, MM →, MC ←, MM →, C ←, CC →, C ←, CC →. Every intermediate bank with missionaries present has at least as many missionaries as cannibals.',
    ],
    why: 'There are only 32 nominal states (M, C, boat-side), and most are illegal because one bank is unsafe. Breadth-first search from (3,3,left) over legal crossings explores the state-space graph in layers of equal crossing count, so the first time it reaches (0,0,right) is guaranteed to be a shortest solution: 11 crossings. There are no solutions of length 10 or less. The book’s solution presents this state-space graph and its shortest path.',
  },
};

export const TOTAL_M = 3;
export const TOTAL_C = 3;

/** A bank is safe when it has no missionaries, or at least as many missionaries as cannibals. */
export function bankSafe(m, c) {
  return m === 0 || m >= c;
}

/** State = { m, c, boat } where m,c are left-bank counts and boat is 'L' or 'R'. */
export function isSafeState(state) {
  const { m, c } = state;
  if (m < 0 || c < 0 || m > TOTAL_M || c > TOTAL_C) return false;
  return bankSafe(m, c) && bankSafe(TOTAL_M - m, TOTAL_C - c);
}

export function legalMissionaryMoves(state) {
  const moves = [];
  const dir = state.boat === 'L' ? '→' : '←';
  for (let dm = 0; dm <= 2; dm++) {
    for (let dc = 0; dc <= 2 - dm; dc++) {
      if (dm + dc < 1) continue;
      let next;
      if (state.boat === 'L') {
        if (state.m < dm || state.c < dc) continue;
        next = { m: state.m - dm, c: state.c - dc, boat: 'R' };
      } else {
        if (TOTAL_M - state.m < dm || TOTAL_C - state.c < dc) continue;
        next = { m: state.m + dm, c: state.c + dc, boat: 'L' };
      }
      if (isSafeState(next)) moves.push({ dm, dc, dir, next });
    }
  }
  return moves;
}

/** BFS shortest solution. Returns { crossings, states, moves }. */
export function solveMissionaries() {
  const start = { m: 3, c: 3, boat: 'L' };
  const goalKey = '0,0,R';
  const key = (s) => `${s.m},${s.c},${s.boat}`;
  const prev = new Map([[key(start), null]]);
  const via = new Map();
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift();
    if (key(cur) === goalKey) {
      const states = [cur];
      const moves = [];
      let k = key(cur);
      while (prev.get(k) != null) {
        moves.push(via.get(k));
        k = prev.get(k);
        const [m, c, boat] = k.split(',');
        states.push({ m: Number(m), c: Number(c), boat });
      }
      return { crossings: moves.length, states: states.reverse(), moves: moves.reverse() };
    }
    for (const mv of legalMissionaryMoves(cur)) {
      const nk = key(mv.next);
      if (!prev.has(nk)) {
        prev.set(nk, key(cur));
        via.set(nk, mv);
        queue.push(mv.next);
      }
    }
  }
  return null;
}

function partyLabel(m, c) {
  return `${'M'.repeat(m)}${'C'.repeat(c)}`;
}

export function mount(root, api) {
  const solution = solveMissionaries();
  let state = { m: 3, c: 3, boat: 'L' };
  let history = [{ ...state }];
  let sel = { m: 0, c: 0 };
  let log = [];
  let moves = 0;
  let finished = false;

  const banks = h('div', { class: 'mc-banks' });
  const logHost = h('div', { class: 'mc-log' });
  const controls = h('div', { class: 'controls' });

  function stats() {
    api.setStats([
      { label: 'Crossings', value: `${moves}/11`, tone: moves > 11 ? 'warn' : '' },
      { label: 'Start bank', value: `${state.m}M ${state.c}C` },
      { label: 'Boat', value: state.boat === 'L' ? 'left' : 'right' },
    ]);
  }

  function selectedCount() { return sel.m + sel.c; }
  function avail(type, side) {
    return type === 'm' ? (side === 'L' ? state.m : TOTAL_M - state.m) : (side === 'L' ? state.c : TOTAL_C - state.c);
  }

  // Build one bank panel.
  function renderBank(side) {
    const isBoatSide = state.boat === side;
    const mCount = side === 'L' ? state.m : TOTAL_M - state.m;
    const cCount = side === 'L' ? state.c : TOTAL_C - state.c;
    const safe = bankSafe(mCount, cCount);
    const bank = h('div', { class: `mc-bank${isBoatSide ? ' has-boat' : ''}${safe ? '' : ' unsafe'}` },
      h('div', { class: 'mc-bank-head' },
        h('span', {}, side === 'L' ? 'Starting bank' : 'Far bank'),
        isBoatSide ? h('span', { class: 'pill accent' }, 'Boat here') : null,
        !safe ? h('span', { class: 'pill bad' }, 'Unsafe!') : null,
      ),
    );
    const groups = h('div', { class: 'mc-groups' });
    [['m', 'Missionary', '🧑‍🦱', mCount], ['c', 'Cannibal', '🧟', cCount]].forEach(([type, label, glyph, count]) => {
      const group = h('div', { class: `mc-group ${type}` },
        h('div', { class: 'mc-group-label' }, `${label}s · ${count}`),
        h('div', { class: 'mc-figures' }),
      );
      const figs = group.querySelector('.mc-figures');
      const selectedHere = isBoatSide ? Math.min(count, sel[type]) : 0;
      for (let i = 0; i < count; i++) {
        const isSel = i < selectedHere;
        figs.append(h('button', {
          type: 'button',
          class: `mc-figure ${type}${isSel ? ' selected' : ''}`,
          disabled: finished || !isBoatSide,
          'aria-pressed': String(isSel),
          'aria-label': `${label} ${i + 1} on ${side === 'L' ? 'starting' : 'far'} bank${isSel ? ', in the boat party' : ''}`,
          onClick: () => {
            if (!isBoatSide || finished) return;
            if (i < sel[type]) {
              sel[type] = i;
              api.setStatus(`Boat party will be ${partyLabel(sel.m, sel.c) || 'empty'}.`, 'info');
            } else {
              const targetCount = i + 1;
              const nextTotal = selectedCount() - sel[type] + targetCount;
              if (nextTotal > 2) {
                api.setStatus('The boat holds at most two people.', 'warn');
                return;
              }
              sel[type] = targetCount;
              api.setStatus(`Boat party will be ${partyLabel(sel.m, sel.c)}.`, 'info');
            }
            render();
          },
        }, glyph));
      }
      if (count === 0) figs.append(h('span', { class: 'mc-none' }, 'none'));
      groups.append(group);
    });
    bank.append(groups);
    return bank;
  }

  function unsafeReason(next) {
    const checks = [
      { m: next.m, c: next.c, name: 'starting bank' },
      { m: TOTAL_M - next.m, c: TOTAL_C - next.c, name: 'far bank' },
    ];
    const bad = checks.find((x) => !bankSafe(x.m, x.c));
    return bad ? `The ${bad.name} would have ${bad.m} missionary${bad.m === 1 ? '' : 'ies'} and ${bad.c} cannibal${bad.c === 1 ? '' : 's'}.` : '';
  }

  function cross() {
    if (finished) return;
    if (selectedCount() === 0) {
      api.setStatus('Choose one or two people on the boat’s side to row across.', 'warn');
      return;
    }
    const { m: dm, c: dc } = sel;
    let next;
    if (state.boat === 'L') {
      next = { m: state.m - dm, c: state.c - dc, boat: 'R' };
    } else {
      next = { m: state.m + dm, c: state.c + dc, boat: 'L' };
    }
    if (!isSafeState(next)) {
      const reason = unsafeReason(next);
      api.fail('unsafe bank state');
      api.setStatus(`${reason} Cannibals must never outnumber missionaries on a bank with missionaries. The boat turns back.`, 'bad');
      return;
    }
    const dir = state.boat === 'L' ? '→' : '←';
    log.push(`${dir} ${partyLabel(dm, dc)}`);
    state = next;
    history.push({ ...state });
    moves += 1;
    sel = { m: 0, c: 0 };
    if (state.m === 0 && state.c === 0 && state.boat === 'R') {
      finished = true;
      render();
      api.win({
        moves,
        par: 11,
        detail: `Everyone is across after ${moves} crossing${moves === 1 ? '' : 's'}${moves <= 11 ? ' — the minimum.' : `; the minimum is 11 (you used ${moves}).`}`,
        optimal: moves <= 11,
      });
      return;
    }
    api.setStatus(`${partyLabel(dm, dc)} crossed ${dir}. ${moves} crossing${moves === 1 ? '' : 's'} so far.`, 'good');
    render();
  }

  function undo() {
    if (finished || history.length <= 1) return;
    history.pop();
    state = { ...history[history.length - 1] };
    log.pop();
    moves -= 1;
    sel = { m: 0, c: 0 };
    api.setStatus('Last crossing undone.', 'info');
    render();
  }

  function reset() {
    state = { m: 3, c: 3, boat: 'L' };
    history = [{ ...state }];
    sel = { m: 0, c: 0 };
    log = [];
    moves = 0;
    finished = false;
    api.setStatus('The boat is on the starting bank. Click missionaries or cannibals to form a party of one or two, then cross.', 'info');
    render();
  }

  function render() {
    clear(banks);
    banks.append(renderBank('L'), h('div', { class: 'mc-river' },
      h('div', { class: 'mc-boat' },
        h('span', { class: 'mc-boat-title' }, state.boat === 'L' ? 'Boat ◀' : 'Boat ▶'),
        h('span', { class: 'mc-boat-party' }, partyLabel(sel.m, sel.c) || 'empty'),
        h('span', { class: 'mc-boat-cap' }, `${selectedCount()}/2 aboard`),
      ),
      h('div', { class: 'mc-waves', 'aria-hidden': 'true' }, '≈ ≈ ≈'),
    ), renderBank('R'));

    clear(logHost);
    if (log.length) {
      logHost.append(h('div', { class: 'mc-log-title' }, `Crossing log · ${log.length}`),
        h('ol', {}, log.map((line) => h('li', {}, line))));
    }

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: cross }, `Cross ${state.boat === 'L' ? '→' : '←'}`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || history.length <= 1, onClick: undo }, 'Undo crossing'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset'),
    );
    stats();
  }

  root.append(banks, logHost, controls);
  render();
  api.setStatus('Choose one or two people on the boat’s side, then cross. Never leave missionaries outnumbered on either bank.', 'info');
  return () => {};
}
