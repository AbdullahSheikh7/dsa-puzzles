import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 82,
  title: 'Heads Up',
  difficulty: 'Medium',
  strategies: ['Block counting', 'Monovariants', 'Greedy strategy'],
  page: '52',
  source: { hint: '77', solution: '150' },
  par: 'at most ⌈n/2⌉ moves',
  tagline: 'Flip any contiguous block of coins — the tail blocks are the only thing you need to count.',
  statement: 'There are n coins in a line, showing heads or tails in an arbitrary order. On each move you may turn over any number of coins lying in succession. Design an algorithm to turn all coins heads up in the minimum number of moves. How many moves are required in the worst case?',
  icon: '<circle cx="7" cy="16" r="4"/><circle cx="15" cy="16" r="4"/><circle cx="23" cy="16" r="4"/><path d="M4 16h6M12 16h6M20 16h6" opacity="0"/><path d="M7 13v6M12 16h6" stroke-width="1.5"/>',
  hints: [
    'Group the line into maximal blocks of equal coins: T-blocks and H-blocks. Only tail blocks matter.',
    'A move can decrease the number of tail blocks by at most one, because flipping several tail blocks also flips the head blocks between them. So the number of tail blocks is a lower bound on the moves.',
    'Always flip the leftmost tail block: it becomes heads, merges with neighbouring heads, and the number of tail blocks drops by exactly one. Hence the minimum number of moves equals the number of tail blocks, whose worst case over all n-coin lines is ⌈n/2⌉ (alternating T, H, T, H, … starting with tails).',
  ],
  solution: {
    answer: 'The minimum is exactly the number of tail blocks in the starting line. The optimal algorithm repeatedly flips the first (leftmost) tail block; the worst case is an alternating line starting with tails, which has ⌈n/2⌉ tail blocks, so ⌈n/2⌉ moves are necessary and sufficient.',
    steps: [
      'Write the line as alternating maximal blocks of heads and tails. A line of all heads has zero tail blocks; an alternating line beginning and ending with tails has as many as ⌈n/2⌉.',
      'If a move flips an interval, any tail block completely inside it disappears, but head blocks inside become tail blocks and separate the remaining outside tail blocks. The total number of tail blocks can drop by at most one per move.',
      'Therefore reaching zero tail blocks takes at least as many moves as the initial number of tail blocks.',
      'Flip the leftmost tail block on every move. It turns to heads, joins the head block to its left (if any), and reduces the number of tail blocks by exactly one. Repeating finishes in exactly that many moves.',
      'Hence the minimum number of moves is the initial tail-block count, and the worst case is ⌈n/2⌉ — for example THTH…T on an odd number of coins, or THTH… on an even number.',
      'The same bound applies to any target colour: flip the first block of coins showing the wrong side.',
    ],
    why: 'This is a decrease-by-one argument with a monovariant: the number of tail blocks. Each interval flip can destroy at most one net tail block, so the count is a lower bound; flipping the leftmost bad block always realises a decrease of one, so the greedy algorithm attains the bound. The commutator-style viewpoint of TH/HT adjacent pairs gives the same conclusion: a single interval flip changes at most two boundary pairs, and the worst-case alternating line forces ⌈n/2⌉ moves.',
  },
};

export function tailBlockCount(coins) {
  let blocks = 0;
  let inTail = false;
  for (const coin of coins) {
    if (coin === 'T') {
      if (!inTail) blocks += 1;
      inTail = true;
    } else {
      inTail = false;
    }
  }
  return blocks;
}

export function isAllHeads(coins) {
  return coins.every((c) => c === 'H');
}

export function minimumMoves(coins) {
  return tailBlockCount(coins);
}

export function worstCaseMoves(n) {
  return Math.ceil(n / 2);
}

export function flipBlock(coins, left, right) {
  if (left < 0 || right >= coins.length || left > right) return coins.slice();
  return coins.map((c, i) => (i >= left && i <= right ? (c === 'H' ? 'T' : 'H') : c));
}

/** Flip the leftmost tail block; returns { coins, move } or null when already all heads. */
export function greedyFlip(coins) {
  const start = coins.indexOf('T');
  if (start === -1) return null;
  let end = start;
  while (end + 1 < coins.length && coins[end + 1] === 'T') end += 1;
  return { coins: flipBlock(coins, start, end), move: { left: start, right: end } };
}

export function solveGreedy(coins) {
  const moves = [];
  let cur = coins.slice();
  while (true) {
    const step = greedyFlip(cur);
    if (!step) break;
    moves.push(step.move);
    cur = step.coins;
  }
  return { moves, coins: cur };
}

export function alternatingWorst(n) {
  return Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 'T' : 'H'));
}

