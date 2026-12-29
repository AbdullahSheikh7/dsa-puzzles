import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 81,
  title: 'Celebrity Problem Revisited',
  difficulty: 'Medium',
  strategies: ['Decrease-by-one', 'Elimination', 'Adversary lower bounds'],
  page: '51',
  source: { hint: '77', solution: '149' },
  par: '3n − 4 questions',
  tagline: 'A celebrity knows nobody and is known by everyone — find one, or prove none exists, without asking everyone about everyone.',
  statement: 'A celebrity among n people is someone who knows nobody but is known by everybody else. Identify a celebrity, or determine that none exists, by asking questions of the form “Does A know B?”. Design an efficient algorithm and find the largest number of questions it needs in the worst case.',
  icon: '<circle cx="16" cy="7" r="3"/><circle cx="6" cy="23" r="2.5"/><circle cx="16" cy="24" r="2.5"/><circle cx="26" cy="23" r="2.5"/><path d="M16 10v14M8 21l6-6M24 21l-6-6" opacity=".5"/><path d="M14 5l2 4 2-4"/>',
  hints: [
    'Compare two people A and B with one question: “Does A know B?” If yes, A cannot be the celebrity; if no, B cannot be the celebrity. Either way one person is eliminated.',
    'Repeat the elimination until one candidate remains — that takes n − 1 questions. Then verify the candidate by checking the two celebrity conditions against the people eliminated.',
    'The book’s recursive decrease-by-one algorithm needs Q(n) = Q(n − 1) + 3 with Q(1) = 0 and Q(2) = 2, giving Q(n) = 3n − 4 for n > 1. For n = 5 that is 11 questions in the worst case. The verification can reuse one earlier answer, so only 3n − 4 are needed, not 3n − 3.',
  ],
  solution: {
    answer: 'Repeatedly eliminate one person with one question, then verify the sole survivor; the worst case is Q(1) = 0 and Q(n) = 3n − 4 for n > 1 (Q(2) = 2).',
    steps: [
      'If n = 1, that person is a celebrity by definition and no question is needed. If n = 2, ask A whether A knows B and B whether B knows A; at most 2 questions decide.',
      'For n > 2, choose two people A and B and ask whether A knows B. If yes, remove A from the candidate set; if no, remove B. The removed person cannot be a celebrity.',
      'Recursively solve the problem on the n − 1 remaining candidates. If that group has no celebrity, the original group cannot have one either, because the removed person was already ruled out.',
      'If the recursive solution returns a celebrity C other than A or B, verify C against the removed person: ask whether C knows that person and, if not, whether that person knows C. If the survivor is A or B, only one extra question is needed to check the other person.',
      'This gives Q(n) = Q(n − 1) + 3 for n > 2 with Q(2) = 2, so Q(n) = 2 + 3(n − 2) = 3n − 4.',
      'The bound is tight in the worst case: an adversary can keep the outcome ambiguous until the elimination and verification questions are made.',
    ],
    why: 'Each yes/no query knocks at most one of the two people involved out of contention, so n − 1 questions are required just to reduce the candidates to one. Verifying that survivor for the two celebrity conditions needs at most three more per level of the recursion (with one pair checked together), giving the arithmetic progression 3n − 4. The decrease-by-one viewpoint turns an apparent n(n − 1) web of questions into a linear tournament plus a short verification.',
  },
};

export function maxCelebrityQuestions(n) {
  if (n <= 1) return 0;
  return 3 * n - 4;
}

export function isCelebrity(knows, candidate) {
  const n = knows.length;
  if (candidate < 0 || candidate >= n) return false;
  for (let j = 0; j < n; j++) {
    if (j === candidate) continue;
    if (knows[candidate][j]) return false;
    if (!knows[j][candidate]) return false;
  }
  return true;
}

export function celebrityByElimination(knows) {
  const n = knows.length;
  if (n === 0) return -1;
  if (n === 1) return 0;
  const candidates = Array.from({ length: n }, (_, i) => i);
  while (candidates.length > 1) {
    const a = candidates[candidates.length - 2];
    const b = candidates[candidates.length - 1];
    if (knows[a][b]) candidates.splice(candidates.length - 2, 1);
    else candidates.pop();
  }
  return isCelebrity(knows, candidates[0]) ? candidates[0] : -1;
}

