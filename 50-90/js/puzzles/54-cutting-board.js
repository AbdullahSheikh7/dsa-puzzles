import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 54,
  title: 'Cutting a Rectangular Board',
  difficulty: 'Medium',
  strategies: ['Decrease-by-half', 'Lower bounds', 'Transform-and-conquer'],
  page: '45',
  source: { hint: '75', solution: '125' },
  par: '⌈log₂ m⌉ + ⌈log₂ n⌉ cuts',
  tagline: 'Stack equal-height pieces, halve them together: cuts add up across the whole stack.',
  statement: 'An m × n rectangular board is drawn on graph paper. Cut it into mn unit squares with straight cuts along grid lines. Several pieces may be stacked and cut together, and that counts as one cut. Find an algorithm using the minimum number of cuts.',
  icon: '<rect x="5" y="8" width="22" height="16"/><path d="M5 16h22M14 8v16M20 8v16"/>',
  hints: [
    'Solve the one-dimensional version first: cutting a stick into unit pieces with stacking.',
    'In one dimension, a cut at offset k splits every piece longer than k at k in a single operation if the pieces are aligned and stacked. Repeatedly cutting near the middle turns all widths to 1 in ⌈log₂ n⌉ cuts.',
    'First cut all pieces vertically: 5 → 2 + 3, then 1 + 1 and 1 + 2, then 1 + 1 gives widths 1 in ⌈log₂ 5⌉ = 3 cuts. Then do the same horizontally for height 6 in ⌈log₂ 6⌉ = 3 cuts. Total: ⌈log₂ m⌉ + ⌈log₂ n⌉.',
  ],
  solution: {
    answer: 'The minimum is ⌈log₂ m⌉ + ⌈log₂ n⌉ cuts. For 6 × 5 that is 3 + 3 = 6 cuts.',
    steps: [
      'Think first of one dimension with stackable pieces. In one cut you may align all pieces of a stack and cut every piece longer than k at distance k from the aligned end, splitting each such piece into lengths k and len − k.',
      'Repeatedly choosing offsets near half the current maximum length ensures that after j cuts every piece has length at most ⌈n/2ʲ⌉. Reaching length 1 needs ⌈log₂ n⌉ vertical cuts.',
      'Once every piece is one unit wide, apply the same halving process horizontally to their heights. This needs ⌈log₂ m⌉ cuts.',
      'Total cuts: ⌈log₂ n⌉ + ⌈log₂ m⌉.',
      'Necessity: after k cuts along one direction, a single cut can at most double the number of pieces into which any original strip is divided, so covering width n needs at least ⌈log₂ n⌉ cuts in that direction; independently height m needs at least ⌈log₂ m⌉. A cut is vertical or horizontal, never both, so the two lower bounds add.',
    ],
    why: 'With stacking, one cut acts on every piece in the aligned pile, so each cut doubles the resolution in that dimension. That is decrease-by-half in two independent dimensions; the two counts add because every straight cut works in exactly one direction.',
  },
};

export function minCuts(m, n) {
  return Math.ceil(Math.log2(m)) + Math.ceil(Math.log2(n));
}

export function halvingSplit(size) {
  const a = Math.floor(size / 2);
  return [a, size - a];
}

export function initialCutState(m, n) {
  return new Map([[`${n},${m}`, 1]]); // key "w,h" (width first)
}

export function pieceTotal(state) {
  let total = 0;
  for (const count of state.values()) total += count;
  return total;
}

export function maxDimension(state, dir) {
  let max = 1;
  for (const key of state.keys()) {
    const [w, h] = key.split(',').map(Number);
    max = Math.max(max, dir === 'V' ? w : h);
  }
  return max;
}

/**
 * One straight cut in direction V (vertical, splitting widths) or H (horizontal, splitting heights)
 * at offset k. Every piece larger than k in that dimension is split at k in the same cut;
 * pieces no larger than k pass through untouched.
 */
export function cutBoard(state, dir, k) {
  if (!Number.isInteger(k) || k < 1) return { ok: false, reason: 'The cut offset must be at least 1.' };
  let changed = false;
  const next = new Map();
  const add = (key, count) => next.set(key, (next.get(key) || 0) + count);
  for (const [key, count] of state.entries()) {
    const [w, h] = key.split(',').map(Number);
    if (dir === 'V' && w > k) {
      changed = true;
      add(`${k},${h}`, count);
      add(`${w - k},${h}`, count);
    } else if (dir === 'H' && h > k) {
      changed = true;
      add(`${w},${k}`, count);
      add(`${w},${h - k}`, count);
    } else {
      add(key, count);
    }
  }
  if (!changed) return { ok: false, reason: 'No piece in the pile is larger than that offset in this direction.' };
  return { ok: true, state: next };
}

export function isUnitBoard(state) {
  return state.size === 1 && (state.get('1,1') || 0) > 0;
}

/** Greedy halving construction: returns offset choices for each cut and the final state. */
export function solveCuts(m, n) {
  let state = initialCutState(m, n);
  const cuts = [];
  while (!isUnitBoard(state)) {
    let dir = null;
    if (maxDimension(state, 'V') > 1) dir = 'V';
    else if (maxDimension(state, 'H') > 1) dir = 'H';
    else break;
    const max = maxDimension(state, dir);
    const k = Math.floor(max / 2);
    const res = cutBoard(state, dir, k);
    if (!res.ok) break;
    state = res.state;
    cuts.push({ dir, k });
  }
  return { cuts, state, count: cuts.length };
}

