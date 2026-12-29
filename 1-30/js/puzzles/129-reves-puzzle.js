import { h, clear, s, svgBoard, press } from '../engine/dom.js';

export const meta = {
  id: 129,
  title: 'Reve’s Puzzle',
  difficulty: 'Harder',
  strategies: ['Divide-and-conquer', 'Recurrence relations', 'Frame–Stewart algorithm'],
  page: '64',
  source: { hint: '80', solution: '207' },
  par: '33 moves',
  tagline: 'Hanoi with a fourth peg — and eight disks that must cross in exactly 33 moves.',
  statement: 'Eight disks of different sizes sit on the first of four pegs, largest at the bottom. Transfer the whole tower to the rightmost peg, one disk at a time, never placing a larger disk on top of a smaller one. Unlike the classic three-peg Tower of Hanoi, you now have a spare fourth peg. Find a 33-move solution.',
  icon: '<path d="M4 27h24M7 27V8M15 27V8M23 27V8M29 27V8"/><rect x="3" y="22" width="10" height="4" rx="1"/><rect x="8" y="17" width="10" height="4" rx="1"/><rect x="13" y="12" width="10" height="4" rx="1"/>',
  hints: [
    'Use the same recursive idea as the Tower of Hanoi: move a group of the smallest disks out of the way with all four pegs, move the remaining larger disks with the classic three-peg algorithm, then bring the small group over.',
    'If k is the number of smallest disks you move first, the total is 2·R(k) + (2^(n−k) − 1), where R(k) is the optimal four-peg cost for k disks and the middle term is the three-peg cost for the other n − k disks. Choose 1 ≤ k < n to minimize it.',
    'Compute the recurrence from R(1) = 1 and R(2) = 3: R(3)=5, R(4)=9, R(5)=13, R(6)=17, R(7)=25, R(8)=33. For eight disks an optimal split is k = 4 or k = 5 (each gives 2·R(4) + 2⁴ − 1 = 33). The book notes that taking k = n/2 works for n = 8.',
  ],
  solution: {
    answer: 'Reve’s puzzle can be solved in exactly 33 moves, and 33 is optimal for eight disks on four pegs.',
    steps: [
      'Let R(n) be the number of moves used by the Frame–Stewart recursive algorithm for n disks on four pegs. Trivially R(1) = 1 and R(2) = 3.',
      'For n > 2 choose a split parameter k with 1 ≤ k < n. (1) Transfer the k smallest disks to an intermediate peg using all four pegs: R(k) moves. (2) Transfer the remaining n − k disks to the destination peg using the classic three-peg algorithm: 2^(n−k) − 1 moves. (3) Transfer the k small disks onto the destination using four pegs: R(k) moves.',
      'This gives the recurrence R(n) = min over 1 ≤ k < n of [2R(k) + 2^(n−k) − 1]. Evaluating upward gives R(1)=1, R(2)=3, R(3)=5, R(4)=9, R(5)=13, R(6)=17, R(7)=25 and R(8)=33.',
      'For n = 8 the minimizing splits are k = 4 and k = 5; the book notes that for eight disks one may always take k = n/2. With k = 4: move the top 4 disks to a spare peg (9 moves), move the bottom 4 with three pegs (2⁴ − 1 = 15 moves), then move the 4 small disks to the goal (9 moves): 9 + 15 + 9 = 33.',
      'The table in the book’s solution also records the competing choices: for n = 8, k = 4 and k = 5 both give 33, while every other k gives a larger value (41, 51, 69, 129, …).',
    ],
    why: 'Reve’s puzzle differs from three-peg Hanoi by one resource: an extra spare peg. The decrease-and-conquer strategy deliberately parks the smallest k disks on the spare peg, solves the remaining n − k disks with only three pegs in the familiar 2^(n−k) − 1 moves, and then brings the parked group home. The split k controls the trade-off: bigger k saves work on the expensive three-peg middle phase but costs more on the two four-peg outer phases. Dynamic programming over the recurrence finds the best split at every size; for eight disks the result is 33. The book presents this as the Frame–Stewart algorithm, which is conjectured optimal for any number of pegs, and it is known to be optimal for four pegs.',
  },
};

