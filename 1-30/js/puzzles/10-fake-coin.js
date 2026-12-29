import { h, clear, s, svgBoard, range } from '../engine/dom.js';

export const meta = {
  id: 10,
  title: 'A Fake Among Eight Coins',
  difficulty: 'Easier',
  strategies: ['Information theory', 'Divide and conquer'],
  page: '34',
  source: { hint: '73', solution: '88' },
  par: '2 weighings',
  tagline: 'One of eight coins is lighter. Split the possibilities in half — twice.',
  statement: 'There are eight identical-looking coins; one is counterfeit and known to be lighter than the genuine coins. Using a two-pan balance scale without weights, what is the minimum number of weighings needed to identify the fake coin?',
  icon: '<path d="M16 5v22M8 27h16M6 11h20"/><path d="M6 11l-4 7h8zM26 11l-4 7h8z"/><circle cx="16" cy="5" r="2"/>',
  hints: [
    '“Three” is not the correct answer to the puzzle.',
    'Each weighing has three possible outcomes, but the fake is known to be lighter — so a weighing can split candidates into just two groups plus the coins left off the scale. Think 3–3–2.',
    'Weigh coins 1, 2, 3 against 4, 5, 6. If they balance, weigh 7 against 1 (if 7 balances, coin 8 is fake). If one pan rises, the fake is on the lighter pan; weigh two of those three coins against each other.',
  ],
  solution: {
    answer: 'Two weighings — and two is the minimum.',
    steps: [
      'Weigh coins 1, 2, 3 against 4, 5, 6.',
      'If they balance, the fake is coin 7 or 8. Weigh coin 7 against a genuine coin: if it rises, 7 is fake; otherwise 8 is fake.',
      'If the first weighing tips, the fake is among the three coins on the lighter pan. Weigh any two of them against each other: the lighter one is fake, or if they balance, the third is fake.',
    ],
    why: 'One weighing has only three outcomes, so it cannot distinguish eight possibilities — that is why “three” is not the answer. Two weighings have 3² = 9 outcome sequences, enough to separate the 8 coins. The 3–3–2 split wastes none of them, and the lighter-known condition means a balanced scale leaves two suspects, not more.',
  },
};

/** Returns '<' if the left pan is lighter, '>' if heavier, '=' if balanced. `fake` weighs 0, genuine coins weigh 1. */
export function weighOutcome(fake, left, right) {
  const lw = left.length - (left.includes(fake) ? 1 : 0);
  const rw = right.length - (right.includes(fake) ? 1 : 0);
  return lw < rw ? '<' : lw > rw ? '>' : '=';
}

/** The book's two-weighing strategy: returns { weighings, log, found }. */
export function solveFakeCoins(fake) {
  const log = [];
  const firstLeft = [1, 2, 3], firstRight = [4, 5, 6];
  const r1 = weighOutcome(fake, firstLeft, firstRight);
  log.push({ left: firstLeft, right: firstRight, outcome: r1 });
  if (r1 === '=') {
    const r2 = weighOutcome(fake, [7], [1]);
    log.push({ left: [7], right: [1], outcome: r2 });
    return { weighings: 2, log, found: r2 === '<' ? 7 : 8 };
  }
  const suspects = r1 === '<' ? firstLeft : firstRight;
  const r2 = weighOutcome(fake, [suspects[0]], [suspects[1]]);
  log.push({ left: [suspects[0]], right: [suspects[1]], outcome: r2 });
  const found = r2 === '<' ? suspects[0] : r2 === '>' ? suspects[1] : suspects[2];
  return { weighings: 2, log, found };
}

const PAN_LABEL = { '<': 'The left pan is lighter.', '>': 'The right pan is lighter.', '=': 'The pans balance.' };

