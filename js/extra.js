// Key words, sentence patterns, sounds, listening stories, conversations, shadowing, pronouns and mistake review.
// app.js hands over its shared helpers (router, session runner, exercise types, HTML helpers) through installExtras().
import * as S from './store.js';
import { toneHTML, esc, fold, normAnswer, wordRecall, diffVi } from './viet.js';
import { speak, canListen, listen, hush } from './speech.js';
import { source } from './voice.js';
import * as P from './place.js';
import * as D from './dict.js';
import * as Y from './sync.js';
import { typeHint, wireViInput, gradeTyped } from './typing.js';
import { glossHTML } from './gloss.js';

let C = null; // shared helpers from app.js
const KW = window.KEYWORDS || [];

export function installExtras(ctx) {
  C = ctx;
  exercises();
  keyWords();
  patterns();
  sounds();
  pronouns();
  stories();
  talk();
  shadowing();
  mistakes();
}
export const kwTotal = () => KW.reduce((n, g) => n + g.words.length, 0);
export const kwDoneCount = () => KW.reduce((n, g) => n + g.words.filter((w) => S.progress('kw:' + w.id)).length, 0);
const PATTERNS = window.PATTERNS || [], SOUNDS = window.SOUNDS || [], PRONOUNS = window.PRONOUNS || { table: [], others: [], quiz: [] };
const STORIES = window.STORIES || [], DIALOGUES = window.DIALOGUES || [];
const doneMark = (key) => (S.progress(key) ? `<span class="kw-done" title="Done">${C.ICON.check}</span>` : '');