/** Simulate the full questioning algorithm: elimination, then verification, counting questions. */
export function solveCelebrity(knows) {
  const n = knows.length;
  let questions = 0;
  if (n <= 1) return { celebrity: n === 1 ? 0 : -1, questions: 0 };
  const ask = (a, b) => { questions += 1; return knows[a][b]; };
  const candidates = Array.from({ length: n }, (_, i) => i);
  let known = null; // one direction already learned about the final survivor and one opponent
  while (candidates.length > 1) {
    const a = candidates[candidates.length - 2];
    const b = candidates[candidates.length - 1];
    if (ask(a, b)) {
      candidates.splice(candidates.length - 2, 1);
      // a knows b, so if b is the survivor we already know b is known by a
      if (candidates.length === 1) known = { who: b, other: a, dir: 'other-knows' };
    } else {
      candidates.pop();
      // a does not know b, so if a is the survivor we already know a knows nobody named b
      if (candidates.length === 1) known = { who: a, other: b, dir: 'who-not-know' };
    }
  }
  const c = candidates[0];
  for (let i = 0; i < n; i++) {
    if (i === c) continue;
    if (known && known.dir === 'who-not-know' && i === known.other) continue;
    if (ask(c, i)) return { celebrity: -1, questions };
  }
  for (let i = 0; i < n; i++) {
    if (i === c) continue;
    if (known && known.dir === 'other-knows' && i === known.other) continue;
    if (!ask(i, c)) return { celebrity: -1, questions };
  }
  return { celebrity: c, questions };
}

export function buildKnows(n, celebrityIndex) {
  const knows = Array.from({ length: n }, () => new Array(n).fill(false));
  if (celebrityIndex != null) {
    for (let i = 0; i < n; i++) {
      if (i === celebrityIndex) continue;
      knows[i][celebrityIndex] = true;
    }
  } else {
    for (let i = 0; i < n; i++) knows[i][(i + 1) % n] = true;
  }
  return knows;
}

export const CASES = [
  { label: '5 people · a celebrity hides', n: 5, celebrity: 2 },
  { label: '5 people · no celebrity', n: 5, celebrity: null },
  { label: '6 people · a celebrity hides', n: 6, celebrity: 0 },
  { label: '6 people · no celebrity', n: 6, celebrity: null },
];

