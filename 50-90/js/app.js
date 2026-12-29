import { puzzles } from './manifest.js';
import { h, clear, fmtTime } from './engine/dom.js';
import { store, summariseProgress } from './engine/store.js';

const MAIN = document.getElementById('main');
const dialog = document.getElementById('confirm-dialog');

let currentCleanup = null;
let currentIntervals = [];
let currentFilter = 'all';
let currentTheme = store.getTheme();

/* ---------------- theme ---------------- */
function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    btn.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  }
}
applyTheme(currentTheme);

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  store.setTheme(next);
  applyTheme(next);
});

/* ---------------- dialog + toast ---------------- */
function confirmDialog({ title, body, confirmLabel = 'Reveal', cancelLabel = 'Keep trying', danger = false }) {
  return new Promise((resolve) => {
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-body').textContent = body;
    const confirmBtn = document.getElementById('dialog-confirm');
    const cancelBtn = document.getElementById('dialog-cancel');
    confirmBtn.textContent = confirmLabel;
    cancelBtn.textContent = cancelLabel;
    confirmBtn.className = danger ? 'btn accent' : 'btn primary';
    dialog.returnValue = 'cancel';
    const onClose = () => {
      dialog.removeEventListener('close', onClose);
      document.body.classList.remove('dialog-open');
      resolve(dialog.returnValue === 'confirm');
    };
    dialog.addEventListener('close', onClose);
    document.body.classList.add('dialog-open');
    dialog.showModal();
  });
}

function toast(message, tone = '') {
  const region = document.getElementById('toast-region');
  const node = h('div', { class: `toast ${tone}`, role: 'status' }, message);
  region.appendChild(node);
  setTimeout(() => {
    node.style.transition = 'opacity .25s, transform .25s';
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    setTimeout(() => node.remove(), 280);
  }, 2600);
}

