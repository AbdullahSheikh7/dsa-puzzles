import { h, clear } from '../engine/dom.js';
import { numberInput, selectField } from './_kit.js';

export const meta = {
  id: 57,
  title: 'Fibonacci’s Rabbits Problem',
  difficulty: 'Medium',
  strategies: ['Recurrences', 'Iterative computation', 'Modelling'],
  page: '46',
  source: { hint: '75', solution: '126' },
  par: '233 pairs after 12 months',
  tagline: 'Every pair needs a month to mature, then produces a newborn pair each month after.',
  statement: 'Start with one newborn pair of rabbits. A pair is not fertile in its first month, but from the end of its second month onward it produces one new newborn pair every month. How many pairs are there after a year?',
  icon: '<path d="M11 27c0-6 2-10 5-10s5 4 5 10M13 10c-2-5-1-8 1-8s3 3 2 7M19 10c2-5 1-8-1-8s-3 3-2 7"/><circle cx="13" cy="15" r="1"/><circle cx="19" cy="15" r="1"/>',
  hints: [
    'Set up an equation expressing the number of rabbits after n months in terms of earlier months.',
    'At the end of month n, the population is last month’s population plus the newborns. Only pairs that existed two months ago are old enough to produce, so R(n) = R(n − 1) + R(n − 2).',
    'Start with R(0) = 1, R(1) = 1. The sequence runs 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, so after 12 months there are 233 pairs.',
  ],
  solution: {
    answer: 'After 12 months there are 233 pairs of rabbits.',
    steps: [
      'Let R(n) be the number of pairs at the end of month n. Initially R(0) = 1 newborn pair, and after one month R(1) = 1 (still immature).',
      'For n > 1, every pair present at month n − 1 is still present, and every pair present at month n − 2 is now old enough to produce one new pair. So R(n) = R(n − 1) + R(n − 2).',
      'Compute forward: R(2) = 2, R(3) = 3, R(4) = 5, R(5) = 8, R(6) = 13, R(7) = 21, R(8) = 34, R(9) = 55, R(10) = 89, R(11) = 144, R(12) = 233.',
      'This is the Fibonacci sequence shifted by one: R(n) = F(n + 1) with F(0) = 0, F(1) = 1.',
    ],
    why: 'The modelling step is the recurrence: the population at month n splits into the pairs already alive at n − 1 and the newborn pairs, whose number equals the population at n − 2 because only those pairs have had two months to mature. Iterating the recurrence n times takes linear time; the closed form via the golden ratio gives an alternative check.',
  },
};

export function rabbitPairs(n) {
  let a = 1, b = 1;
  if (n <= 0) return 1;
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}

export function rabbitSequence(n) {
  const out = [1];
  if (n === 0) return out;
  out.push(1);
  while (out.length <= n) out.push(out.at(-1) + out.at(-2));
  return out;
}

export function rabbitBreakdown(n) {
  const total = rabbitPairs(n);
  const newborns = n >= 2 ? rabbitPairs(n - 2) : 0;
  return { month: n, total, newborns, mature: total - newborns };
}

export function mount(root, api) {
  let month = 0;
  let answerPairs = '';
  let recurrence = '';
  let finished = false;

  const monthHost = h('div', { class: 'rabbit-month' });
  const tableHost = h('div', { class: 'rabbit-table' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'rabbit-quiz' });
  const feedback = h('p', { class: 'feedback' });

  function nextMonth() {
    if (finished || month >= 12) return;
    month += 1;
    api.setStatus(month >= 12 ? 'Twelve months have passed. Read off the population and identify the recurrence.' : `Month ${month}: ${rabbitPairs(month)} pairs.`, 'info');
    render();
  }

  function reset() {
    if (finished) return;
    month = 0;
    render();
  }

  function check() {
    if (finished) return;
    if (month < 12) {
      api.setStatus('Run the rabbit lab all the way to month 12 before submitting your answer.', 'warn');
      return;
    }
    const value = Number(answerPairs);
    if (!Number.isInteger(value) || !recurrence) {
      api.setStatus('Enter the month-12 population and choose the recurrence.', 'warn');
      return;
    }
    if (value === rabbitPairs(12) && recurrence === 'sum-prev-two') {
      finished = true;
      render();
      api.win({ moves: 12, par: 12, detail: 'R(12) = 233. Each month’s population is the sum of the previous two months: R(n) = R(n − 1) + R(n − 2).' });
    } else {
      api.fail('incorrect rabbit answer');
      api.setStatus(value !== rabbitPairs(12)
        ? 'Not the month-12 total — list the sequence carefully through 12 terms.'
        : 'The recurrence is not right: newborns at month n come from pairs alive at month n − 2.', 'bad');
      render();
    }
  }

  function render() {
    clear(monthHost);
    const b = rabbitBreakdown(month);
    monthHost.append(
      h('div', { class: 'rabbit-card' }, h('span', {}, 'Month'), h('strong', {}, String(month).padStart(2, '0'))),
      h('div', { class: 'rabbit-card' }, h('span', {}, 'Total pairs'), h('strong', {}, String(b.total))),
      h('div', { class: 'rabbit-card newborn' }, h('span', {}, 'Newborn'), h('strong', {}, String(b.newborns))),
      h('div', { class: 'rabbit-card mature' }, h('span', {}, 'Mature'), h('strong', {}, String(b.mature))),
    );
    clear(tableHost);
    rabbitSequence(12).forEach((v, i) => {
      tableHost.append(h('div', { class: `rabbit-cell${i === month ? ' current' : ''}${i > month ? ' future' : ''}` },
        h('small', {}, `m${i}`), h('strong', {}, String(v))));
    });
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || month >= 12, onClick: nextMonth }, month >= 12 ? 'Year complete' : `Grow to month ${month + 1} →`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || month === 0 || month === 12, onClick: reset }, 'Restart year'),
    );
    clear(quizHost);
    const input = numberInput({ value: answerPairs, placeholder: 'pairs', min: 0, onEnter: check, ariaLabel: 'Pairs after 12 months' });
    input.addEventListener('input', () => { answerPairs = input.value; });
    input.disabled = finished;
    quizHost.append(
      h('label', { class: 'field' }, 'Pairs after 12 months', input),
      selectField('Recurrence', [
        ['', 'Choose…'],
        ['sum-prev-two', 'R(n) = R(n − 1) + R(n − 2)'],
        ['double-prev', 'R(n) = 2R(n − 1)'],
        ['prev-plus-n', 'R(n) = R(n − 1) + n'],
        ['square-prev', 'R(n) = R(n − 1)²'],
      ], recurrence, (v) => { recurrence = v; }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check year-end answer'),
    );
    feedback.textContent = finished ? 'Correct: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Month', value: `${month} / 12` },
      { label: 'Pairs', value: b.total },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Rabbitry'), h('strong', {}, 'Grow the population month by month')),
    monthHost, tableHost, controls,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'A year later'), h('strong', {}, 'Population and recurrence')),
    quizHost, feedback,
  );
  render();
  return () => {};
}
