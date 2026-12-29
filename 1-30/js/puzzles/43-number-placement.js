import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 43,
  title: 'Number Placement',
  difficulty: 'Medium',
  strategies: ['Transform-and-conquer', 'Decrease-and-conquer', 'Presorting'],
  page: '43',
  source: { hint: '74', solution: '117' },
  par: '1 valid placement',
  tagline: 'Four numbers, three inequality signs, and a sorted list that tells you where each one belongs.',
  statement: 'Given the numbers 2, 5, 1, 0 and four boxes with the preset signs <, >, < between them, place the numbers into the boxes so that every inequality is satisfied. What general algorithm works for any list of distinct numbers and any sign pattern?',
  icon: '<rect x="3" y="11" width="7" height="10" rx="1.5"/><rect x="22" y="11" width="7" height="10" rx="1.5"/><path d="M13 13l4 3-4 3M19 13l-4 3 4 3M3 16h28" opacity=".5"/><path d="M11 16h10"/>',
  hints: [
    'Start by sorting the list in increasing order.',
    'Look only at the first inequality sign. If it is “<”, the smallest remaining number can safely go in the first box; if it is “>”, the largest can. Delete that number and that box, and repeat.',
    'Sorted: 0, 1, 2, 5. First sign “<” → put 0 in box 1. Next sign “>” → put 5 in box 2. Next sign “<” → put 1 in box 3. The last number 2 goes in box 4: 0 < 5 > 1 < 2.',
  ],
  solution: {
    answer: 'One valid placement is 0 < 5 > 1 < 2. In general: presort, then place the smallest remaining number at a “<” and the largest at a “>”, deleting each used number and box.',
    steps: [
      'Sort the numbers in increasing order: 0, 1, 2, 5.',
      'Read the first sign: “<”. Put the smallest number, 0, in box 1 and remove it from the list. Now the list is 1, 2, 5.',
      'Next sign: “>”. Put the largest number, 5, in box 2 and remove it. The list is 1, 2.',
      'Next sign: “<”. Put the smallest number, 1, in box 3. The single number left, 2, goes in box 4. Result: 0 < 5 > 1 < 2.',
    ],
    why: 'The algorithm works because only the relative order of the numbers matters. If the first sign is “<”, any number placed in box 1 is smaller than whatever follows; choosing the globally smallest number guarantees the “<” no matter what happens to its right. Symmetrically, a “>” is guaranteed by placing the globally largest remaining number first. Each step reduces n boxes to n − 1, so decrease-by-one finishes the placement; presorting once at the start supplies the smallest and largest in O(n log n). The algorithm does not generate every solution, but it always produces one.',
  },
};

export const PLACE_NUMBERS = [2, 5, 1, 0];
export const PLACE_SIGNS = ['<', '>', '<'];
const SORTED = [0, 1, 2, 5];

/** Returns indices i where boxes fail the inequality sign between i and i+1. */
export function violatedSigns(boxes, signs) {
  const bad = [];
  for (let i = 0; i < signs.length; i++) {
    if (boxes[i] == null || boxes[i + 1] == null) continue;
    const ok = signs[i] === '<' ? boxes[i] < boxes[i + 1] : boxes[i] > boxes[i + 1];
    if (!ok) bad.push(i);
  }
  return bad;
}

export const isValidPlacement = (boxes, signs = PLACE_SIGNS) => violatedSigns(boxes, signs).length === 0;

/** Greedy presort algorithm from the book's solution. Returns { boxes, steps } or null. */
export function placementAlgorithm(numbers = PLACE_NUMBERS, signs = PLACE_SIGNS) {
  const sorted = numbers.slice().sort((a, b) => a - b);
  const boxes = new Array(numbers.length).fill(null);
  const steps = [];
  for (let i = 0; i < signs.length; i++) {
    const sign = signs[i];
    const value = sign === '<' ? sorted.shift() : sorted.pop();
    boxes[i] = value;
    steps.push(`Sign ${sign} at box ${i + 1}: place ${value}.`);
  }
  boxes[boxes.length - 1] = sorted[0];
  steps.push(`Last number ${sorted[0]} goes in box ${boxes.length}.`);
  return { boxes, steps };
}

export const BOX_W = 86;
export const BOX_GAP = 54;

