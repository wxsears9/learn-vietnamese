import * as S from './store.js';
import { toneHTML, esc, checkVi, fold, toneOf, TONES, attachTelex, WORD_RE, normAnswer, hasViMarks, attachAccentBar } from './viet.js';
import { speak, hush, canSpeak, viVoices, canListen, listen, voicesReady } from './speech.js';
import * as D from './dict.js';
import * as T from './translate.js';
import * as Y from './sync.js';
import { typeHint, wireViInput, gradeTyped } from './typing.js';
import { glossHTML } from './gloss.js';
import * as P from './place.js';
import { installVoice } from './voicepage.js';
import { installExtras, mistakeCount, kwDoneCount, kwTotal } from './extra.js';
import { installHear, hearItem, hearNext } from './hear.js';
import { installWrite, penCount } from './write.js';
import { installOrder, beginner } from './order.js';
import { installPics, picItem, picCount, photoOf, linkLessons } from './pics.js';

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const view = $('#view');
const LESSONS = window.LESSONS, UNITS = window.UNITS;
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const set = () => S.get().settings;

// ---------- items ----------
const ITEMS = new Map();
for (const u of UNITS) for (const lid of u.lessons) {
  const L = LESSONS[lid];
  L.words.forEach(([vi, en, s, note], i) => ITEMS.set(`${lid}:w${i}`, { id: `${lid}:w${i}`, lid, kind: 'w', vi, en, s: s || '', note: note || '' }));
  L.phrases.forEach(([vi, en, s], i) => ITEMS.set(`${lid}:p${i}`, { id: `${lid}:p${i}`, lid, kind: 'p', vi, en, s: s || '' }));
}
function item(id) {
  if (id.startsWith('c:')) { const c = S.get().custom[id.slice(2)]; return c && !c.del ? { id, kind: 'c', vi: c.vi, en: c.en, s: '' } : null; }
  return ITEMS.get(id) || hearItem(id) || picItem(id);
}
linkLessons(ITEMS.values());
const viOf = (it) => (set().dialect === 'S' && it.s ? it.s : it.vi);
const altOf = (it) => (set().dialect === 'S' ? (it.s ? it.vi : '') : it.s);
const lessonItems = (lid) => [...ITEMS.values()].filter((x) => x.lid === lid);
const learnedItems = () => S.deckIds().map(item).filter(Boolean);
const allLessonIds = UNITS.flatMap((u) => u.lessons);

// standard: always the device voice, for tone and sound drills
const playBtn = (text, label = 'Play', standard = false) => `<button class="play"${standard ? ' data-std' : ''} data-say="${esc(text)}" aria-label="${label}: ${esc(text)}">${ICON.play}</button>`;
const viHTML = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;
// with each word's meaning underneath (not in questions: it would give the answer away)
const viGloss = (t) => glossHTML(t) || viHTML(t);
const starBtn = (on) => `<button class="icon-btn fav" aria-pressed="${on}" aria-label="Favourite" title="Favourite">${ICON.star}</button>`;

const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-say]');
  if (b) { e.preventDefault(); e.stopPropagation(); speak(b.dataset.say, { standard: 'std' in b.dataset }); }
});

// ---------- tone contour drawing ----------
const CONTOUR = [
  'M8 26 L92 26',
  'M8 40 L92 58',
  'M8 34 L92 8',
  'M8 34 Q46 66 92 30',
  'M8 34 L44 28 M56 26 L92 6',
  'M8 44 L52 62',
];
const contour = (i) => `<svg class="contour t${i}" viewBox="0 0 100 70" aria-hidden="true"><path d="M4 14H96M4 38H96M4 62H96" class="grid"/><path d="${CONTOUR[i]}" class="line"/>${i === 5 ? '<path d="M56 54 L56 70" class="line"/>' : ''}</svg>`;

// ---------- router ----------
const routes = [];
const route = (re, fn) => routes.push([re, fn]);
let cleanup = null;
function render() {
  const hash = location.hash.slice(1) || '/home';
  cleanup?.(); cleanup = null;
  for (const [re, fn] of routes) {
    const m = hash.match(re);
    if (m) {
      P.visit(hash);
      const sec = hash.split('/')[1];
      // in the middle of something, that's the Current tab
      const tab = /\/go(\?|$)/.test(hash) && P.place() === hash ? 'current' : { lesson: 'learn', voice: 'practice' }[sec] || sec;
      $$('.nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.tab === tab));
      document.body.classList.toggle('in-session', /^\/(lesson\/[^/]+\/go|practice\/.+\/go|review\/go|learn\/.+\/go|voice\/rec\/)/.test(hash));
      fn(...m.slice(1).map((x) => x && decodeURIComponent(x)));
      showPlace();
      view.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      return;
    }
  }
  location.hash = '#/home';
}
window.addEventListener('hashchange', render);
/** Name the current place in the menu, and mark anything on this page that's half done. */
function showPlace() {
  const c = P.current();
  const sub = $('.nav .cur-sub');
  sub.textContent = c ? c.title : '';
  sub.closest('a').title = c ? `Back to: ${c.title}` : '';
  $$('a.btn[href$="/go"], a.btn[href*="/go?"]', view).forEach((a) => {
    const s = P.session(a.getAttribute('href'));
    if (s && !a.closest('.result')) a.textContent = `Carry on (${s.n} of ${s.of})`;
  });
  $$('.pat-list a[href$="/go"], .mode-list a[href$="/go"]', view).forEach((a) => {
    const s = P.session(a.getAttribute('href'));
    if (s) (a.querySelector('strong') || a).insertAdjacentHTML('beforeend', ` <span class="pill">${s.n} of ${s.of}</span>`);
  });
}
const startOver = '<button type="button" class="start-over">Start over</button>';
document.addEventListener('click', (e) => {
  if (!e.target.closest('.start-over')) return;
  P.restart(location.hash);
  render();
});

// ---------- CURRENT ----------
route(/^\/current$/, () => {
  const c = P.current();
  if (c) return location.replace('#' + c.hash);
  view.innerHTML = `<header class="page-head"><h1>Current</h1></header>
    <div class="empty"><p>Nothing on the go. Start a lesson, a drill or a conversation and this tab brings you back to the exact spot, even after you close the app.</p><a class="btn primary" href="#/learn">Choose a lesson</a></div>`;
});
const go = (h) => { location.hash = h; };

function applyPrefs() {
  document.documentElement.classList.toggle('mono-tones', !set().toneColor);
}
S.onChange(applyPrefs);

// ---------- HOME ----------
route(/^\/home$/, () => {
  const st = S.get();
  const xp = S.xpToday(), goal = set().goal, streak = S.streak();
  const due = S.dueCards().length;
  const next = allLessonIds.find((id) => !st.lessons[id]);
  const done = allLessonIds.filter((id) => st.lessons[id]).length;
  const words = [...ITEMS.values()].filter((x) => x.kind === 'w' && !/…/.test(x.vi) && x.lid !== 'tones');
  const seed = [...S.today()].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const wotd = words[seed % words.length];
  const days = S.lastDays(7);
  const dow = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const cur = P.current(), hear = hearNext(), start = beginner();
  const fresh = start.done < start.of, first = fresh && !done; // nothing learned yet: Beginner is the place to start
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  view.innerHTML = `
    <header class="page-head home-head">
      <h1><span lang="vi">Học tiếng Việt</span></h1>
      <a class="icon-link" href="#/settings" aria-label="Settings"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></a>
    </header>
    <section class="today">
      <div class="goal">
        <div class="goal-num"><b>${xp}</b><span>/ ${goal} XP today</span></div>
        <div class="bar"><i style="width:${Math.min(100, (xp / goal) * 100)}%"></i></div>
        <div class="week">${days.map((d) => `<span class="${d.xp >= goal ? 'met' : d.xp > 0 ? 'some' : ''}${d.day === S.today() ? ' now' : ''}" title="${d.day}: ${d.xp} XP">${dow[d.dow]}</span>`).join('')}</div>
      </div>
      <div class="streak" aria-label="${streak} day streak"><b>${streak}</b><span>day${streak === 1 ? '' : 's'} in a row</span></div>
    </section>
    <section class="actions">
      ${cur ? `<a class="action primary wide" href="#${esc(cur.hash)}"><small>Carry on where you were</small><strong lang="vi">${esc(cur.title)}</strong><span>${esc(cur.kind)}${cur.of ? `, ${cur.n} of ${cur.of}` : ''}</span></a>` : ''}
      ${fresh ? `<a class="action${cur || !first ? '' : ' primary'}" href="#/learn"><small>${start.done ? 'Beginner' : 'Beginner: start here'}</small><strong>Pronouns and word order</strong><span>${start.done} of ${start.of} parts done</span></a>` : ''}
      ${next ? `<a class="action${cur || first ? '' : ' primary'}" href="#/lesson/${next}"><small>${done ? 'Next lesson' : 'First lesson'}</small><strong>${esc(LESSONS[next].title)}</strong><span lang="vi">${esc(LESSONS[next].vi)}</span></a>` : `<a class="action${cur ? '' : ' primary'}" href="#/practice"><small>Course complete</small><strong>Keep practising</strong></a>`}
      <a class="action" href="#/practice/hear"><small>Listen and speak</small><strong>${hear.doneToday ? 'Done for today' : hear.mix ? 'Mixed review' : hear.zero ? 'Day 0' : `Day ${hear.n} of ${hear.of}`}</strong><span>${hear.doneToday ? 'Come back tomorrow, or do another' : `${hear.mins} minutes`}</span></a>
      <a class="action${penCount().due ? ' due' : ''}" href="#/practice/write"><small>Handwriting</small><strong>${penCount().due ? `${penCount().due} to write again` : 'Pen and paper'}</strong><span>${penCount().due ? 'From memory, then check' : 'Write words you\'ve heard, from memory'}</span></a>
      <a class="action ${due ? 'due' : ''}" href="#/review"><small>Flashcards</small><strong>${due ? `${due} to review` : 'All caught up'}</strong><span>${S.deckIds().length} words in your deck</span></a>
      ${mistakeCount() ? `<a class="action due" href="#/practice/mistakes"><small>Mistake review</small><strong>${mistakeCount()} to put right</strong><span>Questions you got wrong</span></a>` : ''}
      <a class="action" href="#/learn/words"><small>Key words</small><strong>${kwDoneCount()} of ${kwTotal()} learned</strong><span>Glue words and how to use them</span></a>
    </section>
    <section class="wotd">
      <h2>Word of the day</h2>
      <div class="wotd-row"><div><p class="big">${viHTML(viOf(wotd))}</p><p class="en">${esc(wotd.en)}</p>${altOf(wotd) ? `<p class="alt">${set().dialect === 'S' ? 'North' : 'South'}: ${viHTML(altOf(wotd))}</p>` : ''}</div>${playBtn(viOf(wotd))}</div>
    </section>
    ${standalone ? '' : installHint()}
  `;
});

function installHint() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const mac = !ios && /Macintosh/.test(navigator.userAgent);
  const safari = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
  let how = 'Use your browser\'s "Install app" option in the address bar or menu.';
  if (ios) how = 'Tap the Share button, then <b>Add to Home Screen</b>.';
  else if (mac && safari) how = 'In the menu bar choose <b>File → Add to Dock</b>.';
  return `<section class="hint"><h2>Install the app</h2><p>${how} It then opens like a normal app and works offline. Download the dictionary and translator in <a href="#/settings">Settings</a> first.</p></section>`;
}