export function mount(root, api) {
  let fake = 1 + Math.floor(Math.random() * 8);
  let assign = {}; // coin -> 'L' | 'R'
  let history = [];
  let lastOutcome = '=';
  let finished = false;

  const scaleHost = h('div', { class: 'coin-scale' });
  const tray = h('div', { class: 'coin-tray' });
  const controls = h('div', { class: 'controls' });
  const historyHost = h('div', { class: 'coin-history' });
  const accuseRow = h('div', { class: 'coin-accuse' });

  function sides() {
    const left = range(8, 1).filter((c) => assign[c] === 'L');
    const right = range(8, 1).filter((c) => assign[c] === 'R');
    return { left, right };
  }

  function stats() {
    api.setStats([
      { label: 'Weighings', value: `${history.length}/2` },
      { label: 'On left', value: sides().left.length },
      { label: 'On right', value: sides().right.length },
    ]);
  }

  function drawScale() {
    clear(scaleHost);
    const { left, right } = sides();
    const angle = lastOutcome === '<' ? 9 : lastOutcome === '>' ? -9 : 0;
    const svg = svgBoard('0 0 420 230', { role: 'img', 'aria-label': `Balance scale. Left pan: ${left.join(', ') || 'empty'}. Right pan: ${right.join(', ') || 'empty'}.` });
    svg.append(
      s('line', { x1: 210, y1: 205, x2: 210, y2: 46, stroke: 'var(--ink-3)', 'stroke-width': 5, 'stroke-linecap': 'round' }),
      s('line', { x1: 160, y1: 208, x2: 260, y2: 208, stroke: 'var(--ink)', 'stroke-width': 8, 'stroke-linecap': 'round' }),
      s('circle', { cx: 210, cy: 46, r: 7, fill: 'var(--accent)' }),
    );
    const beam = s('g', { transform: `rotate(${angle} 210 46)` });
    beam.append(
      s('line', { x1: 68, y1: 46, x2: 352, y2: 46, stroke: 'var(--ink)', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    );
    const pans = [
      { x: 86, coins: left, side: 'L', label: 'Left pan' },
      { x: 334, coins: right, side: 'R', label: 'Right pan' },
    ];
    for (const pan of pans) {
      beam.append(
        s('line', { x1: pan.x, y1: 46, x2: pan.x - 34, y2: 112, stroke: 'var(--ink-2)', 'stroke-width': 2 }),
        s('line', { x1: pan.x, y1: 46, x2: pan.x + 34, y2: 112, stroke: 'var(--ink-2)', 'stroke-width': 2 }),
        s('path', { d: `M ${pan.x - 48} 112 h 96 a 48 22 0 0 1 -96 0 z`, fill: 'var(--teal-soft)', stroke: 'var(--teal)', 'stroke-width': 2.5 }),
        s('text', { x: pan.x, y: 135, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink-2)', 'font-weight': 700 }, `${pan.label}: ${pan.coins.length}`),
      );
      pan.coins.forEach((c, i) => {
        const cx = pan.x - Math.min(28, (pan.coins.length - 1) * 7) + i * Math.min(14, 56 / Math.max(1, pan.coins.length));
        beam.append(s('circle', { cx, cy: 103 - Math.floor(i / 4) * 10, r: 10, fill: 'var(--gold-soft)', stroke: 'var(--gold)', 'stroke-width': 2 }),
          s('text', { x: cx, y: 107 - Math.floor(i / 4) * 10, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: 'var(--ink)' }, String(c)));
      });
    }
    svg.append(beam);
    scaleHost.append(svg);
  }

  function drawTray() {
    clear(tray);
    const front = history.length < 2 && !finished;
    for (let c = 1; c <= 8; c++) {
      const where = assign[c];
      tray.append(h('button', {
        type: 'button',
        class: `coin-chip${where === 'L' ? ' on-left' : where === 'R' ? ' on-right' : ''}`,
        disabled: !front,
        title: where === 'L' ? 'On the left pan — tap to move to the right pan' : where === 'R' ? 'On the right pan — tap to take off' : 'Tap to put on the left pan',
        'aria-label': `Coin ${c}${where === 'L' ? ', on left pan' : where === 'R' ? ', on right pan' : ', off the scale'}`,
        onClick: () => {
          if (!front) return;
          const next = where === undefined ? 'L' : where === 'L' ? 'R' : undefined;
          if (next === undefined) delete assign[c]; else assign[c] = next;
          if (!history.length) lastOutcome = '=';
          render();
        },
      }, h('span', { class: 'coin-face' }, String(c)), where ? h('span', { class: 'coin-tag' }, where === 'L' ? 'L' : 'R') : null));
    }
  }

  function drawHistory() {
    clear(historyHost);
    history.forEach((w, i) => {
      historyHost.append(h('div', { class: 'coin-hist-row' },
        h('span', { class: 'pill' }, `W${i + 1}`),
        h('span', { class: 'coin-hist-pans' }, `[${w.left.join(',')}] ${w.outcome === '<' ? '<' : w.outcome === '>' ? '>' : '='} [${w.right.join(',')}]`),
        h('span', {}, PAN_LABEL[w.outcome]),
      ));
    });
  }

  function drawAccuse() {
    clear(accuseRow);
    if (finished) return;
    const select = h('select', { class: 'coin-accuse-select', 'aria-label': 'Coin you accuse' },
      range(8, 1).map((c) => h('option', { value: String(c) }, `Coin ${c} is the fake`)));
    accuseRow.append(
      select,
      h('button', {
        type: 'button', class: 'btn accent',
        onClick: () => {
          if (finished) return;
          const guess = Number(select.value);
          if (guess === fake) {
            finished = true;
            api.win({
              moves: history.length,
              par: 2,
              detail: `Coin ${guess} is the lighter fake, identified in ${history.length} weighing${history.length === 1 ? '' : 's'}.`,
              optimal: history.length <= 2,
            });
            render();
          } else {
            api.fail('wrong coin');
            api.setStatus(`Coin ${guess} is genuine. A fresh coin has been made fake — start a new set of weighings.`, 'bad');
            newRound();
          }
        },
      }, 'Accuse selected coin'),
    );
  }

  function drawControls() {
    clear(controls);
    const canWeigh = history.length < 2 && !finished;
    controls.append(
      h('button', {
        type: 'button', class: 'btn primary', disabled: !canWeigh,
        onClick: () => {
          const { left, right } = sides();
          if (!left.length || left.length !== right.length) {
            api.setStatus('Put the same number of coins on each pan before weighing (at least one per side).', 'warn');
            return;
          }
          const outcome = weighOutcome(fake, left, right);
          history.push({ left: [...left], right: [...right], outcome });
          lastOutcome = outcome;
          assign = {};
          drawHistory();
          stats();
          drawTray();
          drawScale();
          drawControls();
          drawAccuse();
          if (outcome === '=') api.setStatus('The pans balance — the fake is not on the scale.', 'good');
          else api.setStatus(`${PAN_LABEL[outcome]} The fake is on that lighter pan.`, 'good');
          if (history.length >= 2) api.setStatus(`${api.isSolved() ? '' : 'Both weighings used. '}Now point to the lighter coin and accuse it.`, 'info');
        },
      }, 'Weigh the pans'),
      h('button', {
        type: 'button', class: 'btn ghost', disabled: finished,
        onClick: () => {
          history = []; lastOutcome = '='; assign = {}; fake = 1 + Math.floor(Math.random() * 8);
          api.setStatus('Balances cleared and coins reshuffled. One fresh coin is fake.', 'info');
          render();
        },
      }, 'Reshuffle'),
    );
  }

  function render() {
    drawScale();
    drawTray();
    drawHistory();
    drawControls();
    drawAccuse();
    stats();
  }

  function newRound() {
    history = []; lastOutcome = '='; assign = {}; fake = 1 + Math.floor(Math.random() * 8);
    render();
  }

  root.append(scaleHost, tray, controls, accuseRow, historyHost);
  render();
  api.setStatus('Click a coin to load it onto the left pan, again for the right pan, again to remove it. Then weigh.', 'info');
  return () => {};
}
