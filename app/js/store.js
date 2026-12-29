// Progress, settings, spaced repetition and streaks. Everything lives in localStorage
// and can be merged with a copy from another device (see sync.js).

const KEY = 'htv-state-v1';
const DAY = 86400000;

const DEFAULT = () => ({
  v: 1,
  settings: { dialect: 'N', goal: 30, rate: 0.85, voice: '', telex: true, mt: 'auto', toneColor: true, gloss: true, upd: 0 },
  lessons: {},   // id -> { done: ts, best: 0..100, upd }
  cards: {},     // id -> { due, ivl, ease, reps, lapses, upd }
  xp: {},        // 'YYYY-MM-DD' -> number
  custom: {},    // id -> { vi, en, upd, del? }  words saved from the dictionary
  favs: {},      // key -> { kind, ..., at, upd, del? }  starred dictionary entries and translations
  hist: {},      // key -> { kind, ..., at, upd, del? }  recent lookups and translations (newest kept)
  prog: {},      // 'kw:la', 'pat:muon', 'snd:vowels', 'story:…', 'talk:…' -> { done, best, upd }
  mistakes: {},  // key -> { step, n, at, upd, del? }  questions answered wrongly, until put right
  updated: 0,
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) {
      const d = DEFAULT();
      return { ...d, ...s, settings: { ...d.settings, ...s.settings } };
    }
  } catch {}
  return DEFAULT();
}
export function save(touch = true) {
  if (touch) state.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  listeners.forEach((f) => f(state));
}
export const get = () => state;
export const onChange = (f) => listeners.add(f);
export function replace(s) { state = s; save(false); }
export function reset() { state = DEFAULT(); save(); }

export function setSetting(k, v) {
  state.settings[k] = v;
  state.settings.upd = Date.now();
  save();
}

