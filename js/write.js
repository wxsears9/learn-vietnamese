// Handwriting with pen and paper: copy a word once, then write it from memory and check it yourself.
// Words are in data/write.js; phrases come from data/hear.js and key words from data/keywords.js.
import * as S from './store.js';
import * as Y from './sync.js';
import { esc, stripTone, toneOf } from './viet.js';
import { speak } from './speech.js';
import { glossHTML } from './gloss.js';
import { hearItem } from './hear.js';

const W = window.WRITE, DAYS = [window.HEAR.zero, ...window.HEAR.days], KW = window.KEYWORDS;
const PER_SESSION = 6;
let C = null;

// ---------- what there is to write ----------
const ITEMS = new Map(); // 'pen:l:0', 'pen:d:hello:2', 'pen:k:khong:0' -> { id, vi, en, tip }
const SETS = new Map(); // 'letters', 'd-hello', 'k-yesno' -> { id, title, words: [ids], phrases: [ids] }
W.letters.forEach(([vi, en, tip], i) => add(`pen:l:${i}`, vi, en, tip));
SETS.set('letters', { id: 'letters', title: 'Letters and accents', words: W.letters.map((_, i) => `pen:l:${i}`), phrases: [] });
for (const d of DAYS) {
  W.days[d.id].forEach(([vi, en], i) => add(`pen:d:${d.id}:${i}`, vi, en));
  SETS.set('d-' + d.id, { id: 'd-' + d.id, title: d.title, words: W.days[d.id].map((_, i) => `pen:d:${d.id}:${i}`), phrases: d.lines.map((_, i) => `pen:p:${d.id}:${i}`) });
}
for (const g of KW) {
  const ids = [];
  for (const w of g.words) {
    // some entries hold several words, "nóng · lạnh" = "hot · cold": each is written on its own
    const vis = w.w.replace(/\(.*?\)/g, '').split('·').map((x) => x.trim()).filter(Boolean), ens = w.en.split(' · ');
    vis.forEach((vi, i) => {
      const id = `pen:k:${w.id}:${i}`;
      add(id, vi, W.english[vi] && vis.length > 1 ? W.english[vi] : ens.length === vis.length ? ens[i] : w.en);
      ids.push(id);
    });
  }
  SETS.set('k-' + g.id, { id: 'k-' + g.id, title: g.title, words: ids, phrases: [] });
}
function add(id, vi, en, tip = '') { ITEMS.set(id, { id, vi: vi.normalize('NFC'), en, tip }); }
/** Phrases depend on what the two of you call each other, so they're looked up fresh each time. */
function getPen(id) {
  if (!id.startsWith('pen:p:')) return ITEMS.get(id) || null;
  const it = hearItem('h:' + id.slice(6));
  return it ? { id, vi: it.vi, en: it.en, tip: '', phrase: true } : null;
}
/** Words with the same English, such as đợi and chờ: the clue has to say which one isn't wanted. */
const others = (it) => (it.phrase ? [] : [...new Set([...ITEMS.values()].filter((x) => x.en === it.en && x.vi !== it.vi).map((x) => x.vi))]);
const clue = (it) => { const o = others(it); return `${esc(it.en)}${o.length ? ` <small>(not <span lang="vi">${o.map(esc).join(', ')}</span>)</small>` : ''}`; };
const seen = (id) => !!S.get().cards[id];
const due = () => S.penDue().filter(getPen);
export const penCount = () => ({ due: due().length, met: Object.keys(S.get().cards).filter((id) => S.isPen(id) && getPen(id)).length });

// ---------- the marks in a word ----------
const LETTER = { 'ă': 'cup', 'â': 'hat', 'ê': 'hat', 'ô': 'hat', 'ơ': 'hook', 'ư': 'hook', 'đ': 'bar' };
const TONE = ['', 'falling mark', 'rising mark', 'small question mark', 'wave', 'dot under'];
/** [{ syl, marks: ['hat on ê', 'wave'] }] */
export function marksOf(vi) {
  return vi.normalize('NFC').split(/[^\p{L}]+/u).filter(Boolean).map((syl) => {
    const letters = [...syl.toLowerCase()], tone = letters.find((c) => toneOf(c));
    return { syl, marks: [...letters.map(stripTone).filter((c) => LETTER[c]).map((c) => `${LETTER[c]} on ${c}`), ...(tone ? [`${TONE[toneOf(tone)]} ${toneOf(tone) === 5 ? '' : 'on '}${stripTone(tone)}`] : [])] };
  });
}
function marksHTML(it) {
  const m = marksOf(it.vi), n = m.reduce((a, x) => a + x.marks.length, 0);
  if (it.tip) return `<p class="pen-tip">${it.tip}</p>`;
  if (!n) return '<p class="pen-tip">No marks on this one.</p>';
  const count = `${n} mark${n === 1 ? '' : 's'}`;
  if (m.length > 3) return `<p class="pen-tip"><b>${count} in all.</b> Count yours.</p>`;
  return `<p class="pen-tip"><b>${count}:</b> ${m.filter((x) => x.marks.length).map((x) => `${m.length > 1 ? `<span lang="vi">${esc(x.syl)}</span> has a ` : ''}${x.marks.map(esc).join(', ')}`).join('; ')}.</p>`;
}

