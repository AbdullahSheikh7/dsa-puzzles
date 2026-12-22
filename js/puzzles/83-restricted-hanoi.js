import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 83,
  title: 'Restricted Tower of Hanoi',
  difficulty: 'Medium',
  strategies: ['Recursion', 'Decrease-and-conquer', 'Recurrence relations'],
  page: '52',
  source: { hint: '77', solution: '151' },
  par: '3ⁿ − 1 moves',
  tagline: 'The classic tower, with one extra rule: every move must touch the middle peg.',
  statement: 'There are n disks of different sizes on the left peg, largest at the bottom. Move the whole tower to the right peg, one disk at a time, never placing a larger disk on a smaller one — and every move must either place a disk on the middle peg or take a disk off it. No direct left-to-right moves. What is the minimum number of moves, and how do you achieve it for n = 1, 2, 3?',
  icon: '<path d="M5 27h22M8 27V7M24 27V7M16 27V7"/><rect x="4" y="22" width="8" height="4" rx="1"/><rect x="2" y="16" width="12" height="4" rx="1"/><rect x="10" y="10" width="12" height="4" rx="1"/>',
  hints: [
    'The puzzle can be solved by a recursive algorithm similar to the classic Tower of Hanoi, with the middle peg as the mandatory gateway.',
    'To move n disks from source to destination: recursively move the top n − 1 from source to destination, move the largest disk onto the middle, recursively move the n − 1 back from destination to source, move the largest off the middle to destination, then finish with one more recursive transfer. This gives M(n) = 3M(n − 1) + 2 with M(1) = 2.',
    'Solving the recurrence gives M(n) = 3ⁿ − 1: 2 moves for n = 1, 8 for n = 2, 26 for n = 3. For n = 2 the moves are L→M, M→R, L→M, R→M, M→L, M→R, L→M, M→R.',
  ],
  solution: {
    answer: 'The minimum is 3ⁿ − 1 moves: 2 for n = 1, 8 for n = 2, 26 for n = 3.',
    steps: [
      'If n = 1, move the single disk from left to middle, then from middle to right: 2 moves.',
      'For n > 1: (1) recursively transfer the top n − 1 disks from source to destination through the middle; (2) move the largest disk from source to middle; (3) recursively transfer the n − 1 disks from destination back to source through the middle; (4) move the largest disk from middle to destination; (5) recursively transfer the n − 1 disks from source to destination.',
      'For n = 2 this is L→M, M→R, L→M (largest), R→M, M→L, M→R (largest), L→M, M→R — eight moves.',
      'The recurrence is M(1) = 2 and M(n) = 3M(n − 1) + 2 for n > 1. Back-substitution gives M(n) = 3ⁿ − 1.',
    ],
    why: 'Every transfer must pass through the middle peg, so each time a substack crosses from one outer peg to the other it costs two trips through the middle. To move the bottom (largest) disk from left to right it must first go left→middle and later middle→right. Before the first of those moves, the n − 1 smaller disks have to be out of the way on the right; between the two large-disk moves they must travel back to the left; afterwards they must travel to the right again. That forces three independent (n − 1)-disk transfers, and each disk’s crossing is unavoidable. Thus M(n) ≥ 3M(n − 1) + 2, and the recursive construction attains equality. The characteristic recurrence solves to 3ⁿ − 1.',
  },
};

export const MIN_N = 1;
export const MAX_N = 3;
export const pegLabels = ['Left', 'Middle', 'Right'];

/** Minimum moves for n disks under the middle-peg rule. */
export const minRestrictedMoves = (n) => 3 ** n - 1;

/** Initial pegs, bottom-to-top: [n, n-1, ..., 1] on peg 0. */
export function initialPegs(n) {
  return [Array.from({ length: n }, (_, i) => n - i), [], []];
}