export const PEGS = 4;
export const DISKS = 8;
export const PAR = 33;
export const pegLabels = ['Peg 1', 'Peg 2', 'Peg 3', 'Peg 4'];

/** Frame–Stewart recurrence values for four pegs (R(n) and an optimal split). */
export function frameStewartTable(maxN) {
  const R = [0, 1, 3];
  const split = [0, 0, 0];
  for (let n = 3; n <= maxN; n++) {
    let best = Infinity, bestK = 1;
    for (let k = 1; k < n; k++) {
      const cost = 2 * R[k] + 2 ** (n - k) - 1;
      if (cost < best) { best = cost; bestK = k; }
    }
    R[n] = best;
    split[n] = bestK;
  }
  return { R, split };
}

const TABLE = frameStewartTable(12);
export const REVE_R = TABLE.R.slice();
export const optimalReveMoves = (n) => (n <= 0 ? 0 : TABLE.R[n]);
export const optimalSplit = (n) => (n >= 3 ? TABLE.split[n] : 0);

/** Initial pegs bottom-to-top. */
export function revealInitialPegs(n = DISKS) {
  return [Array.from({ length: n }, (_, i) => n - i), [], [], []];
}

export function checkReveMove(pegs, src, dst) {
  if (src === dst) return { ok: false, reason: 'Choose a different destination peg.' };
  if (pegs[src].length === 0) return { ok: false, reason: `${pegLabels[src]} is empty — nothing to lift.` };
  const disk = pegs[src][pegs[src].length - 1];
  const top = pegs[dst][pegs[dst].length - 1];
  if (top != null && disk > top) {
    return { ok: false, reason: `Disk ${disk} cannot sit on smaller disk ${top}.` };
  }
  return { ok: true, disk };
}

export function applyReveMove(pegs, src, dst) {
  const check = checkReveMove(pegs, src, dst);
  if (!check.ok) return null;
  const next = pegs.map((p) => p.slice());
  next[dst].push(next[src].pop());
  return next;
}

export const isReveSolved = (pegs, n = DISKS) => pegs[3].length === n;

