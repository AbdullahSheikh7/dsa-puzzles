import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 86,
  title: 'Rumor Spreading II',
  difficulty: 'Medium',
  strategies: ['Divide and conquer', 'Gossip problem', 'Bilateral exchange'],
  page: '53',
  source: { hint: '77', solution: '156' },
  par: '2n − 4 conversations (n ≥ 4)',
  tagline: 'Phone calls share both ways: two calls per extra person beyond the four-person core are enough.',
  statement: 'There are n people, each with a different rumor. They now spread all rumors through bilateral telephone conversations: in each conversation both parties exchange everything they know. Devise an efficient algorithm and determine the total number of conversations needed.',
  icon: '<circle cx="8" cy="8" r="3"/><circle cx="24" cy="24" r="3"/><circle cx="24" cy="8" r="3"/><circle cx="8" cy="24" r="3"/><path d="M10 10l12 12M24 11l-13 12" opacity=".5"/><path d="M10 7h11M21 10v11" opacity=".8"/>',
  hints: [
    'For n = 1, 2, 3 the answers are 0, 1, and 3 conversations. For n = 4, four conversations work: 1–2, 3–4, 1–4, 2–3.',
    'Extend the four-person solution one person at a time: each new person talks to person 1 once before the core four-person exchange, and once afterwards.',
    'The total is 2(n − 4) + 4 = 2n − 4 for n ≥ 4. For n = 3 it is 3, which is larger than 2·3 − 4 = 2 because no four-person core is available. For n = 6 the optimal count is 8 conversations.',
  ],
  solution: {
    answer: 'For n = 1, 2, 3 the minimum conversations are 0, 1, 3 respectively. For n ≥ 4 the minimum is 2n − 4, achieved by the book’s extension of the four-person pattern.',
    steps: [
      'n = 1 needs 0 conversations. For n = 2, one call between the two people suffices. For n = 3, three calls are necessary and sufficient: 1–2, 2–3, 1–2 (after the middle call person 2 knows all three, and the last call informs person 1; person 3 already learned rumor 1 in the middle call).',
      'For n = 4 use four conversations: 1–2, 3–4, 1–4, 2–3. After the first two calls the pairs know {1,2} and {3,4}; after 1–4 persons 1 and 4 know everything; after 2–3 persons 2 and 3 also know everything.',
      'For n > 4, let the newcomers be persons 5, 6, …, n. First each newcomer i talks once with person 1 (n − 4 conversations). Person 1 now holds rumor 1 and all newcomer rumors.',
      'Then perform the four core conversations 1–2, 3–4, 1–4, 2–3, which spread the combined rumors through the original four people. Finally person 1 talks with each newcomer i a second time (n − 4 conversations), giving each newcomer the complete set.',
      'The total is 2(n − 4) + 4 = 2n − 4 conversations for n ≥ 4. The matching lower bound (Hurkens) shows that no protocol can use fewer for n ≥ 4.',
    ],
    why: 'The construction grows outward from the optimal four-person core: each additional person needs two calls with a hub, one to donate their rumor before the core exchange and one to receive the full set afterwards. This is decrease-and-conquer expanded bottom-up. For n = 3 the two-call bound is unattainable because there is no fourth person to act as a second informed hub, and direct checking gives 3 calls (the classical gossip problem result).',
  },
};

export function minRumorConversations(n) {
  if (n <= 1) return 0;
  if (n === 2) return 1;
  if (n === 3) return 3;
  return 2 * n - 4;
}

export function initialRumors(n) {
  return Array.from({ length: n }, (_, i) => new Set([i]));
}

export function exchangeRumors(knowledge, a, b) {
  const next = knowledge.map((s) => new Set(s));
  if (a === b || a < 0 || b < 0 || a >= next.length || b >= next.length) return next;
  const merged = new Set([...next[a], ...next[b]]);
  next[a] = new Set(merged);
  next[b] = new Set(merged);
  return next;
}

export function isRumorComplete(knowledge) {
  const n = knowledge.length;
  return knowledge.every((s) => s.size === n);
}

export function simulateConversations(n, calls) {
  let knowledge = initialRumors(n);
  for (const [a, b] of calls) knowledge = exchangeRumors(knowledge, a, b);
  return knowledge;
}

/** Book-optimal conversation list. For n=3 uses the explicit three-call solution. */
export function optimalRumorConversations(n) {
  if (n <= 1) return [];
  if (n === 2) return [[0, 1]];
  if (n === 3) return [[0, 1], [1, 2], [0, 1]];
  const calls = [];
  for (let i = 4; i < n; i++) calls.push([i, 0]);
  calls.push([0, 1], [2, 3], [0, 3], [1, 2]);
  for (let i = 4; i < n; i++) calls.push([0, i]);
  return calls;
}

