import { h, clear } from '../engine/dom.js';
import { selectField } from './_kit.js';

export const meta = {
  id: 85,
  title: 'Rumor Spreading I',
  difficulty: 'Medium',
  strategies: ['Gathering and broadcasting', 'Lower bounds', 'Greedy communication'],
  page: '53',
  source: { hint: '77', solution: '155' },
  par: '2n − 2 messages',
  tagline: 'One-way messages with everything the sender knows: gather all rumors at one person, then broadcast.',
  statement: 'There are n people, each knowing a different rumor. They share news by electronic messages; each message goes to exactly one addressee and automatically includes everything the sender currently knows. What is the minimum number of messages needed to guarantee everyone knows all the rumors?',
  icon: '<circle cx="8" cy="9" r="3"/><circle cx="24" cy="9" r="3"/><circle cx="16" cy="24" r="3"/><path d="M11 10l10 0M10 12l4 9M22 12l-4 9" opacity=".6"/><path d="M11 9h10" marker-end="none"/>',
  hints: [
    'Pick one person as a hub. First have everyone else send their rumor to the hub; then the hub sends the combined collection back out.',
    'The gathering phase needs n − 1 messages and the broadcast phase needs another n − 1, giving 2n − 2.',
    'No protocol can use fewer: each of the n − 1 people other than the final expert must send at least one message to get their own rumor out, and each of those n − 1 people must receive at least one message after all rumors have been combined. Hence at least 2n − 2 messages.',
  ],
  solution: {
    answer: 'The minimum is 2n − 2 messages (0 for n = 1). Gather everyone’s rumor at one person with n − 1 messages, then have that person send the full set to the other n − 1 people.',
    steps: [
      'Choose person 1 as the collector. Persons 2, 3, …, n each send one message to person 1 containing their own rumor. That takes n − 1 messages, and person 1 now knows all n rumors.',
      'Person 1 then sends one message to each of persons 2, 3, …, n. Since a message includes all rumors the sender knows, each message now carries the complete set of all n rumors. That takes another n − 1 messages.',
      'Total: 2(n − 1) = 2n − 2 messages, and afterwards everyone knows every rumor.',
      'For the lower bound, consider any successful protocol. Every person except the last person to learn everything must send at least one message that carries their original rumor out (otherwise it never leaves them); this accounts for at least n − 1 messages. Similarly, every person except the one who first holds all n rumors must receive at least one message after the complete set exists; that accounts for at least n − 1 more. Messages in these two roles are distinct, so at least 2n − 2 are required.',
      'The book also describes a chained variant with the same count: 1→2, 2→3, …, n−1→n, then n sends the complete set to 1, 2, …, n−1. Both meet the lower bound.',
    ],
    why: 'The idea is gather-then-broadcast, a two-phase divide-and-conquer over time. One message can increase the receiver’s knowledge by many rumors, but each message has only one receiver and carries only what its sender already knows. Information must flow in to a collector and back out to everyone else; counting one outgoing and one incoming message per person gives the tight 2n − 2 lower bound. For n = 4 the bound is 6 messages, matching the book’s hint.',
  },
};

export function minRumorMessages(n) {
  return n <= 1 ? 0 : 2 * n - 2;
}

export function initialRumors(n) {
  return Array.from({ length: n }, (_, i) => new Set([i]));
}

export function sendMessage(knowledge, from, to) {
  const next = knowledge.map((s) => new Set(s));
  if (from < 0 || to < 0 || from >= next.length || to >= next.length || from === to) return next;
  for (const r of next[from]) next[to].add(r);
  return next;
}

export function isRumorComplete(knowledge) {
  const n = knowledge.length;
  return knowledge.every((s) => s.size === n);
}

export function simulateMessages(n, messages) {
  let knowledge = initialRumors(n);
  for (const [from, to] of messages) knowledge = sendMessage(knowledge, from, to);
  return knowledge;
}

/** Book gather-then-broadcast protocol, returned as [from, to] pairs. */
export function optimalRumorOne(n) {
  if (n <= 1) return [];
  const messages = [];
  for (let i = 1; i < n; i++) messages.push([i, 0]);
  for (let i = 1; i < n; i++) messages.push([0, i]);
  return messages;
}

