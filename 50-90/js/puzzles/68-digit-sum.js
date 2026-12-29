import { h, clear } from '../engine/dom.js';
import { numberInput } from './_kit.js';

export const meta = {
  id: 68,
  title: 'Digit Sum',
  difficulty: 'Medium',
  strategies: ['Pairing', 'Symmetry', 'Recurrence'],
  page: '48',
  source: { hint: '76', solution: '137' },
  par: '27,000,001',
  tagline: 'Pad with leading zeros, pair x with 10ⁿ − 1 − x, and every pair sums to 9 in every digit.',
  statement: 'Without a computer or calculator, find the total sum of all decimal digits in the integers from 1 to 1,000,000, inclusive.',
  icon: '<path d="M5 8h22v16H5z"/><path d="M10 13h4M18 13h4M10 18h4M18 18h4"/>',
  hints: [
    'Solve the general instance for all integers from 1 to 10ⁿ, then set n = 6.',
    'Disregard 10ⁿ for a moment and pad 0, 1, …, 10ⁿ − 1 with leading zeros to n digits. Pair each x with 10ⁿ − 1 − x: every digit of the pair adds to 9, so the pair contributes 9n.',
    'There are 10ⁿ / 2 pairs, so S(n) = 9n · 10ⁿ / 2 = 45n · 10ⁿ⁻¹. Add 1 for the leading digit of 10ⁿ. For n = 6: 45 · 6 · 10⁵ + 1 = 27,000,001.',
  ],
  solution: {
    answer: 'The total digit sum from 1 to 1,000,000 is 27,000,001.',
    steps: [
      'First ignore 1,000,000, which contributes exactly 1. Write every number from 0 to 10ⁿ − 1 as an n-digit string with leading zeros; leading zeros add nothing to the digit sum.',
      'Pair each string x with its 9’s complement 10ⁿ − 1 − x. In every one of the n positions the two digits add to 9, so each pair contributes 9n to the digit sum.',
      'There are 10ⁿ strings, hence 10ⁿ / 2 pairs. Thus S(n) = 9n · 10ⁿ / 2 = 45n · 10ⁿ⁻¹.',
      'Add the 1 from the number 10ⁿ itself: total = 45n · 10ⁿ⁻¹ + 1.',
      'For n = 6: 45 · 6 · 10⁵ + 1 = 270 · 100,000 + 1 = 27,000,001.',
    ],
    why: 'The 9’s-complement pairing turns a huge sum into identical small contributions. It is the same symmetry idea as in the Odometer Puzzle: across all padded n-digit strings each digit position is uniformly distributed, so the average digit is 4.5. Padding with leading zeros is legitimate because zeros do not change a number’s digit sum.',
  },
};

export function digitSumToPowerOfTen(n) {
  return 45 * n * 10 ** (n - 1) + 1;
}

export function bruteDigitSum(limit) {
  let sum = 0;
  for (let x = 1; x <= limit; x++) {
    for (const ch of String(x)) sum += Number(ch);
  }
  return sum;
}

export function pairedDigitSum(n) {
  let sum = 0;
  const limit = 10 ** n;
  for (let x = 0; x < limit / 2; x++) {
    const y = limit - 1 - x;
    sum += String(x).padStart(n, '0').split('').reduce((a, d) => a + Number(d), 0);
    sum += String(y).padStart(n, '0').split('').reduce((a, d) => a + Number(d), 0);
  }
  return sum + 1;
}

export function mount(root, api) {
  let n = 3;
  let answer = '';
  let finished = false;

  const labHost = h('div', { class: 'digits-lab' });
  const sizeHost = h('div', { class: 'digits-sizes' });
  const quizHost = h('div', { class: 'controls' });
  const feedback = h('p', { class: 'feedback' });

  function check() {
    if (finished) return;
    if (answer === '' || !Number.isFinite(Number(answer))) {
      api.setStatus('Enter the total digit sum for 1 through 1,000,000.', 'warn');
      return;
    }
    if (Number(answer) === digitSumToPowerOfTen(6)) {
      finished = true;
      render();
      api.win({ moves: 1, par: 1, detail: '27,000,001 = 45 · 6 · 10⁵ + 1. The +1 is the leading digit of 1,000,000 itself.' });
    } else {
      api.fail('incorrect digit sum');
      api.setStatus('Not yet. Use S(n) = 45n · 10ⁿ⁻¹ for 0 through 10ⁿ − 1, then add 1 for 10ⁿ itself.', 'bad');
      render();
    }
  }

  function render() {
    clear(sizeHost);
    [1, 2, 3, 4, 5].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished, onClick: () => { n = size; render(); },
    }, `n = ${size}`)));
    clear(labHost);
    labHost.append(
      h('div', { class: 'digits-eq' }, h('span', {}, '1 to 10'), h('sup', {}, String(n)), h('span', {}, ' → sum = '), h('strong', {}, String(digitSumToPowerOfTen(n)))),
      h('div', { class: 'digits-formula' }, `45 · ${n} · 10^${n - 1} + 1 = ${45 * n * 10 ** (n - 1)} + 1`),
      h('p', { class: 'note' }, `Range size ${(10 ** n).toLocaleString('en-US')}; 10ⁿ / 2 = ${(10 ** n / 2).toLocaleString('en-US')} complement pairs, each contributing ${9 * n}.`),
    );
    clear(quizHost);
    const input = numberInput({ value: answer, placeholder: 'total', min: 0, onEnter: check, ariaLabel: 'Digit sum from 1 to 1,000,000' });
    input.addEventListener('input', () => { answer = input.value; });
    input.disabled = finished;
    quizHost.append(
      h('label', { class: 'field' }, 'Total digit sum from 1 to 1,000,000', input),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check total'),
    );
    feedback.textContent = finished ? 'Correct: 27,000,001.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Lab n', value: n },
      { label: 'Partial total', value: digitSumToPowerOfTen(n).toLocaleString('en-US') },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'General instance · 1 to 10ⁿ'), h('strong', {}, 'Build the formula on smaller ranges')),
    sizeHost, labHost,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'The target · n = 6'), h('strong', {}, 'Total digit sum up to one million')),
    quizHost, feedback,
  );
  render();
  return () => {};
}
