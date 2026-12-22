import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 105,
  title: 'The MU Puzzle',
  difficulty: 'Medium',
  strategies: ['Invariants', 'Modular arithmetic', 'Formal systems'],
  page: '58',
  source: { hint: '78', solution: '178' },
  par: 'Prove impossible',
  tagline: 'Four string-rewriting rules, one starting word MI, and one unreachable target: MU.',
  statement: 'Start with the string MI. You may apply these rules any finite number of times: Rule 1 — append U to any string ending in I; Rule 2 — double the part after M (Mx → Mxx); Rule 3 — replace any III by U; Rule 4 — remove any UU. Is it possible to obtain the string MU?',
  icon: '<path d="M5 8h8l5 8-5 8H5M19 8h8l-5 8 5 8h-8" stroke-linejoin="round"/><path d="M14 16h6" opacity=".6"/>',
  hints: [
    'No — MU cannot be obtained from MI. Look for a quantity that every one of the four rules preserves.',
    'Count the letter I. Rules 1 and 4 add or remove Us, so the I-count is unchanged. Rule 2 doubles the whole tail, so it doubles the I-count. Rule 3 removes three Is, so it subtracts 3. Starting from MI gives 1 I.',
    'A multiple of 3 stays a multiple of 3 under doubling and when subtracting 3; a non-multiple stays a non-multiple. Since 1 is not divisible by 3, the I-count is never divisible by 3 — but MU has 0 Is. Hence MU is unreachable; the invariant is (number of Is) mod 3.',
  ],
  solution: {
    answer: 'No — MU can never be derived from MI. The invariant is the number of I’s modulo 3, which starts at 1 and never becomes 0.',
    steps: [
      'Every obtainable string begins with exactly one M: no rule changes or creates an M, and Rule 2 acts only on the tail after that M.',
      'Let n be the number of I’s in a string. Initially n = 1. Rule 1 appends U, so n is unchanged. Rule 2 doubles the tail, so n becomes 2n. Rule 3 replaces III by U, so n becomes n − 3. Rule 4 removes UU, so n is unchanged.',
      'Suppose n is not divisible by 3. Then 2n is not divisible by 3, and n − 3 is not divisible by 3. By induction, starting from n = 1, every reachable string has an I-count not divisible by 3.',
      'The target MU has n = 0, which is divisible by 3. Therefore MU cannot be obtained, no matter how many rules are applied.',
    ],
    why: 'This is the classic invariant argument from Hofstadter’s Gödel, Escher, Bach. An invariant is a property preserved by every legal move; here I-count mod 3 is always 1 or 2, never 0. Rule 2 doubles the tail (not just the I’s, but the tail length also relates to I-count), yet doubling preserves “not divisible by 3”: if n ≡ 1 then 2n ≡ 2, and if n ≡ 2 then 2n ≡ 1 (mod 3). Subtracting 3 changes nothing mod 3, and Rules 1 and 4 touch only U’s. The invariant gives an answer without searching an infinite tree of strings; the interactive rules let you verify it experimentally while the proof rules out ever reaching MU.',
  },
};

export const START_STRING = 'MI';
export const TARGET_STRING = 'MU';
export const MAX_STRING_LENGTH = 300;

export const RULES = [
  { id: 1, label: 'Rule 1', desc: 'Append U if the string ends in I', short: 'ends in I → add U' },
  { id: 2, label: 'Rule 2', desc: 'Double everything after M', short: 'Mx → Mxx' },
  { id: 3, label: 'Rule 3', desc: 'Replace III with U', short: 'III → U' },
  { id: 4, label: 'Rule 4', desc: 'Remove UU', short: 'UU → delete' },
];

/** All start indices where rule 3 (III) or rule 4 (UU) can apply. */
export function findOccurrences(str, ruleId) {
  const pattern = ruleId === 3 ? 'III' : ruleId === 4 ? 'UU' : null;
  if (!pattern) return [];
  const out = [];
  for (let i = 0; i + pattern.length <= str.length; i++) {
    if (str.slice(i, i + pattern.length) === pattern) out.push(i);
  }
  return out;
}

export function canApplyRule(str, ruleId) {
  if (ruleId === 1) return str.endsWith('I');
  if (ruleId === 2) return str.startsWith('M');
  if (ruleId === 3) return findOccurrences(str, 3).length > 0;
  if (ruleId === 4) return findOccurrences(str, 4).length > 0;
  return false;
}

/**
 * Apply a rule. For rules 3 and 4, `at` selects the occurrence start; defaults to the first.
 * Returns { ok, result, reason }.
 */