export function mount(root, api) {
  let n = 5;
  let knowledge = initialRumors(n);
  let messages = 0;
  let from = 0;
  let to = 1;
  let history = [];
  let finished = false;

  const sizeHost = h('div', { class: 'rumor-sizes' });
  const boardHost = h('div', { class: 'rumor-board' });
  const sendHost = h('div', { class: 'rumor-send' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    knowledge = initialRumors(n);
    messages = 0;
    history = [];
    from = 0;
    to = 1;
    api.setStatus(`n = ${n}. Choose a sender and receiver, then send one message. Each sender automatically includes every rumor they know.`, 'info');
    render();
  }

  function send() {
    if (finished || from === to) return;
    const before = knowledge;
    const after = sendMessage(knowledge, from, to);
    const gained = [...after[to]].filter((r) => !before[to].has(r)).length;
    history.push(before);
    knowledge = after;
    messages += 1;
    if (isRumorComplete(knowledge)) {
      finished = true;
      render();
      api.win({
        moves: messages,
        par: minRumorMessages(n),
        optimal: messages === minRumorMessages(n),
        detail: `All ${n} people know all ${n} rumors after ${messages} message${messages === 1 ? '' : 's'}; the minimum is 2n − 2 = ${minRumorMessages(n)}.`,
      });
      return;
    }
    api.setStatus(`Message ${messages}: person ${from + 1} → person ${to + 1}; receiver learned ${gained} new rumor${gained === 1 ? '' : 's'}.`, 'info');
    render();
  }

  function render() {
    clear(sizeHost);
    [4, 5, 6, 7].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `n = ${size}`)));

    clear(boardHost);
    knowledge.forEach((set, i) => {
      const all = set.size === n;
      boardHost.append(h('div', { class: `rumor-person${all ? ' complete' : ''}` },
        h('strong', {}, `P${i + 1}`),
        h('div', { class: 'rumor-tags' }, [...set].sort((a, b) => a - b).map((r) => h('span', { class: 'rumor-tag' }, `R${r + 1}`))),
        h('small', {}, `${set.size}/${n} rumors`),
      ));
    });

    clear(sendHost);
    const peopleOptions = Array.from({ length: n }, (_, i) => [String(i), `Person ${i + 1}`]);
    sendHost.append(
      selectField('Sender (sends everything known)', peopleOptions, String(from), (v) => { from = Number(v); if (to === from) to = (to + 1) % n; render(); }, { disabled: finished }),
      selectField('Addressee (one receiver)', peopleOptions, String(to), (v) => { to = Number(v); if (to === from) from = (from + 1) % n; render(); }, { disabled: finished }),
      h('button', { type: 'button', class: 'btn accent', disabled: finished || from === to, onClick: send }, 'Send message'),
    );

    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: () => {
        knowledge = history.pop(); messages -= 1; render();
      } }, 'Undo message'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Reset'),
      h('button', { type: 'button', class: 'btn primary', disabled: finished, onClick: () => {
        // Show the complete optimal hub protocol from a fresh start.
        history.push(knowledge);
        knowledge = simulateMessages(n, optimalRumorOne(n));
        messages = minRumorMessages(n);
        finished = true;
        render();
        api.win({ moves: messages, par: minRumorMessages(n), optimal: true, detail: `Hub protocol completed from a fresh start: ${messages} messages, matching the minimum 2n − 2 = ${minRumorMessages(n)}.` });
      } }, 'Show optimal protocol'),
    );

    note.textContent = finished
      ? `Everyone knows all ${n} rumors after ${messages} messages (minimum 2n − 2 = ${minRumorMessages(n)}).`
      : 'R1…Rn are rumors. A message copies the sender’s entire current set to the receiver; the sender’s knowledge is unchanged.';
    api.setStats([
      { label: 'Messages', value: `${messages} / ${minRumorMessages(n)}` },
      { label: 'People fully informed', value: `${knowledge.filter((s) => s.size === n).length}/${n}` },
      { label: 'Minimum 2n − 2', value: minRumorMessages(n) },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Directed message network'), h('strong', {}, 'Spread every rumor to everyone')),
    sizeHost, boardHost, sendHost, controls, note,
  );
  reset(5);
  return () => {};
}
