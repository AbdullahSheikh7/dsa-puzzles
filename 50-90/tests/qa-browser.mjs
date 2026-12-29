// Extended UI QA over the real site using headless Chrome and the DevTools Protocol.
// Checks filters, hint gating, solution confirmation, and mobile overflow.
// Usage: node tests/qa-browser.mjs [baseUrl]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { puzzles } from '../js/manifest.js';

const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const PORT = 9334;
const profile = mkdtempSync(join(tmpdir(), 'puzzle-cabinet-qa-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--no-zygote',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitForJson() {
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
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
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++msgId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || JSON.stringify(res.exceptionDetails));
  return res.result.value;
}
async function goto(hash, wait = 260) {
  await evaluate(`location.hash = ${JSON.stringify(hash)}`);
  await sleep(wait);
}
async function screenshot(name) {
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`/tmp/opencode/${name}.png`, Buffer.from(data, 'base64'));
}

try {
  const page = await waitForJson();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(`exception: ${m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text}`);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(`console.error: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    }
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${BASE}/#/` });
  for (let i = 0; i < 80; i++) {
    if (await evaluate(`document.querySelectorAll('.card').length === ${puzzles.length}`).catch(() => false)) break;
    await sleep(100);
  }
  await screenshot('qa-catalog-desktop');

  // Filters
  const filterRes = await evaluate(`(() => {
    const btns = [...document.querySelectorAll('.filter-btn')];
    const medium = btns.find((b) => b.textContent.startsWith('Medium'));
    medium.click();
    const mediumCount = document.querySelectorAll('.card').length;
    const all = btns.find((b) => b.textContent.startsWith('All'));
    all.click();
    return { mediumCount, allCount: document.querySelectorAll('.card').length };
  })()`);
  console.log('filters:', JSON.stringify(filterRes));
  if (filterRes.mediumCount !== 40 || filterRes.allCount !== 41) errors.push('filter counts wrong');

  // Every puzzle: loads, one hint unlocks at a time.
  for (const p of puzzles) {
    await goto(`#/p/${p.id}`);
    const info = await evaluate(`(() => {
      const stage = document.getElementById('pz-stage');
      const shell = document.querySelector('.puzzle-wrap');
      const status = document.querySelector('.statusbar .status-text');
      const before = document.querySelectorAll('#tab-hints .hint-item.revealed').length;
      const reveal = document.querySelector('#tab-hints .hint-item button');
      if (reveal) reveal.click();
      const after = document.querySelectorAll('#tab-hints .hint-item.revealed').length;
      const nextReveal = document.querySelectorAll('#tab-hints .hint-item button').length;
      return {
        stage: !!stage && stage.children.length > 0,
        shell: !!shell,
        status: status ? status.textContent.slice(0, 40) : null,
        before, after, nextReveal,
        title: document.querySelector('.puzzle-head h1')?.textContent,
      };
    })()`);
    console.log(`#${String(p.id).padStart(2, '0')} ${p.title}: stage=${info.stage} hints ${info.before}->${info.after}, nextButtons=${info.nextReveal}`);
    if (!info.stage) errors.push(`#${p.id}: empty stage`);
    if (info.before !== 0 || info.after !== 1) errors.push(`#${p.id}: hint gating failed (${info.before}->${info.after})`);
    if (info.nextReveal !== 1) errors.push(`#${p.id}: expected exactly one next hint button, got ${info.nextReveal}`);
  }

  // Solution confirmation flow on #79.
  await goto('#/p/79');
  const locked = await evaluate(`(() => {
    document.getElementById('tab-btn-solution').click();
    return {
      locked: !!document.querySelector('#tab-solution .solution-locked'),
      solutionShown: !!document.querySelector('#tab-solution .solution-box'),
      revealButtons: document.querySelectorAll('#tab-solution .solution-locked button').length,
    };
  })()`);
  console.log('solution locked before confirm:', JSON.stringify(locked));
  if (!locked.locked || locked.solutionShown || locked.revealButtons !== 1) errors.push('#79 solution not gated');
  await evaluate(`document.querySelector('#tab-solution .solution-locked button').click()`);
  await sleep(120);
  const dialogOpen = await evaluate(`document.getElementById('confirm-dialog').open`);
  if (!dialogOpen) errors.push('#79 confirm dialog did not open');
  await evaluate(`document.getElementById('dialog-confirm').click()`);
  await sleep(220);
  const afterConfirm = await evaluate(`(() => {
    const raw = JSON.parse(localStorage.getItem('puzzle-cabinet-progress-v1') || '{}');
    return {
      locked: !!document.querySelector('#tab-solution .solution-locked'),
      solutionShown: !!document.querySelector('#tab-solution .solution-box'),
      steps: document.querySelectorAll('#tab-solution .solution-steps li').length,
      solvedPill: document.querySelector('#pz-solved-slot .solved')?.textContent || null,
      rec: raw.progress?.['79'] || null,
    };
  })()`);
  console.log('solution after confirm:', JSON.stringify(afterConfirm));
  if (afterConfirm.locked || !afterConfirm.solutionShown || afterConfirm.steps < 2) errors.push('#79 solution did not show after confirm');
  if (afterConfirm.solvedPill) errors.push('#79 solution reveal wrongly marked solved');
  if (!afterConfirm.rec?.solutionSeen) errors.push('#79 solutionSeen not persisted');
  if (afterConfirm.rec?.solved) errors.push('#79 storage says solved after solution reveal');
  await screenshot('qa-puzzle-solution-desktop');

  // About page: builder bio is present.
  await goto('#/about', 300);
  const about = await evaluate(`(() => ({
    bio: document.querySelector('.about-me')?.textContent.includes('Abdullah Sheikh') || false,
    doItems: document.querySelectorAll('.about-do').length,
    projects: document.querySelectorAll('.about-project').length,
    cabinet: !!document.querySelector('.about-grid .prose-card'),
  }))()`);
  console.log('about page:', JSON.stringify(about));
  if (!about.bio || about.doItems !== 5 || about.projects !== 4 || !about.cabinet) errors.push('about page bio incomplete');
  await screenshot('qa-about-desktop');

  // Mobile overflow sweep, including catalog, about, and every puzzle.
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(200);
  await evaluate(`location.hash = '#/'`);
  await sleep(300);
  const overflow = [];
  async function checkOverflow(label) {
    const d = await evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, bw: document.body.scrollWidth })`);
    if (d.sw > d.iw + 1 || d.bw > d.iw + 1) overflow.push(`${label}: scroll ${d.sw}/${d.bw} vs ${d.iw}`);
  }
  await checkOverflow('catalog');
  await screenshot('qa-catalog-mobile');
  await goto('#/about', 300);
  await checkOverflow('about');
  await screenshot('qa-about-mobile');
  for (const p of puzzles) {
    await goto(`#/p/${p.id}`, 280);
    await checkOverflow(`#${p.id}`);
    if ([50, 79, 90].includes(p.id)) await screenshot(`qa-${p.id}-mobile`);
  }
  console.log('mobile overflows:', overflow.length ? overflow.join(' | ') : 'none');
  if (overflow.length) errors.push(...overflow);

  const result = await evaluate(`(() => { try { localStorage.clear(); return 'storage ok'; } catch (e) { return 'storage error ' + e.message; } })()`);
  console.log('storage:', result);
} catch (err) {
  console.error('QA FAILED:', err);
  process.exitCode = 1;
} finally {
  if (errors.length) {
    console.error('QA ERRORS:\n' + [...new Set(errors)].join('\n'));
    process.exitCode = 1;
  } else {
    console.log('No browser errors or QA failures.');
  }
  try { ws && ws.close(); } catch (_) { /* ignore */ }
  chrome.kill('SIGKILL');
}
