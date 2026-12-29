import { h, clear } from '../engine/dom.js';

/** Shared infinite-grid editor for Marking Cells I (#71) and II (#72). */

export const keyOf = (r, c) => `${r},${c}`;
export const parseKey = (key) => key.split(',').map(Number);

export function neighborCells(r, c) {
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
}

export function neighborCounts(cells) {
  const set = cells instanceof Set ? cells : new Set(cells);
  const counts = new Map();
  for (const key of set) {
    const [r, c] = parseKey(key);
    counts.set(key, neighborCells(r, c).filter(([nr, nc]) => set.has(keyOf(nr, nc))).length);
  }
  return counts;
}

export function isContiguous(cells) {
  const set = cells instanceof Set ? cells : new Set(cells);
  if (!set.size) return false;
  const first = set.values().next().value;
  const seen = new Set([first]);
  const queue = [first];
  while (queue.length) {
    const [r, c] = parseKey(queue.shift());
    for (const [nr, nc] of neighborCells(r, c)) {
      const k = keyOf(nr, nc);
      if (set.has(k) && !seen.has(k)) { seen.add(k); queue.push(k); }
    }
  }
  return seen.size === set.size;
}

/** mode 'even' = every marked cell has a positive even number of marked neighbours; 'odd' = odd. */
export function validMarkingRegion(cells, mode) {
  const set = cells instanceof Set ? cells : new Set(cells);
  if (!set.size || !isContiguous(set)) return false;
  const counts = neighborCounts(set);
  for (const n of counts.values()) {
    if (mode === 'even' && !(n > 0 && n % 2 === 0)) return false;
    if (mode === 'odd' && n % 2 !== 1) return false;
  }
  return true;
}

export function markingSolvable(n, mode) {
  if (mode === 'even') return n === 4 || (n > 6 && n !== 9);
  return n >= 2 && n % 2 === 0;
}

export function mountMarking(root, api, mode) {
  const BOARD = 8;
  const sizes = mode === 'even' ? [4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7, 8];
  let n = mode === 'even' ? 8 : 4;
  let marked = new Set();
  let checks = 0;
  let finished = false;
  let feedback = '';

  const sizeHost = h('div', { class: 'marking-sizes' });
  const boardHost = h('div', { class: 'marking-board' });
  const controls = h('div', { class: 'controls' });
  const readout = h('div', { class: 'marking-readout' });
  const note = h('p', { class: 'note' });

  function setN(size) {
    if (finished) return;
    n = size;
    marked = new Set();
    feedback = '';
    api.setStatus(`n = ${n}. Mark exactly ${n} cells. Every marked cell must have ${mode === 'even' ? 'a positive even' : 'an odd'} number of orthogonally adjacent marked cells.`, 'info');
    render();
  }

  function toggle(key) {
    if (finished) return;
    const next = new Set(marked);
    if (next.has(key)) next.delete(key);
    else if (next.size < n) next.add(key);
    else {
      api.setStatus(`You already marked ${n} cells. Unmark one before adding another.`, 'warn');
      return;
    }
    marked = next;
    render();
  }

  function check() {
    if (finished) return;
    if (marked.size !== n) {
      api.setStatus(`Mark exactly n = ${n} cells first (currently ${marked.size}).`, 'warn');
      return;
    }
    checks += 1;
    if (validMarkingRegion(marked, mode)) {
      finished = true;
      render();
      api.win({ moves: checks, par: 1, detail: `Valid region of ${n} cells: contiguous, and every marked cell has ${mode === 'even' ? 'a positive even' : 'an odd'} number of marked neighbours.` });
    } else {
      api.fail('invalid marked region');
      const reason = !isContiguous(marked)
        ? 'The marked cells are not one contiguous region.'
        : `Some marked cell has the wrong neighbour parity (${mode === 'even' ? 'needs 2 or 4' : 'needs 1 or 3'}).`;
      api.setStatus(reason, 'bad');
      render();
    }
  }

  function declareImpossible() {
    if (finished) return;
    if (!markingSolvable(n, mode)) {
      finished = true;
      render();
      api.win({ moves: checks, par: 0, detail: `Correct: n = ${n} is impossible for the ${mode}-neighbour version. ${mode === 'even' ? 'The impossible sizes are 1, 2, 3, 5, 6 and 9.' : 'An odd number of cells, each of odd degree, would count shared edges an odd number of times.'}` });
    } else {
      api.fail('wrongly declared impossible');
      api.setStatus(`n = ${n} is possible for the ${mode}-neighbour version. Try a compact loop or block for even mode, or an incremental chain for odd mode.`, 'bad');
      render();
    }
  }

  function render() {
    clear(sizeHost);
    sizes.forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished, onClick: () => setN(size),
    }, String(size))));
    const counts = neighborCounts(marked);
    clear(boardHost);
    boardHost.style.setProperty('--n', String(BOARD));
    for (let r = 0; r < BOARD; r++) {
      for (let c = 0; c < BOARD; c++) {
        const key = keyOf(r, c);
        const on = marked.has(key);
        const cnt = counts.get(key) ?? 0;
        const good = !on || (mode === 'even' ? cnt > 0 && cnt % 2 === 0 : cnt % 2 === 1);
        boardHost.append(h('button', {
          type: 'button',
          class: `marking-cell${on ? ' marked' : ''}${on && !good ? ' bad' : ''}${on && good ? ' good' : ''}`,
          disabled: finished,
          'aria-label': `Row ${r + 1}, column ${c + 1}${on ? `, marked, ${cnt} marked neighbour${cnt === 1 ? '' : 's'}` : ', unmarked'}`,
          onClick: () => toggle(key),
        }, on ? h('span', {}, mode === 'odd' ? String(cnt % 2) : String(cnt)) : null));
      }
    }
    const ones = [...counts.values()].filter((c) => (mode === 'even' ? c > 0 && c % 2 === 0 : c % 2 === 1)).length;
    clear(readout);
    readout.append(
      h('span', { class: 'pill' }, `Marked: ${marked.size} / ${n}`),
      h('span', { class: 'pill' }, `Good cells: ${ones} / ${marked.size || 0}`),
      h('span', { class: 'pill' }, `Contiguous: ${marked.size ? (isContiguous(marked) ? 'yes' : 'no') : '—'}`),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check region'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || marked.size === 0, onClick: () => { marked = new Set(); render(); } }, 'Clear cells'),
      h('button', { type: 'button', class: 'btn', disabled: finished, onClick: declareImpossible }, `No solution for n = ${n}`),
    );
    note.textContent = feedback || `Marked cells show their current neighbour count. ${mode === 'even' ? 'Even mode needs 2 or 4 neighbours; solutions exist for n = 4 and every n > 6 except 9.' : 'Odd mode needs 1 or 3 neighbours; exactly the even n are possible.'}`;
    api.setStats([
      { label: 'n', value: n },
      { label: 'Marked', value: `${marked.size} / ${n}` },
      { label: 'Checks', value: checks },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, mode === 'even' ? 'Marking Cells I · positive even neighbours' : 'Marking Cells II · odd neighbours'), h('strong', {}, 'Paint a contiguous region on the grid')),
    sizeHost, boardHost, readout, controls, note,
  );
  render();
  return () => {};
}
