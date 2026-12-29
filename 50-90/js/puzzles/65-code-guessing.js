import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 65,
  title: 'Code Guessing',
  difficulty: 'Medium',
  strategies: ['Decrease-and-conquer', 'Bitwise comparison', 'Information gathering'],
  page: '47',
  source: { hint: '76', solution: '135' },
  par: 'n questions',
  tagline: 'Change one bit of your query each time; the answer’s change tells you that bit of the code.',
  statement: 'A friend thinks of an n-bit string (for example 01011 for n = 5). You may ask n-bit strings; the answer is the number of positions where your string matches the secret code. Identify any n-bit code in at most n questions.',
  icon: '<rect x="4" y="10" width="24" height="12" rx="2"/><path d="M9 16h.01M15 16h.01M21 16h.01" stroke-width="3"/>',
  hints: [
    'A simple pattern of n query strings, each differing from the previous one in just one position, reveals the code one bit at a time.',
    'Ask 000…0 first. Its answer is the total number of zeros in the code. Then ask 100…0, 110…0, 1110…0, and so on — each flips one new position to 1.',
    'If the match count goes up when bit i flips from 0 to 1, the code’s bit i is 1; if it goes down, the bit is 0. After n − 1 bits are known, the first answer tells you the total zeros and hence the last bit.',
  ],
  solution: {
    answer: 'Ask the n queries 000…0, 100…0, 110…0, …, 11…10. Comparing consecutive match counts reveals the first n − 1 bits; the first answer then fixes the last bit.',
    steps: [
      'Let a₁ be the answer to 000…0. Since every 0 in the query matches a 0 in the code, a₁ is the total number of zeros in the secret code.',
      'Query 2 is 100…0. It differs from query 1 only in bit 1. If a₂ > a₁, the code’s first bit is 1 (the query gained a match); if a₂ < a₁, it is 0 (it lost a match).',
      'Query 3 is 110…0, differing from query 2 only in bit 2, so a₃ compared with a₂ reveals bit 2 in the same way. Continue; after query n, bits 1 through n − 1 are known.',
      'Count the zeros among those n − 1 known bits. If that count equals a₁, the last bit must be 1 (no extra zero); otherwise the last bit is 0.',
      'Exactly n questions are used, and the same argument works for every n-bit code.',
    ],
    why: 'Each query after the first isolates one new bit: because only that position changes, the difference between consecutive answers is +1 or −1 and identifies whether the query’s new bit matches the code. This is decrease-and-conquer — one bit is settled per question — and the first question acts as the parity-style check for the final bit.',
  },
};

export function matchCount(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] === b[i]) n += 1;
  return n;
}

export function suggestedQueries(n) {
  const qs = ['0'.repeat(n)];
  for (let k = 1; k < n; k++) qs.push('1'.repeat(k) + '0'.repeat(n - k));
  return qs;
}

export function decodeSuggested(answers, n) {
  const first = answers[0];
  const bits = [];
  for (let i = 1; i < n; i++) bits.push(answers[i] > answers[i - 1] ? '1' : '0');
  const zerosKnown = bits.filter((b) => b === '0').length;
  bits.push(zerosKnown === first ? '1' : '0');
  return bits.join('');
}

export function solveCode(code) {
  const n = code.length;
  const queries = suggestedQueries(n);
  const answers = queries.map((q) => matchCount(q, code));
  return { queries, answers, guess: decodeSuggested(answers, n) };
}

export function codeStrings(n) {
  return Array.from({ length: 2 ** n }, (_, i) => i.toString(2).padStart(n, '0'));
}