export function applyRule(str, ruleId, at = null) {
  if (!canApplyRule(str, ruleId)) return { ok: false, result: str, reason: 'Rule does not apply.' };
  let result;
  if (ruleId === 1) {
    result = `${str}U`;
  } else if (ruleId === 2) {
    const tail = str.slice(1);
    result = `M${tail}${tail}`;
  } else if (ruleId === 3) {
    const start = at == null ? findOccurrences(str, 3)[0] : at;
    if (!findOccurrences(str, 3).includes(start)) return { ok: false, result: str, reason: 'Choose a valid III occurrence.' };
    result = `${str.slice(0, start)}U${str.slice(start + 3)}`;
  } else if (ruleId === 4) {
    const start = at == null ? findOccurrences(str, 4)[0] : at;
    if (!findOccurrences(str, 4).includes(start)) return { ok: false, result: str, reason: 'Choose a valid UU occurrence.' };
    result = `${str.slice(0, start)}${str.slice(start + 2)}`;
  } else {
    return { ok: false, result: str, reason: 'Unknown rule.' };
  }
  if (result.length > MAX_STRING_LENGTH) return { ok: false, result: str, reason: `That would create ${result.length} symbols; the cabinet caps strings at ${MAX_STRING_LENGTH}.` };
  return { ok: true, result };
}

export function iCount(str) {
  return [...str].filter((ch) => ch === 'I').length;
}

export const iCountMod3 = (str) => iCount(str) % 3;