// ---------- LEARN ----------
route(/^\/learn\/course$/, () => {
  const st = S.get();
  view.innerHTML = `
    <header class="page-head"><h1>Lessons</h1></header>
    ${learnTabs('course')}
    ${toneLegend()}
    ${UNITS.map((u, ui) => `
      <section class="unit">
        <h2><span class="unit-n">Unit ${ui + 1}</span> ${esc(u.title)}</h2>
        <ol class="lesson-list">
          ${u.lessons.map((id) => { const L = LESSONS[id], p = st.lessons[id]; return `
            <li><a href="#/lesson/${id}" class="${p ? 'done' : ''}">
              <span class="mark">${p ? ICON.check : ''}</span>
              <span class="lt"><strong>${esc(L.title)}</strong><span lang="vi">${esc(L.vi)}</span></span>
              <span class="meta">${p ? p.best + '%' : (L.words.length + L.phrases.length) + ' items'}</span>
            </a></li>`; }).join('')}
        </ol>
      </section>`).join('')}
  `;
});

function learnTabs(active) {
  const tabs = [['begin', 'Beginner', '#/learn'], ['course', 'Course', '#/learn/course'], ['words', 'Key words', '#/learn/words'], ['patterns', 'Patterns', '#/learn/patterns'], ['sounds', 'Sounds', '#/learn/sounds']];
  return `<nav class="seg seg-links" aria-label="Lessons sections">${tabs.map(([k, t, h]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
}

function toneLegend() {
  return `<div class="legend" aria-label="Tone colours">${TONES.map((t, i) => `<span class="t${i}" lang="vi">${t.name}</span>`).join('')}</div>`;
}

route(/^\/lesson\/([^/]+)$/, (id) => {
  const L = LESSONS[id];
  if (!L) return go('#/learn/course');
  const items = lessonItems(id);
  const words = items.filter((x) => x.kind === 'w'), phrases = items.filter((x) => x.kind === 'p');
  const idx = allLessonIds.indexOf(id);
  const row = (x) => `<li>${playBtn(viOf(x))}<div><p>${viGloss(viOf(x))}${altOf(x) ? ` <span class="alt-inline">${set().dialect === 'S' ? 'N' : 'S'}: <span lang="vi">${toneHTML(altOf(x))}</span></span>` : ''}</p><p class="en">${esc(x.en)}${x.note ? ` <span class="note">${esc(x.note)}</span>` : ''}</p></div></li>`;
  view.innerHTML = `
    <header class="page-head"><a class="back" href="#/learn/course" aria-label="All lessons">${ICON.back}</a><div><h1>${esc(L.title)}</h1><p class="sub" lang="vi">${esc(L.vi)}</p></div></header>
    <a class="btn primary wide sticky-start" href="#/lesson/${id}/go">${S.get().lessons[id] ? 'Practise again' : 'Start lesson'}</a>
    ${L.tones ? `<section class="tone-table">${TONES.map((t, i) => `<div class="tone-row">${contour(i)}<div><strong class="t${i}" lang="vi">${t.name}</strong><span>${t.en}</span></div>${playBtn(['ma', 'mà', 'má', 'mả', 'mã', 'mạ'][i], 'Play', true)}</div>`).join('')}</section>` : ''}
    <section class="notes">${L.notes.map(([h, t]) => `<details open><summary>${esc(h)}</summary><p>${t}</p></details>`).join('')}</section>
    <section><h2>Words</h2><ul class="vocab">${words.map(row).join('')}</ul></section>
    ${phrases.length ? `<section><h2>Phrases</h2><ul class="vocab">${phrases.map(row).join('')}</ul></section>` : ''}
    <nav class="pager">${idx > 0 ? `<a href="#/lesson/${allLessonIds[idx - 1]}">${ICON.back} ${esc(LESSONS[allLessonIds[idx - 1]].title)}</a>` : '<span></span>'}${idx < allLessonIds.length - 1 ? `<a href="#/lesson/${allLessonIds[idx + 1]}">${esc(LESSONS[allLessonIds[idx + 1]].title)} <span class="flip">${ICON.back}</span></a>` : ''}</nav>
  `;
});

route(/^\/lesson\/([^/]+)\/go$/, (id) => {
  const L = LESSONS[id];
  if (!L) return go('#/learn/course');
  const items = lessonItems(id);
  const words = items.filter((x) => x.kind === 'w'), phrases = items.filter((x) => x.kind === 'p');
  const steps = [];
  for (let i = 0; i < words.length; i += 4) {
    const grp = words.slice(i, i + 4);
    grp.forEach((w) => steps.push({ t: 'intro', it: w }));
    shuffle(grp).forEach((w, j) => steps.push({ t: L.tones ? 'tone' : j % 2 ? 'mc-en-vi' : 'mc-vi-en', it: w }));
  }
  if (L.tones) pick(words, 6).forEach((w) => steps.push({ t: 'listen', it: w }));
  else {
    pick(words, 3).forEach((w) => steps.push({ t: 'listen', it: w }));
    pick(words.filter((w) => !/[…;]/.test(w.vi)), 3).forEach((w) => steps.push({ t: 'type', it: w }));
  }
  phrases.forEach((p) => { steps.push({ t: 'intro', it: p }); steps.push({ t: 'build', it: p }); });
  runSession(steps, {
    exit: `#/lesson/${id}`,
    finish: (score, gained) => {
      S.completeLesson(id, score);
      items.forEach((x) => S.ensureCard(x.id));
      S.addXP(10 + gained);
      Y.scheduleSync();
      return { xp: 10 + gained, next: allLessonIds[allLessonIds.indexOf(id) + 1] };
    },
  });
});

// ---------- exercise session ----------
function distractors(it, n, field) {
  const val = (x) => (field === 'en' ? x.en : viOf(x));
  const same = (x) => x.id !== it.id && val(x) !== val(it) && x.en !== it.en && viOf(x) !== viOf(it);
  const kind = it.kind === 'p' ? 'p' : 'w';
  let pool = [...ITEMS.values()].filter((x) => x.lid === it.lid && same(x) && (x.kind === kind || it.kind === 'c'));
  if (pool.length < n) pool = pool.concat(pick([...ITEMS.values()].filter((x) => same(x) && x.kind === kind && !pool.includes(x)), n - pool.length + 4));
  const out = [], seen = new Set([val(it)]);
  for (const x of shuffle(pool)) { if (!seen.has(val(x))) { seen.add(val(x)); out.push(x); } if (out.length >= n) break; }
  return out;
}

