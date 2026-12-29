import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 59,
  title: 'Hats of Two Colors',
  difficulty: 'Medium',
  strategies: ['Induction', 'Common knowledge', 'Decrease-and-conquer'],
  page: '46',
  source: { hint: '75', solution: '129' },
  par: 'k-th line-up',
  tagline: 'Silence is information: k − 1 empty line-ups tell everyone there are at least k black hats.',
  statement: 'Twelve prisoners each wear a black or white hat; at least one hat is black and everyone knows this. Each sees all hats except their own. Every five minutes they line up, and any prisoner may step forward. To be freed, exactly the prisoners wearing black hats must step forward together. How can they pass the test?',
  icon: '<path d="M7 17c0-7 4-11 9-11s9 4 9 11H7z"/><path d="M4 23c5-3 19-3 24 1v4H4z"/>',
  hints: [
    'Suppose only one hat is black. How does its wearer know? What do the others do?',
    'If exactly k hats are black, every black-hat wearer sees k − 1 black hats. Nobody can be sure until k − 1 line-ups pass with nobody stepping forward; that silence proves there are at least k black hats.',
    'On the k-th line-up, each black-hat prisoner sees k − 1 black hats and knows there must be at least k, so their own hat must be black. White-hat prisoners see k black hats and stay put. With 12 prisoners the latest possible winning line-up is the 11th.',
  ],
  solution: {
    answer: 'If there are k black hats, nobody steps forward for the first k − 1 line-ups; on the k-th line-up all k black-hat prisoners step forward together.',
    steps: [
      'k = 1: the sole black-hat prisoner sees only white hats. Since there is at least one black hat, it must be theirs, so they step forward at the first line-up.',
      'Inductive step: assume the rule is known for k − 1 black hats. If there are k black hats, each black-hat wearer sees k − 1 black hats and waits to see whether those prisoners step forward at line-up k − 1.',
      'When nobody steps forward at line-up k − 1, everyone learns there are at least k black hats. A black-hat wearer sees only k − 1, so their own must be the k-th black hat.',
      'At line-up k, all k black-hat wearers step forward simultaneously. White-hat wearers see k black hats, know their own is not among the k, and remain still.',
      'Since at least one hat is each colour, k ≤ 11. The prisoners are freed by the 11th line-up at the latest.',
    ],
    why: 'The prisoners use time and silence as public information: each empty line-up eliminates one possible value of k for everyone at once. This is an inductive, decrease-and-conquer argument from the k = 1 case, and it works only because everyone knows that everyone is rational and that everyone knows the “at least one black hat” fact.',
  },
};

export const PRISONER_COUNT = 12;

export function stepRoundFor(blackHats) {
  return blackHats;
}

export function maxStepRound(n = PRISONER_COUNT) {
  return n - 1;
}

/** Which prisoners step forward on a given line-up. */
export function prisonersStepping(hats, round) {
  const black = hats.map((hat, i) => (hat === 'B' ? i : -1)).filter((i) => i >= 0);
  return round === black.length ? black : [];
}

export function makeHatScenario(n = PRISONER_COUNT, blackCount = 2 + Math.floor(Math.random() * 7)) {
  const hats = [...Array(blackCount).fill('B'), ...Array(n - blackCount).fill('W')];
  for (let i = hats.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [hats[i], hats[j]] = [hats[j], hats[i]];
  }
  return hats;
}

export function mount(root, api) {
  let hats = makeHatScenario();
  let round = 0;
  let log = [];
  let steppedRound = null;
  let finished = false;
  const answerRound = 'k';
  let answerLatest = '';
  let latestField = null;

  const lineHost = h('div', { class: 'hats-line' });
  const logHost = h('div', { class: 'hats-log' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'hats-quiz' });
  const feedback = h('p', { class: 'feedback' });

  function reset() {
    if (finished) return;
    hats = makeHatScenario();
    round = 0;
    log = [];
    steppedRound = null;
    api.setStatus('The warden calls the first line-up. Advance one line-up at a time and watch who steps forward.', 'info');
    render();
  }

  function nextLineup() {
    if (finished || steppedRound != null) return;
    round += 1;
    const steppers = prisonersStepping(hats, round);
    log.push({ round, steppers: steppers.slice() });
    if (steppers.length) {
      steppedRound = round;
      api.setStatus(`${steppers.length} prisoner${steppers.length === 1 ? '' : 's'} stepped forward at line-up ${round}. The test is passed!`, 'good');
    } else {
      api.setStatus(`Line-up ${round}: nobody steps forward. Everyone now knows there are more than ${round} black hats.`, 'info');
    }
    render();
  }

  function check() {
    if (finished) return;
    if (steppedRound == null) {
      api.setStatus('Advance line-ups until the black-hat prisoners step forward, then answer the general question.', 'warn');
      return;
    }
    if (answerLatest !== '11') {
      api.setStatus('Choose a value for the latest possible winning line-up.', 'warn');
      return;
    }
    finished = true;
    render();
    api.win({ moves: steppedRound, par: 11, detail: `With ${steppedRound} black hats, they stepped forward on line-up ${steppedRound}. In general k black hats win on line-up k, and with 12 prisoners the latest is line-up 11.` });
  }

  function render() {
    clear(lineHost);
    hats.forEach((hat, i) => {
      const stepped = steppedRound != null && log.at(-1)?.steppers.includes(i);
      const revealed = steppedRound != null;
      lineHost.append(h('div', { class: `hat-prisoner${stepped ? ' stepped' : ''}${revealed && hat === 'B' ? ' black' : ''}` },
        h('span', { class: 'hat-cap' }, revealed && hat === 'B' ? 'B' : '?'),
        h('span', { class: 'hat-person' }),
        h('small', {}, `P${i + 1}${stepped ? ' · steps' : ''}`),
      ));
    });
    clear(logHost);
    if (!log.length) logHost.append(h('span', { class: 'note' }, 'No line-ups yet.'));
    log.forEach((entry) => logHost.append(h('span', { class: `pill${entry.steppers.length ? ' solved' : ''}` },
      `Line-up ${entry.round}: ${entry.steppers.length ? `${entry.steppers.length} step forward` : 'nobody moves'}`)));
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn primary', disabled: finished || steppedRound != null, onClick: nextLineup }, `Call line-up ${round + 1} →`),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'New hat arrangement'),
    );
    clear(quizHost);
    const latestSelect = selectField('Latest possible winning line-up with 12 prisoners', [
      ['', 'Choose…'], ['6', 'Line-up 6'], ['10', 'Line-up 10'], ['11', 'Line-up 11'], ['12', 'Line-up 12'],
    ], answerLatest, (v) => { answerLatest = v; }, { disabled: finished });
    latestField = latestSelect;
    quizHost.append(
      h('div', { class: 'hats-rule' }, 'General rule: with exactly k black hats, the black-hat prisoners step forward on line-up ', h('strong', {}, 'k'), '.'),
      latestSelect,
      h('button', { type: 'button', class: 'btn accent', disabled: finished || steppedRound == null, onClick: check }, 'Check reasoning'),
    );
    feedback.textContent = finished ? 'Correct. Silence for k − 1 rounds is the public proof that k black hats exist.' : '';
    feedback.className = `feedback ${finished ? 'good' : ''}`;
    api.setStats([
      { label: 'Line-ups', value: round },
      { label: 'Black hats', value: steppedRound == null ? '?' : String(steppedRound) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'The warden’s yard'), h('strong', {}, 'Advance the line-ups')),
    lineHost, logHost, controls,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'General case'), h('strong', {}, 'When does the group step forward?')),
    quizHost, feedback,
  );
  render();
  return () => {};
}
