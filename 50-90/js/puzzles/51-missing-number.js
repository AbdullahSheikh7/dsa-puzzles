import { h, clear, shuffle } from '../engine/dom.js';
import { numberInput } from './_kit.js';

export const meta = {
  id: 51,
  title: 'Missing Number',
  difficulty: 'Medium',
  strategies: ['Transform-and-conquer', 'Arithmetic series', 'Modular arithmetic'],
  page: '45',
  source: { hint: '75', solution: '123' },
  par: '5050 − sum',
  tagline: 'Ninety-nine numbers recited, one missing — add smartly, subtract once.',
  statement: 'Jack recites 99 different numbers from 1 to 100 in random order. Without taking notes, Jill must name the one number he missed. What is the best way for her to do it in her head?',
  icon: '<path d="M7 8h18v16H7z"/><path d="M11 12h4M11 16h6M11 20h3M19 12l4 4M23 12l-4 4"/>',
  hints: [
    'The sum of 1 through 100 is easy. What does the recited total tell you?',
    'Adding three- and four-digit numbers in your head is the hard part. You only need the last two digits of the recited sum because the possible totals run from 4950 to 5049.',
    'Total S = 5050. If j is the last two digits of the recited sum, then the missing number is 50 − j for 0 ≤ j ≤ 49, and 150 − j for 50 ≤ j ≤ 99. Check with m = 10: the recited sum is 5040, j = 40, so m = 10.',
  ],
  solution: {
    answer: 'Add the 99 recited numbers, subtract from 5050, and the difference is the missing number. For a mental shortcut, keep only the last two digits and use m = 50 − j or 150 − j.',
    steps: [
      'The sum of all 100 numbers is S = 100 · 101 / 2 = 5050.',
      'If the recited sum is J, then the missing number is m = 5050 − J, because every number except m was added exactly once.',
      'J ranges from 4950 (missing 100) to 5049 (missing 1), so its last two digits j = J mod 100 identify it uniquely.',
      'Since 5050 mod 100 = 50, m = (50 − j) mod 100, using 100 in place of 0. For 0 ≤ j ≤ 49 this is 50 − j; for 50 ≤ j ≤ 99 this is 150 − j.',
      'Example: if 10 is missing, J = 5040, j = 40, and m = 50 − 40 = 10.',
    ],
    why: 'The trick is transform-and-conquer: instead of remembering 99 numbers, transform the question into a single running sum and then represent that sum only by its last two digits. The arithmetic-series formula gives the sum of the complete set, and modular arithmetic makes the final subtraction small enough to do mentally.',
  },
};

export function missingFromRecited(recited, n = 100) {
  const sumAll = (n * (n + 1)) / 2;
  const sum = recited.reduce((a, b) => a + b, 0);
  return sumAll - sum;
}

export function missingFromLastTwoDigits(recited, n = 100) {
  if (n !== 100) return missingFromRecited(recited, n);
  const j = recited.reduce((a, b) => (a + b) % 100, 0);
  return j <= 49 ? 50 - j : 150 - j;
}

export function makeRecitation(missing, rng = Math.random) {
  const nums = [];
  for (let i = 1; i <= 100; i++) if (i !== missing) nums.push(i);
  return shuffle(nums, rng);
}

export function mount(root, api) {
  let missing = 1 + Math.floor(Math.random() * 100);
  let recited = makeRecitation(missing);
  let guess = '';
  let revealed = false;
  let finished = false;
  let round = 0;

  const listHost = h('div', { class: 'missing-list' });
  const inputHost = h('div', { class: 'controls' });
  const sumHost = h('div', { class: 'missing-sum' });
  const controls = h('div', { class: 'controls' });

  function newRound() {
    missing = 1 + Math.floor(Math.random() * 100);
    recited = makeRecitation(missing);
    guess = '';
    revealed = false;
    finished = false;
    round += 1;
    api.setStatus('Jill hears 99 numbers. Use the running sum, or the last-two-digits shortcut, to name the missing one.', 'info');
    render();
  }

  function check() {
    if (finished) return;
    const value = Number(guess);
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      api.setStatus('Enter the missing number as an integer from 1 to 100.', 'warn');
      render();
      return;
    }
    if (value === missing) {
      finished = true;
      render();
      api.win({ moves: round, par: 1, detail: `Missing number ${missing}. Recited sum J = ${5050 - missing}, so m = 5050 − J = ${missing}.` });
    } else {
      api.fail('wrong missing number');
      api.setStatus(`Not ${value}. The 100 numbers sum to 5050; subtract the 99 recited values.`, 'bad');
      render();
    }
  }

  function render() {
    clear(listHost);
    recited.forEach((n) => listHost.append(h('span', { class: 'missing-chip' }, String(n))));
    clear(inputHost);
    const input = numberInput({
      value: guess, placeholder: '1–100', min: 1, max: 100, ariaLabel: 'Missing number',
      onEnter: check,
    });
    input.addEventListener('input', () => { guess = input.value; });
    input.disabled = finished;
    inputHost.append(
      h('label', { class: 'field' }, 'Missing number', input),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Name it'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => { revealed = !revealed; render(); } }, revealed ? 'Hide running sum' : 'Show running sum'),
    );
    clear(sumHost);
    const sum = recited.reduce((a, b) => a + b, 0);
    if (revealed) {
      sumHost.append(
        h('span', {}, `Recited sum J = ${sum}`),
        h('span', {}, `Last two digits j = ${sum % 100}`),
        h('span', {}, `5050 − ${sum} = ${5050 - sum}`),
      );
    } else {
      sumHost.append(h('span', { class: 'note' }, 'Running sum hidden — try the shortcut in your head first.'));
    }
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: newRound }, 'New recitation'),
    );
    api.setStats([
      { label: 'Recited', value: '99 / 100' },
      { label: 'Rounds', value: round },
    ]);
  }

  root.append(
    h('div', { class: 'missing-head' },
      h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Jack’s recitation'), h('strong', {}, 'One number from 1 to 100 is absent')),
    ),
    listHost, sumHost, inputHost, controls,
  );
  newRound();
  return () => {};
}