export function mount(root, api) {
  let str = START_STRING;
  let history = [];
  let moves = 0;
  let pending = null; // { length, starts } when user must pick an occurrence
  let finished = false;
  let qReach = null;
  let qInvariant = null;

  const stringHost = h('div', { class: 'mu-string-host' });
  const ruleHost = h('div', { class: 'mu-rules' });
  const controls = h('div', { class: 'controls' });
  const quizHost = h('div', { class: 'mu-quiz' });
  const note = h('p', { class: 'note' });

  function stats() {
    api.setStats([
      { label: 'Length', value: str.length },
      { label: 'I count', value: iCount(str) },
      { label: 'Rule steps', value: moves },
    ]);
  }

  function apply(ruleId, at = null) {
    if (finished) return;
    const res = applyRule(str, ruleId, at);
    if (!res.ok) {
      api.setStatus(res.reason, res.reason.startsWith('That would') ? 'warn' : 'warn');
      return;
    }
    history.push({ str, moves });
    str = res.result;
    moves += 1;
    pending = null;
    api.setStatus(`${RULES[ruleId - 1].label} applied: ${str.length > 70 ? str.slice(0, 67) + '…' : str}. I-count is ${iCount(str)} (mod 3 = ${iCountMod3(str)}).`, 'good');
    render();
  }

  function clickRule(ruleId) {
    if (finished) return;
    if (!canApplyRule(str, ruleId)) {
      if (ruleId === 1) api.setStatus('Rule 1 needs a string ending in I.', 'warn');
      else if (ruleId === 2) api.setStatus('Rule 2 needs a string starting with M.', 'warn');
      else if (ruleId === 3) api.setStatus('There is no III in the current string — Rule 3 cannot apply.', 'warn');
      else api.setStatus('There is no UU in the current string — Rule 4 cannot apply.', 'warn');
      return;
    }
    if (ruleId === 3 || ruleId === 4) {
      const starts = findOccurrences(str, ruleId);
      if (starts.length > 1) {
        pending = { ruleId, starts, length: ruleId === 3 ? 3 : 2 };
        api.setStatus(`There are ${starts.length} places to apply ${RULES[ruleId - 1].label}. Click one of the highlighted ${ruleId === 3 ? 'III' : 'UU'} groups in the string.`, 'info');
        render();
        return;
      }
    }
    apply(ruleId, ruleId === 3 || ruleId === 4 ? findOccurrences(str, ruleId)[0] : null);
  }

  function clickChar(i) {
    if (finished || !pending) return;
    const { ruleId, starts, length } = pending;
    const start = starts.find((s) => i >= s && i < s + length);
    if (start == null) {
      api.setStatus(`Click inside one of the highlighted ${ruleId === 3 ? 'III' : 'UU'} groups.`, 'warn');
      return;
    }
    apply(ruleId, start);
  }

  function undo() {
    if (finished || !history.length) return;
    const snap = history.pop();
    str = snap.str;
    moves = snap.moves;
    pending = null;
    api.setStatus('Last rule application undone.', 'info');
    render();
  }

  function reset() {
    if (finished) return;
    str = START_STRING; history = []; moves = 0; pending = null;
    api.setStatus('Back to MI. Apply any rule; watch what happens to the number of Is.', 'info');
    render();
  }

  function chooseAnswer(key, val) {
    if (finished) return;
    if (key === 'reach') qReach = val; else qInvariant = val;
    render();
  }

  function submitQuiz() {
    if (finished) return;
    if (moves === 0) {
      api.setStatus('Apply at least one rule to MI before recording your proof.', 'warn');
      return;
    }
    if (qReach == null || qInvariant == null) {
      api.setStatus('Answer both parts before submitting.', 'warn');
      return;
    }
    const aRight = qReach === false;
    const bRight = qInvariant === 'i-mod3';
    if (aRight && bRight) {
      finished = true;
      render();
      api.win({
        detail: 'Proof complete: MU is unreachable, and the invariant is the number of I’s modulo 3, which starts at 1 and never becomes 0.',
      });
      return;
    }
    api.fail('wrong conclusion');
    const parts = [];
    if (!aRight) parts.push('the reachability answer is wrong');
    if (!bRight) parts.push('that is not the quantity preserved mod 3');
    api.setStatus(`Not yet — ${parts.join('; ')}. Test the rules on MI and re-read the hints.`, 'bad');
    render();
  }

  function renderString() {
    clear(stringHost);
    const active = pending ? pending.starts : [];
    const matchLen = pending ? pending.length : 0;
    const line = h('div', { class: 'mu-string', role: 'group', 'aria-label': `Current string: ${str}` });
    [...str].forEach((ch, i) => {
      const inMatch = active.some((s) => i >= s && i < s + matchLen);
      line.append(h('button', {
        type: 'button',
        class: `mu-char mu-${ch}${inMatch ? ' mu-pick' : ''}${inMatch && pending && active[active.length - 1] === i - matchLen + 1 ? ' alt' : ''}`,
        disabled: finished || !pending,
        tabIndex: pending ? 0 : -1,
        'aria-label': `${ch} at position ${i + 1}`,
        onClick: () => clickChar(i),
      }, ch));
    });
    stringHost.append(
      h('div', { class: 'mu-string-label' }, 'String', h('span', { class: 'pill' }, `length ${str.length}`), h('span', { class: 'pill accent' }, `I-count ${iCount(str)}`)),
      line,
      h('div', { class: 'mu-goal' }, 'Target: ', h('code', {}, TARGET_STRING), ' — currently ', h('code', {}, str === TARGET_STRING ? 'REACHED (?! yes)' : str)),
    );
  }

  function renderRules() {
    clear(ruleHost);
    RULES.forEach((rule) => {
      const can = canApplyRule(str, rule.id);
      const count = rule.id === 3 || rule.id === 4 ? findOccurrences(str, rule.id).length : null;
      ruleHost.append(h('button', {
        type: 'button',
        class: `mu-rule${pending && pending.ruleId === rule.id ? ' pending' : ''}`,
        disabled: finished || !can,
        title: rule.desc,
        onClick: () => clickRule(rule.id),
      }, h('span', { class: 'mu-rule-name' }, rule.label), h('span', { class: 'mu-rule-short' }, rule.short), count != null ? h('span', { class: 'pill' }, `${count}×`) : null));
    });
  }

  function renderQuiz() {
    clear(quizHost);
    const reachOpts = [[true, 'Yes — MU is reachable'], [false, 'No — MU is impossible']];
    const invOpts = [
      ['i-mod3', 'Number of I’s mod 3'],
      ['len-mod3', 'Total length mod 3'],
      ['u-mod3', 'Number of U’s mod 3'],
      ['m-mod3', 'Number of M’s mod 3'],
    ];
    quizHost.append(
      h('div', { class: 'mu-quiz-title' }, h('span', { class: 'eyebrow' }, 'Record your proof'), h('strong', {}, 'Can MI become MU — and what invariant proves it?')),
      h('div', { class: 'mu-quiz-q' },
        h('span', { class: 'mu-quiz-label' }, '(a) Is MU obtainable from MI?'),
        h('div', { class: 'mu-opts' }, reachOpts.map(([val, label]) => h('button', {
          type: 'button', class: `chip-btn${qReach === val ? ' selected' : ''}`, disabled: finished, 'aria-pressed': String(qReach === val),
          onClick: () => chooseAnswer('reach', val),
        }, label))),
      ),
      h('div', { class: 'mu-quiz-q' },
        h('span', { class: 'mu-quiz-label' }, '(b) Which quantity is invariant modulo 3 under every rule?'),
        h('div', { class: 'mu-opts' }, invOpts.map(([val, label]) => h('button', {
          type: 'button', class: `chip-btn${qInvariant === val ? ' selected' : ''}`, disabled: finished, 'aria-pressed': String(qInvariant === val),
          onClick: () => chooseAnswer('invariant', val),
        }, label))),
      ),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: submitQuiz }, 'Submit proof'),
    );
  }

  function render() {
    renderString();
    renderRules();
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || !history.length, onClick: undo }, 'Undo rule'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: reset }, 'Reset to MI'),
    );
    note.textContent = pending
      ? `Pick which ${pending.ruleId === 3 ? 'III' : 'UU'} group to rewrite — they are highlighted above.`
      : 'Rules 1, 3 and 4 do not simply increase the I-count by 1; check each effect before you jump to conclusions.';
    renderQuiz();
    stats();
  }

  root.append(
    stringHost,
    h('div', { class: 'mu-section-title' }, 'Rewrite rules'),
    ruleHost,
    controls,
    note,
    quizHost,
  );
  api.setStatus('Start MI. Apply rules and see whether you can ever produce MU — then record the invariant that settles it.', 'info');
  render();
  return () => {};
}
