// Pictures: everyday words with a photo each. The words are in data/pictures.js, the photos in pics/.
import * as S from './store.js';
import * as Y from './sync.js';
import { toneHTML, esc } from './viet.js';
import { speak, canSpeak } from './speech.js';
import { glossHTML, hint } from './gloss.js';
import { pair } from './hear.js';
import { typeHint, wireViInput, gradeTyped } from './typing.js';

const TOPICS = window.PICTURES || [];
const ITEMS = new Map(); // 'pic:com' -> the word, in the form the rest of the app uses
for (const t of TOPICS) for (const [id, vi, s, en, v, e, g = ''] of t.words) ITEMS.set(`pic:${id}`, { id: `pic:${id}`, lid: `pics-${t.id}`, kind: 'w', vi, s, en, v, e, g, img: `pics/${id}.jpg` });
const PHOTOS = 'htv-pics-v1'; // keep in step with PICS in sw.js
let C = null;

export const picItem = (id) => ITEMS.get(id) || null;
const topicItems = (t) => t.words.map((w) => ITEMS.get(`pic:${w[0]}`));
const doneKey = (t) => `pics:${t.id}`;
export const picCount = () => ({ done: TOPICS.filter((t) => S.progress(doneKey(t))).length, of: TOPICS.length });

// A word can be in a lesson too (cơm, bàn, xe máy…). The same card then shows the photo, and it isn't added twice.
const norm = (s) => s.toLowerCase().normalize('NFC').replace(/^con /, '');
const parts = (en) => new Set(en.toLowerCase().replace(/\(.*?\)/g, '').split(/[;,]/).map((x) => x.trim().replace(/^(a|the) /, '')).filter(Boolean));
const TWIN = new Map(); // lesson item id -> picture item
export function linkLessons(all) {
  for (const p of ITEMS.values()) {
    for (const x of all) if (x.kind === 'w' && norm(x.vi) === norm(p.vi) && [...parts(x.en)].some((w) => parts(p.en).has(w))) TWIN.set(x.id, p);
  }
}
export const photoOf = (it) => (it ? it.img || TWIN.get(it.id)?.img || '' : '');
function addCard(it) {
  const twin = [...TWIN].find(([id, p]) => p === it && S.get().cards[id]);
  if (!twin) S.ensureCard(it.id);
}

