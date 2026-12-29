import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 69,
  title: 'Chips on Sectors',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Parity', 'Constructive algorithm'],
  page: '48',
  source: { hint: '76', solution: '138' },
  par: 'n odd or 4 | n',
  tagline: 'For even n, two chip-steps preserve the parity of the sum of sector numbers.',
  statement: 'A circle is divided into n > 1 sectors, with one chip on each. A move takes two chips and moves each to a neighbouring sector (clockwise or counter-clockwise, independently). For which n can all chips be collected on one sector?',
  icon: '<circle cx="16" cy="16" r="12"/><path d="M16 4v24M4 16h24M7.5 7.5l17 17M24.5 7.5l-17 17" opacity=".45"/><circle cx="16" cy="5.5" r="2.2" fill="currentColor"/><circle cx="26" cy="21" r="2.2" fill="currentColor"/>',
  hints: [
    'Number the sectors 1 to n in a circle and add up the numbers of the sectors currently occupied, counting multiplicity. Think parity.',
    'Moving one chip to a neighbour changes that sum’s parity; moving two chips preserves it. If n is even and all chips finish on sector j, the final sum nj is even, so the initial sum n(n + 1)/2 must be even — which requires n to be a multiple of 4.',
    'If n is odd, pair chips symmetric about the middle sector (1 with n, 2 with n − 1, …) and walk each pair inward. If 4 | n, first move odd-numbered chips clockwise onto their even neighbours in pairs, then march pairs of chips around to sector n. Both give a collection algorithm.',
  ],
  solution: {
    answer: 'The chips can all be collected exactly when n is odd or n is a multiple of 4.',
    steps: [
      'Necessity for even n: let S be the sum of the occupied sector numbers, counting a chip each time. Initially S = 1 + 2 + … + n = n(n + 1)/2. Each single chip moved to a neighbour changes its sector number by ±1, flipping the parity of S. Moving two chips flips parity twice, so S mod 2 is invariant.',
      'If all n chips are collected on sector j, the final sum is n·j, which is even when n is even. Thus the initial sum must be even. n(n + 1)/2 even with n even forces n divisible by 4 (since n + 1 is odd).',
      'Sufficiency for odd n: let j = (n + 1)/2 be the middle sector. Pair sectors i and n + 1 − i, which are equidistant from j. Move the two chips of each pair one step toward j at a time until they reach it. All chips end at j.',
      'Sufficiency when n = 4k: pair the odd sectors with their clockwise even neighbours and move both chips of each pair (1→2, 3→4, …) to create pairs on even sectors. Then walk the pairs around the circle to sector n.',
      'Therefore the solvable n are precisely the odd integers and the multiples of 4.',
    ],
    why: 'The parity of the weighted sector sum is the invariant that rules out n ≡ 2 (mod 4). The constructions show no other obstruction: when n is odd there is a natural middle sector to pair around, and when n is divisible by 4 the parity condition is satisfied and pairs can be marched around the ring.',
  },
};

export function chipsSolvable(n) {
  return n > 1 && (n % 2 === 1 || n % 4 === 0);
}

export function initialChips(n) {
  return new Array(n).fill(1);
}

export function weightedSectorSum(counts) {
  return counts.reduce((sum, count, i) => sum + count * (i + 1), 0);
}

export function neighbor(index, dir, n) {
  return (index + dir + n) % n;
}

export function moveChipPair(counts, a, b, dirA, dirB) {
  const n = counts.length;
  if (a === b && counts[a] < 2) return { ok: false, reason: 'That sector needs two chips to move a pair from it.' };
  const next = counts.slice();
  if (a === b) next[a] -= 2;
  else {
    if (next[a] < 1 || next[b] < 1) return { ok: false, reason: 'Every selected sector needs a chip.' };
    next[a] -= 1;
    next[b] -= 1;
  }
  next[neighbor(a, dirA, n)] += 1;
  next[neighbor(b, dirB, n)] += 1;
  return { ok: true, counts: next };
}

export function isChipsCollected(counts) {
  return counts.some((c) => c === counts.length);
}