/** Check legality of moving the top disk of src to dst. Returns { ok, reason }. */
export function checkRestrictedMove(pegs, src, dst) {
  if (src === dst) return { ok: false, reason: 'Choose a different destination peg.' };
  if (src < 0 || src > 2 || dst < 0 || dst > 2) return { ok: false, reason: 'Unknown peg.' };
  if (pegs[src].length === 0) return { ok: false, reason: `${pegLabels[src]} peg is empty.` };
  if (src !== 1 && dst !== 1) {
    return { ok: false, reason: 'Every move must touch the middle peg — no direct left-to-right move.' };
  }
  const disk = pegs[src][pegs[src].length - 1];
  const top = pegs[dst][pegs[dst].length - 1];
  if (top != null && disk > top) return { ok: false, reason: `Disk ${disk} is larger than disk ${top}; a larger disk cannot go on a smaller one.` };
  return { ok: true, disk };
}

export function applyRestrictedMove(pegs, src, dst) {
  const check = checkRestrictedMove(pegs, src, dst);
  if (!check.ok) return null;
  const next = pegs.map((p) => p.slice());
  next[dst].push(next[src].pop());
  return next;
}

/** Recursive solution sequence as [from, to] pairs (for tests and demonstrations). */
export function restrictedSolution(n, from = 0, to = 2) {
  if (n === 1) return [[from, 1], [1, to]];
  return [
    ...restrictedSolution(n - 1, from, to),
    [from, 1],
    ...restrictedSolution(n - 1, to, from),
    [1, to],
    ...restrictedSolution(n - 1, from, to),
  ];
}

export function isSolvedRestricted(pegs, n) {
  return pegs[0].length === 0 && pegs[1].length === 0 && pegs[2].length === n;
}