export function mount(root, api) {
  let boxes = new Array(4).fill(null);
  let selected = null;
  let badIdx = [];
  let finished = false;

  const stage = h('div', { class: 'place-stage' });
  const tray = h('div', { class: 'place-tray' });
  const controls = h('div', { class: 'controls' });
  const readout = h('div', { class: 'place-readout' });

  function stats() {
    api.setStats([
      { label: 'Boxes filled', value: `${boxes.filter((v) => v != null).length}/4` },
      { label: 'Checks', value: badIdx.length ? 'failed' : '—', tone: badIdx.length ? 'bad' : '' },
    ]);
  }

  function boxClick(i) {
    if (finished) return;
    if (boxes[i] != null) {
      const removed = boxes[i];
      boxes[i] = null;
      badIdx = [];
      api.setStatus(`Returned ${removed} to the tray.`, 'info');
      render();
      return;
    }
    if (selected == null) {
      api.setStatus('Pick a number from the tray first, then tap an empty box.', 'warn');
      return;
    }
    boxes[i] = selected;
    selected = null;
    badIdx = [];
    if (boxes.every((v) => v != null)) {
      const bad = violatedSigns(boxes, PLACE_SIGNS);
      if (bad.length === 0) {
        finished = true;
        render();
        api.win({
          moves: 1,
          par: 1,
          detail: `All three inequalities hold: ${boxes[0]} ${PLACE_SIGNS[0]} ${boxes[1]} ${PLACE_SIGNS[1]} ${boxes[2]} ${PLACE_SIGNS[2]} ${boxes[3]}.`,
        });
        api.setStatus('Every inequality is satisfied. A valid placement!', 'good');
        return;
      }
      badIdx = bad;
      api.fail('invalid placement');
      api.setStatus(`The sign${bad.length > 1 ? 's' : ''} at position${bad.length > 1 ? 's' : ''} ${bad.map((b) => b + 1).join(', ')} ${bad.length > 1 ? 'are' : 'is'} violated. Tap a box to take its number back.`, 'bad');
      render();
      return;
    }
    api.setStatus(`${boxes[i]} placed in box ${i + 1}. ${boxes.filter((v) => v != null).length}/4 boxes filled.`, 'good');
    render();
  }

  function reset() {
    boxes = new Array(4).fill(null);
    selected = null;
    badIdx = [];
    finished = false;
    api.setStatus('Pick a number from the tray, then tap an empty box. Fill all four boxes to check the inequalities.', 'info');
    render();
  }

  function render() {
    clear(stage);
    const expr = h('div', { class: 'place-expression' });
    for (let i = 0; i < boxes.length; i++) {
      if (i > 0) {
        expr.append(h('div', { class: `place-sign${badIdx.includes(i - 1) ? ' bad' : ''}` }, PLACE_SIGNS[i - 1]));
      }
      expr.append(h('button', {
        type: 'button',
        class: `place-box${boxes[i] != null ? ' filled' : ''}${badIdx.includes(i) || badIdx.includes(i - 1) ? ' bad' : ''}`,
        disabled: finished,
        'aria-label': `Box ${i + 1}: ${boxes[i] == null ? 'empty' : boxes[i]}`,
        onClick: () => boxClick(i),
      }, boxes[i] == null ? '?' : String(boxes[i])));
    }
    stage.append(expr);
    readout.textContent = finished ? `${boxes[0]} ${PLACE_SIGNS[0]} ${boxes[1]} ${PLACE_SIGNS[1]} ${boxes[2]} ${PLACE_SIGNS[2]} ${boxes[3]}` : '';

    clear(tray);
    const used = new Set(boxes.filter((v) => v != null));
    // Show the given list in its original shuffled order.
    PLACE_NUMBERS.forEach((v) => {
      tray.append(h('button', {
        type: 'button',
        class: `chip-btn place-chip${selected === v ? ' selected' : ''}`,
        disabled: used.has(v) || finished,
        'aria-pressed': String(selected === v),
        onClick: () => {
          selected = selected === v ? null : v;
          api.setStatus(selected == null ? 'Number returned to the tray.' : `Holding ${selected}. Tap an empty box.`, 'info');
          render();
        },
      }, String(v)));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: !boxes.some((v) => v != null) || finished, onClick: () => {
        boxes = new Array(4).fill(null); selected = null; badIdx = [];
        api.setStatus('Cleared all boxes.', 'info'); render();
      } }, 'Empty boxes'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset'),
    );
    stats();
  }

  root.append(stage, readout, tray, controls);
  reset();
  return () => {};
}