export function mount(root, api) {
  const M = 6, N = 5;
  let state = initialCutState(M, N);
  let moves = 0;
  let history = [];
  let lastCut = '';
  let finished = false;

  const inventory = h('div', { class: 'cut-inventory' });
  const statusHost = h('div', { class: 'cut-status' });
  const toolsHost = h('div', { class: 'cut-tools' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset() {
    state = initialCutState(M, N);
    moves = 0;
    history = [];
    lastCut = '';
    finished = false;
    api.setStatus(`Board ${N} × ${M}. Choose a vertical or horizontal cut offset; all stacked pieces larger than that offset are split in one cut.`, 'info');
    render();
  }

  function doCut(dir, k) {
    if (finished) return;
    const res = cutBoard(state, dir, k);
    if (!res.ok) {
      api.setStatus(res.reason, 'warn');
      return;
    }
    history.push({ state: new Map(state), moves });
    state = res.state;
    moves += 1;
    lastCut = `${dir === 'V' ? 'vertical' : 'horizontal'} cut at ${k}`;
    if (isUnitBoard(state)) {
      finished = true;
      const par = minCuts(M, N);
      render();
      api.win({
        moves,
        par,
        optimal: moves <= par,
        detail: `Board ${N} × ${M} reduced to ${M * N} unit squares in ${moves} cuts. The lower bound is ⌈log₂ ${M}⌉ + ⌈log₂ ${N}⌉ = ${minCuts(M, N)}.`,
      });
      return;
    }
    api.setStatus(`${lastCut}. Pieces: ${pieceTotal(state)}; widths remaining: ${maxDimension(state, 'V')}, heights remaining: ${maxDimension(state, 'H')}.`, 'info');
    render();
  }

  function render() {
    clear(inventory);
    const keys = [...state.keys()].sort((a, b) => {
      const [aw, ah] = a.split(',').map(Number), [bw, bh] = b.split(',').map(Number);
      return (bw * bh) - (aw * ah) || bw - aw || bh - ah;
    });
    keys.forEach((key) => {
      const [pw, ph] = key.split(',').map(Number);
      const count = state.get(key);
      const unit = pw === 1 && ph === 1;
      inventory.append(h('div', { class: `cut-piece${unit ? ' unit' : ''}` },
        h('span', { class: 'cut-piece-shape', style: { '--w': pw, '--h': ph } }),
        h('span', { class: 'cut-piece-label' }, `${pw} × ${ph}`, h('small', {}, `× ${count}`)),
      ));
    });

    clear(statusHost);
    statusHost.append(
      h('span', { class: 'pill accent' }, `Pieces: ${pieceTotal(state)} / ${M * N}`),
      h('span', { class: 'pill' }, `Cuts: ${moves} / ${minCuts(M, N)}`),
      h('span', { class: 'pill' }, `Max width ${maxDimension(state, 'V')} · height ${maxDimension(state, 'H')}`),
      lastCut ? h('span', { class: 'pill' }, `Last: ${lastCut}`) : '',
    );

    clear(toolsHost);
    const maxW = maxDimension(state, 'V');
    const maxH = maxDimension(state, 'H');
    const verticalRow = h('div', { class: 'cut-tool-row' }, h('span', { class: 'cut-tool-label' }, 'Vertical cut at offset:'));
    for (let k = 1; k < maxW; k++) {
      verticalRow.append(h('button', {
        type: 'button', class: 'btn small ghost', disabled: finished,
        title: `Split every piece wider than ${k} at distance ${k}`,
        onClick: () => doCut('V', k),
      }, `w → ${k} | rest`));
    }
    if (maxW <= 1) verticalRow.append(h('span', { class: 'pill' }, 'all widths are 1'));
    const horizontalRow = h('div', { class: 'cut-tool-row' }, h('span', { class: 'cut-tool-label' }, 'Horizontal cut at offset:'));
    for (let k = 1; k < maxH; k++) {
      horizontalRow.append(h('button', {
        type: 'button', class: 'btn small ghost', disabled: finished,
        title: `Split every piece taller than ${k} at distance ${k}`,
        onClick: () => doCut('H', k),
      }, `h → ${k} | rest`));
    }
    if (maxH <= 1) horizontalRow.append(h('span', { class: 'pill' }, 'all heights are 1'));
    toolsHost.append(verticalRow, horizontalRow);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        const snap = history.pop();
        state = snap.state; moves = snap.moves; lastCut = ''; render();
      } }, 'Undo cut'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset board'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: () => {
        const sol = solveCuts(M, N);
        history.push({ state: new Map(state), moves });
        state = sol.state;
        moves += sol.count;
        lastCut = 'greedy halving plan';
        finished = true;
        render();
        api.win({
          moves,
          par: minCuts(M, N),
          optimal: moves === minCuts(M, N),
          detail: `Applied ${sol.count} halving cuts; total ${moves}. The optimum is ⌈log₂ ${M}⌉ + ⌈log₂ ${N}⌉ = ${minCuts(M, N)}.`,
        });
      } }, 'Apply halving plan'),
    );

    note.textContent = finished
      ? `All ${M * N} unit squares cut free in ${moves} cuts (minimum ${minCuts(M, N)}).`
      : 'A cut at offset k splits every piece whose width (or height) exceeds k at distance k from one aligned edge, and counts as one cut. Halving offsets are ⌊max/2⌋.';
    api.setStats([
      { label: 'Pieces', value: `${pieceTotal(state)} / ${M * N}` },
      { label: 'Cuts', value: `${moves} / ${minCuts(M, N)}` },
      { label: 'Target', value: minCuts(M, N) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, '6 × 5 cutting stack'), h('strong', {}, 'Halve widths, then halve heights')),
    inventory, statusHost, toolsHost, controls, note,
  );
  reset();
  return () => {};
}
