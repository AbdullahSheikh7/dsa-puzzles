// Tiny DOM/SVG helpers shared by every puzzle. No dependencies.

const SVG_NS = 'http://www.w3.org/2000/svg';

function appendChild(node, child) {
  if (child == null || child === false || child === true) return;
  if (Array.isArray(child)) { child.forEach((c) => appendChild(node, c)); return; }
  if (child instanceof Node) { node.appendChild(child); return; }
  node.appendChild(document.createTextNode(String(child)));
}

function applyAttrs(node, attrs, isSvg) {
  if (!attrs) return;
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === 'class') {
      if (isSvg) node.setAttribute('class', value); else node.className = value;
    } else if (key === 'style') {
      if (typeof value === 'string') node.style.cssText = value;
      else {
        for (const [prop, val] of Object.entries(value)) {
          if (prop.startsWith('--')) node.style.setProperty(prop, val);
          else node.style[prop] = val;
        }
      }
    } else if (key === 'dataset') {
      for (const [d, val] of Object.entries(value)) node.dataset[d] = val;
    } else if (key === 'text') {
      node.textContent = value;
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'value' && typeof node.value !== 'undefined' && !isSvg) {
      node.setAttribute('value', value);
      node.value = value;
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }
}

export function h(tag, attrs, ...children) {
  const node = document.createElement(tag);
  applyAttrs(node, attrs, false);
  children.forEach((c) => appendChild(node, c));
  return node;
}

export function s(tag, attrs, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  if (tag === 'svg') node.setAttribute('xmlns', SVG_NS);
  applyAttrs(node, attrs, true);
  children.forEach((c) => appendChild(node, c));
  return node;
}

export function svgBoard(viewBox, attrs, ...children) {
  return s('svg', {
    viewBox,
    class: 'svg-board',
    role: 'img',
    ...attrs,
  }, ...children);
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

// Make an SVG element behave like a button for mouse + keyboard users.
export function press(el, fn, label) {
  el.classList.add('cx');
  el.setAttribute('tabindex', '0');
  el.setAttribute('role', 'button');
  if (label) el.setAttribute('aria-label', label);
  el.addEventListener('click', fn);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn(e);
    }
  });
  return el;
}

export function fmtTime(totalSeconds) {
  const t = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(t / 60);
  const sec = t % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function range(n, start = 0) {
  return Array.from({ length: n }, (_, i) => i + start);
}

export function sameSet(a, b) {
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}