export function mount(root, api) {
  const n = 5;
  let code = codeStrings(n)[Math.floor(Math.random() * 2 ** n)];
  let query = '';
  let guess = '';
  let history = [];
  let finished = false;
  let feedback = '';

  const historyHost = h('div', { class: 'code-history' });
  const queryHost = h('div', { class: 'controls' });
  const guessHost = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset() {
    code = codeStrings(n)[Math.floor(Math.random() * 2 ** n)];
    query = '';
    guess = '';
    history = [];
    finished = false;
    feedback = '';
    api.setStatus(`A new ${n}-bit code is hidden. You have a budget of ${n} questions. Ask an n-bit string to learn how many positions match.`, 'info');
    render();
  }

  function validateBits(value, label) {
    if (!new RegExp(`^[01]{${n}}$`).test(value)) {
      api.setStatus(`${label} must be exactly ${n} bits, each 0 or 1.`, 'warn');
      return false;
    }
    return true;
  }

  function ask() {
    if (finished) return;
    if (!validateBits(query, 'Query')) return;
    const ans = matchCount(query, code);
    history = [...history, { query, answer: ans }];
    query = '';
    api.setStatus(`“${history.at(-1).query}” matches the code in ${ans} position${ans === 1 ? '' : 's'}.`, 'info');
    render();
  }

  function fillNextPattern() {
    if (finished) return;
    const idx = Math.min(history.length, n - 1);
    query = suggestedQueries(n)[idx];
    api.setStatus(`Pattern query ${idx + 1} inserted. Compare its answer with the previous one.`, 'info');
    render();
  }

  function submitGuess() {
    if (finished) return;
    if (!validateBits(guess, 'Guess')) return;
    if (history.length === 0) {
      api.setStatus('Ask at least one question before guessing.', 'warn');
      return;
    }
    if (guess === code) {
      finished = true;
      const q = history.length;
      render();
      api.win({
        moves: q, par: n, optimal: q <= n,
        detail: `The code was ${code}. You identified it in ${q} question${q === 1 ? '' : 's'} (the n-question strategy uses ${n}).`,
      });
    } else {
      api.fail('wrong code guess');
      feedback = `Not ${guess}. Possible codes remaining: ${candidates().length}. Keep asking.`;
      api.setStatus(feedback, 'bad');
      render();
    }
  }

  function candidates() {
    return codeStrings(n).filter((c) => history.every(({ query: q, answer }) => matchCount(q, c) === answer));
  }

  function render() {
    clear(historyHost);
    if (!history.length) historyHost.append(h('span', { class: 'note' }, 'No questions asked yet.'));
    history.forEach(({ query: q, answer }, i) => historyHost.append(h('span', { class: 'code-entry' },
      h('small', {}, `Q${i + 1}`), h('code', {}, q), h('span', { class: 'pill' }, `${answer} match${answer === 1 ? '' : 'es'}`),
    )));
    clear(queryHost);
    const qInput = h('input', { type: 'text', value: query, placeholder: 'e.g. 01011', maxlength: n, inputmode: 'numeric', 'aria-label': 'Query bit string', disabled: finished });
    qInput.addEventListener('input', () => { query = qInput.value.replace(/[^01]/g, '').slice(0, n); qInput.value = query; });
    qInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(); });
    queryHost.append(
      h('label', { class: 'field' }, `Query (${n} bits)`, qInput),
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: ask }, 'Ask'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || history.length >= n, onClick: fillNextPattern }, 'Insert next pattern query'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'New code'),
    );
    clear(guessHost);
    const gInput = h('input', { type: 'text', value: guess, placeholder: 'final code', maxlength: n, inputmode: 'numeric', 'aria-label': 'Final code guess', disabled: finished });
    gInput.addEventListener('input', () => { guess = gInput.value.replace(/[^01]/g, '').slice(0, n); gInput.value = guess; });
    gInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitGuess(); });
    guessHost.append(
      h('label', { class: 'field' }, 'Identify the code', gInput),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: submitGuess }, 'Submit guess'),
    );
    note.textContent = feedback || (history.length === 0
      ? 'Ask strings and watch the match count. The first answer gives the total number of zeros.'
      : `Comparing consecutive answers: a rise means the newly changed query bit is 1 in the code; a fall means it is 0.`);
    api.setStats([
      { label: 'Questions', value: `${history.length} / ${n}` },
      { label: 'Codes consistent', value: candidates().length },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, `Secret ${n}-bit code`), h('strong', {}, 'Ask for match counts, then name the code')),
    historyHost, queryHost, guessHost, note,
  );
  reset();
  return () => {};
}