// ---------- dates, xp, streak ----------
export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export function addXP(n) {
  const t = today();
  state.xp[t] = (state.xp[t] || 0) + n;
  save();
}
export const xpToday = () => state.xp[today()] || 0;
export function streak() {
  let n = 0;
  const d = new Date();
  if (!state.xp[today(d)]) d.setDate(d.getDate() - 1); // today not done yet doesn't break the streak
  while (state.xp[today(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function lastDays(n = 7) {
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  for (let i = 0; i < n; i++) { const k = today(d); out.push({ day: k, xp: state.xp[k] || 0, dow: d.getDay() }); d.setDate(d.getDate() + 1); }
  return out;
}

// ---------- lessons ----------
export function completeLesson(id, score) {
  const cur = state.lessons[id] || {};
  state.lessons[id] = { done: cur.done || Date.now(), best: Math.max(cur.best || 0, score), upd: Date.now() };
  save();
}

// ---------- spaced repetition (SM-2 style) ----------
export function ensureCard(id, dueIn = DAY) {
  if (!state.cards[id]) state.cards[id] = { due: Date.now() + dueIn, ivl: 0, ease: 2.5, reps: 0, lapses: 0, upd: Date.now() };
}
export function gradeCard(id, g) { // g: 0 again, 1 hard, 2 good, 3 easy
  ensureCard(id, 0);
  const c = state.cards[id];
  if (g === 0) {
    c.reps = 0; c.lapses++; c.ivl = 0; c.ease = Math.max(1.3, c.ease - 0.2);
    c.due = Date.now() + 10 * 60000;
  } else {
    if (c.reps === 0) c.ivl = [0, 1, 1, 3][g];
    else if (c.reps === 1) c.ivl = [0, 2, 3, 6][g];
    else c.ivl = Math.round(c.ivl * (g === 1 ? 1.2 : g === 2 ? c.ease : c.ease * 1.3));
    if (g === 1) c.ease = Math.max(1.3, c.ease - 0.15);
    if (g === 3) c.ease += 0.15;
    c.reps++;
    c.due = Date.now() + c.ivl * DAY;
  }
  c.upd = Date.now();
  save();
  return c;
}
export const dueCards = () => Object.entries(state.cards).filter(([id, c]) => c.due <= Date.now() && !isPen(id) && !isDeletedCustom(id)).map(([id]) => id);
// Handwriting keeps its own schedule ('pen:…') in the same place, so it syncs, but it never turns up as a flashcard.
export const isPen = (id) => id.startsWith('pen:');
export const deckIds = () => Object.keys(state.cards).filter((id) => !isPen(id));
export const penDue = () => Object.entries(state.cards).filter(([id, c]) => isPen(id) && c.due <= Date.now()).sort((a, b) => a[1].due - b[1].due).map(([id]) => id);
/** g: 0 not yet, 1 missed an accent, 2 got it. Due from the start of a day, so practising a bit earlier than yesterday still counts. */
export function gradePen(id, g) {
  const c = gradeCard(id, g === 2 && (state.cards[id]?.reps || 0) < 2 ? 3 : g); // right: 3 days, then 6, then longer
  if (g === 1) c.ivl = 1;
  c.due = penDay(c.ivl);
  save();
}
const penDay = (days) => { const d = new Date(Date.now() + Math.max(1, days) * DAY); d.setHours(3, 0, 0, 0); return d.getTime(); };
/** Bring a word back tomorrow, unless it's already due by then. */
export function penSoon(id) {
  const c = state.cards[id];
  if (!c || c.due <= penDay(1)) return;
  c.ivl = 1; c.due = penDay(1); c.upd = Date.now();
  save();
}
const isDeletedCustom = (id) => id.startsWith('c:') && (!state.custom[id.slice(2)] || state.custom[id.slice(2)].del);
export function intervalLabel(id, g) {
  const c = state.cards[id] || { reps: 0, ivl: 0, ease: 2.5 };
  if (g === 0) return '10 min';
  let ivl;
  if (c.reps === 0) ivl = [0, 1, 1, 3][g];
  else if (c.reps === 1) ivl = [0, 2, 3, 6][g];
  else ivl = Math.round(c.ivl * (g === 1 ? 1.2 : g === 2 ? c.ease : c.ease * 1.3));
  return ivl >= 30 ? Math.round(ivl / 30) + ' mo' : ivl + (ivl === 1 ? ' day' : ' days');
}

// ---------- custom words ----------
export function addCustom(vi, en) {
  const id = Math.random().toString(36).slice(2, 10);
  state.custom[id] = { vi, en, upd: Date.now() };
  ensureCard('c:' + id, 0);
  save();
  return id;
}
export function removeCustom(id) {
  if (state.custom[id]) { state.custom[id] = { ...state.custom[id], del: true, upd: Date.now() }; save(); }
}
export const customList = () => Object.entries(state.custom).filter(([, c]) => !c.del);

// ---------- dictionary favourites & history ----------
// Items: { kind: 'w', dir: 'ev' | 've', head, gloss } for a dictionary entry,
//        { kind: 's', tdir: 'en-vi' | 'vi-en', text, tr } for a translated sentence.
// Removed items stay as { del: true } so a sync with another device doesn't bring them back.
const HIST_MAX = 100;
export const itemKey = (it) => (it.kind === 'w' ? `w:${it.dir}:${it.head}` : `s:${it.tdir}:${it.text}`);
const live = (m) => Object.values(m || {}).filter((x) => !x.del).sort((a, b) => (b.at || 0) - (a.at || 0));
function trimHistory(h) {
  const keys = Object.keys(h).sort((a, b) => (h[b].upd || 0) - (h[a].upd || 0));
  for (const k of keys.slice(HIST_MAX)) delete h[k];
}
export function addHistory(it) {
  const now = Date.now();
  state.hist[itemKey(it)] = { ...it, at: now, upd: now };
  trimHistory(state.hist);
  save();
}
export function clearHistory() {
  const now = Date.now();
  for (const [k, v] of Object.entries(state.hist)) state.hist[k] = { ...v, del: true, upd: now };
  save();
}
export const isFav = (it) => { const f = state.favs[itemKey(it)]; return !!f && !f.del; };
export function toggleFav(it) {
  const k = itemKey(it), now = Date.now(), on = !isFav(it);
  state.favs[k] = on ? { ...it, at: now, upd: now } : { ...state.favs[k], del: true, upd: now };
  save();
  return on;
}
export const favList = () => live(state.favs);
export const histList = () => live(state.hist);

// ---------- progress on key words, patterns, sounds, stories, conversations ----------
export const progress = (key) => state.prog[key] || null;
export function markDone(key, score = 100) {
  const cur = state.prog[key] || {};
  state.prog[key] = { done: cur.done || Date.now(), best: Math.max(cur.best || 0, score), upd: Date.now() };
  save();
}

// ---------- mistakes (re-asked in Mistake review until answered right) ----------
// A step is stored in plain form: lesson items by id ({ t, id }), everything else as its own data.
export function mistakeKey(step) {
  if (step.it) return `${step.t}:${step.it.id}`;
  return `${step.t}:${step.vi || step.q || step.audio || ''}`.slice(0, 200);
}
function plainStep(step) {
  if (step.it) return { t: step.t, id: step.it.id };
  const { retry, mistakeKey: _k, ...rest } = step;
  return JSON.parse(JSON.stringify(rest));
}
export function addMistake(step) {
  if (step.t === 'intro' || step.t === 'study' || step.t.startsWith('w-')) return; // handwriting has its own schedule
  const k = step.mistakeKey || mistakeKey(step), cur = state.mistakes[k], now = Date.now();
  state.mistakes[k] = { step: plainStep(step), n: (cur && !cur.del ? cur.n : 0) + 1, at: now, upd: now };
  save();
}
export function fixMistake(k) {
  const cur = state.mistakes[k];
  if (cur && !cur.del) { state.mistakes[k] = { ...cur, del: true, upd: Date.now() }; save(); }
}
export const mistakeList = () => Object.entries(state.mistakes).filter(([, m]) => !m.del).sort((a, b) => b[1].at - a[1].at);

// ---------- merge two states (used by sync) ----------
export function merge(a, b) {
  const out = DEFAULT();
  out.settings = (a.settings?.upd || 0) >= (b.settings?.upd || 0) ? { ...out.settings, ...a.settings } : { ...out.settings, ...b.settings };
  const byUpd = (x = {}, y = {}) => {
    const r = { ...x };
    for (const [k, v] of Object.entries(y)) if (!r[k] || (v.upd || 0) > (r[k].upd || 0)) r[k] = v;
    return r;
  };
  out.lessons = byUpd(a.lessons, b.lessons);
  for (const k of Object.keys(out.lessons)) {
    const la = a.lessons?.[k], lb = b.lessons?.[k];
    out.lessons[k] = { ...out.lessons[k], best: Math.max(la?.best || 0, lb?.best || 0), done: Math.min(la?.done || Infinity, lb?.done || Infinity) };
  }
  out.cards = byUpd(a.cards, b.cards);
  out.custom = byUpd(a.custom, b.custom);
  out.favs = byUpd(a.favs, b.favs);
  out.prog = byUpd(a.prog, b.prog);
  out.mistakes = byUpd(a.mistakes, b.mistakes);
  out.hist = byUpd(a.hist, b.hist);
  trimHistory(out.hist);
  out.xp = { ...a.xp };
  for (const [k, v] of Object.entries(b.xp || {})) out.xp[k] = Math.max(out.xp[k] || 0, v);
  out.updated = Math.max(a.updated || 0, b.updated || 0);
  return out;
}