export function mount(root, api) {
  let n = 6;
  let knowledge = initialRumors(n);
  let calls = 0;
  let a = 0;
  let b = 1;
  let history = [];
  let finished = false;

  const sizeHost = h('div', { class: 'rumor2-sizes' });
  const boardHost = h('div', { class: 'rumor2-board' });
  const callHost = h('div', { class: 'rumor2-call' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    knowledge = initialRumors(n);
    calls = 0;
    history = [];
    a = 0;
    b = n > 1 ? 1 : 0;
    api.setStatus(`n = ${n}. Choose two people and connect them; both exchange everything they currently know.`, 'info');
    render();
  }

  function converse() {
    if (finished || a === b || n < 2) return;
    const before = knowledge;
    knowledge = exchangeRumors(knowledge, a, b);
    history.push(before);
    calls += 1;
    if (isRumorComplete(knowledge)) {
      finished = true;
      render();
      api.win({
        moves: calls,
        par: minRumorConversations(n),
        optimal: calls === minRumorConversations(n),
        detail: `All ${n} people know all ${n} rumors after ${calls} conversation${calls === 1 ? '' : 's'}; the minimum for n = ${n} is ${minRumorConversations(n)}.`,
      });
      return;
    }
    api.setStatus(`Conversation ${calls}: person ${a + 1} ↔ person ${b + 1}. Both now know ${knowledge[a].size} rumor${knowledge[a].size === 1 ? '' : 's'}.`, 'info');
    render();
  }

  function render() {
    clear(sizeHost);
    [3, 4, 5, 6, 7].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `n = ${size}`)));

    clear(boardHost);
    knowledge.forEach((set, i) => {
      const all = set.size === n;
      boardHost.append(h('div', { class: `rumor-person${all ? ' complete' : ''}` },
        h('strong', {}, `P${i + 1}`),
        h('div', { class: 'rumor-tags' }, [...set].sort((x, y) => x - y).map((r) => h('span', { class: 'rumor-tag' }, `R${r + 1}`))),
        h('small', {}, `${set.size}/${n} rumors`),
      ));
    });

    clear(callHost);
    const peopleOptions = Array.from({ length: n }, (_, i) => [String(i), `Person ${i + 1}`]);
    callHost.append(
      selectField('Caller A', peopleOptions, String(a), (v) => { a = Number(v); if (a === b) b = (b + 1) % n; render(); }, { disabled: finished || n < 2 }),
      selectField('Caller B', peopleOptions, String(b), (v) => { b = Number(v); if (a === b) a = (a + 1) % n; render(); }, { disabled: finished || n < 2 }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished || n < 2 || a === b, onClick: converse }, 'Make call'),
    );

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        knowledge = history.pop(); calls -= 1; render();
      } }, 'Undo call'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Reset'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished || n < 2, onClick: () => {
        const plan = optimalRumorConversations(n);
        let current = knowledge;
        let count = 0;
        for (const [x, y] of plan) {
          const next = exchangeRumors(current, x, y);
          if (!isRumorComplete(current)) { current = next; count += 1; }
        }
        let guard = 0;
        while (!isRumorComplete(current) && guard < 4 * n) {
          // Generic cleanup fallback: gather at person 1 then broadcast.
          for (let i = 1; i < n && !isRumorComplete(current); i++) { current = exchangeRumors(current, 0, i); count += 1; }
          if (!isRumorComplete(current)) { for (let i = 1; i < n && !isRumorComplete(current); i++) { current = exchangeRumors(current, 0, i); count += 1; } }
          guard += 1;
        }
        history.push(knowledge); knowledge = current; calls += count;
        if (isRumorComplete(knowledge)) {
          finished = true;
          render();
          api.win({ moves: calls, par: minRumorConversations(n), optimal: calls === minRumorConversations(n), detail: `Book protocol applied: ${calls} conversations total (minimum ${minRumorConversations(n)}).` });
        } else render();
      } }, 'Apply book protocol'),
    );

    note.textContent = finished
      ? `All rumors shared in ${calls} calls (minimum for n = ${n}: ${minRumorConversations(n)}).`
      : 'R1…Rn are rumors. A bilateral call replaces both callers’ knowledge by the union of their sets.';
    api.setStats([
      { label: 'Conversations', value: `${calls} / ${minRumorConversations(n)}` },
      { label: 'Fully informed', value: `${knowledge.filter((s) => s.size === n).length}/${n}` },
      { label: 'Minimum', value: minRumorConversations(n) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Telephone gossip network'), h('strong', {}, 'Share all rumors with the fewest calls')),
    sizeHost, boardHost, callHost, controls, note,
  );
  reset(6);
  return () => {};
}