// Word-by-word meanings for the sentences: this section's words, then the other words, then what a sentence sets itself.
const pairs = (t) => t.split(/[;\n]/).map((x) => x.split('=').map((y) => y.trim())).filter((x) => x[1]);
const short = (en) => en.split(/[,;(]/)[0].trim();
const GLOSS = new Map([...ITEMS.values()].filter((it) => it.vi !== 'đường').map((it) => [it.vi.toLowerCase(), short(it.en)]).concat(pairs(window.PICTURE_GLOSS || '')));
const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;
const cap = (w) => w[0].toUpperCase() + w.slice(1);
/** The example sentence, with anh / em filled in from who you said you're talking to. */
function sentence(it) {
  const w = C.viOf(it), [me, you] = pair().me;
  const words = { w, y: me, m: me, h: you, r: you };
  const text = it.v.replace(/\{([wymhr])\}/gi, (_, k) => (k === k.toLowerCase() ? words[k] : cap(words[k.toLowerCase()]))).normalize('NFC');
  const roles = {};
  if (/\{y\}/i.test(it.v)) roles[me] = 'I';
  if (/\{m\}/i.test(it.v)) roles[me] = 'my';
  if (/\{h\}/i.test(it.v)) roles[you] = 'you';
  if (/\{r\}/i.test(it.v)) roles[you] = 'your';
  if (/(^| )em( |$)/i.test(it.v)) roles.em = 'me';
  hint(text, roles, '', new Map([...GLOSS, [w.toLowerCase(), short(it.en)], ...pairs(it.g)]));
  const at = text.toLowerCase().indexOf(w.toLowerCase());
  return { text, html: glossHTML(text, at < 0 ? [] : [[at, at + w.length]]) || vi(text) };
}
const photo = (it, alt = '') => `<img src="${it.img}" alt="${esc(alt)}" decoding="async">`;

/** Every word and sentence said aloud here. */
export const picPhrases = () => [...ITEMS.values()].flatMap((it) => [it.vi, it.s, sentence(it).text].filter(Boolean));

// ---------- saving the photos for offline use ----------
const saving = { on: false, have: 0, of: ITEMS.size };
/** Photos are kept apart from the app's own files, so an app update doesn't download them all again. */
export async function savePhotos(tell = () => {}) {
  if (saving.on || !('caches' in window) || !('serviceWorker' in navigator)) return;
  saving.on = true;
  try {
    const cache = await caches.open(PHOTOS);
    const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
    const want = [...ITEMS.values()].map((it) => new URL(it.img, location.href)).filter((u) => !have.has(u.pathname));
    saving.have = ITEMS.size - want.length; tell(saving);
    const next = async () => {
      for (let u; (u = want.shift());) {
        const r = await fetch(u.href);
        if (!r.ok) throw new Error('photo');
        if (!(await cache.match(u.href))) await cache.put(u.href, r);
        saving.have++; tell(saving);
      }
    };
    await Promise.all([next(), next(), next(), next()]);
  } catch { /* offline or interrupted: the rest are saved next time */ }
  saving.on = false; tell(saving);
}

// ---------- exercises ----------
/** Three others from the same topic, or from the words asked about. */
function others(it, n = 3) {
  const t = TOPICS.find((x) => `pics-${x.id}` === it.lid);
  return C.shuffle(topicItems(t).filter((x) => x !== it && C.viOf(x) !== C.viOf(it))).slice(0, n);
}
function exercises() {
  const { EX, $, $$, playBtn, viOf, setKeys, shuffle } = C;
  const solved = (it) => `${vi(viOf(it))} ${playBtn(viOf(it))} <span class="sol-en">${esc(it.en)}</span>`;

  EX.picmeet = (s, box, answer) => {
    const it = s.it, x = sentence(it), alt = C.altOf(it);
    box.innerHTML = `<div class="pic-card"><div class="pic-big">${photo(it, it.en)}</div>
      <div class="pic-word">${playBtn(viOf(it))}<div><p class="big">${vi(viOf(it))}</p><p class="en">${esc(it.en)}</p></div></div>
      ${alt ? `<p class="alt">${S.get().settings.dialect === 'S' ? 'In the North' : 'In the South'}: ${vi(alt)}</p>` : ''}
      <div class="pic-says">${playBtn(x.text)}<div>${x.html}<p class="en">${esc(it.e)}</p></div></div></div>`;
    speak(viOf(it));
    answer(true, '', { graded: false, neutral: true });
  };

  // hear it, tap the photo
  EX.pichear = (s, box, answer) => {
    const it = s.it, opts = shuffle([it, ...others(it)]);
    const silent = !canSpeak();
    box.innerHTML = `<p class="prompt-label">${silent ? 'Which photo is it?' : 'Which one did you hear?'}</p>
      ${silent ? `<p class="big pic-ask">${vi(viOf(it))}</p>` : `<div class="pic-ask">${playBtn(viOf(it), 'Play again')}<button type="button" class="btn ghost small show">Show the word</button></div>`}
      <div class="pic-four">${opts.map((o, i) => `<button class="pic-opt" data-i="${i}" aria-label="Photo ${i + 1}">${photo(o)}<span class="tag" hidden>${vi(viOf(o))}</span></button>`).join('')}</div>`;
    if (!silent) speak(viOf(it));
    const btns = $$('.pic-opt', box), show = $('.show', box);
    if (show) show.onclick = () => { show.outerHTML = `<strong class="pic-shown">${vi(viOf(it))}</strong>`; };
    const choose = (b) => {
      if (b.disabled) return;
      const ok = opts[+b.dataset.i] === it;
      btns.forEach((x, i) => { x.disabled = true; $('.tag', x).hidden = false; if (opts[i] === it) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      answer(ok, solved(it));
    };
    btns.forEach((b) => (b.onclick = () => choose(b)));
    setKeys(box, (e) => { const n = +e.key; if (n >= 1 && n <= btns.length) choose(btns[n - 1]); });
  };

  // see it, pick the word
  EX.picname = (s, box, answer) => {
    const it = s.it, opts = shuffle([it, ...others(it)]);
    box.innerHTML = `<p class="prompt-label">What is this?</p><div class="pic-big ask">${photo(it, 'What is this?')}</div>
      <div class="choices pic-words">${opts.map((o, i) => `<button class="choice" data-i="${i}"><kbd>${i + 1}</kbd>${vi(viOf(o))}</button>`).join('')}</div>`;
    const btns = $$('.choice', box);
    const choose = (b) => {
      if (b.disabled) return;
      const ok = opts[+b.dataset.i] === it;
      btns.forEach((x, i) => { x.disabled = true; if (opts[i] === it) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      speak(viOf(it));
      answer(ok, solved(it));
    };
    btns.forEach((b) => (b.onclick = () => choose(b)));
    setKeys(box, (e) => { const n = +e.key; if (n >= 1 && n <= btns.length) choose(btns[n - 1]); });
  };

  // see it, write the word
  EX.pictype = (s, box, answer) => {
    const it = s.it;
    box.innerHTML = `<p class="prompt-label">Write the word for this</p><div class="pic-big ask">${photo(it, it.en)}</div>
      <form class="type-form"><input class="type-in" lang="vi" autocomplete="off" placeholder="Type in Vietnamese" aria-label="Your answer">
      <p class="hint-line">${typeHint()}</p>
      <div class="row"><button type="button" class="btn ghost skip">I don't know</button><button class="btn primary">Check</button></div></form>`;
    const inp = $('input', box), form = $('form', box);
    wireViInput(inp);
    inp.focus({ preventScroll: true });
    const targets = [viOf(it), it.vi, it.s].filter(Boolean).flatMap((w) => (w.startsWith('con ') ? [w, w.slice(4)] : [w]));
    const end = (...a) => { inp.disabled = true; $$('button', form).forEach((b) => (b.disabled = true)); speak(viOf(it)); answer(...a); };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!inp.value.trim()) return;
      const g = gradeTyped(inp.value, targets, it.en);
      end(g.ok, g.html, g.warn ? { warn: g.warn } : {});
    };
    $('.skip', box).onclick = () => end(false, solved(it));
  };
}

// ---------- sessions ----------
/** New words four at a time: meet them, then hear them. After that, all of them from the photo. */
function learnSteps(t) {
  const items = topicItems(t), steps = [], step = (kind) => (it) => ({ t: kind, it });
  for (let i = 0; i < items.length; i += 4) {
    const four = items.slice(i, i + 4);
    steps.push(...four.map(step('picmeet')), ...C.shuffle(four).map(step('pichear')));
  }
  return [...steps, ...recall(items)];
}
function recall(items) {
  const mixed = C.shuffle(items), typed = Math.min(4, Math.ceil(items.length / 3));
  return mixed.map((it, i) => ({ t: i < items.length - typed ? 'picname' : 'pictype', it }));
}
const againSteps = (items) => [...C.shuffle(items).map((it) => ({ t: 'pichear', it })), ...recall(items)];

// ---------- pages ----------
export function installPics(ctx) {
  C = ctx;
  exercises();
  const { route, go, view, $, runSession, playBtn, ICON, viOf } = C;
  const tick = (t) => (S.progress(doneKey(t)) ? `<span class="kw-done" title="Done">${ICON.check}</span>` : '');
  const head = (title, back, sub) => `<header class="page-head"><a class="back" href="${back}" aria-label="Back">${ICON.back}</a><div><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div></header>`;

  route(/^\/practice\/pics$/, () => {
    const n = picCount();
    view.innerHTML = `${head('Pictures', '#/practice', `${ITEMS.size} everyday words, each with a photo. ${n.done} of ${n.of} topics done.`)}
      ${n.done ? '<a class="btn primary wide" href="#/practice/pics/mix/go">Mix of words you\'ve met</a>' : ''}
      <ul class="pic-topics">${TOPICS.map((t) => `<li><a href="#/practice/pics/${t.id}"><span class="pic-strip">${topicItems(t).slice(0, 3).map((it) => `<img src="${it.img}" alt="" loading="lazy" decoding="async">`).join('')}</span>
        <span class="pic-name"><strong>${esc(t.title)}</strong><span lang="vi">${esc(t.vi)}</span></span>${tick(t)}</a></li>`).join('')}</ul>
      <p class="muted pic-foot"><span class="saved"></span> <a href="#/practice/pics/credits">Who took the photos</a></p>`;
    const el = $('.saved', view);
    const tell = (s) => { if (el.isConnected) el.textContent = s.have >= s.of ? 'The photos are saved for offline use.' : s.on ? `Saving photos for offline use: ${s.have} of ${s.of}.` : ''; };
    savePhotos(tell);
  });

  route(/^\/practice\/pics\/credits$/, async () => {
    view.innerHTML = `${head('Who took the photos', '#/practice/pics')}
      <p>These photos come from Wikimedia Commons, where people share pictures for anyone to use. Each one was cropped to a square and made smaller. Thank you to everyone here.</p><ul class="pic-credits"></ul>`;
    const list = $('.pic-credits', view);
    try {
      const all = await (await fetch('data/pic-credits.json')).json();
      const link = (l) => { const m = /^CC (BY(?:-SA)?) ([\d.]+)/.exec(l); return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : /^CC0/.test(l) ? 'https://creativecommons.org/publicdomain/zero/1.0/' : ''; };
      list.innerHTML = [...ITEMS.values()].map((it) => {
        const [file, by, lic] = all[it.id.slice(4)] || [];
        if (!file) return '';
        const url = link(lic);
        return `<li>${vi(viOf(it))} <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(file.replace(/\.\w+$/, ''))}</a><span>${esc(by || 'Unknown')}, ${url ? `<a href="${url}" target="_blank" rel="noopener">${esc(lic)}</a>` : esc(lic)}</span></li>`;
      }).join('');
    } catch { list.innerHTML = '<li>The list couldn\'t be opened. Try again when you\'re online.</li>'; }
  });

  route(/^\/practice\/pics\/mix\/go$/, () => {
    const met = TOPICS.filter((t) => S.progress(doneKey(t))).flatMap(topicItems);
    if (!met.length) return go('#/practice/pics');
    const some = C.shuffle(met).slice(0, 15);
    runSession(some.map((it, i) => ({ t: i < 7 ? 'pichear' : i < 12 ? 'picname' : 'pictype', it })), {
      exit: '#/practice/pics',
      finish: (score, gained) => { S.addXP(5 + gained); Y.scheduleSync(); return { xp: 5 + gained, back: '#/practice/pics' }; },
    });
  });

  route(/^\/practice\/pics\/([a-z]+)$/, (id) => {
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return go('#/practice/pics');
    const done = S.progress(doneKey(t));
    view.innerHTML = `${head(esc(t.title), '#/practice/pics', `<span lang="vi">${esc(t.vi)}</span>`)}
      <a class="btn primary wide" href="#/practice/pics/${t.id}/go">${done ? 'Practise again' : `Learn these ${t.words.length} words`}</a>
      <p class="sub pic-tip">Or tap a photo to hear its word.</p>
      <ul class="pic-grid">${topicItems(t).map((it) => `<li><button type="button" data-say="${esc(viOf(it))}">${photo(it)}<strong>${vi(viOf(it))}</strong><span>${esc(it.en)}</span></button></li>`).join('')}</ul>`;
  });

  route(/^\/practice\/pics\/([a-z]+)\/go$/, (id) => {
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return go('#/practice/pics');
    const items = topicItems(t), again = !!S.progress(doneKey(t));
    const next = TOPICS.slice(TOPICS.indexOf(t) + 1).concat(TOPICS).find((x) => x !== t && !S.progress(doneKey(x)));
    runSession(again ? againSteps(items) : learnSteps(t), {
      exit: `#/practice/pics/${t.id}`,
      finish: (score, gained) => {
        S.markDone(doneKey(t), score);
        items.forEach(addCard);
        S.addXP(10 + gained);
        Y.scheduleSync();
        return { xp: 10 + gained, back: '#/practice/pics', ...(next ? { nextHref: `#/practice/pics/${next.id}`, nextLabel: `Next: ${next.title}`, nextEn: true } : {}) };
      },
    });
  });
}
