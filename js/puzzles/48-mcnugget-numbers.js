import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 48,
  title: 'McNugget Numbers',
  difficulty: 'Medium',
  strategies: ['Decrease-and-conquer', 'Mathematical induction', 'Frobenius coin problem'],
  page: '44',
  source: { hint: '75', solution: '120' },
  par: '6 gaps · box recipe',
  tagline: 'Boxes of 4, 6, 9 and 20 nuggets — which totals can you never buy?',
  statement: 'A McNugget number is a positive integer obtainable by adding orders of Chicken McNuggets in boxes of 4, 6, 9 and 20. (a) Find every positive integer that is not a McNugget number. (b) Design an algorithm that writes any McNugget number as a sum of box sizes — for example, how do you make exactly 23?',
  icon: '<path d="M4 18h24v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M8 18c0-4 2-5 2-8M16 18c0-5 3-6 3-10M24 18c0-4 2-5 2-8"/><path d="M4 13h24"/>',
  hints: [
    'Notice that once you can makes several consecutive totals, adding boxes of 4 covers everything beyond them. Start by listing what 4, 6, 9 and 20 make.',
    'The gaps are small: test 1, 2, 3, 5, 7, 11. Show that every number from 12 onward can be made by subtracting 4 repeatedly until you land in 12–15.',
    'Non-McNuggets: 1, 2, 3, 5, 7, 11. For part (b), 12 = 4+4+4, 13 = 4+9, 14 = 4+4+6, 15 = 6+9; for n > 15, write n = 4 + (n − 4) recursively. So 23 = 4 + 19 = 4 + 4 + 15 = 4 + 4 + 6 + 9.',
  ],
  solution: {
    answer: '(a) The only non-McNugget numbers are 1, 2, 3, 5, 7 and 11. (b) 23 = 4 + 4 + 6 + 9; in general, reduce by 4 until reaching 12–15.',
    steps: [
      '(a) Directly check small totals: using 4, 6, 9, 20 cannot make 1, 2, 3, 5, 7 or 11. Then note 12 = 4+4+4, 13 = 4+9, 14 = 4+4+6, 15 = 6+9. Since 16 = 12+4, 17 = 13+4, and so on, every integer n ≥ 12 is obtained by subtracting 4 repeatedly until reaching one of 12, 13, 14, 15.',
      '(b) For n ≤ 15 use the table: 4, 6, 8 = 4+4, 9, 10 = 4+6, 12 = 4+4+4 (or 6+6), 13 = 4+9, 14 = 4+4+6, 15 = 6+9. For n > 15, recurse on n − 4 and add one 4-piece box.',
      'Equivalently, write n − 12 = 4k + r with 0 ≤ r ≤ 3. Then n = 4k + (12 + r), where 12 + r is one of 4+4+4, 4+9, 4+4+6, 6+9. For n = 23: 23 − 12 = 11 = 4·2 + 3, so 23 = 4·2 + 15 = 4 + 4 + 6 + 9.',
    ],
    why: 'This is a decrease-by-constant-factor (subtract 4) argument in disguise: four consecutive representable numbers 12–15 act as a base, and adding multiples of 4 reaches every larger integer. Hence only finitely many totals fail, and those six are found by checking below 12 (20 does not help below 12, and 9/6/4 alone cannot make them). The general question of the largest non-representable amount for coin denominations with gcd 1 is the Frobenius coin problem. The same argument gives a recipe using no 20-piece boxes, though any five 4-boxes can be traded for one 20-box.',
  },
};

export const BOX_SIZES = [4, 6, 9, 20];
export const NON_MCNUGGETS = [1, 2, 3, 5, 7, 11];

/** True if n is a positive integer expressible as a nonnegative combination of 4, 6, 9, 20. */
export function isMcNugget(n) {
  if (!Number.isInteger(n) || n <= 0) return false;
  for (let a = 0; a * 20 <= n; a++) {
    for (let b = 0; b * 9 <= n - a * 20; b++) {
      for (let c = 0; c * 6 <= n - a * 20 - b * 9; c++) {
        const rest = n - a * 20 - b * 9 - c * 6;
        if (rest >= 0 && rest % 4 === 0) return true;
      }
    }
  }
  return false;
}

