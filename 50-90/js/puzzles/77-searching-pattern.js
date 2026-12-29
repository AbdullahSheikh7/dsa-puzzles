import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 77,
  title: 'Searching for a Pattern',
  difficulty: 'Medium',
  strategies: ['Pattern recognition', 'Proof by algebra', 'Number bases'],
  page: '51',
  source: { hint: '76', solution: '146' },
  par: 'decimal breaks at k = 10',
  tagline: 'Repunit squares climb 123…321 in base ten until carries appear; in binary the pattern never stops.',
  statement: 'Multiply 1 × 1, 11 × 11, 111 × 111, 1111 × 1111, and so on. Will the pattern 1, 121, 12321, 1234321, … continue for longer strings of 1s? What happens if the repunits are read as binary numbers instead?',
  icon: '<path d="M5 8h22v16H5z"/><path d="M9 12h4M9 16h5M9 20h3M19 12l4 4M23 12l-4 4"/>',
  hints: [
    'Check the tenth decimal repunit carefully. Each run of k ones has a place-value pattern that works only while the diagonal sums 1, 2, …, k, …, 2, 1 stay below the base.',
    'In base ten the digit sums along diagonals exceed 9 for k ≥ 10, so carries appear. In base two, (2ᵏ − 1)² = 2²ᵏ − 2ᵏ⁺¹ + 1 = (k−1 ones)(k zeros)1, which has no carries.',
    'The decimal pattern holds for k = 1, 2, …, 9; the tenth fails: 1,111,111,111² = 1,234,567,900,987,654,321. In binary every k gives 111…1100…001: k − 1 ones, k zeros, then 1.',
  ],
  solution: {
    answer: 'No for decimal: 123…k…321 holds only through k = 9 ones; at k = 10 carries give 1,111,111,111² = 1,234,567,900,987,654,321. For binary repunits the pattern continues for every k: the square is (k − 1 ones) followed by k zeros and a final 1.',
    steps: [
      'A decimal repunit with k ones is Rₖ = (10ᵏ − 1)/9. Squaring the digit string without carries gives diagonal sums 1, 2, …, k, …, 2, 1, producing 123…k…321.',
      'Those coefficients stop being valid digits once k ≥ 10: the central diagonal sum reaches 10 and carries into neighbouring positions. The first failure is k = 10, where 1111111111² = 1234567900987654321.',
      'For binary repunits, Rₖ = 2ᵏ − 1. Squaring gives Rₖ² = 2²ᵏ − 2ᵏ⁺¹ + 1.',
      'Write 2²ᵏ as a 1 followed by 2k zeros and subtract 2ᵏ⁺¹ (a 1 followed by k + 1 zeros). The result is k − 1 leading ones, then k zeros, then a final 1 — for every k ≥ 1 (with the k = 1 case reading simply 1).',
      'Thus binary has an all-k algebraic pattern, while the decimal palindrome is only a base-ten accident that fails at ten ones.',
    ],
    why: 'The decimal pattern is a no-carry phenomenon: repunit multiplication creates diagonal sums equal to 1, 2, …, k, …, 1, which are valid base-10 digits only while k ≤ 9. The binary proof is exact algebra with powers of two. Recognising that base representation controls carries explains why the two bases behave differently.',
  },
};

export function repunit(k, base = 10) {
  const b = BigInt(base);
  let value = 0n;
  for (let i = 0; i < k; i++) value = value * b + 1n;
  return value;
}

export function repunitSquare(k, base = 10) {
  const r = repunit(k, base);
  return r * r;
}

export function repunitSquareString(k, base = 10) {
  return repunitSquare(k, base).toString(base);
}

export function decimalPalindrome(k) {
  let s = '';
  for (let i = 1; i <= k; i++) s += String(i);
  for (let i = k - 1; i >= 1; i--) s += String(i);
  return s;
}

export function decimalPatternHolds(k) {
  return k >= 1 && k <= 9 && repunitSquareString(k, 10) === decimalPalindrome(k);
}

export function binaryPatternString(k) {
  if (k === 1) return '1';
  return `${'1'.repeat(k - 1)}${'0'.repeat(k)}1`;
}

export function binaryPatternHolds(k) {
  return repunitSquareString(k, 2) === binaryPatternString(k);
}

export const TENTH_DECIMAL_SQUARE = repunitSquareString(10, 10);