export function mount(root, api) {
  const N = DISKS;
  let pegs = revealInitialPegs(N);
  let selected = null;
  let moves = 0;
  let history = [];
  let finished = false;

  const infoBar = h('div', { class: 'reve-info' });
  const boardHost = h('div', { class: 'reve-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function stats() {
    api.setStats([
      { label: 'Moves', value: `${moves}/${PAR}`, tone: moves > PAR ? 'warn' : '' },
      { label: 'Disks on goal peg', value: `${pegs[3].length}/${N}` },
      { label: 'Pegs', value: '4' },
    ]);
  }

  function reset() {
    pegs = revealInitialPegs(N);
    selected = null;
    moves = 0;
    history = [];
    finished = false;
    api.setStatus(`Transfer all ${N} disks from Peg 1 to Peg 4. Minimum: ${PAR} moves. Click a peg to lift its top disk.`, 'info');
    render();
  }

  function clickPeg(i) {
    if (finished) return;
    if (selected == null) {
      if (!pegs[i].length) {
        api.setStatus(`${pegLabels[i]} is empty — nothing to lift.`, 'warn');
        return;
      }
      selected = i;
      api.setStatus(`Lifted disk ${pegs[i][pegs[i].length - 1]} from ${pegLabels[i]}. Choose a destination peg.`, 'info');
      render();
      return;
    }
    if (selected === i) {
      selected = null;
      api.setStatus('Disk put back. Choose a peg.', 'info');
      render();
      return;
    }
    const check = checkReveMove(pegs, selected, i);
    if (!check.ok) {
      api.setStatus(check.reason, 'warn');
      return;
    }
    const from = selected;
    history.push({ pegs: pegs.map((p) => p.slice()), moves });
    pegs = applyReveMove(pegs, from, i);
    moves += 1;
    selected = null;
    if (isReveSolved(pegs, N)) {
      finished = true;
      render();
      api.win({
        moves,
        par: PAR,
        detail: `All ${N} disks reached Peg 4 in ${moves} move${moves === 1 ? '' : 's'}${moves === PAR ? ' — exactly the optimal 33.' : `; the optimal Frame–Stewart bound is ${PAR}.`}`,
        optimal: moves === PAR,
      });
      return;
    }
    api.setStatus(`Disk ${check.disk}: ${pegLabels[from]} → ${pegLabels[i]}. ${moves} move${moves === 1 ? '' : 's'} so far.`, 'good');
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

  function render() {
    clear(infoBar);
    infoBar.append(
      h('span', { class: 'reve-pill' }, `R(8) = ${PAR}`),
      h('span', { class: 'reve-pill' }, 'Optimal split k = 4 or 5'),
      h('span', { class: 'reve-pill' }, `R(1..8) = ${REVE_R.slice(1, 9).join(', ')}`),
    );

    clear(boardHost);
    const W = 660, H = 340;
    const svg = svgBoard(`0 0 ${W} ${H}`, { role: 'group', 'aria-label': 'Reve’s puzzle with four pegs and eight disks' });
    const pegX = [95, 252, 409, 566];
    const baseY = 286;
    const colors = ['var(--accent)', 'var(--gold)', 'var(--teal)', 'var(--ink-2)', 'var(--violet)', '#8a5a2b', '#3d7a8a', 'var(--green)'];
    const diskH = 22;
    for (let i = 0; i < 4; i++) {
      const x = pegX[i];
      const g = s('g', {
        class: `cx reve-peg${selected === i ? ' selected' : ''}`,
        role: 'button', tabindex: '0',
        'aria-label': `${pegLabels[i]} with ${pegs[i].length} disk${pegs[i].length === 1 ? '' : 's'}`,
      });
      g.append(
        s('rect', {
          x: x - 68, y: 48, width: 136, height: 242, rx: 14,
          fill: selected === i ? 'var(--accent-soft)' : 'transparent',
          stroke: selected === i ? 'var(--accent)' : 'transparent',
          'stroke-width': 2, 'stroke-dasharray': selected === i ? '6 5' : undefined,
        }),
        s('rect', { x: x - 66, y: baseY, width: 132, height: 13, rx: 6, fill: 'var(--ink)' }),
        s('rect', { x: x - 7, y: 68, width: 14, height: baseY - 68, rx: 6, fill: 'var(--ink-3)' }),
      );
      pegs[i].forEach((disk, idx) => {
        const width = 34 + disk * 13;
        const y = baseY - 14 - (idx + 1) * diskH;
        const isTop = !finished && selected === i && idx === pegs[i].length - 1;
        g.append(
          s('rect', {
            x: x - width / 2, y, width, height: 20, rx: 7,
            fill: colors[(disk - 1) % colors.length],
            stroke: isTop ? 'var(--ink)' : 'rgba(0,0,0,.2)',
            'stroke-width': isTop ? 2.5 : 1,
          }),
          s('text', { x, y: y + 14, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#fff' }, String(disk)),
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
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset tower'),
      h('button', {
        type: 'button', class: 'btn ghost', disabled: finished,
        onClick: () => {
          const k = optimalSplit(N);
          api.setStatus(`Frame–Stewart for 8 disks: choose k = ${k} (or 4/5): move the top ${k} disks with four pegs (${optimalReveMoves(k)} moves), then the remaining ${N - k} with three pegs (${2 ** (N - k) - 1} moves), then the top ${k} again (${optimalReveMoves(k)} moves), total ${2 * optimalReveMoves(k) + 2 ** (N - k) - 1}.`, 'info');
        },
      }, 'Explain optimal split'),
    );
    note.textContent = finished
      ? `Solved in ${moves} moves. The optimal four-peg count for eight disks is ${PAR}.`
      : 'Any top disk may move to any peg as long as no larger disk lands on a smaller one. Plan the split: park the smallest four or five disks on a spare peg first.';
    stats();
  }

  root.append(infoBar, boardHost, note, controls);
  reset();
  return () => {};
}