export function nonMcNuggets(limit = 50) {
  const out = [];
  for (let n = 1; n <= limit; n++) if (!isMcNugget(n)) out.push(n);
  return out;
}

/** Box recipe {4,6,9,20} for a McNugget number, or null if impossible. */
export function boxRecipe(n) {
  if (!isMcNugget(n)) return null;
  const table = {
    4: [1, 0, 0], 6: [0, 1, 0], 8: [2, 0, 0], 9: [0, 0, 1], 10: [1, 1, 0],
    12: [3, 0, 0], 13: [1, 0, 1], 14: [2, 1, 0], 15: [0, 1, 1],
  };
  let four = 0;
  let rest = n;
  while (rest > 15) { rest -= 4; four += 1; }
  const [f, s, ni] = table[rest];
  return { 4: four + f, 6: s, 9: ni, 20: 0 };
}

export function boxTotal(counts) {
  return BOX_SIZES.reduce((sum, size) => sum + size * (counts[size] || 0), 0);
}

export function mount(root, api) {
  let phase = 'gaps'; // 'gaps' -> 'boxes' -> 'done'
  let marked = new Set();
  let counts = { 4: 0, 6: 0, 9: 0, 20: 0 };
  let finished = false;
  let gapChecks = 0;
  const TARGET = 23;
  const MAX_MARK = 30;

  const gapsHost = h('div', { class: 'mcn-gaps' });
  const gapsFeedback = h('div', { class: 'mcn-feedback' });
  const builderHost = h('div', { class: 'mcn-builder' });
  const controls = h('div', { class: 'controls' });

  function stats() {
    const total = boxTotal(counts);
    api.setStats([
      { label: 'Part', value: phase === 'gaps' ? 'A · gaps' : phase === 'boxes' ? 'B · boxes' : 'Complete' },
      { label: 'Marked', value: `${marked.size}` },
      { label: 'Box total', value: phase === 'gaps' ? '—' : total, tone: phase !== 'gaps' && total > TARGET ? 'warn' : '' },
    ]);
  }

  function toggleMark(n) {
    if (phase !== 'gaps' || finished) return;
    if (marked.has(n)) marked.delete(n); else marked.add(n);
    clear(gapsFeedback);
    api.setStatus(marked.size ? `${marked.size} number${marked.size === 1 ? '' : 's'} marked as non-McNugget.` : 'Nothing marked yet.', 'info');
    render();
  }

  function checkGaps() {
    if (phase !== 'gaps' || finished) return;
    if (marked.size === 0) {
      api.setStatus('Mark at least one number before checking.', 'warn');
      return;
    }
    const answer = new Set(NON_MCNUGGETS);
    const hit = [...marked].filter((n) => answer.has(n)).length;
    const missing = NON_MCNUGGETS.length - hit;
    if (marked.size === answer.size && hit === answer.size) {
      phase = 'boxes';
      api.setStatus('Part (a) complete — those six are exactly the non-McNugget numbers. Part (b): build 23 from boxes.', 'good');
      api.toast('Part (a) solved — now build 23', 'good');
      render();
      return;
    }
    gapChecks += 1;
    api.fail('wrong gap set');
    const wrongExtras = marked.size - hit;
    api.setStatus(`Not yet. You marked ${marked.size}: ${hit} truly non-McNugget, ${wrongExtras} actually makeable${missing ? `, and ${missing} gap${missing === 1 ? '' : 's'} still unmarked` : ''}.`, 'bad');
    render();
  }

  function adjust(size, delta) {
    if (phase !== 'boxes' || finished) return;
    const next = counts[size] + delta;
    if (next < 0) return;
    counts[size] = next;
    const total = boxTotal(counts);
    if (total === TARGET) {
      phase = 'done';
      finished = true;
      render();
      api.win({
        moves: 2,
        par: 2,
        detail: `The non-McNuggets are 1, 2, 3, 5, 7, 11, and 23 = ${BOX_SIZES.filter((s) => counts[s]).flatMap((s) => Array(counts[s]).fill(s)).reverse().join(' + ')}.`,
      });
      return;
    }
    api.setStatus(total > TARGET
      ? `That is ${total} nuggets — ${total - TARGET} too many. Remove a box.`
      : `${total} of ${TARGET} nuggets. Add or remove boxes.`, total > TARGET ? 'warn' : 'info');
    render();
  }

  function reset() {
    phase = 'gaps'; marked = new Set(); counts = { 4: 0, 6: 0, 9: 0, 20: 0 }; finished = false; gapChecks = 0;
    api.setStatus('Mark every positive integer up to 30 that cannot be made from boxes of 4, 6, 9 and 20.', 'info');
    render();
  }

  function renderGaps() {
    clear(gapsHost);
    for (let n = 1; n <= MAX_MARK; n++) {
      const on = marked.has(n);
      gapsHost.append(h('button', {
        type: 'button',
        class: `mcn-num${on ? ' marked' : ''}${phase !== 'gaps' ? ' locked' : ''}${phase === 'boxes' || phase === 'done' ? ' correct-gap' : ''}`,
        disabled: phase !== 'gaps' || finished,
        'aria-pressed': String(on),
        'aria-label': `${n}${on ? ', marked as not makeable' : ''}`,
        onClick: () => toggleMark(n),
      }, String(n)));
    }
    clear(gapsFeedback);
    if (phase === 'gaps') {
      gapsFeedback.append(
        h('button', { type: 'button', class: 'btn accent', onClick: checkGaps }, 'Check my non-McNuggets'),
        h('span', { class: 'note left' }, `Marked ${marked.size}. You are looking for every impossible total from 1 to ${MAX_MARK}; there are six.`),
      );
    } else {
      gapsFeedback.append(h('div', { class: 'mcn-done-note' },
        h('strong', {}, 'Part (a) ✓ '),
        `Non-McNuggets: ${NON_MCNUGGETS.join(', ')}. Every integer from 12 onward is makeable.`,
      ));
    }
  }

  function renderBuilder() {
    clear(builderHost);
    if (phase === 'gaps') {
      builderHost.append(h('div', { class: 'mcn-locked' }, h('span', { 'aria-hidden': 'true' }, '🔒'), h('span', {}, 'Solve part (a) to unlock the box builder.')));
      return;
    }
    const total = boxTotal(counts);
    builderHost.append(
      h('div', { class: 'mcn-target' },
        h('span', { class: 'eyebrow' }, 'Part (b) · build the target'),
        h('strong', {}, `${total} / ${TARGET} nuggets`),
        h('div', { class: 'mcn-progress' }, h('span', { style: { width: `${Math.min(100, (total / TARGET) * 100)}%` } })),
      ),
    );
    const rows = h('div', { class: 'mcn-boxes' });
    BOX_SIZES.forEach((size) => {
      rows.append(h('div', { class: 'mcn-box-row' },
        h('span', { class: `mcn-box-icon size-${size}` }, `${size}`),
        h('span', { class: 'mcn-box-name' }, `${size}-piece box`),
        h('span', { class: 'mcn-box-count' }, `× ${counts[size]}`),
        h('button', { type: 'button', class: 'btn small ghost', disabled: finished || counts[size] === 0, 'aria-label': `Remove a ${size}-piece box`, onClick: () => adjust(size, -1) }, '−'),
        h('button', { type: 'button', class: 'btn small', disabled: finished, 'aria-label': `Add a ${size}-piece box`, onClick: () => adjust(size, 1) }, '+'),
      ));
    });
    builderHost.append(rows);
    if (phase === 'done') {
      builderHost.append(h('div', { class: 'callout good' }, `23 = ${BOX_SIZES.filter((s) => counts[s]).flatMap((s) => Array(counts[s]).fill(s)).reverse().join(' + ')}. Exactly right!`));
    } else {
      builderHost.append(h('p', { class: 'note' }, 'Add and remove boxes to reach exactly 23. You can also make 23 as 4 + 4 + 6 + 9.'));
    }
  }

  function render() {
    renderGaps();
    renderBuilder();
    clear(controls);
    controls.append(h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset puzzle'));
    stats();
  }

  root.append(
    h('p', { class: 'note' }, 'Boxes hold 4, 6, 9 or 20 nuggets. First find every total from 1 to 30 that no combination of boxes can make, then build 23.'),
    gapsHost,
    gapsFeedback,
    builderHost,
    controls,
  );
  api.setStatus('Mark every positive integer up to 30 that cannot be made from boxes of 4, 6, 9 and 20 — there are six.', 'info');
  render();
  return () => {};
}
