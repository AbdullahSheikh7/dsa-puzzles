// Local persistence for puzzle progress + theme. All reads are defensive.

const KEY = 'puzzle-cabinet-progress-v1';
const THEME_KEY = 'puzzle-cabinet-theme';

const emptyRecord = () => ({
  solved: false,
  attempts: 0,
  hintsUsed: 0,
  solutionSeen: false,
  bestMoves: null,
  bestTime: null,
  updatedAt: null,
});

function loadAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { version: 1, progress: {}, lastId: null };
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return { version: 1, progress: {}, lastId: null };
    return { version: 1, progress: data.progress || {}, lastId: data.lastId || null };
  } catch (_) {
    return { version: 1, progress: {}, lastId: null };
  }
}

function saveAll(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) { /* storage may be unavailable */ }
}

export const store = {
  get(id) {
    const all = loadAll();
    return { ...emptyRecord(), ...(all.progress[String(id)] || {}) };
  },

  all() {
    return loadAll();
  },

  lastId() {
    return loadAll().lastId;
  },

  setLast(id) {
    const all = loadAll();
    all.lastId = id;
    saveAll(all);
  },

  update(id, patch) {
    const all = loadAll();
    const key = String(id);
    const next = { ...emptyRecord(), ...(all.progress[key] || {}), ...patch, updatedAt: Date.now() };
    all.progress[key] = next;
    saveAll(all);
    return next;
  },

  recordAttempt(id) {
    const cur = this.get(id);
    return this.update(id, { attempts: cur.attempts + 1 });
  },

  markHint(id, index) {
    const cur = this.get(id);
    return this.update(id, { hintsUsed: Math.max(cur.hintsUsed, index + 1) });
  },

  markSolution(id) {
    return this.update(id, { solutionSeen: true });
  },

  recordWin(id, { moves = null, time = null, par = null } = {}) {
    const cur = this.get(id);
    const patch = { solved: true };
    if (typeof moves === 'number' && Number.isFinite(moves)) {
      patch.bestMoves = cur.bestMoves == null ? moves : Math.min(cur.bestMoves, moves);
    }
    if (typeof time === 'number' && Number.isFinite(time)) {
      patch.bestTime = cur.bestTime == null ? time : Math.min(cur.bestTime, time);
    }
    return this.update(id, patch);
  },

  resetPuzzle(id) {
    const all = loadAll();
    delete all.progress[String(id)];
    saveAll(all);
  },

  resetProgress() {
    saveAll({ version: 1, progress: {}, lastId: null });
  },

  resetAll() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(THEME_KEY); } catch (_) { /* ignore */ }
  },

  getTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) { /* ignore */ }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  },

  setTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) { /* ignore */ }
  },
};

export function summariseProgress(items) {
  const all = store.all();
  let solved = 0;
  let clean = 0;
  let totalHints = 0;
  for (const item of items) {
    const rec = { ...emptyRecord(), ...(all.progress[String(item.id)] || {}) };
    if (rec.solved) {
      solved += 1;
      if (!rec.solutionSeen) clean += 1;
    }
    totalHints += rec.hintsUsed || 0;
  }
  return { solved, clean, totalHints, total: items.length };
}