// ---------- the page it's written on ----------
const LOOKS = [['plain', 'Plain'], ['slate', 'Slate']];
const look = () => (S.get().settings.penLook === 'slate' ? 'slate' : 'plain');
const size = (vi) => (vi.length <= 5 ? 1 : vi.length <= 9 ? 2 : vi.length <= 14 ? 3 : 4);
const PX = [0, 84, 56, 42]; // letter heights, as in app.css
/** 's2', plus 'under' when the English won't fit next to the word (two lines at most) and goes below it. */
function fit(it) {
  const s = it.phrase ? 4 : size(it.vi);
  if (s === 4) return 's4 under';
  const side = Math.min(innerWidth, 680) - (look() === 'slate' ? 86 : 40) - 14 - it.vi.length * PX[s] * 0.45;
  const longest = Math.max(...it.en.split(' ').map((w) => w.length)) * 10.5;
  return `s${s}${longest > side || it.en.length * 9.5 > side * 1.8 ? ' under' : ''}`;
}
/** The word in clear print with its English next to it, and joined-up underneath. */
const sheet = (it) => `<div class="sheet ${look()} ${fit(it)}"><div class="sh-row"><p class="hand" lang="vi">${esc(it.vi)}</p><p class="en"><span>${esc(it.en)}</span></p></div>
  <p class="join" lang="vi" aria-hidden="true">${esc(it.vi)}</p></div>`;
/** For the tests: the page for any one word or phrase. */
export const sheetFor = (id) => sheet(getPen(id));
/** Same page with nothing on it but the clue. */
const blank = (html) => `<div class="sheet ${look()} s2 empty-sheet"><div class="sh-row">${html}</div></div>`;
const lookPicker = () => `<div class="seg pen-look" role="group" aria-label="Look of the page">${LOOKS.map(([k, t]) => `<button type="button" data-look="${k}" aria-pressed="${look() === k}">${t}</button>`).join('')}</div>`;
function wireLook(el, after) {
  C.$$('[data-look]', el).forEach((b) => (b.onclick = () => { S.setSetting('penLook', b.dataset.look); Y.scheduleSync(); after(); }));
}