function runSession(steps, { exit, finish, title }) {
  let queue = steps.map((s) => ({ ...s })), pos = 0, total = 0, correct = 0;
  // pick up a half-finished session where it was left
  const hash = location.hash.slice(1), saved = P.session(hash)?.data;
  let resumed = false;
  if (saved?.queue) {
    const back = saved.queue.map(({ iid, ...s }) => (iid ? { ...s, it: item(iid) } : s));
    if (back.length && back.every((s) => EX[s.t] && (!('it' in s) || s.it))) { queue = back; ({ pos, total, correct } = saved); resumed = pos > 0; }
  }
  const keep = () => P.keep(hash, { n: Math.min(pos + 1, queue.length), of: queue.length, exit, data: { pos, total, correct, queue: queue.map(({ it, ...s }) => (it ? { ...s, iid: it.id } : s)) } });
  const retried = new Set();
  view.innerHTML = `
    <div class="session">
      <div class="session-top"><a class="close" href="${exit}" aria-label="Quit">${ICON.close}</a><div class="bar thin"><i></i></div>${resumed ? startOver : ''}</div>
      <div class="ex" aria-live="polite"></div>
      <div class="feedback" hidden></div>
    </div>`;
  const box = $('.ex', view), fb = $('.feedback', view), bar = $('.bar i', view);
  let onKey = null;
  const keyHandler = (e) => {
    if (e.target.matches?.('input, textarea')) { if (e.key === 'Enter' && onKey && !fb.hidden) onKey(e); return; }
    if (!fb.hidden || !exKey) onKey?.(e); else exKey(e);
  };
  document.addEventListener('keydown', keyHandler);
  cleanup = () => { document.removeEventListener('keydown', keyHandler); hush(); };

  function next() {
    fb.hidden = true; fb.className = 'feedback';
    bar.style.width = `${(pos / queue.length) * 100}%`;
    if (pos >= queue.length) return done();
    keep();
    const s = queue[pos++];
    onKey = null; exKey = null;
    EX[s.t](s, box, answer);
  }
  function answer(ok, solutionHTML, opts = {}) {
    if (opts.graded !== false) {
      const s = queue[pos - 1];
      if (!s.retry) total++;
      if (ok) { if (!s.retry) { correct++; S.fixMistake(s.mistakeKey || S.mistakeKey(s)); } }
      else {
        if (!s.retry) S.addMistake(s);
        if (!s.retry && !retried.has(s)) { retried.add(s); queue.push({ ...s, retry: true }); }
      }
      keep(); // answered, so coming back later starts at the next one
    }
    fb.hidden = false;
    fb.className = 'feedback ' + (opts.neutral ? 'neutral' : ok ? (opts.warn ? 'warn' : 'good') : 'bad');
    const msg = opts.neutral ? '' : ok ? (opts.warn || ['Đúng rồi!', 'Giỏi quá!', 'Tuyệt!', 'Chính xác!'][Math.floor(Math.random() * 4)]) : 'Not quite';
    fb.innerHTML = `<div class="fb-text">${msg ? `<strong${ok && !opts.warn ? ' lang="vi"' : ''}>${esc(msg)}</strong>` : ''}${solutionHTML ? `<div>${solutionHTML}</div>` : ''}</div><button class="btn fb-next ${ok || opts.neutral ? 'primary' : 'danger'}">Continue</button>`;
    // the solution can contain its own buttons (play), so pick Continue by its class, not as the first button
    const btn = $('.fb-next', fb);
    btn.onclick = next;
    btn.focus();
    onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); next(); } };
  }
  /** Leave out the rest of one kind of step, such as handwriting when there's no paper around. */
  answer.drop = (kind) => { queue = queue.filter((s, i) => i < pos || !s.t.startsWith(kind)); next(); };
  function done() {
    const score = total ? Math.round((correct / total) * 100) : 100;
    const res = finish(Math.min(100, score), correct) || {};
    P.finish(hash, res.next ? `/lesson/${res.next}` : res.nextHref || null);
    showPlace();
    box.innerHTML = `
      <div class="result">
        <p class="big" lang="vi">${score >= 80 ? 'Giỏi lắm!' : score >= 50 ? 'Tốt lắm!' : 'Cố lên!'}</p>
        <p>${total ? `You got <b>${Math.min(correct, total)} of ${total}</b> right first time.` : 'Done.'}</p>
        <p class="xp">+${res.xp ?? correct} XP</p>
        <div class="row">${res.next ? `<a class="btn primary" href="#/lesson/${res.next}">Next lesson</a>` : res.nextHref ? `<a class="btn primary" href="${res.nextHref}"${res.nextEn ? '' : ' lang="vi"'}>${esc(res.nextLabel || 'Next')}</a>` : ''}<a class="btn" href="${res.back || exit}">${res.next ? 'Back to lesson' : 'Done'}</a></div>
      </div>`;
    bar.style.width = '100%';
    onKey = null;
    $('.result .btn', box)?.focus();
  }
  next();
}

const solution = (it) => `${viGloss(viOf(it))} <span class="sol-en">${esc(it.en)}</span>`;

const EX = {
  intro(s, box, answer) {
    const it = s.it;
    box.innerHTML = `<p class="prompt-label">${it.kind === 'p' ? 'New phrase' : 'New word'}</p>
      <div class="intro-card"><p class="big">${viGloss(viOf(it))}</p>${playBtn(viOf(it))}<p class="en">${esc(it.en)}</p>
      ${altOf(it) ? `<p class="alt">${set().dialect === 'S' ? 'In the North' : 'In the South'}: ${viHTML(altOf(it))}</p>` : ''}
      ${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}</div>`;
    speak(viOf(it));
    answer(true, '', { graded: false, neutral: true });
  },
  'mc-vi-en'(s, box, answer) { mc(s, box, answer, 'vi'); },
  'mc-en-vi'(s, box, answer) { mc(s, box, answer, 'en'); },
  listen(s, box, answer) { mc(s, box, answer, 'audio'); },
  type(s, box, answer) {
    const it = s.it;
    box.innerHTML = `<p class="prompt-label">Write this in Vietnamese</p><p class="prompt">${esc(it.en)}</p>
      <form class="type-form"><input class="type-in" lang="vi" autocomplete="off" placeholder="Type in Vietnamese" aria-label="Your answer">
      <p class="hint-line">${typeHint()}</p>
      <div class="row"><button type="button" class="btn ghost skip">I don't know</button><button class="btn primary">Check</button></div></form>`;
    const inp = $('input', box), form = $('form', box);
    wireViInput(inp);
    inp.focus();
    const targets = [viOf(it), it.vi, it.s].filter(Boolean);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!inp.value.trim()) return;
      const g = gradeTyped(inp.value, targets, it.en);
      inp.disabled = true; $$('button', form).forEach((b) => (b.disabled = true));
      answer(g.ok, g.html, g.warn ? { warn: g.warn } : {});
    };
    $('.skip', box).onclick = () => { inp.disabled = true; answer(false, solution(it)); };
  },
  build(s, box, answer) {
    const it = s.it, target = viOf(it);
    const words = normAnswer(target).split(' ');
    const extra = pick([...new Set(distractors(it, 6, 'vi').flatMap((x) => normAnswer(viOf(x)).split(' ')))].filter((w) => !words.includes(w)), Math.min(3, Math.max(2, Math.floor(words.length / 2))));
    const tiles = shuffle([...words, ...extra]);
    box.innerHTML = `<p class="prompt-label">Put the words in order</p><p class="prompt">${esc(it.en)}</p>
      <div class="built" aria-label="Your sentence"></div><div class="tiles"></div>
      <div class="row"><button class="btn ghost skip">I don't know</button><button class="btn primary chk" disabled>Check</button></div>`;
    const built = $('.built', box), tl = $('.tiles', box), chk = $('.chk', box);
    tiles.forEach((w) => {
      const b = document.createElement('button');
      b.className = 'tile'; b.lang = 'vi'; b.innerHTML = toneHTML(w);
      b.onclick = () => { (b.parentNode === tl ? built : tl).appendChild(b); chk.disabled = !built.children.length; speak(w); };
      tl.appendChild(b);
    });
    const finish = (ok) => { $$('button', box).forEach((b) => (b.disabled = true)); answer(ok, `${viGloss(target)} ${playBtn(target)}`); speak(target); };
    chk.onclick = () => finish($$('.tile', built).map((b) => b.textContent).join(' ') === words.join(' '));
    $('.skip', box).onclick = () => finish(false);
  },
  tone(s, box, answer) {
    const it = s.it, syl = (viOf(it).match(WORD_RE) || [viOf(it)])[0], tone = toneOf(syl);
    const south = set().dialect === 'S';
    box.innerHTML = `<p class="prompt-label">Which tone do you hear?</p>
      <div class="listen-big">${playBtn(syl, 'Play again', true)}</div>
      <div class="tone-choices">${TONES.map((t, i) => `<button class="choice tone-choice" data-i="${i}">${contour(i)}<span class="t${i}" lang="vi">${t.name}</span></button>`).join('')}</div>
      ${south ? '<p class="hint-line">In Southern speech hỏi and ngã sound the same, so either counts.</p>' : ''}`;
    speak(syl, { standard: true });
    $$('.tone-choice', box).forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i;
      const ok = i === tone || (south && [3, 4].includes(i) && [3, 4].includes(tone));
      $$('.tone-choice', box).forEach((x) => { x.disabled = true; if (+x.dataset.i === tone) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      answer(ok, `${viHTML(syl)} has the <b class="t${tone}" lang="vi">${TONES[tone].name}</b> tone (${TONES[tone].en}).`);
    }));
  },
  speak(s, box, answer) {
    const it = s.it, target = viOf(it);
    box.innerHTML = `<p class="prompt-label">Say this out loud</p><div class="intro-card"><p class="big">${viHTML(target)}</p>${playBtn(target)}<p class="en">${esc(it.en)}</p></div>
      <div class="mic-area"><button class="mic">${ICON.mic}<span>Tap and speak</span></button><p class="heard" aria-live="polite"></p></div>
      <div class="row"><button class="btn ghost skip">Skip</button></div>`;
    const mic = $('.mic', box), heard = $('.heard', box);
    $('.skip', box).onclick = () => answer(true, '', { graded: false, neutral: true });
    mic.onclick = async () => {
      mic.classList.add('on'); $('span', mic).textContent = 'Listening…';
      try {
        const alts = await listen();
        mic.classList.remove('on'); $('span', mic).textContent = 'Try again';
        if (!alts.length) { heard.textContent = 'Didn\'t catch anything. Try again a bit louder.'; return; }
        const targets = [target, it.vi, it.s].filter(Boolean);
        const res = alts.flatMap((a) => targets.map((t) => checkVi(a, t)));
        if (res.includes('exact')) answer(true, `I heard ${viHTML(alts[0])}`);
        else if (res.includes('tones')) answer(true, `I heard ${viHTML(alts.find((a) => targets.some((t) => checkVi(a, t) === 'tones')))} — listen again for the tones.`, { warn: 'Close!' });
        else heard.innerHTML = `I heard ${viHTML(alts[0])}. Listen and try again.`;
      } catch (e) {
        mic.classList.remove('on'); $('span', mic).textContent = 'Tap and speak';
        heard.textContent = e.message;
      }
    };
  },
};