// ---------- small helpers ----------
const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;
/** The same, with each word's meaning underneath. Not for questions: it would give the answer away. */
const viG = (t) => glossHTML(t) || vi(t);
// speak and wait, but never hang: some browsers never report the end of speech (or have no Vietnamese voice)
// (recordings can be slow and unhurried, so they get longer)
const say = (t, opts) => Promise.race([speak(t, opts), new Promise((r) => setTimeout(r, source(t) ? 15000 : 1200 + t.length * 120))]);
const NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const one = (a) => a[Math.floor(Math.random() * a.length)];
const isLetter = (ch) => !!ch && /\p{L}/u.test(ch);
/** Vietnamese sentence with the given words or phrases highlighted. */
function hlHTML(text, phrases = []) {
  const lower = text.toLowerCase(), marks = [];
  for (const p of phrases) {
    const q = p.toLowerCase().trim();
    if (!q) continue;
    for (let i = lower.indexOf(q); i >= 0; i = lower.indexOf(q, i + q.length)) {
      if (!isLetter(lower[i - 1]) && !isLetter(lower[i + q.length])) marks.push([i, i + q.length]);
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  const glossed = glossHTML(text, marks);
  if (glossed) return glossed;
  let out = '', last = 0;
  for (const [a, b] of marks) {
    if (a < last) continue;
    out += toneHTML(text.slice(last, a)) + `<mark>${toneHTML(text.slice(a, b))}</mark>`;
    last = b;
  }
  return `<span class="vi" lang="vi">${out}${toneHTML(text.slice(last))}</span>`;
}
const slowBtn = (t) => `<button type="button" class="btn ghost small slow" data-slow="${esc(t)}">Slow</button>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-slow]');
  if (b) { e.preventDefault(); speak(b.dataset.slow, { rate: 0.55 }); }
});
const finishXP = (n) => { S.addXP(n); Y.scheduleSync(); };

// ---------- exercise types shared by the new sections ----------
function exercises() {
  const { EX, playBtn, shuffle, setKeys, $, $$, ICON } = C;

  // A sentence to study before typing it back.
  EX.study = (s, box, answer) => {
    box.innerHTML = `<p class="prompt-label">${esc(s.label || 'Learn this sentence')}</p>
      <div class="intro-card"><p class="big sent">${hlHTML(s.vi, s.hl)}</p>
      <div class="row">${playBtn(s.vi)}${slowBtn(s.vi)}</div><p class="en">${esc(s.en)}</p>
      ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}</div>
      <p class="hint-line">Listen, say it out loud, and remember it. Next you'll type it from memory.</p>`;
    speak(s.vi);
    answer(true, '', { graded: false, neutral: true });
  };

  // Type a sentence from memory: English shown, audio can be replayed. Tone and spelling slips pass with a note.
  EX.typeback = (s, box, answer) => {
    box.innerHTML = `<p class="prompt-label">${esc(s.label || 'Type it in Vietnamese')}</p>
      <div class="prompt-row"><p class="prompt">${esc(s.en)}</p>${s.noAudio ? '' : playBtn(s.vi, 'Hear it')}</div>
      <form class="type-form"><input class="type-in" lang="vi" autocomplete="off" placeholder="Type the Vietnamese" aria-label="Your answer">
      <p class="hint-line">${typeHint()}</p>
      <div class="row"><button type="button" class="btn ghost skip">Show me</button><button class="btn primary">Check</button></div></form>`;
    const inp = $('input', box), form = $('form', box);
    wireViInput(inp);
    inp.focus();
    const done = (ok, html, opts) => {
      inp.disabled = true; $$('button', form).forEach((b) => (b.disabled = true));
      answer(ok, `${html} ${playBtn(s.vi)}`, opts);
      speak(s.vi);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!inp.value.trim()) return;
      const g = gradeTyped(inp.value, [s.vi, ...(s.alt || [])], s.en);
      done(g.ok, g.html, g.warn ? { warn: g.warn } : {});
    };
    $('.skip', box).onclick = () => done(false, `${viG(s.vi)} <span class="sol-en">${esc(s.en)}</span>`);
  };

  // Put word tiles in order.
  EX.order = (s, box, answer) => {
    const words = normAnswer(s.vi).split(' ');
    const extra = [...new Set((s.extra || []).map((w) => normAnswer(w)))].filter((w) => w && !words.includes(w)).slice(0, 3);
    box.innerHTML = `<p class="prompt-label">Put the words in order</p><p class="prompt">${esc(s.en)}</p>
      <div class="built" aria-label="Your sentence"></div><div class="tiles"></div>
      <div class="row"><button class="btn ghost skip">I don't know</button><button class="btn primary chk" disabled>Check</button></div>`;
    const built = $('.built', box), tl = $('.tiles', box), chk = $('.chk', box);
    shuffle([...words, ...extra]).forEach((w) => {
      const b = document.createElement('button');
      b.className = 'tile'; b.lang = 'vi'; b.innerHTML = toneHTML(w);
      b.onclick = () => { (b.parentNode === tl ? built : tl).appendChild(b); chk.disabled = !built.children.length; speak(w); };
      tl.appendChild(b);
    });
    const finish = (ok) => { $$('button', box).forEach((b) => (b.disabled = true)); answer(ok, `${viG(s.vi)} ${playBtn(s.vi)}`); speak(s.vi); };
    const right = [s.vi, ...(s.alt || [])].map(normAnswer); // some sentences work in more than one order
    chk.onclick = () => finish(right.includes($$('.tile', built).map((b) => b.textContent).join(' ')));
    $('.skip', box).onclick = () => finish(false);
  };

  // Multiple choice with its own question and options (pronouns, sounds, stories).
  EX.choice = (s, box, answer) => {
    const order = s.keep ? s.options.map((o, i) => i) : shuffle(s.options.map((o, i) => i));
    const opt = (i) => (s.optVi ? vi(s.options[i]) : esc(s.options[i]));
    const prompt = s.audio && !s.q ? `<div class="listen-big">${playBtn(s.audio, 'Play again', s.standard)}</div>`
      : `${s.q ? `<p class="prompt">${esc(s.q)}</p>` : ''}${s.qvi ? `<div class="prompt-row"><p class="big sent">${vi(s.qvi)}</p>${playBtn(s.qvi)}</div>` : ''}${s.audio ? `<div class="listen-big">${playBtn(s.audio, 'Play again')}</div>` : ''}`;
    box.innerHTML = `<p class="prompt-label">${esc(s.label || 'Choose the answer')}</p>${prompt}
      <div class="choices">${order.map((i, n) => `<button class="choice" data-i="${i}"><kbd>${n + 1}</kbd>${opt(i)}</button>`).join('')}</div>`;
    if (s.audio) speak(s.audio, { standard: s.standard }); else if (s.qvi) speak(s.qvi);
    const btns = $$('.choice', box);
    const choose = (b) => {
      if (b.disabled) return;
      const ok = +b.dataset.i === s.a;
      btns.forEach((x) => { x.disabled = true; if (+x.dataset.i === s.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      const say = s.audio || (s.optVi ? s.options[s.a] : '');
      answer(ok, `${s.why ? `<span>${esc(s.why)}</span> ` : ''}${say ? `${vi(say)} ${playBtn(say, 'Play', s.standard)}` : ''}`);
    };
    btns.forEach((b) => (b.onclick = () => choose(b)));
    setKeys(box, (e) => { const n = +e.key; if (n >= 1 && n <= btns.length) choose(btns[n - 1]); });
  };

  // Shadowing: hear a sentence, say it straight back. Checked by speech recognition when the browser has it,
  // otherwise you record yourself and compare.
  EX.shadow = (s, box, answer) => {
    const rec = !canListen() && !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    box.innerHTML = `<p class="prompt-label">Listen, then say it the same way</p>
      <div class="intro-card"><p class="big sent">${viG(s.vi)}</p><div class="row">${playBtn(s.vi)}${slowBtn(s.vi)}</div><p class="en">${esc(s.en)}</p></div>
      <div class="mic-area">${canListen() || rec ? `<button class="mic">${ICON.mic}<span>${rec ? 'Record yourself' : 'Tap and speak'}</span></button>` : ''}
      <p class="heard" aria-live="polite">${canListen() || rec ? '' : 'Say it out loud a few times, copying the tones, then continue.'}</p></div>
      <div class="row"><button class="btn ghost skip">${canListen() || rec ? 'Skip' : 'Done'}</button></div>`;
    speak(s.vi);
    const mic = $('.mic', box), heard = $('.heard', box);
    $('.skip', box).onclick = () => answer(true, '', { graded: false, neutral: true });
    if (!mic) return;
    if (rec) return recordAndCompare(s, mic, heard, answer);
    mic.onclick = async () => {
      mic.classList.add('on'); $('span', mic).textContent = 'Listening…';
      try {
        const alts = await listen();
        mic.classList.remove('on'); $('span', mic).textContent = 'Try again';
        if (!alts.length) { heard.textContent = 'Didn\'t catch anything. Try again a bit louder.'; return; }
        const best = alts.map((a) => [a, wordRecall(a, s.vi)]).sort((x, y) => y[1] - x[1])[0];
        const pct = Math.round(best[1] * 100);
        const html = `I heard <span lang="vi">${esc(best[0])}</span><br><span class="vi diff" lang="vi">${diffVi(best[0], s.vi)}</span>`;
        if (best[1] >= 0.8) answer(true, html, best[1] < 1 ? { warn: `Close: ${pct}% of the words` } : {});
        else heard.innerHTML = `${html}<br>${pct}% of the words came through. Listen again and have another go.`;
      } catch (e) {
        mic.classList.remove('on'); $('span', mic).textContent = 'Tap and speak';
        heard.textContent = e.message;
      }
    };
  };
  async function recordAndCompare(s, mic, heard, answer) {
    let rec = null, chunks = [], stream = null, timer = null;
    const stop = () => { clearTimeout(timer); if (rec?.state === 'recording') rec.stop(); };
    mic.onclick = async () => {
      if (rec?.state === 'recording') return stop();
      try {
        stream = stream || await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch { heard.textContent = 'Microphone access was blocked. Allow it in your browser settings.'; return; }
      chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = async () => {
        mic.classList.remove('on'); C.$('span', mic).textContent = 'Record again';
        const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        heard.innerHTML = 'Now compare: the model, then you.';
        await say(s.vi);
        const a = new Audio(url);
        a.onended = () => {
          heard.innerHTML = `Did yours sound the same, tones included?<div class="row"><button class="btn primary same">Sounded right</button><button class="btn ghost again">Play both again</button></div>`;
          C.$('.same', heard).onclick = () => { stream?.getTracks().forEach((t) => t.stop()); answer(true, '', { graded: false, neutral: true }); };
          C.$('.again', heard).onclick = async () => { await say(s.vi); new Audio(url).play(); };
        };
        a.play();
      };
      rec.start();
      mic.classList.add('on'); C.$('span', mic).textContent = 'Recording… tap to stop';
      timer = setTimeout(stop, 8000);
    };
  }
}

// ---------- KEY WORDS ----------
const kwWord = (id) => { for (const g of KW) for (const w of g.words) if (w.id === id) return { g, w }; return null; };
const kwAll = () => KW.flatMap((g) => g.words.map((w) => ({ g, w })));
const kwPhrases = (w) => w.w.replace(/\(.*?\)/g, '').split('·').map((x) => x.trim()).filter(Boolean);
/** study + type-back steps for each example sentence */
const kwSteps = (w, exs) => exs.flatMap(([v, e]) => [{ t: 'study', vi: v, en: e, hl: kwPhrases(w) }, { t: 'typeback', vi: v, en: e }]);

function keyWords() {
  const { route, view, learnTabs, playBtn, ICON, runSession, go, shuffle } = C;

  route(/^\/learn\/words$/, () => {
    const done = KW.reduce((n, g) => n + g.words.filter((w) => S.progress('kw:' + w.id)).length, 0), total = kwAll().length;
    view.innerHTML = `
      <header class="page-head"><h1>Lessons</h1></header>
      ${learnTabs('words')}
      <p class="sub">The words that hold sentences together, then common words by topic. Open a word to see how it's used, then learn its example sentences and type each one back from memory. <b>${done} of ${total}</b> done.</p>
      ${KW.map((g, gi) => `
        ${gi === 0 || g.kind !== KW[gi - 1].kind ? `<h2 class="kw-kind">${g.kind === 'glue' ? 'Grammar glue words' : 'Common words by topic'}</h2>` : ''}
        <section class="kw-group">
          <div class="sec-row"><h3>${esc(g.title)}</h3><a class="btn ghost small" href="#/learn/words/g/${g.id}/go">Practise mix</a></div>
          <p class="muted">${esc(g.intro)}</p>
          <ul class="kw-grid">${g.words.map((w) => `<li><a class="kw${S.progress('kw:' + w.id) ? ' done' : ''}" href="#/learn/words/${w.id}">
            <span class="kw-w">${vi(w.w)}</span><span class="kw-en">${esc(w.en)}</span>${S.progress('kw:' + w.id) ? `<span class="kw-done">${ICON.check}</span>` : ''}</a></li>`).join('')}</ul>
        </section>`).join('')}`;
  });

  route(/^\/learn\/words\/([\w-]+)$/, (id) => {
    const hit = kwWord(id);
    if (!hit) return go('#/learn/words');
    const { g, w } = hit, all = kwAll(), i = all.findIndex((x) => x.w.id === id);
    const prev = all[i - 1], next = all[i + 1], p = S.progress('kw:' + id);
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/learn/words" aria-label="All key words">${ICON.back}</a><div><p class="sub">${esc(g.title)}</p></div></header>
      <article class="kw-page">
        <div class="prompt-row"><h1 class="big">${vi(w.w)}</h1>${playBtn(kwPhrases(w).join(', '))}</div>
        <p class="kw-mean">${esc(w.en)}</p>
        ${w.note ? `<h2>How to use it</h2><p>${esc(w.note)}</p>` : ''}
        ${w.use ? `<table class="use-table"><tbody>${w.use.map(([a, b]) => `<tr><td lang="vi">${toneHTML(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>` : ''}
        <h2>Example sentences</h2>
        <ul class="ex-list">${w.ex.map(([v, e]) => `<li>${playBtn(v)}<div><p>${hlHTML(v, kwPhrases(w))}</p><p class="en">${esc(e)}</p></div></li>`).join('')}</ul>
        <a class="btn primary wide" href="#/learn/words/${id}/go">${p ? 'Practise again' : 'Learn these sentences'}</a>
        <p class="hint-line">You'll see and hear each sentence, then type it back from memory. Small spelling slips and missing tones still count, with a note.</p>
      </article>
      <nav class="pager">${prev ? `<a href="#/learn/words/${prev.w.id}">${ICON.back} <span lang="vi">${esc(prev.w.w)}</span></a>` : '<span></span>'}${next ? `<a href="#/learn/words/${next.w.id}"><span lang="vi">${esc(next.w.w)}</span> ${NEXT}</a>` : ''}</nav>`;
  });

  route(/^\/learn\/words\/([\w-]+)\/go$/, (id) => {
    const hit = kwWord(id);
    if (!hit) return go('#/learn/words');
    runSession(kwSteps(hit.w, hit.w.ex), {
      exit: `#/learn/words/${id}`,
      finish: (score, gained) => {
        S.markDone('kw:' + id, score); finishXP(5 + gained);
        const all = kwAll(), n = all[all.findIndex((x) => x.w.id === id) + 1];
        return { xp: 5 + gained, back: `#/learn/words/${id}`, nextHref: n ? `#/learn/words/${n.w.id}` : null, nextLabel: n ? `Next word: ${n.w.w}` : '' };
      },
    });
  });

  route(/^\/learn\/words\/g\/([\w-]+)\/go$/, (gid) => {
    const g = KW.find((x) => x.id === gid);
    if (!g) return go('#/learn/words');
    const picks = shuffle(g.words.flatMap((w) => w.ex.map((ex) => ({ w, ex })))).slice(0, 6);
    runSession(picks.flatMap(({ w, ex }) => kwSteps(w, [ex])), {
      exit: '#/learn/words',
      finish: (score, gained) => { finishXP(gained); return { xp: gained, back: '#/learn/words' }; },
    });
  });
}

// ---------- SENTENCE PATTERNS ----------
/** order the words, then type it back, for each sentence */
function drillSteps(exs, pool) {
  const words = pool.flatMap(([v]) => normAnswer(v).split(' '));
  return exs.flatMap(([v, e]) => [{ t: 'order', vi: v, en: e, extra: C.shuffle(words).slice(0, 6) }, { t: 'typeback', vi: v, en: e }]);
}
function patterns() {
  const { route, view, learnTabs, playBtn, ICON, runSession, go, shuffle } = C;
  route(/^\/learn\/patterns$/, () => {
    view.innerHTML = `
      <header class="page-head"><h1>Lessons</h1></header>
      ${learnTabs('patterns')}
      <p class="sub">The shapes Vietnamese sentences take. Learn a pattern once and you can build hundreds of sentences with it.</p>
      <ul class="pat-list">${PATTERNS.map((p) => `<li><a href="#/learn/patterns/${p.id}"><div><strong>${esc(p.title)}</strong><code lang="vi">${esc(p.form)}</code></div>${doneMark('pat:' + p.id)}</a></li>`).join('')}</ul>`;
  });
  route(/^\/learn\/patterns\/([\w-]+)$/, (id) => {
    const i = PATTERNS.findIndex((p) => p.id === id), p = PATTERNS[i];
    if (!p) return go('#/learn/patterns');
    const next = PATTERNS[i + 1];
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/learn/patterns" aria-label="All patterns">${ICON.back}</a><div><h1>${esc(p.title)}</h1></div></header>
      <article class="kw-page">
        <p class="formula" lang="vi">${esc(p.form)}</p>
        <p>${esc(p.note)}</p>
        <h2>Examples</h2>
        <ul class="ex-list">${p.ex.map(([v, e]) => `<li>${playBtn(v)}<div><p>${viG(v)}</p><p class="en">${esc(e)}</p></div></li>`).join('')}</ul>
        <a class="btn primary wide" href="#/learn/patterns/${id}/go">${S.progress('pat:' + id) ? 'Drill again' : 'Drill this pattern'}</a>
        <p class="hint-line">Put each sentence's words in order, then type it from memory.</p>
      </article>
      ${next ? `<nav class="pager"><span></span><a href="#/learn/patterns/${next.id}">${esc(next.title)} ${NEXT}</a></nav>` : ''}`;
  });
  route(/^\/learn\/patterns\/([\w-]+)\/go$/, (id) => {
    const i = PATTERNS.findIndex((p) => p.id === id), p = PATTERNS[i];
    if (!p) return go('#/learn/patterns');
    runSession(drillSteps(shuffle(p.ex), p.ex), {
      exit: `#/learn/patterns/${id}`,
      finish: (score, gained) => {
        S.markDone('pat:' + id, score); finishXP(5 + gained);
        const n = PATTERNS[i + 1];
        return { xp: 5 + gained, back: `#/learn/patterns/${id}`, nextHref: n ? `#/learn/patterns/${n.id}` : null, nextLabel: 'Next pattern' };
      },
    });
  });
}

// ---------- SOUNDS (pronunciation course) ----------
function sounds() {
  const { route, view, learnTabs, ICON, runSession, go } = C;
  route(/^\/learn\/sounds$/, () => {
    view.innerHTML = `
      <header class="page-head"><h1>Lessons</h1></header>
      ${learnTabs('sounds')}
      <p class="sub">The sounds English speakers find hardest. Each one has words that differ only by that sound: listen to them side by side, then test your ear.</p>
      <ul class="pat-list">${SOUNDS.map((u) => `<li><a href="#/learn/sounds/${u.id}"><div><strong lang="vi">${esc(u.title)}</strong><span class="muted" lang="vi">${esc(u.short)}</span></div>${doneMark('snd:' + u.id)}</a></li>`).join('')}</ul>
      <p class="hint-line">The voice is your device's Vietnamese voice. Most are Northern; see the Southern sounds unit for how Saigon differs.</p>`;
  });
  route(/^\/learn\/sounds\/([\w-]+)$/, (id) => {
    const i = SOUNDS.findIndex((u) => u.id === id), u = SOUNDS[i];
    if (!u) return go('#/learn/sounds');
    const next = SOUNDS[i + 1];
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/learn/sounds" aria-label="All sounds">${ICON.back}</a><div><h1 lang="vi">${esc(u.title)}</h1></div></header>
      <article class="kw-page">
        ${u.body.map((b) => `<p>${esc(b)}</p>`).join('')}
        <h2>Listen and compare</h2>
        <p class="muted">Tap each word, then say it yourself. Go back and forth until you can hear the difference.</p>
        ${u.sets.map((set) => `<div class="snd-set">${set.map((w) => `<button type="button" class="snd" data-std data-say="${esc(w)}"><span class="vi" lang="vi">${toneHTML(w)}</span><small>${esc(u.gloss?.[w] || '')}</small></button>`).join('')}</div>`).join('')}
        ${u.noQuiz ? '' : `<a class="btn primary wide" href="#/learn/sounds/${id}/go">Test your ear</a>`}
        ${id === 'tones' ? '<a class="btn wide" href="#/practice/tones/go">Tone trainer with your words</a>' : ''}
      </article>
      ${next ? `<nav class="pager"><span></span><a href="#/learn/sounds/${next.id}"><span lang="vi">${esc(next.title)}</span> ${NEXT}</a></nav>` : ''}`;
  });
  route(/^\/learn\/sounds\/([\w-]+)\/go$/, (id) => {
    const u = SOUNDS.find((x) => x.id === id);
    if (!u || u.noQuiz) return go('#/learn/sounds');
    const steps = [];
    for (let n = 0; n < 8; n++) {
      const set = one(u.sets), real = set.filter((w) => !u.real || u.real.includes(w));
      const target = one(real.length ? real : set);
      steps.push({ t: 'choice', standard: true, label: 'Which word did you hear?', audio: target, options: set, a: set.indexOf(target), optVi: true, keep: true, why: u.gloss?.[target] ? `${target} = ${u.gloss[target]}` : '' });
    }
    runSession(steps, {
      exit: `#/learn/sounds/${id}`,
      finish: (score, gained) => { S.markDone('snd:' + id, score); finishXP(gained); return { xp: gained, back: `#/learn/sounds/${id}` }; },
    });
  });
}

// ---------- PRONOUNS ----------
function pronouns() {
  const { route, view, ICON, runSession, shuffle, playBtn } = C;
  route(/^\/practice\/pronouns$/, () => {
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/practice" aria-label="Practice">${ICON.back}</a><div><h1>Who to call what</h1></div></header>
      <p class="sub">Vietnamese has no single word for "you" and "I". You use family words picked by the other person's age and gender compared with yours, and call yourself the matching word.</p>
      <a class="btn primary wide" href="#/practice/pronouns/go">Practise with real situations</a>
      <p class="hint-line"><a href="#/practice/hear/zero">Day 0 of Listen and speak</a> teaches all of this in depth.</p>
      <table class="pron-table">
        <thead><tr><th>Call them</th><th>When they are…</th><th>Call yourself</th></tr></thead>
        <tbody>${PRONOUNS.table.map(([w, who, self]) => `<tr><td>${vi(w)} ${playBtn(w)}</td><td>${esc(who)}</td><td lang="vi">${esc(self)}</td></tr>`).join('')}</tbody>
      </table>
      <h2>Other useful ones</h2>
      <ul class="vocab">${PRONOUNS.others.map(([w, en]) => `<li><div><p>${vi(w)}</p><p class="en">${esc(en)}</p></div></li>`).join('')}</ul>
      <p class="hint-line">Not sure? Ask: <span lang="vi">Bạn bao nhiêu tuổi?</span> (How old are you?) is a normal question in Vietnam, exactly so people know what to call each other.</p>`;
  });
  route(/^\/practice\/pronouns\/go$/, () => {
    const steps = shuffle(PRONOUNS.quiz).slice(0, 10).map((x) => ({ t: 'choice', label: 'Who to call what', ...x }));
    runSession(steps, { exit: '#/practice/pronouns', finish: (score, gained) => { S.markDone('pron', score); finishXP(gained); return { xp: gained, back: '#/practice/pronouns' }; } });
  });
}

// ---------- LISTENING STORIES ----------
function stories() {
  const { route, view, ICON, runSession, go, shuffle, playBtn, $, $$ } = C;
  route(/^\/practice\/stories$/, () => {
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/practice" aria-label="Practice">${ICON.back}</a><div><h1>Listening stories</h1></div></header>
      <p class="sub">Listen first with the text hidden, then read along, then answer the questions.</p>
      <ul class="pat-list">${STORIES.map((s) => `<li><a href="#/practice/stories/${s.id}"><div><strong lang="vi">${esc(s.title)}</strong><span class="muted">${esc(s.en)} · level ${s.level}</span></div>${doneMark('story:' + s.id)}</a></li>`).join('')}</ul>`;
  });
  route(/^\/practice\/stories\/([\w-]+)$/, (id) => {
    const st = STORIES.find((x) => x.id === id);
    if (!st) return go('#/practice/stories');
    let playing = false;
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/practice/stories" aria-label="All stories">${ICON.back}</a><div><h1 lang="vi">${esc(st.title)}</h1><p class="sub">${esc(st.en)}</p></div></header>
      <div class="story-tools">
        <button class="btn primary play-all">${ICON.play}<span>Play the story</span></button>
        <label class="check"><input type="checkbox" class="show-vi"> Show Vietnamese</label>
        <label class="check"><input type="checkbox" class="show-en"> Show English</label>
      </div>
      <ol class="story hide-vi hide-en">${st.lines.map(([v, e], i) => `<li data-i="${i}">${playBtn(v)}<div><p>${viG(v)}</p><p class="en">${esc(e)}</p></div></li>`).join('')}</ol>
      <div class="row story-next"><a class="btn primary" href="#/practice/stories/${id}/go">Answer the questions</a><a class="btn" href="#/practice/shadow/go?story=${id}">Shadow this story</a></div>`;
    const list = $('.story', view), btn = $('.play-all', view);
    $('.show-vi', view).onchange = (e) => list.classList.toggle('hide-vi', !e.target.checked);
    $('.show-en', view).onchange = (e) => list.classList.toggle('hide-en', !e.target.checked);
    const stop = () => { playing = false; hush(); $$('li', list).forEach((li) => li.classList.remove('now')); $('span', btn).textContent = 'Play the story'; };
    btn.onclick = async () => {
      if (playing) return stop();
      playing = true; $('span', btn).textContent = 'Stop';
      for (const li of $$('li', list)) {
        if (!playing) break;
        $$('li', list).forEach((x) => x.classList.toggle('now', x === li));
        li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await say(st.lines[+li.dataset.i][0]);
        await new Promise((r) => setTimeout(r, 450));
      }
      if (playing) stop();
    };
    C.setCleanup(() => { playing = false; hush(); });
  });
  route(/^\/practice\/stories\/([\w-]+)\/go$/, (id) => {
    const st = STORIES.find((x) => x.id === id);
    if (!st) return go('#/practice/stories');
    const steps = st.q.map((x) => ({ t: 'choice', label: st.title, ...x }));
    for (const [v, e] of shuffle(st.lines).slice(0, 2)) steps.push({ t: 'typeback', label: 'Type this line from the story', vi: v, en: e });
    runSession(steps, { exit: `#/practice/stories/${id}`, finish: (score, gained) => { S.markDone('story:' + id, score); finishXP(5 + gained); return { xp: 5 + gained, back: '#/practice/stories' }; } });
  });
}

// ---------- CONVERSATIONS (role-play) ----------
function talk() {
  const { route, view, ICON, go, playBtn, $, $$ } = C;
  route(/^\/practice\/talk$/, () => {
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/practice" aria-label="Practice">${ICON.back}</a><div><h1>Conversations</h1></div></header>
      <p class="sub">Real situations. The other person speaks; on your turn you see what to say in English and say it${canListen() ? ' or type it' : ' by typing it'} in Vietnamese. In these conversations you're Sam.</p>
      <ul class="pat-list">${DIALOGUES.map((d) => `<li><a href="#/practice/talk/${d.id}/go"><div><strong>${esc(d.title)}</strong><span class="muted" lang="vi">${esc(d.vi)}</span></div>${doneMark('talk:' + d.id)}</a></li>`).join('')}</ul>`;
  });
  route(/^\/practice\/talk\/([\w-]+)\/go$/, (id) => {
    const d = DIALOGUES.find((x) => x.id === id);
    if (!d) return go('#/practice/talk');
    const hash = `/practice/talk/${id}/go`, saved = P.session(hash)?.data;
    let idx = 0, alive = true, yours = 0, firstTry = 0;
    view.innerHTML = `
      <div class="session talk">
        <div class="session-top"><a class="close" href="#/practice/talk" aria-label="Quit">${ICON.close}</a><div class="bar thin"><i></i></div>${saved ? C.startOver : ''}</div>
        <p class="talk-setting">${esc(d.setting)}</p>
        <ol class="chat" aria-live="polite"></ol>
        <div class="talk-turn" hidden></div>
      </div>`;
    const chat = $('.chat', view), turn = $('.talk-turn', view), bar = $('.bar i', view);
    C.setCleanup(() => { alive = false; hush(); });
    const bubble = (who, v, e, extra = '') => {
      const li = document.createElement('li');
      li.className = who;
      li.innerHTML = `<div class="bub"><p>${viG(v)}</p><p class="en">${esc(e)}</p>${extra}</div>${playBtn(v)}`;
      chat.appendChild(li);
      li.scrollIntoView({ block: 'end', behavior: 'smooth' });
    };
    const step = async () => {
      if (!alive) return;
      bar.style.width = `${(idx / d.lines.length) * 100}%`;
      if (idx >= d.lines.length) return finish();
      P.keep(hash, { n: idx + 1, of: d.lines.length, exit: '/practice/talk', data: { idx, yours, firstTry } });
      const [who, v, e, alt = []] = d.lines[idx];
      if (who === 'them') {
        bubble('them', v, e);
        await say(v);
        await new Promise((r) => setTimeout(r, 300));
        idx++; step();
      } else yourTurn(v, e, alt);
    };
    const yourTurn = (v, e, alt) => {
      yours++;
      let tries = 0, shown = false;
      turn.hidden = false;
      turn.innerHTML = `<p class="prompt-label">Your turn: say this in Vietnamese</p><p class="prompt">${esc(e)}</p>
        <form class="type-form"><div class="talk-row"><input class="type-in" lang="vi" autocomplete="off" placeholder="Type in Vietnamese" aria-label="Your line">
        ${canListen() ? `<button type="button" class="mic small" aria-label="Say it">${ICON.mic}</button>` : ''}</div>
        <p class="hint-line">${typeHint()}</p>
        <div class="talk-fb" aria-live="polite"></div>
        <div class="row"><button type="button" class="btn ghost show">Show me</button><button class="btn primary">Check</button></div></form>`;
      const inp = $('input', turn), form = $('form', turn), fbx = $('.talk-fb', turn);
      $('.talk-row', turn).after(wireViInput(inp)); // buttons go under the row, not beside the box
      inp.focus();
      const pass = (g, said) => {
        if (!tries && !shown) firstTry++;
        turn.hidden = true;
        bubble('you', g.target, e, g.warn ? `<p class="bub-note">${esc(g.warn)}${said ? `: I heard <span lang="vi">${esc(said)}</span>` : ''}</p>` : '');
        say(g.target).then(() => { idx++; setTimeout(step, 250); });
      };
      const fail = (html) => {
        tries++;
        fbx.innerHTML = `<div class="feedback-inline bad">${html}${tries >= 2 && !shown ? '<br><small>Tap <b>Show me</b> if you\'re stuck.</small>' : ''}</div>`;
        if (tries === 1) S.addMistake({ t: 'typeback', vi: v, en: e, alt });
      };
      form.onsubmit = (ev) => {
        ev.preventDefault();
        if (!inp.value.trim()) return;
        const g = gradeTyped(inp.value, [v, ...alt], '');
        if (g.ok) pass(g); else fail(g.html);
      };
      $('.show', turn).onclick = () => {
        shown = true;
        fbx.innerHTML = `<div class="feedback-inline">${viG(v)} ${playBtn(v)}<br><small>Now type it (or say it) yourself.</small></div>`;
        speak(v);
        inp.value = ''; inp.focus();
      };
      const mic = $('.mic', turn);
      if (mic) mic.onclick = async () => {
        mic.classList.add('on');
        try {
          const alts = await listen();
          mic.classList.remove('on');
          if (!alts.length) { fbx.innerHTML = '<div class="feedback-inline">Didn\'t catch anything. Try again, a bit louder.</div>'; return; }
          let best = null;
          for (const a of alts) {
            const g = gradeTyped(a, [v, ...alt], '');
            const r = Math.max(...[v, ...alt].map((t) => wordRecall(a, t)));
            if (!best || (g.ok && !best.g.ok) || r > best.r) best = { a, g, r };
          }
          if (best.g.ok || best.r >= 0.85) pass(best.g.ok ? best.g : { target: v, warn: 'Close enough' }, best.a);
          else fail(`I heard <span lang="vi">${esc(best.a)}</span><br><span class="vi diff" lang="vi">${diffVi(best.a, v)}</span>`);
        } catch (err) { mic.classList.remove('on'); fbx.innerHTML = `<div class="feedback-inline">${esc(err.message)}</div>`; }
      };
    };
    const finish = () => {
      const score = yours ? Math.round((firstTry / yours) * 100) : 100;
      S.markDone('talk:' + id, score); finishXP(10 + firstTry);
      const i = DIALOGUES.findIndex((x) => x.id === id), n = DIALOGUES[i + 1];
      P.finish(hash, n ? `/practice/talk/${n.id}/go` : null);
      turn.hidden = false;
      turn.innerHTML = `<div class="result"><p class="big" lang="vi">${score >= 80 ? 'Giỏi lắm!' : 'Tốt lắm!'}</p><p>You said <b>${firstTry} of ${yours}</b> lines right first time.</p><p class="xp">+${10 + firstTry} XP</p>
        <div class="row">${n ? `<a class="btn primary" href="#/practice/talk/${n.id}/go">Next: ${esc(n.title)}</a>` : ''}<button class="btn again">Do it again</button><a class="btn" href="#/practice/talk">Done</a></div></div>`;
      $('.again', turn).onclick = () => C.render();
    };
    if (saved && saved.idx < d.lines.length) {
      // put the conversation so far back on screen, without playing it again
      ({ idx, yours, firstTry } = saved);
      d.lines.slice(0, idx).forEach(([who, v, e]) => bubble(who, v, e));
    }
    step();
  });
}

// ---------- SHADOWING ----------
function shadowPool() {
  const out = [];
  for (const g of KW) for (const w of g.words) if (S.progress('kw:' + w.id)) out.push(...w.ex);
  for (const p of PATTERNS) if (S.progress('pat:' + p.id)) out.push(...p.ex);
  for (const s of STORIES) if (S.progress('story:' + s.id)) out.push(...s.lines);
  for (const id of Object.keys(S.get().cards)) {
    const it = C.item(id);
    if (it && it.kind === 'p' && it.en) out.push([C.viOf(it), it.en]);
  }
  if (out.length < 8) for (const g of KW.slice(0, 3)) for (const w of g.words) out.push(...w.ex);
  return out.filter(([v]) => v && v.split(' ').length <= 12);
}
function shadowing() {
  const { route, runSession, shuffle } = C;
  route(/^\/practice\/shadow\/go(?:\?story=([\w-]+))?$/, (storyId) => {
    const st = storyId && STORIES.find((x) => x.id === storyId);
    const lines = st ? st.lines : shuffle(shadowPool()).slice(0, 8);
    runSession(lines.map(([v, e]) => ({ t: 'shadow', vi: v, en: e })), {
      exit: st ? `#/practice/stories/${st.id}` : '#/practice/drills',
      finish: (score, gained) => { finishXP(5 + gained); return { xp: 5 + gained, back: st ? `#/practice/stories/${st.id}` : '#/practice/drills' }; },
    });
  });
}