export function mount(root, api) {
  let caseIndex = 0;
  let knows = [];
  let n = 5;
  let answers = [];
  let queries = 0;
  let accusation = '';
  let bound = '';
  let finished = false;
  let solvedCase = false;

  const caseHost = h('div', { class: 'celebrity-cases' });
  const statusHost = h('div', { class: 'celebrity-status' });
  const gridHost = h('div', { class: 'celebrity-grid' });
  const controls = h('div', { class: 'controls' });
  const accuseHost = h('div', { class: 'celebrity-accuse' });
  const feedback = h('p', { class: 'feedback' });
  const note = h('p', { class: 'note' });

  function loadCase(index) {
    if (finished) return;
    caseIndex = index;
    const c = CASES[caseIndex];
    n = c.n;
    knows = buildKnows(n, c.celebrity);
    answers = Array.from({ length: n }, () => new Array(n).fill(null));
    queries = 0;
    accusation = '';
    bound = '';
    solvedCase = false;
    feedback.textContent = '';
    feedback.className = 'feedback';
    api.setStatus(`${c.label}. Click a table cell to ask “Does row person know column person?”`, 'info');
    render();
  }

  function ask(a, b) {
    if (finished || solvedCase || a === b) return;
    if (answers[a][b] == null) {
      answers[a][b] = knows[a][b];
      queries += 1;
    }
    api.setStatus(`Answer: ${knows[a][b] ? 'Yes' : 'No'} — person ${a + 1} ${knows[a][b] ? 'knows' : 'does not know'} person ${b + 1}.`, 'info');
    render();
  }

  function submit() {
    if (finished || solvedCase) return;
    if (!accusation) {
      api.setStatus('Choose whom to name as the celebrity, or “No celebrity”.', 'warn');
      return;
    }
    if (!bound) {
      api.setStatus('Also choose the worst-case number of questions for this group size.', 'warn');
      return;
    }
    const correctPerson = celebrityByElimination(knows);
    const picked = accusation === 'none' ? -1 : Number(accusation);
    const boundValue = Number(bound);
    if (picked !== correctPerson) {
      api.fail('incorrect celebrity');
      feedback.textContent = 'That is not right. Use the answers you collected: an eliminated person cannot be the celebrity, and the survivor must satisfy both conditions.';
      feedback.className = 'feedback';
      render();
      return;
    }
    if (boundValue !== maxCelebrityQuestions(n)) {
      api.fail('incorrect worst-case bound');
      feedback.textContent = `The right identification is done, but the worst-case question bound is off. The recurrence is Q(n) = Q(n − 1) + 3, Q(2) = 2.`;
      feedback.className = 'feedback';
      render();
      return;
    }
    solvedCase = true;
    finished = true;
    feedback.textContent = 'Correct — case solved and the 3n − 4 bound identified.';
    feedback.className = 'feedback good';
    api.win({
      moves: queries,
      par: maxCelebrityQuestions(n),
      detail: `${picked === -1 ? 'There is no celebrity in this group' : `Person ${picked + 1} is the celebrity`}. Worst-case questions for n = ${n}: 3n − 4 = ${maxCelebrityQuestions(n)}. You asked ${queries}.`,
    });
    render();
  }

  function render() {
    clear(caseHost);
    CASES.forEach((c, i) => caseHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(i === caseIndex), disabled: finished,
      onClick: () => loadCase(i),
    }, c.label)));

    clear(statusHost);
    statusHost.append(
      h('span', { class: 'pill accent' }, `Group size n = ${n}`),
      h('span', { class: 'pill' }, `Questions asked: ${queries}`),
      h('span', { class: 'pill' }, `Worst-case bound: 3n − 4 = ${maxCelebrityQuestions(n)}`),
    );

    clear(gridHost);
    const table = h('table', { class: 'celebrity-table' });
    const head = h('tr', {}, h('th', {}, 'Asks ↓ / Knows →'), ...Array.from({ length: n }, (_, j) => h('th', {}, `P${j + 1}`)));
    table.append(head);
    for (let i = 0; i < n; i++) {
      const row = h('tr', {}, h('th', {}, `P${i + 1}`));
      for (let j = 0; j < n; j++) {
        if (i === j) { row.append(h('td', {}, h('span', { class: 'celebrity-self' }, '—'))); continue; }
        const ans = answers[i][j];
        row.append(h('td', {}, h('button', {
          type: 'button',
          class: `celebrity-q${ans == null ? '' : ans ? ' yes' : ' no'}`,
          disabled: finished || solvedCase || ans != null,
          'aria-label': `Does person ${i + 1} know person ${j + 1}${ans == null ? '' : ans ? ': yes' : ': no'}`,
          onClick: () => ask(i, j),
        }, ans == null ? '?' : ans ? 'Y' : 'N')));
      }
      table.append(row);
    }
    gridHost.append(table);

    clear(accuseHost);
    const personOptions = [['', 'Choose…'], ...Array.from({ length: n }, (_, i) => [String(i), `Person ${i + 1}`]), ['none', 'No celebrity']];
    const boundOptions = [['', 'Choose…'], ['n-1', `${n - 1} questions (n − 1)`], ['2n-2', `${2 * n - 2} questions (2n − 2)`], ['3n-4', `${3 * n - 4} questions (3n − 4)`], ['n2', `${n * n} questions (n²)`]];
    const boundMap = { 'n-1': n - 1, '2n-2': 2 * n - 2, '3n-4': 3 * n - 4, n2: n * n };
    accuseHost.append(
      selectField('Your verdict', personOptions, accusation, (v) => { accusation = v; }, { disabled: finished || solvedCase }),
      selectField('Worst-case number of questions for n people', boundOptions, bound, (v) => { bound = boundMap[v] ? String(boundMap[v]) : ''; }, { disabled: finished || solvedCase }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished || solvedCase, onClick: submit }, 'Submit verdict'),
    );

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => loadCase(caseIndex) }, 'Reset case'),
    );

    note.textContent = finished
      ? 'Case closed. Efficient celebrity detection uses elimination plus verification in at most 3n − 4 questions.'
      : 'Click a “?” cell to ask that question once. Y = yes, N = no. The celebrity knows nobody (all N in their row) and everyone knows the celebrity (all Y in their column).';
    api.setStats([
      { label: 'Case questions', value: queries },
      { label: 'Worst case 3n − 4', value: maxCelebrityQuestions(n) },
      { label: 'Verdict', value: solvedCase ? 'correct' : '—' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Question matrix'), h('strong', {}, 'Ask “Does A know B?”')),
    caseHost, statusHost, gridHost,
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Decrease-by-one analysis'), h('strong', {}, 'Identify and bound')),
    accuseHost, feedback, controls, note,
  );
  loadCase(0);
  return () => {};
}