/* ---------------- top nav highlight ---------------- */
function setActiveNav(name) {
  document.querySelectorAll('.topnav a').forEach((a) => {
    if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function cleanupPuzzle() {
  currentIntervals.forEach((id) => clearInterval(id));
  currentIntervals = [];
  if (typeof currentCleanup === 'function') {
    try { currentCleanup(); } catch (err) { console.error('Puzzle cleanup failed', err); }
  }
  currentCleanup = null;
  const toastRegion = document.getElementById('toast-region');
  if (toastRegion) toastRegion.replaceChildren();
}

/* ============================================================
   CATALOG
   ============================================================ */
function puzzleIcon(meta) {
  return h('span', { class: 'card-icon', 'aria-hidden': 'true' }, (() => {
    const wrap = document.createElement('span');
    wrap.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${meta.icon || ''}</svg>`;
    return wrap;
  })());
}

function renderCard(meta) {
  const rec = store.get(meta.id);
  return h('a', {
    class: `card${rec.solved ? ' is-solved' : ''}`,
    href: `#/p/${meta.id}`,
    'aria-label': `Puzzle ${meta.id}: ${meta.title}${rec.solved ? ' (solved)' : ''}`,
  },
    h('div', { class: 'card-top' },
      h('span', { class: 'card-num' }, `NO. ${String(meta.id).padStart(2, '0')}`),
      puzzleIcon(meta),
    ),
    h('h3', {}, meta.title),
    h('p', {}, meta.tagline),
    h('div', { class: 'card-foot' },
      (meta.strategies || []).slice(0, 2).map((tag) => h('span', { class: 'pill' }, tag)),
      h('span', { class: 'pill par', title: 'Best known / target result' }, `Par · ${meta.par}`),
    ),
  );
}

function renderCatalog() {
  cleanupPuzzle();
  setActiveNav('catalog');
  const summary = summariseProgress(puzzles);
  const pct = Math.round((summary.solved / summary.total) * 100);
  const lastId = store.lastId();
  const firstUnsolved = puzzles.find((p) => !store.get(p.id).solved);
  const continueId = lastId && puzzles.some((p) => p.id === lastId) ? lastId : (firstUnsolved ? firstUnsolved.id : puzzles[0].id);
  const continueLabel = lastId ? 'Continue where you left off' : (summary.solved > 0 ? 'Keep going' : 'Open the cabinet');

  const filterValues = [
    ['all', 'All', puzzles.length],
    ...['Easier', 'Medium', 'Harder'].map((difficulty) => [difficulty.toLowerCase(), difficulty, puzzles.filter((p) => p.difficulty === difficulty).length]).filter(([, , count]) => count > 0),
    ['unsolved', 'Unsolved', puzzles.filter((p) => !store.get(p.id).solved).length],
  ];

  const filters = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filter puzzles' },
    filterValues.map(([value, label, count]) => h('button', {
      type: 'button',
      class: 'filter-btn',
      'aria-pressed': String(currentFilter === value),
      onClick: () => { currentFilter = value; renderCatalog(); },
    }, `${label} · ${count}`)),
  );

  let visible = puzzles;
  if (currentFilter === 'easier' || currentFilter === 'medium' || currentFilter === 'harder') {
    visible = puzzles.filter((p) => p.difficulty.toLowerCase() === currentFilter);
  } else if (currentFilter === 'unsolved') {
    visible = puzzles.filter((p) => !store.get(p.id).solved);
  }

  const groups = ['Easier', 'Medium', 'Harder'].map((difficulty) => {
    const items = visible.filter((p) => p.difficulty === difficulty);
    if (!items.length) return null;
    const descriptor = difficulty === 'Easier' ? 'The gentle opener at #50'
      : difficulty === 'Medium' ? 'The heart of the cabinet: strategy-rich puzzles #51–#90'
      : 'Deep waters: invariants, recurrences, and careful planning';
    return h('section', { class: 'diff-section', 'aria-labelledby': `diff-${difficulty}` },
      h('div', { class: 'diff-head' },
        h('h2', { id: `diff-${difficulty}` }, h('span', { class: `diff-dot ${difficulty.toLowerCase()}`, 'aria-hidden': 'true' }), ` ${difficulty}`),
        h('p', {}, descriptor),
      ),
      h('div', { class: 'cards' }, items.map(renderCard)),
    );
  }).filter(Boolean);

  const hero = h('section', { class: 'hero', 'aria-labelledby': 'hero-title' },
    h('div', { class: 'hero-copy' },
      h('span', { class: 'eyebrow' }, '41 puzzles · one cabinet'),
      h('h1', { id: 'hero-title' }, 'Think like an ', h('em', {}, 'algorithmist.')),
      h('p', { class: 'hero-lede' },
        'Forty-one puzzles from Anany and Maria Levitin’s ', h('cite', {}, 'Algorithmic Puzzles'),
        ' (#50–#90) — rebuilt as tactile little machines. Cut boards, chase roosters, exchange counters, and uncover the invariants that make each one tick.'),
      h('div', { class: 'hero-actions' },
        h('a', { class: 'btn primary', href: `#/p/${continueId}` }, continueLabel, ' →'),
        h('a', { class: 'btn ghost', href: '#/about' }, 'How the cabinet works'),
      ),
      h('p', { class: 'hero-note' }, 'Hints are one tap away. Full worked solutions stay behind a small “are you sure?” — no spoilers unless you ask.'),
    ),
    h('aside', { class: 'progress-card', 'aria-label': 'Your progress' },
      h('div', { class: 'progress-top' },
        h('div', { class: 'ring', style: { '--p': pct } },
          h('div', { class: 'ring-label' }, h('strong', {}, `${summary.solved}/${summary.total}`), h('span', {}, 'solved')),
        ),
        h('div', { class: 'progress-meta' },
          h('h2', {}, summary.solved === 0 ? 'A fresh cabinet' : summary.solved === summary.total ? 'Every lock open' : 'Your cabinet so far'),
          h('p', {}, summary.solved === 0
            ? 'Pick a drawer and start turning it over. Progress is saved in this browser.'
            : `${summary.clean} solved without revealing a full solution. Keep exploring at your own pace.`),
        ),
      ),
      h('a', { class: 'btn accent continue-btn wide', href: `#/p/${continueId}` }, lastId ? 'Continue →' : `Start with #${puzzles[0].id} →`),
      h('div', { class: 'progress-stats' },
        h('div', { class: 'pstat' }, h('strong', {}, summary.solved), h('span', {}, 'Solved')),
        h('div', { class: 'pstat' }, h('strong', {}, summary.clean), h('span', {}, 'Unaided')),
        h('div', { class: 'pstat' }, h('strong', {}, summary.totalHints), h('span', {}, 'Hints used')),
      ),
    ),
  );

  const catalogBar = h('div', { class: 'catalog-bar' },
    filters,
    h('span', { class: 'catalog-count', 'aria-live': 'polite' }, `Showing ${visible.length} of ${puzzles.length}`),
  );

  clear(MAIN);
  MAIN.append(
    h('div', { class: 'wrap' }, hero, catalogBar,
      visible.length
        ? h('div', {}, groups)
        : h('div', { class: 'empty-state' }, h('h3', {}, 'Nothing left in this drawer'), h('p', {}, 'You’ve solved all the puzzles in this filter. Try another filter or reset a puzzle from its page.')),
    ),
  );
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/* ============================================================
   ABOUT
   ============================================================ */
function renderAbout() {
  cleanupPuzzle();
  setActiveNav('about');
  const stats = summariseProgress(puzzles);
  const whatIDo = [
    ['Software Development', 'Building web applications, full-stack systems, dashboards, and digital products.'],
    ['AI & Automation', 'Exploring ways to integrate AI into practical applications and automate repetitive workflows.'],
    ['Cybersecurity', 'Learning about application security, system vulnerabilities, and building more secure software.'],
    ['Game Development', 'Experimenting with game mechanics, interactive experiences, and creative development.'],
    ['Entrepreneurship', 'Exploring SaaS opportunities and building products that solve meaningful problems.'],
  ];
  const projects = [
    ['Yarn Supply Management', 'A web and mobile application for managing inventory, suppliers, purchases, and textile supply operations.'],
    ['PassMan', 'A password management application built with the MERN stack.'],
    ['Campus Social Network', 'A university-focused social platform featuring posts, reels, likes, comments, profiles, and messaging. Our team secured first runner-up at the IEEE 26 Hackathon.'],
    ['Web Experiences', 'Various interactive websites, frontend experiments, and creative JavaScript projects.'],
  ];
  const aboutMe = h('section', { class: 'about-me', 'aria-labelledby': 'about-me-title' },
    h('div', { class: 'about-me-hero' },
      h('span', { class: 'eyebrow' }, 'About the builder'),
      h('h1', { id: 'about-me-title' }, 'Hey, I’m Abdullah Sheikh ', h('span', { class: 'about-wave', 'aria-hidden': 'true' }, '👋')),
      h('p', { class: 'about-lede' },
        'I’m a Computer Science student at Salim Habib University, a software developer, and an aspiring entrepreneur passionate about building technology that solves real-world problems.'),
      h('p', {},
        'My journey started with web development, where I developed an interest in turning ideas into functional, user-friendly applications. Since then, I’ve explored different areas of technology, from full-stack development and cybersecurity to artificial intelligence and game development.'),
    ),
    h('section', { class: 'about-block' },
      h('h2', {}, 'What I Do'),
      h('div', { class: 'about-do-grid' },
        whatIDo.map(([title, body]) => h('div', { class: 'about-do' },
          h('h3', {}, title),
          h('p', {}, body),
        )),
      ),
    ),
    h('section', { class: 'about-block' },
      h('h2', {}, 'Things I’ve Built'),
      h('p', {}, 'I enjoy taking ideas from concept to implementation. Some of my projects include:'),
      h('div', { class: 'about-projects' },
        projects.map(([title, body]) => h('article', { class: 'about-project' },
          h('h3', {}, title),
          h('p', {}, body),
        )),
      ),
    ),
    h('div', { class: 'about-two-col' },
      h('section', { class: 'about-block' },
        h('h2', {}, 'Beyond Coding'),
        h('p', {}, 'I’m someone who enjoys exploring different technologies, experimenting with new ideas, participating in hackathons, and continuously challenging myself to build things I haven’t built before.'),
        h('p', {}, 'I believe the best way to learn technology is to actually use it to create something. That’s why I enjoy learning in public, sharing development knowledge, and documenting my journey.'),
      ),
      h('section', { class: 'about-block' },
        h('h2', {}, 'My Vision'),
        h('p', {}, 'My long-term goal isn’t simply to become a software developer. I want to become someone who can identify real-world problems, understand the technology behind potential solutions, and turn those solutions into products and businesses.'),
        h('p', {}, 'I’m particularly interested in the intersection of software engineering, AI, and entrepreneurship.'),
      ),
    ),
    h('div', { class: 'about-signoff' },
      h('p', {}, h('strong', {}, 'I’m still learning, still building, and always looking for the next interesting problem to solve.')),
      h('p', {}, 'Let’s connect, collaborate, and build something meaningful.'),
    ),
  );
  clear(MAIN);
  MAIN.append(
    h('div', { class: 'wrap' },
      aboutMe,
      h('div', { class: 'about-grid' },
        h('article', { class: 'prose-card' },
          h('span', { class: 'eyebrow' }, 'About the cabinet'),
          h('h1', {}, 'A cabinet of algorithmic ideas'),
          h('p', {},
            'Every puzzle here is adapted from ', h('cite', {}, 'Algorithmic Puzzles'), ' by Anany Levitin and Maria Levitin (Oxford University Press, 2011). The book collects 150 puzzles and uses them to teach general strategies for designing and analysing algorithms. This cabinet presents the complete run of main-section puzzles #50 through #90 — 41 puzzles in all, with #50 as the single Easier opener and #51–#90 as Medium — and gives each one its own interaction.'),
          h('h2', {}, 'How the checks work'),
          h('p', {}, 'There is no single quiz template. Each puzzle is checked in the way its own mathematics demands:'),
          h('ul', {},
            h('li', {}, h('strong', {}, 'Move puzzles') , ' validate legality move by move and test the exact goal state.'),
            h('li', {}, h('strong', {}, 'Construction puzzles'), ' verify the finished object: magic sums, Hamiltonian cycles, titleable boards, happy bank states.'),
            h('li', {}, h('strong', {}, 'Optimisation puzzles'), ' compare your result with a verified par (shortest path, minimum moves, fewest weighings).'),
            h('li', {}, h('strong', {}, 'Guarantee puzzles'), ' pit you against a worst-case adversary rather than a single lucky instance.'),
            h('li', {}, h('strong', {}, 'Impossibility puzzles'), ' ask you to reach the right conclusion and name the invariant or argument that rules out the goal.'),
          ),
          h('h2', {}, 'Hints and solutions'),
          h('p', {}, 'Each puzzle has three progressively stronger hints drawn from the book’s hint section and extended with a nudge of our own. The full worked solution — answer, method, and why it works — lives in the Solution tab. It is always behind one confirmation, and after three failed checks the cabinet quietly points you there. Revealing a solution never marks a puzzle as solved; you still get to finish it yourself.'),
          h('h2', {}, 'Reading the book alongside'),
          h('p', {}, 'Each puzzle page cites its number and page in the book. The hints and solutions here paraphrase the book’s own hints, solutions, and comments; they are meant as a companion, not a replacement for the original text. The book’s tutorials on algorithm design and analysis techniques are excellent background if you want to go deeper.'),
          h('h2', {}, 'Progress & privacy'),
          h('p', {}, 'Progress, best move counts, and your light/dark choice are stored only in this browser via localStorage. Nothing is sent anywhere. Clearing your browser data resets the cabinet.'),
        ),
        h('aside', { class: 'prose-card' },
          h('h2', {}, 'The strategy shelf'),
          h('p', {}, 'Puzzles in the cabinet draw on the book’s core design strategies and analysis tools:'),
          h('ul', { class: 'key-list' },
            ['Exhaustive search & state-space graphs', 'Decrease-and-conquer', 'Divide-and-conquer', 'Transform-and-conquer (representation change)', 'Greedy ideas (and when they fail)', 'Dynamic programming', 'Iterative improvement', 'Invariants: parity, colouring, modular arithmetic'].map((t, i) =>
              h('li', {}, h('span', { class: 'key-num' }, String(i + 1).padStart(2, '0')), h('span', {}, t)),
            ),
          ),
          h('div', { class: 'callout warn' },
            h('p', {}, h('strong', {}, 'Your cabinet: '), `${stats.solved} of ${stats.total} solved, ${stats.totalHints} hints used.`),
            h('div', { style: { marginTop: '10px' } },
              h('button', {
                class: 'btn small danger', type: 'button',
                onClick: async () => {
                  const ok = await confirmDialog({
                    title: 'Reset all progress?',
                    body: 'This clears every solved mark, best score, and hint count in this browser. It cannot be undone.',
                    confirmLabel: 'Reset everything', cancelLabel: 'Cancel', danger: true,
                  });
                  if (ok) { store.resetProgress(); renderAbout(); toast('Progress reset', 'warn'); }
                },
              }, 'Reset all progress'),
            ),
          ),
        ),
      ),
    ),
  );
  window.scrollTo(0, 0);
}

/* ============================================================
   PUZZLE SHELL
   ============================================================ */
function difficultyClass(d) { return d === 'Easier' ? 'easier' : d === 'Medium' ? 'medium' : 'harder'; }

function renderPuzzle(id) {
  cleanupPuzzle();
  const idx = puzzles.findIndex((p) => p.id === id);
  if (idx < 0) { location.hash = '#/'; return; }
  const mod = puzzles[idx];
  const meta = mod.meta;
  store.setLast(meta.id);
  setActiveNav('catalog');

  const prev = puzzles[(idx - 1 + puzzles.length) % puzzles.length];
  const next = puzzles[(idx + 1) % puzzles.length];

  let won = false;
  let solutionVisible = false;
  let startTime = Date.now();
  let elapsedAtWin = null;
  let moduleStats = [];
  let activeTab = 'hints';
  const recAtMount = store.get(meta.id);
  if (recAtMount.solutionSeen) solutionVisible = true;

  const statRow = h('div', { class: 'stat-row' });
  const timeStat = h('span', { class: 'stat' });
  const moduleStatWrap = h('span', { class: 'stat-row', style: { gap: '6px 14px' } });
  statRow.append(timeStat, moduleStatWrap);

  const statusbar = h('div', { class: 'statusbar', id: 'pz-status', 'data-tone': 'info', role: 'status', 'aria-live': 'polite' },
    h('span', { class: 'status-dot', 'aria-hidden': 'true' }),
    h('span', { class: 'status-text' }, 'Make a move, or use the check button when you have an answer.'),
  );
  const stage = h('div', { class: 'stage', id: 'pz-stage' });
  const winHost = h('div', { id: 'pz-win' });

  const tabHints = h('button', { class: 'panel-tab', role: 'tab', type: 'button', id: 'tab-btn-hints', 'aria-controls': 'tab-hints', 'aria-selected': 'true' }, 'Hints', h('span', { class: 'count', id: 'hint-count' }, '0'));
  const tabSolution = h('button', { class: 'panel-tab', role: 'tab', type: 'button', id: 'tab-btn-solution', 'aria-controls': 'tab-solution', 'aria-selected': 'false', tabindex: '-1' }, 'Solution');
  const tabBody = h('div', { class: 'panel-body' });
  const tabHintsPanel = h('div', { class: 'tab-panel', id: 'tab-hints', role: 'tabpanel', 'aria-labelledby': 'tab-btn-hints' });
  const tabSolutionPanel = h('div', { class: 'tab-panel', id: 'tab-solution', role: 'tabpanel', 'aria-labelledby': 'tab-btn-solution', hidden: true });
  tabBody.append(tabHintsPanel, tabSolutionPanel);

  function selectTab(name, focus = false) {
    activeTab = name;
    const hints = name === 'hints';
    tabHints.setAttribute('aria-selected', String(hints));
    tabHints.tabIndex = hints ? 0 : -1;
    tabSolution.setAttribute('aria-selected', String(!hints));
    tabSolution.tabIndex = hints ? -1 : 0;
    tabHintsPanel.hidden = !hints;
    tabSolutionPanel.hidden = hints;
    if (focus) (hints ? tabHints : tabSolution).focus();
    renderTabs();
  }
  tabHints.addEventListener('click', () => selectTab('hints'));
  tabSolution.addEventListener('click', () => selectTab('solution'));
  [tabHints, tabSolution].forEach((tab) => {
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab(activeTab === 'hints' ? 'solution' : 'hints', true);
      }
    });
  });

  function renderHints() {
    const rec = store.get(meta.id);
    const total = meta.hints.length;
    document.getElementById('hint-count').textContent = String(rec.hintsUsed || 0);
    clear(tabHintsPanel);
    tabHintsPanel.append(
      h('p', { class: 'panel-intro' }, 'Nudges, not answers. Reveal one at a time — the first comes straight from the book’s hint section.'),
      h('div', { class: 'hint-list' },
        meta.hints.map((text, i) => {
          const revealed = i < rec.hintsUsed;
          if (revealed) {
            return h('div', { class: 'hint-item revealed' },
              h('div', { class: 'hint-item-head' }, h('span', { class: 'hint-label' }, h('span', { class: 'hint-index' }, i + 1), `Hint ${i + 1}`), h('span', { class: 'pill' }, 'revealed')),
              h('div', { class: 'hint-body' }, text),
            );
          }
          if (i === rec.hintsUsed) {
            return h('div', { class: 'hint-item' },
              h('button', {
                class: 'hint-item-head', type: 'button',
                onClick: () => { store.markHint(meta.id, i); renderHints(); renderSolutionTab(); toast(`Hint ${i + 1} revealed`, 'warn'); },
              }, h('span', { class: 'hint-label' }, h('span', { class: 'hint-index' }, i + 1), `Reveal hint ${i + 1}`), h('span', { class: 'pill' }, '+')),
            );
          }
          return h('div', { class: 'hint-item', style: { opacity: '.55' } },
            h('div', { class: 'hint-item-head' }, h('span', { class: 'hint-label' }, h('span', { class: 'hint-index' }, i + 1), `Hint ${i + 1}`), h('span', { class: 'pill' }, 'later')),
          );
        }),
      ),
      rec.hintsUsed >= total ? h('p', { class: 'hint-locked-note' }, 'That’s every hint. If you want the full method, the Solution tab has the complete answer and explanation.') : null,
    );
  }

  function solutionMarkup() {
    const sol = meta.solution;
    const source = meta.source || {};
    return h('div', { class: 'solution-box' },
      h('div', { class: 'answer-banner' }, h('small', {}, 'Answer'), h('strong', {}, sol.answer)),
      sol.steps && sol.steps.length
        ? h('ol', { class: 'solution-steps' }, sol.steps.map((step) => h('li', {}, step)))
        : null,
      sol.why ? h('div', { class: 'solution-why' }, h('strong', {}, 'Why it works. '), sol.why) : null,
      h('div', { class: 'source-note' },
        `From Algorithmic Puzzles (Levitin & Levitin, 2011) — Puzzle #${meta.id}, p. ${meta.page}${source.hint ? ` · hint p. ${source.hint}` : ''}${source.solution ? ` · solution p. ${source.solution}` : ''}.`,
      ),
    );
  }

  function renderSolutionTab() {
    const rec = store.get(meta.id);
    const source = meta.source || {};
    document.getElementById('hint-count').textContent = String(rec.hintsUsed || 0);
    clear(tabSolutionPanel);
    if (!meta.solution) {
      tabSolutionPanel.append(h('p', { class: 'panel-intro' }, 'No solution is recorded for this puzzle.'));
      return;
    }
    const unlocked = solutionVisible || rec.solutionSeen || rec.solved;
    if (unlocked) {
      tabSolutionPanel.append(
        h('div', { class: 'solution-box' }, solutionMarkup()),
      );
      return;
    }
    const stuck = rec.attempts >= 3;
    tabSolutionPanel.append(
      h('div', { class: 'solution-locked' },
        h('div', { class: 'lock-icon', 'aria-hidden': 'true' },
          (() => { const w = document.createElement('span'); w.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'; return w; })(),
        ),
        h('h3', {}, stuck ? 'Still stuck? Let’s walk through it.' : 'Give it a little longer first.'),
        h('p', {}, stuck
          ? `You’ve made ${rec.attempts} checks without landing it. The full worked solution — answer, steps, and why — is right here when you want it.`
          : 'The full worked solution is here if you need it, but try the hints first. Revealing it won’t mark the puzzle solved — you still get to finish.'),
        h('button', {
          class: `btn wide ${stuck ? 'accent' : ''}`, type: 'button',
          onClick: async () => {
            const ok = await confirmDialog({
              title: 'Reveal the full solution?',
              body: `This shows the complete answer and method for “${meta.title}”. You can still play the puzzle afterwards, and revealing it won’t mark it as solved.`,
              confirmLabel: 'Show the solution', cancelLabel: 'Keep trying',
            });
            if (ok) {
              solutionVisible = true;
              store.markSolution(meta.id);
              renderSolutionTab();
              toast('Full solution revealed — no judgement.', 'warn');
            }
          },
        }, 'Reveal full solution'),
        h('p', { class: 'hint-locked-note', style: { marginTop: '10px' } }, 'Tip: the Hints tab gives you progressively stronger nudges without spoiling everything.'),
      ),
    );
  }

  function renderTabs() {
    renderHints();
    renderSolutionTab();
  }

  function paintTime() {
    const t = elapsedAtWin != null ? elapsedAtWin : Math.floor((Date.now() - startTime) / 1000);
    clear(timeStat);
    timeStat.append(h('span', {}, 'Time'), h('strong', {}, fmtTime(t)));
  }

  function paintStats() {
    clear(moduleStatWrap);
    moduleStats.forEach((st) => {
      const node = h('span', { class: `stat${st.tone ? ' ' + st.tone : ''}` }, h('span', {}, st.label), h('strong', {}, String(st.value)));
      moduleStatWrap.append(node);
    });
  }

  function paintHeaderSolved() {
    const rec = store.get(meta.id);
    const pill = document.getElementById('pz-par-pill');
    if (pill) pill.textContent = `Par · ${meta.par}`;
    const slot = document.getElementById('pz-solved-slot');
    if (slot) {
      clear(slot);
      if (rec.solved) slot.append(h('span', { class: 'pill solved' }, '✓ Solved'));
    }
  }

  function paintWin(detail, optimal) {
    clear(winHost);
    const rec = store.get(meta.id);
    const aided = rec.solutionSeen || rec.hintsUsed > 0;
    const sub = [];
    if (detail) sub.push(detail);
    if (rec.bestMoves != null) sub.push(`Best: ${rec.bestMoves} ${rec.bestMoves === 1 ? 'move' : 'moves'}`);
    if (rec.bestTime != null) sub.push(`Fastest: ${fmtTime(rec.bestTime)}`);
    winHost.append(
      h('div', { class: `win-banner${aided ? ' aided' : ''}`, role: 'status', 'aria-live': 'polite' },
        h('div', {},
          h('strong', {}, optimal === false ? 'Solved — it works.' : 'Solved — beautifully done.'),
          h('p', {}, sub.join(' · ') || 'That’s the puzzle beat.'),
        ),
        h('div', { class: 'win-actions' },
          h('button', {
            type: 'button', class: 'btn small ghost',
            onClick: () => replay(),
          }, 'Replay'),
          h('a', { class: 'btn small', href: `#/p/${next.id}` }, `Next: #${next.id} →`),
        ),
      ),
    );
    if (rec.solutionSeen) {
      winHost.firstChild.querySelector('p')?.append(' · solution was viewed');
    }
  }

  /* dispatch API for the puzzle module */
  const api = {
    id: meta.id,
    meta,
    get reducedMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; },
    elapsed() { return elapsedAtWin != null ? elapsedAtWin : Math.floor((Date.now() - startTime) / 1000); },
    isSolved() { return won; },
    setStatus(text, tone = 'info') {
      statusbar.dataset.tone = tone;
      statusbar.querySelector('.status-text').textContent = text;
    },
    setStats(stats = []) {
      moduleStats = stats.filter(Boolean).map((st) => ({
        label: st.label,
        value: st.value,
        tone: st.tone || '',
      }));
      paintStats();
    },
    setStat(label, value, tone = '') {
      const found = moduleStats.find((st) => st.label === label);
      if (found) { found.value = value; found.tone = tone; }
      else moduleStats.push({ label, value, tone });
      paintStats();
    },
    fail(message) {
      const rec = store.recordAttempt(meta.id);
      renderSolutionTab();
      if (rec.attempts === 3 && !rec.solved && !solutionVisible) {
        toast('Three checks in — the Solution tab has a walkthrough if you want it.', 'warn');
      }
      return rec;
    },
    win({ moves = null, par = null, detail = '', optimal = true } = {}) {
      if (won) return;
      won = true;
      elapsedAtWin = Math.floor((Date.now() - startTime) / 1000);
      paintTime();
      const rec = store.recordWin(meta.id, { moves, time: elapsedAtWin, par: par == null ? meta.par ?? null : par });
      paintHeaderSolved();
      clear(winHost);
      paintWin(detail, optimal);
      renderSolutionTab();
      const msg = rec.solved ? `Solved #${meta.id} — ${meta.title}` : 'Solved!';
      toast(msg, 'good');
      winHost.scrollIntoView({ behavior: api.reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    },
    toast,
  };

  const shell = h('div', { class: 'wrap puzzle-wrap' },
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' },
      h('a', { href: '#/' }, 'Cabinet'), h('span', { 'aria-hidden': 'true' }, '/'),
      h('span', { 'aria-current': 'page' }, `Puzzle ${meta.id}`),
    ),
    h('header', { class: 'puzzle-head' },
      h('div', { class: 'puzzle-title-block' },
        h('div', { class: 'puzzle-kicker' },
          h('span', { class: `pill ${difficultyClass(meta.difficulty)}` }, meta.difficulty),
          h('span', { class: 'pill' }, `No. ${String(meta.id).padStart(2, '0')}`),
          (meta.strategies || []).map((tag) => h('span', { class: 'pill' }, tag)),
        ),
        h('h1', {}, meta.title),
        h('div', { class: 'puzzle-sub' },
          h('span', {}, `Algorithmic Puzzles · p. ${meta.page}`),
          h('span', { class: 'dot', 'aria-hidden': 'true' }, '•'),
          h('span', { class: 'pill par', id: 'pz-par-pill' }, `Par · ${meta.par}`),
          h('span', { id: 'pz-solved-slot' }),
        ),
      ),
      h('div', { class: 'puzzle-nav' },
        h('a', { class: 'btn small ghost', href: `#/p/${prev.id}`, 'aria-label': `Previous puzzle: ${prev.meta.title}` }, '← ', h('span', { class: 'long' }, 'Prev')),
        h('a', { class: 'btn small ghost', href: '#/' }, 'Cabinet'),
        h('a', { class: 'btn small ghost', href: `#/p/${next.id}`, 'aria-label': `Next puzzle: ${next.meta.title}` }, h('span', { class: 'long' }, 'Next'), ' →'),
      ),
    ),
    h('div', { class: 'statement-card' },
      h('span', { class: 'statement-label' }, 'The puzzle'),
      h('p', {}, meta.statement),
    ),
    h('div', { class: 'puzzle-layout' },
      h('div', { class: 'stage-col' },
        h('section', { class: 'stage-card', 'aria-label': `${meta.title} interactive puzzle` },
          h('div', { class: 'stage-bar' },
            statRow,
            h('div', { class: 'bar-tools' },
              h('button', {
                type: 'button', class: 'btn small ghost', title: 'Restart this puzzle from its initial state',
                onClick: () => replay(),
              }, '↺ Restart'),
            ),
          ),
          stage,
          statusbar,
        ),
        winHost,
      ),
      h('aside', { class: 'side-panel' },
        h('div', { class: 'panel-card' },
          h('div', { class: 'panel-tabs', role: 'tablist', 'aria-label': 'Hints and solution' }, tabHints, tabSolution),
          tabBody,
        ),
        h('div', { class: 'panel-card' },
          h('div', { class: 'panel-body' },
            h('div', { style: { fontSize: '12px', fontWeight: '800', letterSpacing: '.09em', textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: '6px' } }, 'About this puzzle'),
            h('p', { style: { fontSize: '13px', color: 'var(--ink-2)', marginBottom: '8px' } }, meta.tagline),
            h('p', { style: { fontSize: '12.5px', color: 'var(--ink-3)', margin: 0 } }, `Design ideas: ${(meta.strategies || []).join(', ') || 'algorithmic thinking'}. Source: book p. ${meta.page}.`),
          ),
        ),
      ),
    ),
  );

  clear(MAIN);
  MAIN.append(shell);
  paintTime();
  paintHeaderSolved();
  paintStats();
  renderTabs();

  // First paint of stats + time
  const timeInterval = setInterval(paintTime, 1000);
  currentIntervals.push(timeInterval);

  /* mount the puzzle module */
  function mountModule() {
    clear(stage);
    clear(winHost);
    try {
      const instance = mod.mount(stage, api);
      if (typeof instance === 'function') currentCleanup = instance;
      else if (instance && typeof instance.destroy === 'function') currentCleanup = () => instance.destroy();
      else currentCleanup = null;
    } catch (err) {
      console.error(`Failed to mount puzzle #${meta.id}`, err);
      clear(stage);
      stage.append(h('div', { class: 'callout bad' },
        h('p', {}, h('strong', {}, 'This puzzle failed to load. '), 'Check the browser console for details.'),
      ));
    }
  }

  function replay() {
    // remount the same puzzle, preserving only the per-mount shell and recalculating time
    cleanupPuzzle();
    // renderPuzzle resets all timers/listeners; simplest is to re-render in place
    renderPuzzle(meta.id);
  }

  // time reset on replay handled by fresh renderPuzzle call
  mountModule();
  window.scrollTo(0, 0);
}

/* ============================================================
   ROUTER
   ============================================================ */
function route() {
  const hash = location.hash || '#/';
  if (hash === '#/about') { renderAbout(); return; }
  const m = hash.match(/^#\/p\/(\d+)/);
  if (m) { renderPuzzle(Number(m[1])); return; }
  renderCatalog();
}

window.addEventListener('hashchange', route);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && dialog.open) {
    dialog.close('cancel');
  }
});

// If the hash is empty, normalise so links feel consistent.
if (!location.hash) history.replaceState(null, '', '#/');
route();
