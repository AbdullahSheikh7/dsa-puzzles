import { h, clear } from '../engine/dom.js';
import { numberInput } from './_kit.js';

export const meta = {
  id: 55,
  title: 'Odometer Puzzle',
  difficulty: 'Medium',
  strategies: ['Combinatorial counting', 'Complement counting', 'Symmetry'],
  page: '45',
  source: { hint: '75', solution: '125' },
  par: '468,559 readings · 600,000 ones',
  tagline: 'Count the readings without a 1, or notice that all ten digits share the display equally.',
  statement: 'A car odometer displays every six-digit combination from 000000 to 999999. How many readings contain at least one digit 1? Across the whole range, how many times is the digit 1 displayed in total?',
  icon: '<rect x="3" y="9" width="26" height="14" rx="3"/><path d="M8 13v6M14 13v6M20 13v6M26 13v6"/>',
  hints: [
    'Answer the first question by counting the complement. How many six-digit readings avoid the digit 1 entirely?',
    'Each of the six positions can be any of the nine digits other than 1, so there are 9⁶ readings with no 1. For the second question, use symmetry across the ten digit symbols.',
    'Readings with at least one 1: 10⁶ − 9⁶ = 1,000,000 − 531,441 = 468,559. Total digits displayed is 6 · 10⁶; each of the ten digits appears equally often, so digit 1 appears 6 · 10⁶ / 10 = 600,000 times.',
  ],
  solution: {
    answer: '468,559 readings contain at least one 1, and the digit 1 is displayed 600,000 times in total.',
    steps: [
      'There are 10⁶ = 1,000,000 six-digit readings including leading zeros.',
      'A reading with no digit 1 has 9 choices in each of the 6 positions: 9⁶ = 531,441. Therefore 1,000,000 − 531,441 = 468,559 readings contain at least one 1.',
      'The total number of digit appearances in all readings is 6 · 10⁶ = 6,000,000.',
      'By symmetry every one of the ten digits appears in each position equally often, so digit 1 appears 6,000,000 / 10 = 600,000 times.',
    ],
    why: 'Complementary counting avoids inclusion–exclusion: “at least one 1” is much harder to count directly than “no 1 at all.” The total-occurrence question is solved by a symmetry invariant: permuting the digit labels does not change the number of readings, so every digit symbol has the same total count.',
  },
};

export const ODOMETER_MAX = 999999;

export function odometerDigits(value) {
  return String(Math.max(0, Math.min(ODOMETER_MAX, Math.trunc(value)))).padStart(6, '0').split('');
}

export function containsOne(value) {
  return odometerDigits(value).includes('1');
}

export function countOnesInReading(value) {
  return odometerDigits(value).filter((d) => d === '1').length;
}

export function readingsWithAtLeastOneOne(digits = 6) {
  return 10 ** digits - 9 ** digits;
}

export function totalDigitOneDisplayed(digits = 6) {
  return (digits * 10 ** digits) / 10;
}

export function mount(root, api) {
  let value = 101111;
  let answerReadings = '';
  let answerTotal = '';
  let finished = false;

  const wheels = h('div', { class: 'odo-wheels', role: 'group', 'aria-label': 'Six-digit odometer' });
  const readout = h('div', { class: 'odo-readout' });
  const controls = h('div', { class: 'controls' });
  const quiz = h('div', { class: 'odo-quiz' });
  const feedback = h('p', { class: 'feedback' });

  function bump(index, delta) {
    if (finished) return;
    const step = 10 ** (5 - index);
    value = (value + delta * step + 1000000) % 1000000;
    api.setStatus(`Odometer moved to ${odometerDigits(value).join('')}. ${containsOne(value) ? 'It contains' : 'It has no'} digit 1.`, 'info');
    render();
  }

  function jumpTo(next) {
    if (finished) return;
    value = Math.max(0, Math.min(ODOMETER_MAX, next));
    render();
  }

  function check() {
    if (finished) return;
    const a = Number(answerReadings);
    const b = Number(answerTotal);
    if (!Number.isFinite(a) || !Number.isFinite(b) || answerReadings === '' || answerTotal === '') {
      api.setStatus('Enter both totals before checking.', 'warn');
      return;
    }
    const okA = a === readingsWithAtLeastOneOne();
    const okB = b === totalDigitOneDisplayed();
    if (okA && okB) {
      finished = true;
      render();
      api.win({ moves: 1, par: 2, detail: '468,559 readings contain a 1; the digit 1 is displayed 600,000 times in total.' });
    } else {
      api.fail('incorrect odometer totals');
      api.setStatus(!okA && !okB
        ? 'Both totals need another look — try the complement 10⁶ − 9⁶ and the symmetry argument.'
        : !okA
          ? `The digit-count total is right. For “at least one 1”, subtract the no-1 readings 9⁶ from 10⁶.`
          : `The reading count is right. There are 6,000,000 digit appearances shared equally by ten digits.`, 'bad');
      render();
    }
  }

  function render() {
    clear(wheels);
    odometerDigits(value).forEach((d, i) => {
      wheels.append(h('div', { class: `odo-wheel${d === '1' ? ' is-one' : ''}` },
        h('button', { type: 'button', class: 'odo-step', 'aria-label': `Increase digit ${i + 1}`, disabled: finished, onClick: () => bump(i, 1) }, '▲'),
        h('span', { class: 'odo-digit', 'aria-label': `Digit ${i + 1}: ${d}` }, d),
        h('button', { type: 'button', class: 'odo-step', 'aria-label': `Decrease digit ${i + 1}`, disabled: finished, onClick: () => bump(i, -1) }, '▼'),
      ));
    });
    clear(readout);
    readout.append(
      h('span', { class: 'odo-reading' }, odometerDigits(value).join('')),
      h('span', { class: `pill${containsOne(value) ? ' accent' : ''}` }, containsOne(value) ? 'contains 1' : 'no 1'),
      h('span', { class: 'pill' }, `${countOnesInReading(value)} one${countOnesInReading(value) === 1 ? '' : 's'} shown`),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished, onClick: () => jumpTo(0) }, '000000'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished, onClick: () => jumpTo(111111) }, '111111'),
      h('button', { type: 'button', class: 'btn small ghost', disabled: finished, onClick: () => jumpTo(999999) }, '999999'),
    );
    clear(quiz);
    const rInput = numberInput({ value: answerReadings, placeholder: 'readings', min: 0, onEnter: check, ariaLabel: 'Readings containing at least one 1' });
    rInput.addEventListener('input', () => { answerReadings = rInput.value; });
    rInput.disabled = finished;
    const tInput = numberInput({ value: answerTotal, placeholder: 'total 1s', min: 0, onEnter: check, ariaLabel: 'Total times digit 1 is displayed' });
    tInput.addEventListener('input', () => { answerTotal = tInput.value; });
    tInput.disabled = finished;
    quiz.append(
      h('label', { class: 'field' }, 'Readings containing at least one 1', rInput),
      h('label', { class: 'field' }, 'Total times digit 1 appears', tInput),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check both totals'),
    );
    feedback.textContent = finished ? 'Correct: 1,000,000 − 531,441 = 468,559 and 6,000,000 / 10 = 600,000.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Reading', value: String(value).padStart(6, '0') },
      { label: 'Ones here', value: countOnesInReading(value) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Odometer lab'), h('strong', {}, 'Spin the wheels and inspect individual readings')),
    wheels, readout, controls,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Count the whole range'), h('strong', {}, 'From 000000 to 999999')),
    quiz, feedback,
  );
  render();
  return () => {};
}
