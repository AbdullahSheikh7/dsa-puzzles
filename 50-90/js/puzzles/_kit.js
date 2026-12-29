import { h } from '../engine/dom.js';

/** Small controls shared by the puzzle modules (kept dependency-free). */

export function selectField(label, options, value, onChange, attrs = {}) {
  const select = h('select', { ...attrs, onChange: (e) => onChange(e.target.value) },
    options.map(([val, text]) => h('option', { value: val, selected: val === value }, text)),
  );
  select.value = value;
  return h('label', { class: 'field' }, label, select);
}

export function segmented(options, value, onChange, attrs = {}) {
  return h('div', { class: 'seg', role: 'group', ...attrs },
    options.map(([val, text]) => h('button', {
      type: 'button',
      'aria-pressed': String(val === value),
      disabled: attrs.disabled,
      onClick: () => onChange(val),
    }, text)),
  );
}

export function numberInput({ value = '', placeholder = '', min, max, step = 1, onEnter, ariaLabel }) {
  const input = h('input', {
    type: 'number', value: String(value ?? ''), placeholder, min, max, step,
    'aria-label': ariaLabel,
    onKeydown: (e) => { if (e.key === 'Enter' && onEnter) onEnter(); },
  });
  return input;
}

export function button(text, onClick, attrs = {}) {
  return h('button', { type: 'button', class: 'btn', ...attrs, onClick }, text);
}

export function fractionLabel(num, den) {
  if (num === 0) return '0';
  if (den === 1) return String(num);
  return `${num}/${den}`;
}

export function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const t = a % b; a = b; b = t; }
  return a || 1;
}

export function normalizeFraction(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function addFractions(a, b) {
  return normalizeFraction(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function averageFractions(a, b) {
  return normalizeFraction(a.num * b.den + b.num * a.den, 2 * a.den * b.den);
}

export function sameFraction(a, b) {
  return a.num * b.den === b.num * a.den;
}