export function mount(root, api) {
  let base = 10;
  let k = 1;
  let decimalLimit = '';
  let binaryContinues = '';
  let tenthSquare = '';
  let seenTenth = false;
  let finished = false;

  const labHost = h('div', { class: 'pattern-lab' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'pattern-quiz' });
  const feedback = h('p', { class: 'feedback' });

  function setK(next) {
    if (finished) return;
    k = Math.max(1, Math.min(12, next));
    if (base === 10 && k >= 10) seenTenth = true;
    api.setStatus(`${base === 10 ? 'Decimal' : 'Binary'} repunit with ${k} one${k === 1 ? '' : 's'}: the square is ${repunitSquareString(k, base)}.`, 'info');
    render();
  }

  function setBase(nextBase) {
    if (finished) return;
    if (base === 10 && k >= 10) seenTenth = true;
    base = nextBase;
    render();
  }

  function check() {
    if (finished) return;
    if (!decimalLimit || !binaryContinues || tenthSquare.replace(/[,\s]/g, '') === '') {
      api.setStatus('Answer all three parts of the pattern question.', 'warn');
      return;
    }
    const cleanSquare = tenthSquare.replace(/[,\s]/g, '');
    const ok = decimalLimit === '9' && binaryContinues === 'yes' && cleanSquare === TENTH_DECIMAL_SQUARE;
    if (ok) {
      finished = true;
      render();
      api.win({
        moves: 1,
        par: 1,
        detail: `Decimal palindromes hold through k = 9; k = 10 gives ${TENTH_DECIMAL_SQUARE}. Binary repunit squares keep the no-carry pattern for every k.`,
      });
    } else {
      api.fail('incorrect pattern answer');
      api.setStatus(decimalLimit !== '9'
        ? 'Check the largest number of decimal ones before a carry breaks the palindrome.'
        : binaryContinues !== 'yes'
          ? 'Recheck the algebra (2ᵏ − 1)² = 2²ᵏ − 2ᵏ⁺¹ + 1 in base two.'
          : 'The tenth decimal square is not quite right — compute 1,111,111,111² or step the lab to k = 10.', 'bad');
      render();
    }
  }

  function render() {
    clear(labHost);
    const actual = repunitSquareString(k, base);
    const expected = base === 10 ? decimalPalindrome(k) : binaryPatternString(k);
    const holds = base === 10 ? decimalPatternHolds(k) : binaryPatternHolds(k);
    labHost.append(
      h('div', { class: 'pattern-switch' },
        h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(base === 10), disabled: finished, onClick: () => setBase(10) }, 'Decimal'),
        h('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(base === 2), disabled: finished, onClick: () => setBase(2) }, 'Binary'),
      ),
      h('div', { class: 'pattern-expression' },
        h('span', { class: 'pattern-repunit' }, (base === 10 ? '1' : '1').repeat(k)),
        h('sup', {}, '2'),
        h('span', {}, ' = '),
        h('strong', { class: holds ? 'pattern-ok' : 'pattern-break' }, actual),
      ),
      h('div', { class: 'pattern-compare' },
        h('span', { class: `pill${holds ? ' solved' : ''}` }, holds ? 'pattern holds' : 'pattern breaks'),
        h('span', { class: 'pill' }, `expected: ${expected.length > 24 ? `${expected.slice(0, 24)}…` : expected}`),
      ),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished || k <= 1, onClick: () => setK(k - 1) }, '← fewer ones'),
      h('span', { class: 'pill' }, `k = ${k} · base ${base}`),
      h('button', { type: 'button', class: 'btn small primary', disabled: finished || k >= 12, onClick: () => setK(k + 1) }, 'more ones →'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished || k >= 10, onClick: () => { k = 10; setK(10); } }, 'Jump to k = 10'),
    );
    clear(quizHost);
    quizHost.append(
      selectField('Largest k where decimal 123…k…321 still holds', [['', 'Choose…'], ['9', 'k = 9'], ['10', 'k = 10'], ['12', 'k = 12'], ['Forever', 'Forever']], decimalLimit, (v) => { decimalLimit = v; }, { disabled: finished }),
      selectField('Does the binary pattern continue for every k?', [['', 'Choose…'], ['yes', 'Yes'], ['no', 'No']], binaryContinues, (v) => { binaryContinues = v; }, { disabled: finished }),
      h('label', { class: 'field' }, 'Exact decimal value of 1,111,111,111²',
        (() => {
          const input = h('input', { type: 'text', value: tenthSquare, placeholder: 'digits', inputmode: 'numeric', disabled: finished, 'aria-label': 'Square of ten decimal ones' });
          input.addEventListener('input', () => { tenthSquare = input.value; });
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
          return input;
        })()),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check pattern conclusion'),
    );
    feedback.textContent = finished ? `Correct. Decimal stops at 9; binary continues forever; ten-ones square = ${TENTH_DECIMAL_SQUARE}.` : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Repunit length', value: k },
      { label: 'Base', value: base },
      { label: 'Pattern', value: holds ? 'holds' : 'breaks' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Repunit square lab'), h('strong', {}, 'Grow the string of ones in base 10 or base 2')),
    labHost, controls,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Conclusion'), h('strong', {}, 'Where does the pattern live?')),
    quizHost, feedback,
  );
  render();
  return () => {};
}
