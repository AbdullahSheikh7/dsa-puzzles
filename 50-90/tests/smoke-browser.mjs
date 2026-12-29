// Headless-Chromium smoke test over the real site using the Chrome DevTools Protocol.
// Usage: node tests/smoke-browser.mjs [baseUrl]
// Requires: chromium (or CHROME env var) and a running static server.
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { puzzles } from '../js/manifest.js';

const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const PORT = 9333;
const profile = mkdtempSync(join(tmpdir(), 'puzzle-cabinet-chrome-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--no-zygote',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitForJson() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch (_) { /* not ready */ }
    await sleep(100);
  }
  throw new Error('Chromium did not start');
}

let ws;
let msgId = 0;
const pending = new Map();
const errors = [];
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || JSON.stringify(res.exceptionDetails));
  return res.result.value;
}
async function goto(hash, wait = 380) {
  await evaluate(`location.hash = ${JSON.stringify(hash)}`);
  await sleep(wait);
}

try {
  const page = await waitForJson();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(`exception: ${m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text}`);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(`console.error: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    }
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: `${BASE}/#/` });
  for (let i = 0; i < 60; i++) {
    const ready = await evaluate(`location.href.startsWith(${JSON.stringify(BASE)}) && document.querySelectorAll('.card').length > 0`).catch(() => false);
    if (ready) break;
    await sleep(100);
  }

  const catalog = await evaluate(`({ title: document.title, href: location.href, cards: document.querySelectorAll('.card').length, filter: document.querySelectorAll('.filter-btn').length })`);
  console.log('catalog:', JSON.stringify(catalog));
  if (catalog.cards !== puzzles.length) errors.push(`catalog shows ${catalog.cards} cards, expected ${puzzles.length}`);

  for (const p of puzzles) {
    await goto(`#/p/${p.id}`);
    const info = await evaluate(`(() => {
      const stage = document.getElementById('pz-stage');
      const shell = document.querySelector('.puzzle-wrap');
      const status = document.querySelector('.statusbar .status-text');
      return { stage: !!stage && stage.children.length > 0, shell: !!shell, status: status ? status.textContent.slice(0, 60) : null, buttons: stage ? stage.querySelectorAll('button').length : 0, svgs: stage ? stage.querySelectorAll('svg').length : 0, stats: document.querySelectorAll('.stage-bar .stat').length, title: document.querySelector('.puzzle-head h1')?.textContent };
    })()`);
    console.log(`#${String(p.id).padStart(2, '0')} ${p.title}: ${JSON.stringify(info)}`);
    if (!info.stage) errors.push(`#${p.id}: empty stage`);
  }
  const result = await evaluate(`(() => {
    try { localStorage.clear(); return 'storage ok'; } catch (e) { return 'storage error ' + e.message; }
  })()`);
  console.log('storage:', result);
} catch (err) {
  console.error('SMOKE FAILED:', err);
  process.exitCode = 1;
} finally {
  if (errors.length) {
    console.error('BROWSER ERRORS:\n' + [...new Set(errors)].join('\n'));
    process.exitCode = 1;
  } else {
    console.log('No browser errors.');
  }
  try { ws && ws.close(); } catch (_) { /* ignore */ }
  chrome.kill('SIGKILL');
}