export function mount(root, api) {
  let n = 2;
  let pegs = initialPegs(n);
  let selected = null;
  let moves = 0;
  let finished = false;
  let history = []; // snapshots { pegs, moves }

  const sizeBar = h('div', { class: 'hanoi-sizes' });
  const boardHost = h('div', { class: 'hanoi-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    n = size;
    pegs = initialPegs(n);
    selected = null;
    moves = 0;
    finished = false;
    history = [];
    api.setStatus(`n = ${n}. Move the whole tower from the left peg to the right peg. Every move must touch the middle peg. Minimum: ${minRestrictedMoves(n)} moves.`, 'info');
    render();
  }

  function stats() {
    const done = pegs[2].length;
    api.setStats([
      { label: 'Disks', value: n },
      { label: 'Moves', value: `${moves}/${minRestrictedMoves(n)}`, tone: moves > minRestrictedMoves(n) ? 'warn' : '' },
      { label: 'On right peg', value: `${done}/${n}` },
    ]);
  }

  function clickPeg(i) {
    if (finished) return;
    if (selected == null) {
      if (pegs[i].length === 0) {
        api.setStatus(`${pegLabels[i]} peg is empty — nothing to lift.`, 'warn');
        return;
      }
      selected = i;
      api.setStatus(`Lifted disk ${pegs[i][pegs[i].length - 1]} from the ${pegLabels[i].toLowerCase()} peg. Choose a destination (it must touch the middle peg).`, 'info');
      render();
      return;
    }
    if (selected === i) {
      selected = null;
      api.setStatus('Disk put back. Choose a peg.', 'info');
      render();
      return;
    }
    const check = checkRestrictedMove(pegs, selected, i);
    if (!check.ok) {
      api.setStatus(check.reason, 'warn');
      return;
    }
    history.push({ pegs: pegs.map((p) => p.slice()), moves });
    pegs = applyRestrictedMove(pegs, selected, i);
    moves += 1;
    const moved = check.disk;
    const from = selected;
    selected = null;
    if (isSolvedRestricted(pegs, n)) {
      finished = true;
      const par = minRestrictedMoves(n);
      render();
      api.win({
        moves,
        par,
        detail: `All ${n} disk${n === 1 ? '' : 's'} reached the right peg in ${moves} move${moves === 1 ? '' : 's'}${moves === par ? ` — the minimum 3^${n} − 1.` : `; the minimum is ${par}.`}`,
        optimal: moves === par,
      });
      return;
    }
    api.setStatus(`Moved disk ${moved}: ${pegLabels[from]} → ${pegLabels[i]}. ${moves} move${moves === 1 ? '' : 's'} so far.`, 'good');
    render();
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    pegs = snap.pegs;
    moves = snap.moves;
    selected = null;
    api.setStatus('Last move undone.', 'info');
    render();
  }

  function diskColor(disk) {
    const palette = ['var(--accent)', 'var(--gold)', 'var(--teal)', 'var(--ink-2)'];
    return palette[(disk - 1) % palette.length];
  }

  function render() {
    clear(sizeBar);
    for (let k = MIN_N; k <= MAX_N; k++) {
      sizeBar.append(h('button', {
        type: 'button', class: `chip-btn${k === n ? ' selected' : ''}`, 'aria-pressed': String(k === n),
        disabled: finished,
        onClick: () => reset(k),
      }, `n = ${k} · min ${minRestrictedMoves(k)}`));
    }

    clear(boardHost);
    const W = 560, H = 330;
    const svg = svgBoard(`0 0 ${W} ${H}`, { role: 'group', 'aria-label': `Tower of Hanoi with ${n} disks on three pegs` });
    const pegX = [100, 280, 460];
    const baseY = 282;
    const colors = { 1: 'var(--accent)', 2: 'var(--gold)', 3: 'var(--teal)', 4: 'var(--ink-2)' };
    for (let i = 0; i < 3; i++) {
      const x = pegX[i];
      const g = s('g', { class: `cx hanoi-peg${selected === i ? ' selected' : ''}`, role: 'button', tabindex: '0', 'aria-label': `${pegLabels[i]} peg with ${pegs[i].length} disk${pegs[i].length === 1 ? '' : 's'}` });
      g.append(
        s('rect', { x: x - 72, y: 58, width: 144, height: 230, rx: 14, fill: selected === i ? 'var(--accent-soft)' : 'transparent', stroke: selected === i ? 'var(--accent)' : 'transparent', 'stroke-width': 2, 'stroke-dasharray': selected === i ? '6 5' : undefined }),
        s('rect', { x: x - 70, y: baseY, width: 140, height: 14, rx: 6, fill: 'var(--ink)' }),
        s('rect', { x: x - 8, y: 74, width: 16, height: baseY - 74, rx: 7, fill: 'var(--ink-3)' }),
      );
      pegs[i].forEach((disk, idx) => {
        const width = 46 + disk * 26;
        const y = baseY - 16 - (idx + 1) * 26;
        const isTop = !finished && selected === i && idx === pegs[i].length - 1;
        g.append(
          s('rect', { x: x - width / 2, y, width, height: 23, rx: 9, fill: colors[disk] || 'var(--ink-2)', stroke: isTop ? 'var(--ink)' : 'rgba(0,0,0,.18)', 'stroke-width': isTop ? 2.5 : 1 }),
          s('text', { x, y: y + 16, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff' }, String(disk)),
        );
      });
      g.append(s('text', { x, y: 322, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: 'var(--ink-3)' }, pegLabels[i].toUpperCase()));
      press(g, () => clickPeg(i), `${pegLabels[i]} peg`);
      svg.append(g);
    }
    boardHost.append(svg);

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo move'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Reset tower'),
    );
    note.textContent = finished
      ? `Solved in ${moves} moves. Minimum for n = ${n}: ${minRestrictedMoves(n)} (3^${n} − 1).`
      : 'Click a peg to pick up its top disk, then click another peg. Left ↔ right moves are forbidden — always route through the middle.';
    stats();
  }

  root.append(sizeBar, boardHost, note, controls);
  reset(2);
  return () => {};
}