function mc(s, box, answer, mode) {
  const it = s.it;
  const field = mode === 'vi' ? 'en' : 'vi';
  const opts = shuffle([it, ...distractors(it, 3, field)]);
  const label = mode === 'vi' ? 'What does this mean?' : mode === 'en' ? 'Choose the Vietnamese' : 'What did you hear?';
  const prompt = mode === 'vi' ? `<div class="prompt-row"><p class="big">${viHTML(viOf(it))}</p>${playBtn(viOf(it))}</div>`
    : mode === 'en' ? `<p class="prompt">${esc(it.en)}</p>` : `<div class="listen-big">${playBtn(viOf(it), 'Play again')}</div>`;
  box.innerHTML = `<p class="prompt-label">${label}</p>${prompt}<div class="choices">${opts.map((o, i) => `<button class="choice" data-id="${o.id}"><kbd>${i + 1}</kbd>${field === 'en' ? esc(o.en) : viHTML(viOf(o))}</button>`).join('')}</div>`;
  if (mode !== 'en') speak(viOf(it));
  const btns = $$('.choice', box);
  const choose = (b) => {
    if (b.disabled) return;
    const ok = b.dataset.id === it.id;
    btns.forEach((x) => { x.disabled = true; if (x.dataset.id === it.id) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    if (mode === 'en') speak(viOf(it));
    answer(ok, `${solution(it)} ${mode === 'en' ? '' : playBtn(viOf(it))}`);
  };
  btns.forEach((b) => (b.onclick = () => choose(b)));
  setKeys(box, (e) => { const n = +e.key; if (n >= 1 && n <= btns.length) choose(btns[n - 1]); });
}
let exKey = null;
function setKeys(box, fn) { exKey = fn; }

// ---------- REVIEW (flashcards) ----------
route(/^\/review$/, () => {
  const st = S.get();
  const due = S.dueCards();
  const all = S.deckIds().filter((id) => item(id)), cards = S.deckIds().map((id) => st.cards[id]);
  const next = cards.filter((c) => c.due > Date.now()).sort((a, b) => a.due - b.due)[0];
  const mature = cards.filter((c) => c.ivl >= 21).length;
  const custom = S.customList();
  view.innerHTML = `
    <header class="page-head"><h1>Flashcards</h1></header>
    <section class="review-hero">
      <p class="review-count"><b>${due.length}</b> ${due.length === 1 ? 'card' : 'cards'} due</p>
      <p class="sub">${all.length} in your deck · ${mature} well known${next && !due.length ? ` · next one ${relTime(next.due)}` : ''}</p>
      ${due.length ? '<a class="btn primary wide" href="#/review/go">Review now</a>' : all.length ? '<a class="btn wide" href="#/review/go?ahead">Study ahead anyway</a>' : '<p>Finish a lesson to add its words here. Cards come back just before you\'d forget them.</p><a class="btn primary" href="#/learn/course">Go to lessons</a>'}
    </section>
    <section>
      <h2>Your saved words</h2>
      ${custom.length ? `<ul class="vocab">${custom.map(([id, c]) => `<li>${playBtn(c.vi)}<div><p>${viHTML(c.vi)}</p><p class="en">${esc(c.en)}</p></div><button class="icon-btn del" data-id="${id}" aria-label="Remove ${esc(c.vi)}">${ICON.close}</button></li>`).join('')}</ul>` : '<p class="muted">Save words from the dictionary and they\'ll show up here and in your reviews.</p>'}
    </section>`;
  $$('.del', view).forEach((b) => (b.onclick = () => { S.removeCustom(b.dataset.id); Y.scheduleSync(); render(); }));
});
function relTime(ts) {
  const m = Math.round((ts - Date.now()) / 60000);
  if (m < 60) return `in ${m} min`;
  if (m < 1440) return `in ${Math.round(m / 60)}\u00a0h`;
  return `in ${Math.round(m / 1440)} days`;
}

route(/^\/review\/go(\?ahead)?$/, (ahead) => {
  let ids = S.dueCards().filter((id) => item(id));
  if (!ids.length && ahead) ids = S.deckIds().filter((id) => item(id)).sort((a, b) => S.get().cards[a].due - S.get().cards[b].due).slice(0, 20);
  ids = shuffle(ids).slice(0, 60);
  if (!ids.length) return go('#/review');
  let i = 0, count = 0;
  const again = [];
  view.innerHTML = `<div class="session"><div class="session-top"><a class="close" href="#/review" aria-label="Stop">${ICON.close}</a><div class="bar thin"><i></i></div><span class="left"></span></div><div class="card-area"></div></div>`;
  const area = $('.card-area', view), bar = $('.bar i', view), left = $('.left', view);
  const keyH = (e) => keyFn?.(e);
  let keyFn = null;
  document.addEventListener('keydown', keyH);
  cleanup = () => document.removeEventListener('keydown', keyH);
  function show() {
    const queue = ids.length - i + again.length;
    left.textContent = queue + ' left';
    bar.style.width = `${(count / (count + queue)) * 100}%`;
    if (i >= ids.length && again.length) { ids.push(...again.splice(0)); }
    if (i >= ids.length) {
      S.addXP(count);
      Y.scheduleSync();
      area.innerHTML = `<div class="result"><p class="big" lang="vi">Xong rồi!</p><p>You reviewed <b>${count}</b> ${count === 1 ? 'card' : 'cards'}.</p><p class="xp">+${count} XP</p><div class="row"><a class="btn primary" href="#/home">Done</a></div></div>`;
      keyFn = null;
      return;
    }
    const id = ids[i], it = item(id);
    // phrases from Listen and speak are for understanding by ear: the words stay hidden until the answer
    const dir = it.heard || Math.random() < 0.55 ? 'vi' : 'en';
    const pic = photoOf(it) ? `<img class="flash-pic" src="${photoOf(it)}" alt="">` : '';
    area.innerHTML = `<div class="flash">
      <div class="face f-front">${it.heard ? `<div class="listen-big">${playBtn(it.vi, 'Play again')}</div>` : dir === 'vi' ? `<p class="big">${viHTML(viOf(it))}</p>${playBtn(viOf(it))}` : `${pic}<p class="prompt">${esc(it.en)}</p>`}</div>
      <div class="face f-back" hidden>${it.heard ? `<p class="big sent">${viGloss(it.vi)}</p><p class="prompt">${esc(it.en)}</p>` : dir === 'vi' ? `${pic}<p class="prompt">${esc(it.en)}</p>` : `<p class="big">${viGloss(viOf(it))}</p>${playBtn(viOf(it))}`}${altOf(it) ? `<p class="alt">${set().dialect === 'S' ? 'North' : 'South'}: ${viHTML(altOf(it))}</p>` : ''}</div>
      </div>
      <div class="flash-actions"><button class="btn primary wide reveal">Show answer</button>
      <div class="grades" hidden>${['Again', 'Hard', 'Good', 'Easy'].map((g, n) => `<button class="grade g${n}" data-g="${n}"><b>${g}</b><small>${S.intervalLabel(id, n)}</small></button>`).join('')}</div></div>`;
    if (dir === 'vi') speak(viOf(it));
    const reveal = () => {
      $('.f-back', area).hidden = false; $('.reveal', area).hidden = true; $('.grades', area).hidden = false;
      if (dir === 'en') speak(viOf(it));
      $('.g2', area).focus();
    };
    $('.reveal', area).onclick = reveal;
    const grade = (g) => { S.gradeCard(id, g); if (g === 0) again.push(id); i++; count++; show(); };
    $$('.grade', area).forEach((b) => (b.onclick = () => grade(+b.dataset.g)));
    keyFn = (e) => {
      if (!$('.reveal', area)?.hidden && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); reveal(); }
      else if ($('.reveal', area)?.hidden && ['1', '2', '3', '4'].includes(e.key)) grade(+e.key - 1);
    };
  }
  show();
});

// ---------- PRACTICE ----------
route(/^\/practice$/, () => {
  const hear = hearNext();
  const n = learnedItems().length;
  const modes = [
    ['tones', 'Tone trainer', 'Hear a syllable, pick its tone. The fastest way to tune your ear.'],
    ['listen', 'Listening', 'Hear a word or phrase and pick what was said.'],
    ['speak', 'Speaking', canListen() ? 'Say words out loud and get your pronunciation checked (needs internet).' : 'Say words out loud. Pronunciation checking isn\'t available in this browser, but you can still listen and repeat.'],
    ['build', 'Sentence builder', 'Put the words of a phrase in the right order.'],
    ['type', 'Spelling', 'Type the Vietnamese, tone marks and all.'],
    ['quiz', 'Mixed quiz', 'A bit of everything, ten questions.'],
  ];
  view.innerHTML = `
    <header class="page-head"><h1>Practice</h1></header>
    <section class="actions one"><a class="action primary wide" href="#/practice/hear"><small>${hear.done} of ${hear.of} days done</small><strong>Listen and speak</strong><span>Understand what people say to you, then answer. 10 to 30 minutes a day, you choose.</span></a></section>
    <h2 class="mode-head">Words</h2>
    <ul class="mode-list">
      <li><a href="#/practice/pics"><strong>Pictures</strong><span>Food, places, clothes and other everyday things, each with a real photo. ${picCount().done} of ${picCount().of} topics done.</span></a></li>
    </ul>
    <h2 class="mode-head">Writing</h2>
    <ul class="mode-list">
      <li><a href="#/practice/write"><strong>Handwriting${penCount().due ? ` <span class="pill">${penCount().due}</span>` : ''}</strong><span>Pen and paper. Copy a word once, then write it from memory and check it yourself.</span></a></li>
    </ul>
    <h2 class="mode-head">Speaking and listening</h2>
    <ul class="mode-list">
      <li><a href="#/practice/talk"><strong>Conversations</strong><span>Role-play real situations: ordering coffee, taking a taxi, bargaining. Say or type your lines.</span></a></li>
      <li><a href="#/practice/shadow/go"><strong>Shadowing</strong><span>Hear a sentence and say it straight back, copying the tones and rhythm${canListen() ? '. Your speech is checked word by word' : ''}.</span></a></li>
      <li><a href="#/practice/stories"><strong>Listening stories</strong><span>Short stories read aloud, line by line, with questions afterwards.</span></a></li>
      <li><a href="#/voice"><strong>Real voice</strong><span>Record someone you know and hear them instead of the device voice.</span></a></li>
    </ul>
    <h2 class="mode-head">Grammar and review</h2>
    <ul class="mode-list">
      <li><a href="#/practice/mistakes"><strong>Mistake review${mistakeCount() ? ` <span class="pill">${mistakeCount()}</span>` : ''}</strong><span>Everything you've got wrong, asked again until you get it right.</span></a></li>
      <li><a href="#/practice/pronouns"><strong>Who to call what</strong><span>anh, chị, em, cô, chú… Pick the right word for "you" and "I" by age and relationship.</span></a></li>
      <li><a href="#/learn/patterns"><strong>Sentence patterns</strong><span>The shapes Vietnamese sentences take, with drills.</span></a></li>
    </ul>
    <h2 class="mode-head">Quick drills</h2>
    <p class="sub">${n >= 8 ? `Uses the ${n} words and phrases you've learned.` : 'Finish a few lessons and these drills will focus on your words. Until then they use the first lessons.'}</p>
    <ul class="mode-list">${modes.map(([k, t, d]) => `<li><a href="#/practice/${k}/go"><strong>${t}</strong><span>${d}</span></a></li>`).join('')}</ul>
    <section class="tone-table"><h2>The six tones</h2>${TONES.map((t, i) => `<div class="tone-row">${contour(i)}<div><strong class="t${i}" lang="vi">${t.name}</strong><span>${t.en}</span></div>${playBtn(['ba', 'bà', 'bá', 'bả', 'bã', 'bạ'][i], 'Play', true)}</div>`).join('')}</section>`;
});

route(/^\/practice\/(tones|listen|speak|build|type|quiz)\/go$/, (mode) => {
  let pool = learnedItems().filter((x) => x.kind !== 'c' || x.vi);
  const starters = [...ITEMS.values()].filter((x) => ['greet', 'polite', 'num1', 'intro', 'food'].includes(x.lid));
  if (pool.length < 8) pool = starters;
  // someone who has only done Listen and speak has phrases but no single words yet
  let words = pool.filter((x) => x.kind !== 'p');
  if (words.length < 4) words = starters.filter((x) => x.kind !== 'p');
  const phrases = pool.filter((x) => x.kind === 'p');
  let steps = [];
  if (mode === 'tones') {
    const syl = [...ITEMS.values()].filter((x) => x.kind === 'w' && !/\s|…/.test(x.vi));
    steps = pick(syl, 12).map((it) => ({ t: 'tone', it }));
  } else if (mode === 'listen') steps = pick(pool, 10).map((it) => ({ t: 'listen', it }));
  else if (mode === 'speak') steps = pick(pool, 8).map((it) => ({ t: 'speak', it }));
  else if (mode === 'build') steps = pick(phrases.length >= 4 ? phrases : [...ITEMS.values()].filter((x) => x.kind === 'p'), 8).map((it) => ({ t: 'build', it }));
  else if (mode === 'type') steps = pick(words.filter((w) => !/[…;]/.test(w.vi)), 10).map((it) => ({ t: 'type', it }));
  else steps = pick(pool, 10).map((it, i) => ({ t: it.kind === 'p' ? (i % 2 ? 'build' : 'listen') : ['mc-vi-en', 'mc-en-vi', 'listen', 'type'][i % 4], it }));
  if (!steps.length) return go('#/practice');
  runSession(steps, {
    exit: '#/practice',
    finish: (score, gained) => { S.addXP(gained); Y.scheduleSync(); return { xp: gained, back: '#/practice' }; },
  });
});

// ---------- DICTIONARY & TRANSLATE ----------
let dictState = { q: '', mode: 'auto', tab: 'dict', tdir: 'en-vi', ttext: '' };
route(/^\/dict$/, () => {
  view.innerHTML = `
    <header class="page-head"><h1>Dictionary</h1></header>
    <div class="seg" role="tablist"><button role="tab" data-tab="dict">Words</button><button role="tab" data-tab="tr">Sentences</button><button role="tab" data-tab="saved">Saved</button></div>
    <div class="dict-pane"></div>`;
  const pane = $('.dict-pane', view);
  const tabs = $$('.seg [data-tab]', view);
  const showTab = (t) => { dictState.tab = t; tabs.forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t)); t === 'dict' ? dictPane(pane) : t === 'tr' ? trPane(pane) : savedPane(pane); };
  tabs.forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
  showTab(dictState.tab);
});

function dictPane(pane) {
  pane.innerHTML = `
    <form class="search" role="search"><input type="search" class="q" placeholder="Search English or tiếng Việt" aria-label="Search the dictionary" value="${esc(dictState.q)}" lang="vi">
    <select class="mode" aria-label="Direction"><option value="auto">Auto</option><option value="ev">EN → VI</option><option value="ve">VI → EN</option></select></form>
    <p class="hint-line">${set().telex ? 'Telex typing is on (e.g. <b>chaof</b> → chào). Accents are optional: <b>xin chao</b> finds <span lang="vi">xin chào</span>.' : 'Accents are optional: <b>xin chao</b> finds <span lang="vi">xin chào</span>.'}</p>
    <div class="results" aria-live="polite"></div>`;
  const q = $('.q', pane), mode = $('.mode', pane), out = $('.results', pane);
  mode.value = dictState.mode;
  attachTelex(q, () => set().telex && mode.value !== 'ev');
  let t = null, token = 0;
  const run = async () => {
    dictState.q = q.value; dictState.mode = mode.value;
    const my = ++token;
    if (!q.value.trim()) { out.innerHTML = dictEmpty(); return; }
    try {
      const res = await D.search(q.value, mode.value);
      if (my !== token) return;
      out.innerHTML = res.length ? `<ul class="res-list">${res.map((r, i) => `<li><button data-i="${i}"><span class="rh">${r.dir === 've' ? viHTML(r.head) : `<span>${esc(r.head)}</span>`}<span class="dir">${r.dir === 've' ? 'VI' : 'EN'}</span></span><span class="rg">${r.dir === 'ev' ? `<span lang="vi">${esc(D.gloss(r))}</span>` : esc(D.gloss(r))}</span></button></li>`).join('')}</ul>`
        : `<p class="muted">No entries start with "${esc(q.value)}". Try a shorter word, or translate it in <a href="#/dict" class="to-tr">Sentences</a>.</p>`;
      $$('.res-list button', out).forEach((b) => (b.onclick = () => entryView(pane, res[+b.dataset.i])));
      $('.to-tr', out)?.addEventListener('click', (e) => { e.preventDefault(); dictState.ttext = q.value; $('.seg [data-tab=tr]').click(); });
    } catch {
      out.innerHTML = '<p class="muted">This part of the dictionary isn\'t on your device yet. Connect to the internet, or download the whole dictionary in <a href="#/settings">Settings</a>.</p>';
    }
  };
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });
  mode.onchange = run;
  pane.querySelector('form').onsubmit = (e) => { e.preventDefault(); run(); q.blur(); };
  run();
  if (matchMedia('(pointer: fine)').matches) q.focus();
}
function dictEmpty() {
  const recent = [...new Set(S.histList().filter((it) => it.kind === 'w').map((it) => it.head))].slice(0, 8);
  const chips = (ws) => ws.map((w) => `<button class="chip" data-q="${esc(w)}" lang="vi">${esc(w)}</button>`).join('');
  return `<div class="empty"><p>Look up over 100,000 English words and 40,000 Vietnamese words. It all works offline once downloaded.</p>
    ${recent.length ? `<p class="try">Recent ${chips(recent)}</p>` : `<p class="try">Try ${chips(['hello', 'cảm ơn', 'delicious', 'nhà', 'beautiful', 'đi'])}</p>`}</div>`;
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('.chip[data-q]');
  if (c) { const q = $('.q'); if (q) { q.value = c.dataset.q; q.dispatchEvent(new Event('input')); } }
});

function entryView(pane, e, back = { label: 'Results', go: () => dictPane(pane) }) {
  const isVi = e.dir === 've';
  const item = { kind: 'w', dir: e.dir, head: e.head, gloss: D.gloss(e).slice(0, 160) };
  S.addHistory(item); Y.scheduleSync();
  const firstDef = (e.body || '').split('\n').find((l) => l.startsWith('- '))?.slice(2) || e.also?.split(', ')[0] || '';
  const firstViDef = firstDef.split(/[,;]/)[0].replace(/\([^)]*\)/g, '').trim();
  pane.innerHTML = `
    <button class="btn ghost back-res">${ICON.back} ${back.label}</button>
    <article class="entry">
      <header><h2>${isVi ? viHTML(e.head) : esc(e.head)}</h2>${e.ipa ? `<span class="ipa">${esc(e.ipa)}</span>` : ''}${isVi ? playBtn(e.head) : ''}${starBtn(S.isFav(item))}</header>
      ${D.renderBody(e) || ''}
      ${isVi && e.also ? `<h4 class="pos">Also translates as</h4><p class="also">${e.also.split(', ').map((w) => `<button class="link-btn" data-en="${esc(w)}">${esc(w)}</button>`).join(', ')}</p>` : ''}
      <form class="save">
        <h4 class="pos">Save as a flashcard</h4>
        <div class="save-row"><input name="vi" lang="vi" value="${esc(isVi ? e.head : firstViDef)}" aria-label="Vietnamese"><input name="en" value="${esc(isVi ? firstDef.replace(/\([^)]*\)/g, '').trim() : e.head)}" aria-label="English"></div>
        <button class="btn primary">Save flashcard</button><span class="saved" aria-live="polite"></span>
      </form>
    </article>`;
  $('.back-res', pane).onclick = back.go;
  $('.entry .fav', pane).onclick = (ev) => { ev.currentTarget.setAttribute('aria-pressed', S.toggleFav(item)); Y.scheduleSync(); };
  $$('.link-btn', pane).forEach((b) => (b.onclick = async () => { const r = await D.search(b.dataset.en, 'ev', 5); const hit = r.find((x) => x.head.toLowerCase() === b.dataset.en.toLowerCase()) || r[0]; if (hit) entryView(pane, hit); }));
  const f = $('form.save', pane);
  wireViInput(f.vi);
  f.onsubmit = (ev) => {
    ev.preventDefault();
    if (!f.vi.value.trim() || !f.en.value.trim()) return;
    S.addCustom(f.vi.value.trim(), f.en.value.trim());
    Y.scheduleSync();
    $('.saved', f).textContent = 'Saved. It\'s in your flashcards now.';
    $('button', f).disabled = true;
  };
  window.scrollTo(0, 0);
}

function savedPane(pane) {
  const favs = S.favList(), hist = S.histList();
  const row = (it, i, list) => {
    const head = it.kind === 'w'
      ? (it.dir === 've' ? viHTML(it.head) : `<span>${esc(it.head)}</span>`)
      : (it.tdir === 'vi-en' ? viHTML(it.text) : `<span>${esc(it.text)}</span>`);
    const tag = it.kind === 'w' ? (it.dir === 've' ? 'VI' : 'EN') : it.tdir === 'vi-en' ? 'VI → EN' : 'EN → VI';
    const sub = it.kind === 'w' ? it.gloss || '' : it.tr;
    const subVi = it.kind === 'w' ? it.dir === 'ev' : it.tdir === 'en-vi';
    return `<li><button data-l="${list}" data-i="${i}"><span class="rh">${head}<span class="dir">${tag}</span></span><span class="rg"${subVi ? ' lang="vi"' : ''}>${esc(sub)}</span></button></li>`;
  };
  pane.innerHTML = `
    <section class="saved-sec"><h2>Favourites</h2>
      ${favs.length ? `<ul class="res-list">${favs.map((it, i) => row(it, i, 'f')).join('')}</ul>` : '<p class="muted">Tap the star on a word or a translation to keep it here.</p>'}</section>
    <section class="saved-sec"><div class="sec-row"><h2>History</h2>${hist.length ? '<button class="btn ghost small clear-hist">Clear history</button>' : ''}</div>
      ${hist.length ? `<ul class="res-list">${hist.map((it, i) => row(it, i, 'h')).join('')}</ul>` : '<p class="muted">Words you look up and sentences you translate show up here.</p>'}</section>
    <p class="err-line error" hidden></p>`;
  $$('.res-list button', pane).forEach((b) => (b.onclick = () => openSaved(pane, (b.dataset.l === 'f' ? favs : hist)[+b.dataset.i])));
  $('.clear-hist', pane)?.addEventListener('click', () => {
    if (!confirm('Clear your dictionary history? Favourites are kept.')) return;
    S.clearHistory(); Y.scheduleSync(); savedPane(pane);
  });
}
async function openSaved(pane, it) {
  if (it.kind === 's') {
    Object.assign(dictState, { tdir: it.tdir, ttext: it.text, tres: { text: it.text, tr: it.tr, tdir: it.tdir } });
    $('.seg [data-tab=tr]').click();
    return;
  }
  try {
    const r = await D.search(it.head, it.dir, 20);
    const hit = r.find((x) => x.head === it.head) || r.find((x) => x.head.toLowerCase() === it.head.toLowerCase());
    if (hit) { entryView(pane, hit, { label: 'Saved', go: () => savedPane(pane) }); return; }
  } catch {}
  const err = $('.err-line', pane);
  err.textContent = `“${it.head}” isn't on this device yet. Connect to the internet, or download the dictionary in Settings.`;
  err.hidden = false;
}

// Vietnamese letters in a good share of the words, and no plain English word: "Where is Đà Nẵng?" is still English.
const ENGLISH = new Set('i i\'m is are am was the and you your my we he she they it this that with for of what where how when why who love want like go have not don\'t please at from'.split(' '));
function looksVietnamese(text) {
  const words = text.toLowerCase().replace(/[’]/g, "'").split(/[^\p{L}\p{M}']+/u).filter(Boolean);
  return words.filter(hasViMarks).length >= words.length * 0.3 && words.some(hasViMarks) && !words.some((w) => ENGLISH.has(w));
}

function trPane(pane) {
  const label = (d) => (d === 'en-vi' ? ['English', 'Vietnamese'] : ['Vietnamese', 'English']);
  pane.innerHTML = `
    <div class="tr-dir"><span class="from"></span><button class="icon-btn swap" aria-label="Swap languages">${ICON.swap}</button><span class="to"></span></div>
    <form class="tr-form"><textarea rows="4" class="tr-in" placeholder="Type a sentence" aria-label="Text to translate">${esc(dictState.ttext)}</textarea>
    <div class="row"><span class="engine-note"></span><button class="btn primary">Translate</button></div></form>
    <div class="tr-out" aria-live="polite"></div>`;
  const inp = $('.tr-in', pane), out = $('.tr-out', pane);
  attachTelex(inp, () => set().telex && dictState.tdir === 'vi-en');
  const accBar = attachAccentBar(inp);
  const setDir = () => { const [a, b] = label(dictState.tdir); $('.from', pane).textContent = a; $('.to', pane).textContent = b; inp.lang = dictState.tdir === 'vi-en' ? 'vi' : 'en'; accBar.hidden = dictState.tdir !== 'vi-en'; };
  setDir();
  $('.swap', pane).onclick = () => { dictState.tdir = dictState.tdir === 'en-vi' ? 'vi-en' : 'en-vi'; setDir(); out.innerHTML = ''; };
  inp.oninput = () => (dictState.ttext = inp.value);
  const note = $('.engine-note', pane);
  const showResult = (text, trText, tdir, how) => {
    const vi = tdir === 'en-vi';
    const item = { kind: 's', tdir, text, tr: trText };
    const noMarks = tdir === 'vi-en' && !hasViMarks(text);
    out.innerHTML = `<div class="tr-result"><p class="${vi ? 'big-ish' : ''}">${vi ? viHTML(trText) : esc(trText)}</p><div class="tr-actions">${vi ? playBtn(trText) : playBtn(text)}${starBtn(S.isFav(item))}</div></div>
      <p class="engine">${how}. Machine translation can be wrong; check key words in the dictionary.</p>
      ${noMarks ? `<p class="hint-line">Without accents some words can be misread: <span lang="vi">ban</span> could be <span lang="vi">bạn, bàn, bán</span> or <span lang="vi">bận</span>. Add accents for a better translation${set().telex ? ' (with Telex, type <b>banj</b> for <span lang="vi">bạn</span>)' : ''}.</p>` : ''}
      ${text.length < 60 && trText.length < 80 ? '<button class="btn ghost save-tr">Save as flashcard</button>' : ''}`;
    $('.fav', out).onclick = (ev) => { ev.currentTarget.setAttribute('aria-pressed', S.toggleFav(item)); Y.scheduleSync(); };
    $('.save-tr', out)?.addEventListener('click', (ev) => {
      S.addCustom(vi ? trText : text, vi ? text : trText); Y.scheduleSync();
      ev.target.textContent = 'Saved'; ev.target.disabled = true;
    });
  };
  // opened from the Saved tab: show the stored translation without translating again
  const pre = dictState.tres;
  dictState.tres = null;
  if (pre && pre.tdir === dictState.tdir && pre.text === inp.value.trim()) showResult(pre.text, pre.tr, pre.tdir, 'Saved translation');
  T.allModelsReady().then((ok) => { note.textContent = navigator.onLine ? (ok ? 'Online, with on-device backup' : 'Online') : ok ? 'On this device' : 'Offline translator not downloaded'; });
  $('.tr-form', pane).onsubmit = async (e) => {
    e.preventDefault();
    const text = inp.value.trim();
    if (!text) return;
    // Vietnamese typed while it's set to English to Vietnamese would come straight back, so turn it round.
    if (dictState.tdir === 'en-vi' && looksVietnamese(text)) { dictState.tdir = 'vi-en'; setDir(); }
    const btn = $('.tr-form button', pane);
    btn.disabled = true;
    out.innerHTML = `<p class="muted">Translating…</p>`;
    // The on-device model is only used when online translation isn't available; the first use downloads it.
    const saved = await T.modelReady(dictState.tdir);
    const what = saved ? 'Loading the on-device translator…'
      : (navigator.onLine && set().mt !== 'device' ? 'Online translation didn’t answer, so the on-device translator is downloading' : 'Downloading the on-device translator')
        + ' (about 100 MB, only the first time)…';
    T.setProgressListener((p) => { if (p.total) out.innerHTML = `<p class="muted">${what} ${Math.round((p.loaded / p.total) * 100)}%</p>`; });
    try {
      const tdir = dictState.tdir;
      const r = await T.translate(text, tdir);
      S.addHistory({ kind: 's', tdir, text, tr: r.text }); Y.scheduleSync();
      showResult(text, r.text, tdir, r.engine === 'online' ? 'Translated online (MyMemory)' : 'Translated on this device');
    } catch (err) {
      out.innerHTML = `<p class="error">${esc(err.message)}</p>`;
    } finally { btn.disabled = false; T.setProgressListener(null); }
  };
}

// ---------- SETTINGS ----------
route(/^\/settings$/, async () => {
  const s = set();
  const here = location.hash;
  const voices = await voicesReady();
  if (location.hash !== here) return;
  const info = Y.syncInfo();
  view.innerHTML = `
    <header class="page-head"><a class="back" href="#/home" aria-label="Home">${ICON.back}</a><h1>Settings</h1></header>
    <section class="set">
      <h2>Accent and words</h2>
      <div class="radio-row" role="radiogroup" aria-label="Dialect">
        <label><input type="radio" name="dialect" value="N" ${s.dialect === 'N' ? 'checked' : ''}><span><b>Northern</b> Hà Nội</span></label>
        <label><input type="radio" name="dialect" value="S" ${s.dialect === 'S' ? 'checked' : ''}><span><b>Southern</b> Sài Gòn</span></label>
      </div>
      <p class="muted">Where the regions use different words (bố / ba, đắt / mắc), lessons and flashcards show your choice first and the other underneath.</p>
      <label class="toggle"><input type="checkbox" name="toneColor" ${s.toneColor ? 'checked' : ''}><span>Colour Vietnamese words by tone</span></label>
      <label class="toggle"><input type="checkbox" name="gloss" ${s.gloss !== false ? 'checked' : ''}><span>Show each word's meaning under sentences</span></label>
      ${toneLegend()}
    </section>
    <section class="set">
      <h2>Daily goal</h2>
      <div class="radio-row">${[[10, 'Easy'], [30, 'Regular'], [50, 'Serious'], [100, 'Intense']].map(([v, l]) => `<label><input type="radio" name="goal" value="${v}" ${s.goal === v ? 'checked' : ''}><span><b>${l}</b> ${v} XP</span></label>`).join('')}</div>
    </section>
    <section class="set">
      <h2>Voice</h2>
      ${voices.length ? `<label class="field"><span>Vietnamese voice</span><select name="voice"><option value="">Automatic</option>${voices.map((v) => `<option value="${esc(v.voiceURI)}" ${s.voice === v.voiceURI ? 'selected' : ''}>${esc(v.name)}${v.localService ? '' : ' (online)'}</option>`).join('')}</select></label>`
        : `<p class="error">No Vietnamese voice found on this device. ${/iPhone|iPad/.test(navigator.userAgent) ? 'On iPhone: Settings → Accessibility → Spoken Content → Voices → Vietnamese, then download a voice.' : 'On Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices… → Vietnamese.'} Then reopen the app.</p>`}
      <label class="field"><span>Speed <output>${s.rate.toFixed(2)}×</output></span><input type="range" name="rate" min="0.5" max="1.2" step="0.05" value="${s.rate}"></label>
      <p><a href="#/voice">Use a real person's voice</a>: record someone you know saying the app's phrases.</p>
      <button class="btn ghost test-voice">${ICON.play} Test: <span lang="vi">Xin chào, rất vui được gặp bạn</span></button>
    </section>
    <section class="set">
      <h2>Typing</h2>
      <label class="toggle"><input type="checkbox" name="telex" ${s.telex ? 'checked' : ''}><span>Telex typing</span></label>
      <p class="muted">Type Vietnamese on any keyboard: <b>aa</b> â, <b>aw</b> ă, <b>ee</b> ê, <b>oo</b> ô, <b>ow</b> ơ, <b>uw</b> ư, <b>dd</b> đ; add a tone at the end of a word with <b>s</b> á, <b>f</b> à, <b>r</b> ả, <b>x</b> ã, <b>j</b> ạ. Turn this off if you use a Vietnamese keyboard.</p>
    </section>
    <section class="set">
      <h2>Offline</h2>
      <div class="dl" id="dl-app"><div><strong>The app</strong><span class="st">Checking…</span></div></div>
      <div class="dl" id="dl-dict"><div><strong>Dictionary</strong><span class="st">Checking…</span></div><button class="btn">Download</button><div class="bar thin"><i></i></div></div>
      <div class="dl" id="dl-mt"><div><strong>Sentence translator</strong><span class="st">Checking…</span></div><button class="btn">Download</button><div class="bar thin"><i></i></div></div>
      <label class="field"><span>Translate sentences with</span><select name="mt">
        <option value="auto" ${s.mt === 'auto' ? 'selected' : ''}>Best available</option>
        <option value="device" ${s.mt === 'device' ? 'selected' : ''}>Always on this device (private)</option>
        <option value="online" ${s.mt === 'online' ? 'selected' : ''}>Online only</option></select></label>
      <p class="muted">Best available uses the online translator when you're connected and this device when you're not. Lessons, flashcards, practice and voices always work offline.</p>
    </section>
    <section class="set">
      <h2>Sync between devices</h2>
      ${info.connected ? `<p>Syncing through your private GitHub gist. ${info.last ? `Last synced ${new Date(info.last).toLocaleString()}.` : ''}</p>
        <div class="row"><button class="btn primary sync-now">Sync now</button><button class="btn ghost sync-off">Turn off sync</button></div><p class="sync-msg" aria-live="polite"></p>`
      : `<p class="muted">Keep progress the same on your phone and Mac. It uses a free GitHub account to store one private file.</p>
        <ol class="steps"><li>On each device, open <a href="https://github.com/settings/tokens/new?scopes=gist&description=H%E1%BB%8Dc%20Ti%E1%BA%BFng%20Vi%E1%BB%87t%20sync" target="_blank" rel="noopener">github.com → new token</a> (only the <b>gist</b> box ticked; set expiry to "No expiration" or a long time) and generate it. You can use the same token on both devices.</li><li>Paste it here.</li></ol>
        <form class="sync-form"><input type="password" name="token" placeholder="GitHub token (ghp_…)" autocomplete="off" aria-label="GitHub token"><button class="btn primary">Connect</button></form><p class="sync-msg" aria-live="polite"></p>`}
    </section>
    <section class="set">
      <h2>Backup</h2>
      <div class="row"><button class="btn ghost export">Export progress</button><label class="btn ghost">Import progress<input type="file" accept="application/json,.json" class="import" hidden></label></div>
      <p class="muted">Moves your progress to another device without sync. Importing merges with what's here.</p>
      <button class="btn danger-ghost reset">Reset all progress</button>
    </section>
    <section class="set about">
      <h2>About</h2>
      <p>Dictionary: Wiktionary (CC BY-SA 4.0, via kaikki.org), Free Vietnamese Dictionary Project (Hồ Ngọc Đức and contributors, GPL), and hand-checked translations for the most common words. On-device translation: OPUS-MT models (Helsinki-NLP, CC-BY 4.0) running with transformers.js. Online translation: MyMemory. Font: Be Vietnam Pro.</p>
    </section>`;

  cleanup = () => { view.onchange = null; };
  view.onchange = (e) => {
    const el = e.target;
    if (!el.name || el.closest('.sync-form, .save')) return;
    if (el.name === 'dialect') S.setSetting('dialect', el.value);
    else if (el.name === 'goal') S.setSetting('goal', +el.value);
    else if (el.name === 'toneColor' || el.name === 'telex' || el.name === 'gloss') S.setSetting(el.name, el.checked);
    else if (el.name === 'voice' || el.name === 'mt') S.setSetting(el.name, el.value);
    else if (el.name === 'rate') S.setSetting('rate', +el.value);
    Y.scheduleSync();
  };
  $('[name=rate]', view).oninput = (e) => ($('output', view).textContent = (+e.target.value).toFixed(2) + '×');
  $('.test-voice', view).onclick = () => speak('Xin chào, rất vui được gặp bạn');

  // downloads
  const dDict = $('#dl-dict'), dMt = $('#dl-mt');
  offlineStatus().then((ok) => { $('.st', $('#dl-app')).textContent = ok ? `Saved on this device · opens without internet · version ${ok}` : 'Not saved for offline use yet. Keep the app open for a few seconds while online, then check again.'; });
  const showDict = async () => {
    const st = await D.dictStatus();
    const ready = st.have >= st.want;
    $('.st', dDict).textContent = ready ? `On this device · ${st.counts?.ev?.toLocaleString()} English + ${st.counts?.ve?.toLocaleString()} Vietnamese entries` : `${(st.bytes / 1e6).toFixed(0)} MB download${st.have ? ` · ${st.have} of ${st.want} parts saved` : ''}`;
    $('button', dDict).hidden = ready;
  };
  const showMt = async () => {
    const ready = await T.allModelsReady();
    $('.st', dMt).textContent = ready ? 'On this device · English ↔ Vietnamese' : 'About 210 MB download · translates whole sentences with no internet';
    $('button', dMt).hidden = ready;
  };
  showDict(); showMt();
  $('button', dDict).onclick = async (e) => {
    e.target.disabled = true; navigator.storage?.persist?.();
    try { await D.downloadAll((f) => { $('.bar i', dDict).style.width = f * 100 + '%'; $('.st', dDict).textContent = `Downloading… ${Math.round(f * 100)}%`; }); }
    catch { $('.st', dDict).textContent = 'Download stopped. Check your connection and try again.'; }
    e.target.disabled = false; showDict();
  };
  $('button', dMt).onclick = async (e) => {
    e.target.disabled = true; navigator.storage?.persist?.();
    try { await T.downloadModels((f) => { $('.bar i', dMt).style.width = f * 100 + '%'; $('.st', dMt).textContent = `Downloading… ${Math.round(f * 100)}%`; }); }
    catch (err) { $('.st', dMt).textContent = 'Download stopped: ' + err.message; }
    e.target.disabled = false; showMt();
  };

  // sync
  const msg = $('.sync-msg', view);
  $('.sync-form', view)?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const tok = e.target.token.value.trim();
    if (!tok) return;
    msg.textContent = 'Connecting…';
    try { await Y.connect(tok); render(); } catch (err) { msg.textContent = err.message; }
  });
  $('.sync-now', view)?.addEventListener('click', async () => { msg.textContent = 'Syncing…'; try { await Y.syncNow(); render(); } catch (err) { msg.textContent = err.message; } });
  $('.sync-off', view)?.addEventListener('click', () => { Y.disconnect(); render(); });

  // backup
  $('.export', view).onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S.get(), null, 1)], { type: 'application/json' }));
    a.download = `hoc-tieng-viet-${S.today()}.json`;
    a.click();
  };
  $('.import', view).onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.v !== 1) throw new Error();
      S.replace(S.merge(S.get(), data));
      alert('Progress imported.');
      render();
    } catch { alert('That file isn\'t a progress export from this app.'); }
  };
  $('.reset', view).onclick = () => {
    if (confirm('Delete all lessons, flashcards, streak and saved words on this device? This can\'t be undone.')) { S.reset(); P.clear(); render(); }
  };
});