// ---------- MISTAKE REVIEW ----------
function mistakeSteps(limit = 20) {
  const { EX, item, shuffle } = C;
  const steps = [];
  for (const [k, m] of S.mistakeList()) {
    const st = m.step.id ? (C.item(m.step.id) ? { t: m.step.t, it: item(m.step.id) } : null) : { ...m.step };
    if (st && EX[st.t]) steps.push({ ...st, mistakeKey: k });
  }
  return shuffle(steps).slice(0, limit);
}
function mistakeLabel(m) {
  const s = m.step;
  if (s.id) { const it = C.item(s.id); return it ? [C.viOf(it), it.en] : null; }
  return [s.vi || s.qvi || s.audio || '', s.en || s.q || ''];
}
function mistakes() {
  const { route, view, runSession, ICON } = C;
  route(/^\/practice\/mistakes$/, () => {
    const list = S.mistakeList().map(([k, m]) => [k, m, mistakeLabel(m)]).filter((x) => x[2]);
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/practice" aria-label="Practice">${ICON.back}</a><div><h1>Mistake review</h1></div></header>
      <p class="sub">Everything you've answered wrongly, in lessons, key words, patterns and quizzes. Get one right here and it leaves the list.</p>
      ${list.length ? `<a class="btn primary wide" href="#/practice/mistakes/go">Review ${Math.min(20, list.length)} now</a>
        <ul class="vocab mistake-list">${list.map(([, m, [v, e]]) => `<li><div><p>${v ? vi(v) : ''}</p><p class="en">${esc(e)}</p></div><span class="miss-n" title="Times wrong">${m.n}×</span></li>`).join('')}</ul>`
        : '<div class="empty"><p>No mistakes to review. Anything you get wrong in a lesson or drill will show up here.</p></div>'}`;
  });
  route(/^\/practice\/mistakes\/go$/, () => {
    const steps = mistakeSteps();
    if (!steps.length) return C.go('#/practice/mistakes');
    runSession(steps, { exit: '#/practice/mistakes', finish: (score, gained) => { finishXP(gained * 2); return { xp: gained * 2, back: '#/practice/mistakes' }; } });
  });
}
export const mistakeCount = () => S.mistakeList().length;