export function mount(root, api) {
  let n = 8;
  let coins = alternatingWorst(n);
  let selected = null;
  let history = [];
  let moves = 0;
  let initialBest = 0;
  let finished = false;

  const sizeHost = h('div', { class: 'heads-sizes' });
  const blockHost = h('div', { class: 'heads-blocks' });
  const boardHost = h('div', { class: 'heads-board' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n, arrangement = null) {
    if (finished) return;
    n = size;
    coins = arrangement || alternatingWorst(n);
    selected = null;
    history = [];
    moves = 0;
    initialBest = tailBlockCount(coins);
    api.setStatus(`n = ${n}. Click one coin to start a block and another coin to flip the inclusive block. Minimum now: ${tailBlockCount(coins)}.`, 'info');
    render();
  }

  function clickCoin(index) {
    if (finished) return;
    if (selected == null) {
      selected = index;
      api.setStatus(`Block starts at coin ${index + 1}. Click another coin to finish the block and flip it.`, 'info');
      render();
      return;
    }
    const left = Math.min(selected, index);
    const right = Math.max(selected, index);
    history.push(coins.slice());
    coins = flipBlock(coins, left, right);
    moves += 1;
    selected = null;
    if (isAllHeads(coins)) {
      finished = true;
      render();
      api.win({
        moves,
        par: Math.ceil(n / 2),
        optimal: moves === initialBest,
        detail: `All heads in ${moves} move${moves === 1 ? '' : 's'} (tail blocks initially: ${initialBest}; worst-case bound ⌈n/2⌉ = ${Math.ceil(n / 2)}).`,
      });
      return;
    }
    api.setStatus(`Flipped coins ${left + 1}–${right + 1}. Remaining tail blocks: ${tailBlockCount(coins)}.`, 'info');
    render();
  }

  function render() {
    clear(sizeHost);
    [6, 7, 8, 9].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `${size} coins`)));
    sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', disabled: finished,
      onClick: () => reset(n, Array.from({ length: n }, () => 'H').map((c, i) => (i % 3 === 1 ? 'T' : c))),
    }, 'Scramble with 2 tail blocks'));

    const blocks = [];
    for (let i = 0; i < n; i++) {
      const start = i === 0 || coins[i] !== coins[i - 1];
      if (start) blocks.push({ coin: coins[i], length: 1 }); else blocks[blocks.length - 1].length += 1;
    }
    clear(blockHost);
    blocks.forEach((b) => blockHost.append(h('span', { class: `pill block-pill ${b.coin === 'T' ? 'tail-block' : 'head-block'}` }, `${b.coin} × ${b.length}`)));

    clear(boardHost);
    coins.forEach((coin, i) => boardHost.append(h('button', {
      type: 'button',
      class: `heads-coin ${coin === 'H' ? 'heads' : 'tails'}${selected === i ? ' selected' : ''}${selected != null && i >= Math.min(selected, i) ? '' : ''}`,
      disabled: finished,
      'aria-label': `Coin ${i + 1}: ${coin === 'H' ? 'heads' : 'tails'}${selected === i ? ', block start' : ''}`,
      onClick: () => clickCoin(i),
    }, coin)));

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        coins = history.pop();
        moves -= 1;
        selected = null;
        render();
      } }, 'Undo flip'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n, alternatingWorst(n)) }, 'Worst-case alternating'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: () => {
        const sol = solveGreedy(coins);
        if (!sol.moves.length) { api.setStatus('Already all heads.', 'info'); return; }
        history.push(coins.slice());
        moves += 1;
        coins = flipBlock(coins, sol.moves[0].left, sol.moves[0].right);
        selected = null;
        api.setStatus(`Greedy move: flip coins ${sol.moves[0].left + 1}–${sol.moves[0].right + 1} (the leftmost tail block).`, 'info');
        if (isAllHeads(coins)) {
          finished = true;
          render();
          api.win({ moves, par: Math.ceil(n / 2), optimal: moves === initialBest, detail: `Solved in ${moves} move${moves === 1 ? '' : 's'}; the initial tail-block count was ${initialBest}.` });
        } else {
          render();
        }
      } }, 'Flip leftmost tail block'),
    );

    note.textContent = finished
      ? `Complete in ${moves} moves. The minimum was the initial tail-block count.`
      : `Selected start: ${selected == null ? 'none' : `coin ${selected + 1}`}. Each flip toggles H↔T over a consecutive interval. Tail blocks now: ${tailBlockCount(coins)}.`;
    api.setStats([
      { label: 'Tail blocks', value: tailBlockCount(coins) },
      { label: 'Moves', value: moves },
      { label: 'Worst case ⌈n/2⌉', value: worstCaseMoves(n) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Coin line'), h('strong', {}, 'Flip consecutive blocks to make every coin heads')),
    sizeHost, blockHost, boardHost, controls, note,
  );
  reset(8);
  return () => {};
}