// iOS zooms when two taps land close together (e.g. tapping Continue twice quickly), even with touch-action set.
// Treat the second tap as an ordinary tap instead. Text fields keep their own double-tap behaviour.
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = e.timeStamp;
  const quick = now - lastTouchEnd < 350;
  lastTouchEnd = now;
  if (!quick || e.touches.length || e.changedTouches.length !== 1) return;
  const el = e.target instanceof Element ? e.target : e.target.parentElement;
  if (!el || el.closest('input, textarea, select, [contenteditable]')) return;
  e.preventDefault();
  el.closest('button, a[href], label, summary, [role=button], [tabindex], [data-say], .chip')?.click();
}, { passive: false });

// ---------- key words, patterns, sounds, stories, conversations, mistakes ----------
installExtras({
  route, go, render, runSession, EX, view, $, $$, esc, viHTML, playBtn, starBtn, ICON, shuffle, pick, set, item, viOf,
  learnTabs, solution, setKeys, distractors, ITEMS, startOver, setCleanup: (f) => { cleanup = f; },
});
installWrite({ route, go, render, runSession, EX, view, $, $$, playBtn, ICON, shuffle, setKeys });
installHear({ route, go, render, runSession, EX, view, $, $$, playBtn, ICON, shuffle, setKeys });
installPics({ route, go, render, runSession, EX, view, $, $$, playBtn, ICON, shuffle, setKeys, viOf, altOf });
installOrder({ route, go, runSession, view, $, playBtn, ICON, learnTabs });
installVoice({ route, go, render, view, $, $$, ICON, viHTML, viOf, ITEMS, item, wireVi: wireViInput, setCleanup: (f) => { cleanup = f; } });