export function mount(root, api) {
  let n = 4;
  let counts = initialChips(n);
  let selected = [];
  let moves = 0;
  let finished = false;
  let feedback = '';

  const sizeHost = h('div', { class: 'chips-sizes' });
  const boardHost = h('div', { class: 'chips-ring' });
  const readout = h('div', { class: 'chips-readout' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function setN(size) {
    if (finished) return;
    n = size;
    counts = initialChips(n);
    selected = [];
    moves = 0;
    feedback = '';
    api.setStatus(`n = ${n}. Click two chips (a sector with a pair can be clicked twice), then choose how they move.`, 'info');
    render();
  }

  function clickSector(i) {
    if (finished) return;
    const already = selected.filter((x) => x === i).length;
    if (already) {
      const at = selected.lastIndexOf(i);
      selected.splice(at, 1);
    } else if (selected.length < 2 && counts[i] > already) {
      selected.push(i);
    } else if (counts[i] === 0) {
      api.setStatus(`Sector ${i + 1} has no chips.`, 'warn');
      return;
    }
    render();
  }

  function move(dirA, dirB) {
    if (finished) return;
    if (selected.length !== 2) {
      api.setStatus('Select exactly two chips first.', 'warn');
      return;
    }
    const res = moveChipPair(counts, selected[0], selected[1], dirA, dirB);
    if (!res.ok) {
      api.setStatus(res.reason, 'warn');
      return;
    }
    counts = res.counts;
    moves += 1;
    selected = [];
    if (isChipsCollected(counts)) {
      const sector = counts.findIndex((c) => c === n) + 1;
      finished = true;
      render();
      api.win({ moves, par: 'collect', detail: `All ${n} chips collected on sector ${sector} in ${moves} move${moves === 1 ? '' : 's'}. Solvability is exactly n odd or 4 | n.` });
      return;
    }
    feedback = `Weighted sector sum S = ${weightedSectorSum(counts)} (parity ${weightedSectorSum(counts) % 2 === 0 ? 'even' : 'odd'}).`;
    api.setStatus(feedback, 'info');
    render();
  }

  function declareImpossible() {
    if (finished) return;
    if (!chipsSolvable(n)) {
      finished = true;
      render();
      api.win({ moves, par: 0, detail: `Correct: n = ${n} is even but not divisible by 4. The weighted sum starts at ${weightedSectorSum(counts)} (before moves: n(n+1)/2) with the wrong parity for any single-sector finish.` });
    } else {
      api.fail('wrongly declared impossible');
      api.setStatus(`n = ${n} is solvable: it is ${n % 2 === 1 ? 'odd' : 'a multiple of 4'}.`, 'bad');
      render();
    }
  }

  function render() {
    clear(sizeHost);
    [4, 5, 6, 7, 8, 9, 10].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished, onClick: () => setN(size),
    }, String(size))));
    clear(boardHost);
    for (let i = 0; i < n; i++) {
      const angle = (-90 + (360 / n) * i + 360) % 360;
      const selCount = selected.filter((x) => x === i).length;
      boardHost.append(h('button', {
        type: 'button',
        class: `chip-sector${selCount ? ' selected' : ''}${counts[i] === 0 ? ' empty' : ''}`,
        style: { '--angle': `${angle}deg` },
        disabled: finished,
        'aria-label': `Sector ${i + 1}: ${counts[i]} chip${counts[i] === 1 ? '' : 's'}${selCount ? `, ${selCount} selected` : ''}`,
        onClick: () => clickSector(i),
      }, h('span', { class: 'chip-sector-num' }, String(i + 1)), h('span', { class: 'chip-stack' },
        Array.from({ length: Math.min(counts[i], 4) }, (_, k) => h('i', { class: `chip-token${k < selCount ? ' selected' : ''}` })),
        counts[i] > 4 ? h('b', {}, `+${counts[i] - 4}`) : null,
      )));
    }
    clear(readout);
    readout.append(
      h('span', { class: 'pill' }, `Selected: ${selected.length}/2 ${selected.length ? `(sectors ${selected.map((x) => x + 1).join(', ')})` : ''}`),
      h('span', { class: 'pill accent' }, `S = ${weightedSectorSum(counts)}`),
      h('span', { class: 'pill' }, `Moves: ${moves}`),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || selected.length !== 2, onClick: () => move(1, 1) }, 'Both clockwise ↻'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished || selected.length !== 2, onClick: () => move(-1, -1) }, 'Both counter-clockwise ↺'),
      h('button', { type: 'button', class: 'btn', disabled: finished || selected.length !== 2, onClick: () => move(1, -1) }, 'Opposite directions ↔'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: declareImpossible }, `No solution for n = ${n}`),
    );
    note.textContent = feedback || 'Moving two chips changes the weighted sum by an even amount, so its parity is preserved for even n.';
    api.setStats([
      { label: 'n', value: n },
      { label: 'Moves', value: moves },
      { label: 'Solvable?', value: chipsSolvable(n) ? 'yes' : 'no' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Circle of sectors'), h('strong', {}, 'Move two chips one step at a time')),
    sizeHost, boardHost, readout, controls, note,
  );
  render();
  return () => {};
}