// ---------- exercises ----------
function exercises() {
  const { EX, $, $$, playBtn, setKeys } = C;
  const slowBtn = (t) => `<button type="button" class="btn ghost small slow" data-slow="${esc(t)}">Slow</button>`;
  const gone = (answer) => answer(true, '', { graded: false, neutral: true });

  EX['w-ready'] = (s, box, answer) => {
    const draw = () => {
      box.innerHTML = `<p class="prompt">Get a pen and paper</p>
        <p>${esc(s.what)}${s.skip ? ' <button type="button" class="link-btn no-paper">No paper? Skip the writing</button>' : ''}</p>
        <ol class="steps"><li>Copy each one once, saying it out loud as you write.</li><li>Then you get only the English, or only the sound. Write it from memory.</li><li>Check yours against the screen, accents first.</li></ol>
        <p class="hint-line">Write all the plain letters of a word first, then the hats, hooks and bars, then the tone mark. That's the order Vietnamese schools teach.</p>
        ${lookPicker()}${sheet(getPen('pen:l:14'))}`;
      wireLook(box, draw);
      const b = $('.no-paper', box);
      if (b) b.onclick = () => answer.drop('w-');
    };
    draw();
    gone(answer);
  };

  // Copy it once while looking at it.
  EX['w-look'] = (s, box, answer) => {
    const it = getPen(s.pen);
    if (!it) return gone(answer);
    box.innerHTML = `<p class="prompt-label">Copy it once, saying it as you write</p>${sheet(it)}
      ${marksHTML(it)}${gloss(it)}<div class="row hear-tools">${playBtn(it.vi)}${slowBtn(it.vi)}</div>`;
    speak(it.vi);
    gone(answer);
  };

  // From the English alone, or from the sound alone.
  EX['w-recall'] = (s, box, answer) => fromMemory(s, box, answer, false);
  EX['w-ear'] = (s, box, answer) => fromMemory(s, box, answer, true);
  function fromMemory(s, box, answer, ear) {
    const it = getPen(s.pen);
    if (!it) return gone(answer);
    box.innerHTML = `<p class="prompt-label">${s.old ? 'From another day. ' : ''}${ear ? 'Write what you hear' : 'Write it in Vietnamese, from memory'}</p>
      ${ear ? `<div class="listen-big">${playBtn(it.vi, 'Play again')}</div>` : blank(`<p class="clue">${clue(it)}</p>`)}
      <div class="row hear-tools">${ear ? `${slowBtn(it.vi)}<button type="button" class="btn ghost small hint">Show the English</button>` : '<button type="button" class="btn ghost small hint">Let me hear it</button>'}</div>
      <p class="pen-en prompt" hidden>${esc(it.en)}</p>
      <button type="button" class="btn primary wide show">I've written it, show me</button>`;
    if (ear) speak(it.vi);
    $('.hint', box).onclick = (e) => {
      if (!ear) return speak(it.vi);
      e.currentTarget.hidden = true; $('.pen-en', box).hidden = false;
    };
    const reveal = () => {
      box.innerHTML = `<p class="prompt-label">Check yours against this, accents first</p>${sheet(it)}
        ${marksHTML(it)}${gloss(it)}<div class="row hear-tools">${playBtn(it.vi)}</div>
        <div class="pen-grade"><button type="button" class="btn" data-g="0">Not yet</button><button type="button" class="btn" data-g="1">Missed an accent</button><button type="button" class="btn primary" data-g="2">Got it</button></div>`;
      speak(it.vi);
      const grade = (g) => {
        if ($('.pen-grade button', box).disabled) return;
        $$('.pen-grade button', box).forEach((b) => (b.disabled = true));
        if (s.grade && !s.retry) S.gradePen(it.id, g);
        else if (g < 2) S.penSoon(it.id); // slipped in the last round: don't leave it for days
        if (g === 0) answer(false, s.retry ? 'It comes back tomorrow.' : 'Once more before the end, and again tomorrow.');
        else answer(true, g === 1 ? 'It comes back tomorrow.' : '', g === 1 ? { warn: 'Nearly' } : {});
      };
      $$('.pen-grade button', box).forEach((b) => (b.onclick = () => grade(+b.dataset.g)));
      setKeys(box, (e) => { if (['1', '2', '3'].includes(e.key)) grade(+e.key - 1); });
      window.scrollTo(0, 0);
    };
    $('.show', box).onclick = reveal;
    setKeys(box, (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
  }
  // the direct meaning of each word, for anything longer than one word
  const gloss = (it) => { const g = glossHTML(it.vi); return g ? `<div class="pen-gloss">${g}</div>` : ''; };
}

// ---------- building a block of writing ----------
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const listed = (a) => a.filter(Boolean).join(' and ');
/** New ones: copied in small groups, each group then written from memory. Old ones: from memory only. Then a last round by ear. */
function block({ words = [], phrases = [], old = [], byEar = [], ears = 0, skip = false }) {
  const { shuffle } = C, steps = [], fresh = words.length + phrases.length + byEar.length;
  if (!fresh && !old.length) return [];
  const what = listed([fresh && listed([words.length && plural(words.length, 'word'), phrases.length + byEar.length && plural(phrases.length + byEar.length, 'phrase')]), old.length && `${old.length} from other days`]);
  steps.push({ t: 'w-ready', what: `${what[0].toUpperCase()}${what.slice(1)}.`, skip });
  old.forEach((pen, i) => steps.push({ t: i % 3 === 2 ? 'w-ear' : 'w-recall', pen, grade: true, old: true }));
  const size = words.length === 4 ? 2 : 3;
  for (let i = 0; i < words.length; i += size) {
    const grp = words.slice(i, i + size);
    grp.forEach((pen) => steps.push({ t: 'w-look', pen }));
    shuffle(grp).forEach((pen) => steps.push({ t: 'w-recall', pen, grade: true }));
  }
  phrases.forEach((pen) => steps.push({ t: 'w-look', pen }));
  byEar.forEach((pen) => steps.push({ t: 'w-ear', pen, grade: true }));
  phrases.forEach((pen) => steps.push({ t: 'w-recall', pen, grade: true }));
  shuffle(words).slice(0, ears).forEach((pen) => steps.push({ t: 'w-ear', pen }));
  return steps;
}
const freshFirst = (ids) => [...ids.filter((id) => !seen(id)), ...ids.filter(seen).sort((a, b) => S.get().cards[a].upd - S.get().cards[b].upd)];
const shortFirst = (ids) => [...ids].sort((a, b) => getPen(a).vi.length - getPen(b).vi.length);
/** Unwritten words from the days already done, newest day first, then the letters. */
function nextUp() {
  const days = DAYS.filter((d) => S.progress('hear:' + d.id)).reverse();
  // a word can be in two sets: once it's been written in one, it isn't new in the other
  const done = new Set(Object.keys(S.get().cards).filter((id) => S.isPen(id) && ITEMS.has(id)).map((id) => ITEMS.get(id).vi));
  return ['letters', ...days.map((d) => 'd-' + d.id)].flatMap((id) => SETS.get(id).words).filter((id) => { const { vi } = ITEMS.get(id); return !seen(id) && !done.has(vi) && done.add(vi); });
}

/** The writing at the end of a longer day in Listen and speak. dayId is null for Mixed review. */
const PLAN = { 20: { words: 3, phrases: 0, byEar: 0, old: 1 }, 25: { words: 4, phrases: 1, byEar: 0, old: 2 }, 30: { words: 5, phrases: 1, byEar: 1, old: 3 } };
export function penBlock(dayId, mins) {
  const plan = PLAN[mins];
  if (!plan) return [];
  const set = dayId && SETS.get('d-' + dayId);
  const old = due().filter((id) => !set || !(set.words.includes(id) || set.phrases.includes(id))).slice(0, set ? plan.old : plan.old + 2);
  const words = set ? freshFirst(set.words).slice(0, plan.words) : nextUp().slice(0, plan.words);
  const ph = freshFirst(shortFirst(set ? set.phrases : DAYS.filter((d) => S.progress('hear:' + d.id)).flatMap((d) => SETS.get('d-' + d.id).phrases))).filter((id) => !old.includes(id));
  // each old one takes the place of a last-round one, so the length stays the same
  return block({ words, phrases: ph.slice(0, plan.phrases), byEar: ph.slice(plan.phrases, plan.phrases + plan.byEar), old, ears: Math.max(0, words.length - old.length), skip: true });
}
export const penWhat = (mins) => ({ 20: '3 words', 25: '4 words and a phrase', 30: '5 words and 2 phrases' })[mins] || '';

function setSteps(id) {
  if (id === 'today') {
    const old = due().slice(0, 8);
    const words = nextUp().slice(0, Math.max(0, PER_SESSION - old.length));
    return block({ words, old, ears: Math.min(3, words.length) });
  }
  const s = SETS.get(id);
  if (!s) return [];
  if (!s.phrases.length) return block({ words: freshFirst(s.words).slice(0, PER_SESSION), ears: 3 });
  const ph = freshFirst(shortFirst(s.phrases));
  return block({ words: s.words, phrases: ph.slice(0, 1), byEar: ph.slice(1, 2), ears: 3 });
}

// ---------- pages ----------
export function installWrite(ctx) {
  C = ctx;
  exercises();
  const { route, view, $, $$, ICON, go, render, runSession, playBtn } = C;
  const head = (title, sub = '', back = '#/practice/write') => `<header class="page-head"><a class="back" href="${back}" aria-label="Back">${ICON.back}</a><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div></header>`;
  const progress = (s) => { const n = s.words.filter(seen).length; return n === s.words.length ? `<span class="kw-done" title="All written">${ICON.check}</span>` : `<span class="muted pen-n">${n} of ${s.words.length}</span>`; };

  route(/^\/practice\/write$/, () => {
    const n = due().length, fresh = nextUp().length, { met } = penCount();
    const plan = n ? [`${n} to write again`, `From memory, then check${fresh && n < PER_SESSION ? ', and a few new ones' : ''}`]
      : fresh ? [nextUp()[0].startsWith('pen:l') ? 'Letters and accents' : 'New words', 'Copy each one once, then write it from memory. About 9 minutes.'] : null;
    view.innerHTML = `${head('Handwriting', 'Pen and paper. Copy it once, write it from memory, check it.', '#/practice')}
      <section class="actions one">${plan ? `<a class="action primary wide" href="#/practice/write/today/go"><small>Today</small><strong>${plan[0]}</strong><span>${plan[1]}</span></a>` : '<p class="muted">Nothing to write again yet. Pick any set below, or do another day of Listen and speak.</p>'}</section>
      ${met ? `<p class="hear-count"><b>${met}</b> words and phrases written so far</p>` : ''}
      <h2 class="mode-head">Start here</h2>
      <ol class="pat-list"><li><a href="#/practice/write/letters"><div><strong>Letters and accents</strong><span class="muted">The seven letters English doesn't have, and the five tone marks</span></div>${progress(SETS.get('letters'))}</a></li></ol>
      <h2 class="mode-head">Words and phrases from Listen and speak</h2>
      <ol class="pat-list hear-days">${DAYS.map((d, i) => `<li><a href="#/practice/write/d-${d.id}"><b class="day-n">${i}</b><div><strong>${esc(d.title)}</strong><span class="muted" lang="vi">${W.days[d.id].slice(0, 3).map(([v]) => esc(v)).join(', ')}</span></div>${progress(SETS.get('d-' + d.id))}</a></li>`).join('')}</ol>
      <h2 class="mode-head">Key words</h2>
      <ol class="pat-list">${KW.map((g) => `<li><a href="#/practice/write/k-${g.id}"><div><strong>${esc(g.title)}</strong><span class="muted" lang="vi">${SETS.get('k-' + g.id).words.slice(0, 4).map((id) => esc(getPen(id).vi)).join(', ')}</span></div>${progress(SETS.get('k-' + g.id))}</a></li>`).join('')}</ol>
      <h2 class="mode-head">Look of the page</h2>
      ${lookPicker()}<div class="look-demo">${sheet(getPen('pen:l:14'))}</div>
      <ul class="mode-list"><li><a href="#/practice/write/why"><strong>How handwriting helps</strong><span>The research this is built on, and where it's thin.</span></a></li></ul>`;
    const wire = () => wireLook(view, () => {
      $('.look-demo', view).innerHTML = sheet(getPen('pen:l:14'));
      $$('[data-look]', view).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === look())));
    });
    wire();
  });

  route(/^\/practice\/write\/why$/, () => {
    view.innerHTML = `${head('How handwriting helps')}
      <p>Handwriting is a good way to fix a word in memory, but only when it's used in the right order. Nobody has tested this on people learning Vietnamese, so these findings come from other languages.</p>
      <ul class="why">${W.why.map(([f, use, sure, link]) => `<li><h3>${esc(f)}</h3><p>${esc(use)}</p><p class="muted">${esc(sure)}${link ? ` <a href="${esc(link)}" target="_blank" rel="noopener">Read the source</a>` : ''}</p></li>`).join('')}</ul>`;
  });

  route(/^\/practice\/write\/([\w-]+)$/, (id) => {
    const s = SETS.get(id);
    if (!s) return go('#/practice/write');
    let joined = false;
    const long = (it) => it.phrase || it.en.length * 8.5 > 2 * (Math.min(innerWidth, 680) - (look() === 'slate' ? 150 : 104) - it.vi.length * 15);
    const rows = (ids) => `<ul class="sheet pen-list ${look()}${joined ? ' joined' : ''}">${ids.map(getPen).map((it) => `<li class="${long(it) ? 'ph' : ''}">${playBtn(it.vi)}<p class="hand" lang="vi">${esc(it.vi)}</p><p class="en">${esc(it.en)}</p></li>`).join('')}</ul>`;
    const day = DAYS.findIndex((d) => 'd-' + d.id === id); // day 0 is first in the list
    view.innerHTML = `${head(s.title, day >= 0 ? `Handwriting, day ${day}` : 'Handwriting')}
      <a class="btn primary wide" href="#/practice/write/${id}/go">Write ${s.phrases.length || s.words.length > PER_SESSION ? 'some of these' : 'these'}</a>
      <div class="seg pen-look read-as" role="group" aria-label="Show as"><button type="button" data-j="0" aria-pressed="true">Clear print</button><button type="button" data-j="1" aria-pressed="false">Joined-up</button></div>
      <div class="pen-lists"></div>`;
    const draw = () => { $('.pen-lists', view).innerHTML = `${rows(s.words)}${s.phrases.length ? `<h2>Phrases</h2>${rows(s.phrases)}` : ''}`; };
    $$('[data-j]', view).forEach((b) => (b.onclick = () => {
      joined = b.dataset.j === '1';
      $$('[data-j]', view).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    }));
    draw();
  });

  route(/^\/practice\/write\/([\w-]+)\/go$/, (id) => {
    const steps = setSteps(id), back = id === 'today' ? '#/practice/write' : `#/practice/write/${id}`;
    if (!steps.length) return go('#/practice/write');
    runSession(steps, {
      exit: back,
      finish: (score, gained) => {
        S.markDone('pen:' + id, score);
        S.addXP(5 + gained);
        Y.scheduleSync();
        return { xp: 5 + gained, back: '#/practice/write' };
      },
    });
  });
}