// ---------- boot ----------
applyPrefs();
render();
if ('serviceWorker' in navigator) {
  // Installed apps can stay open for days, so look for a new version whenever the app comes back on screen,
  // and switch to it at a moment that won't interrupt anything (never mid-lesson or mid-download).
  const hadController = !!navigator.serviceWorker.controller;
  let updateReady = false;
  const calm = () => /^(#\/?(home|learn(\/(course|words|patterns|sounds))?|lesson\/[^/]+|practice(\/hear(\/(ai|why))?|\/pics(\/[a-z]+)?)?|voice)?)?$/.test(location.hash);
  navigator.serviceWorker.register('sw.js').then((reg) => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // first install (e.g. the first time the Mac or iPhone app opens): say when it's safe to go offline
    if (!hadController) { toast('Saved for offline use. The app now opens without internet.'); return; }
    if (updateReady) return;
    updateReady = true;
    if (calm()) location.reload();
  });
  window.addEventListener('hashchange', () => { if (updateReady && calm()) location.reload(); });
}
// A new dictionary version is saved under a new cache name, so quietly fetch it again for anyone who had
// downloaded the old one; otherwise their offline lookups would stop working after the update.
if (localStorage.getItem('htv-dict-ready') && navigator.onLine) {
  D.dictStatus().then((st) => { if (st.have < st.want) return D.downloadAll(); }).catch(() => {});
}
/** True when a service worker controls this page and has a complete saved copy of the app. */
async function offlineStatus() {
  try {
    if (!navigator.serviceWorker?.controller) return false;
    const keys = (await caches.keys()).filter((k) => k.startsWith('htv-shell-'));
    for (const k of keys) if (await (await caches.open(k)).match('index.html')) return k.replace('htv-shell-', '');
  } catch {}
  return false;
}
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('gone'), 4500);
  setTimeout(() => t.remove(), 5200);
}
const refreshAfterSync = (changed) => { if (changed && /^#?\/?(home|review|learn)?$/.test(location.hash.replace('#/', ''))) render(); };
window.addEventListener('online', () => Y.syncNow().then(refreshAfterSync).catch(() => {}));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') Y.syncNow().then(refreshAfterSync).catch(() => {});
});
if (Y.syncInfo().connected) Y.syncNow().then(refreshAfterSync).catch(() => {});
