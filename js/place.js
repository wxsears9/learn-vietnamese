// Remembers where you were: the page you were learning from, and how far into each lesson, drill or conversation.
// Kept on this device only (it isn't part of sync).
const KEY = 'htv-place-v1';
const MAX_SESSIONS = 12;
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.sessions) return s; } catch {}
  return { place: null, sessions: {} };
};
let st = load();
const save = () => {
  const keys = Object.keys(st.sessions).sort((a, b) => st.sessions[b].at - st.sessions[a].at);
  for (const k of keys.slice(MAX_SESSIONS)) delete st.sessions[k];
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
};
const clean = (h) => h.replace(/^#/, '');

/** Pages worth coming back to. The map, Dictionary, Settings and the plain lists don't count. */
const DEEP = /^\/(lesson\/.+|learn\/(words|patterns|sounds|order)\/.+|practice\/(?!(drills|hear(\/[\w-]+)?)$).+|review\/go)$/;

export function visit(hash) {
  hash = clean(hash);
  if (!DEEP.test(hash)) return;
  // closing an unfinished lesson lands on its front page: the lesson itself is still where you were
  const cur = st.place && st.sessions[st.place];
  if (cur && cur.exit === hash) return;
  st.place = hash;
  save();
}
export const place = () => st.place;
export const session = (hash) => st.sessions[clean(hash)] || null;

/** n of `of` is what's shown; data is whatever the page needs to carry on. */
export function keep(hash, { n, of, exit, data }) {
  hash = clean(hash);
  st.sessions[hash] = { n, of, exit: clean(exit), data, at: Date.now() };
  st.place = hash;
  save();
}
/** Finished: forget the session, and point at what comes next (if anything). */
export function finish(hash, next) {
  delete st.sessions[clean(hash)];
  st.place = next ? clean(next) : null;
  save();
}
export function restart(hash) { delete st.sessions[clean(hash)]; save(); }
export function clear() { st = { place: null, sessions: {} }; save(); }

const find = (list, id, f) => { const x = (list || []).find((y) => y.id === id); return x ? f(x) : null; };
/** [title, kind] for a page. */
export function label(hash) {
  const p = clean(hash).split('?')[0].split('/').slice(1);
  const [a, b, c, d] = p;
  const kw = (id) => { for (const g of window.KEYWORDS || []) { const w = g.words.find((x) => x.id === id); if (w) return w.w; } return null; };
  let t = null, kind = '';
  if (a === 'lesson') { t = window.LESSONS[b]?.title; kind = 'Lesson'; }
  else if (a === 'learn' && b === 'words') { t = c === 'g' ? find(window.KEYWORDS, d, (g) => g.title) : c ? kw(c) : 'Key words'; kind = 'Key words'; }
  else if (a === 'learn' && b === 'patterns') { t = c ? find(window.PATTERNS, c, (x) => x.title) : 'Sentence patterns'; kind = 'Pattern'; }
  else if (a === 'learn' && b === 'sounds') { t = c ? find(window.SOUNDS, c, (x) => x.title) : 'Sounds'; kind = 'Sounds'; }
  else if (a === 'learn' && b === 'order') { t = 'Word order'; kind = find(window.ORDER, c, (x) => x.title); }
  else if (a === 'review') { t = 'Flashcards'; kind = 'Review'; }
  else if (a === 'practice') {
    kind = 'Practice';
    if (b === 'talk') { t = c ? find(window.DIALOGUES, c, (x) => x.title) : 'Conversations'; kind = 'Conversation'; }
    else if (b === 'hear') {
      // the name stays plain here: it's on show in the menu
      const n = (window.HEAR?.days || []).findIndex((x) => x.id === c) + 1;
      t = 'Listen and speak'; kind = c === 'zero' ? 'Day 0' : n ? `Day ${n}` : c === 'mix' ? 'Mixed review' : 'Practice';
    }
    else if (b === 'pics') { t = 'Pictures'; kind = c === 'mix' ? 'Mixed review' : c === 'credits' ? 'Who took the photos' : c ? find(window.PICTURES, c, (x) => x.title) : 'Words with photos'; }
    else if (b === 'write') {
      const day = [window.HEAR?.zero, ...(window.HEAR?.days || [])].find((x) => x && 'd-' + x.id === c), kw = (window.KEYWORDS || []).find((g) => 'k-' + g.id === c);
      t = 'Handwriting'; kind = day ? day.title : kw ? kw.title : c === 'letters' ? 'Letters and accents' : 'Pen and paper';
    }
    else if (b === 'stories') { t = c ? find(window.STORIES, c, (x) => x.en) : 'Listening stories'; kind = 'Story'; }
    else t = { shadow: 'Shadowing', pronouns: 'Who to call what', mistakes: 'Mistake review', tones: 'Tone trainer', listen: 'Listening', speak: 'Speaking', build: 'Sentence builder', type: 'Spelling', quiz: 'Mixed quiz' }[b] || 'Practice';
  }
  return t ? [t, kind] : null;
}
/** Where you are now: { hash, title, kind, n, of } or null. */
export function current() {
  if (!st.place) return null;
  const l = label(st.place);
  if (!l) return null;
  const s = st.sessions[st.place];
  return { hash: st.place, title: l[0], kind: l[1], n: s?.n, of: s?.of };
}
