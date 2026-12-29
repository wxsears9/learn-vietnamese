// "Listen and speak": understand what people say to you first, then answer. Content is in data/hear.js.
import * as S from './store.js';
import * as P from './place.js';
import * as Y from './sync.js';
import { toneHTML, esc, wordRecall, diffVi } from './viet.js';
import { speak, canListen, listen, hush } from './speech.js';
import { source } from './voice.js';
import { glossHTML, hint } from './gloss.js';
import { penBlock, penWhat } from './write.js';
import { hintZero, zeroPhrases, zeroPart, partHTML, partsHTML } from './day0.js';

const H = window.HEAR, DAYS = H.days;
const ZERO = H.zero, ALL = [ZERO, ...DAYS]; // day 0 is the lesson on who to call what; it isn't counted in the 24
const ITEMS = new Map(); // 'h:hello:0' -> phrase, in the form the rest of the app uses
const SCENES = new Map(); // day id -> { set, lines: [{ who, vi, en }], q }
const SPEECH = new Map(); // line id -> { vi, en }
const HALF = 12; // days after this one are longer, and spoken quicker
const MIX_AT = 12; // this many waiting: spend the day on them instead of adding more
// How long a session lasts. Minutes chosen -> minutes of listening and speaking; the rest is handwriting (js/write.js).
const LENGTHS = { 10: 10, 15: 15, 20: 15, 25: 17, 30: 18.5 };
const ABOUT = {
  10: 'The day\'s phrases and its conversation, without the speed rounds.',
  15: 'The full day, with speed rounds and more from earlier days.',
  20: 'The full day, then', 25: 'A bit more listening, then', 30: 'The most listening, then',
};
const ABOUT_ZERO = {
  10: 'The whole lesson, with a question after each part.',
  15: 'The whole lesson with more questions, then practice by ear and a conversation.',
  20: 'The lesson, the practice and the conversation, then', 25: 'The lesson and more practice, then', 30: 'The lesson and the most practice, then',
};
export const mins = () => (LENGTHS[S.get().settings.mins] ? +S.get().settings.mins : 15);
let C = null, built = '';

// ---------- filling in anh / em / chị ----------
const chosen = () => H.pairs.find((p) => p.id === S.get().settings.pair) || null;
export const pair = () => chosen() || H.pairs[H.pairs.length - 1];
function fill(t, who) {
  const p = pair(), [y, h] = who === 'y' ? p.me : p.them;
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  return t.replace(/\{([yhYHU])\}/g, (_, k) => ({ y, h, Y: cap(y), H: cap(h), U: p.polite ? 'Dạ' : 'Ừ' })[k]).normalize('NFC');
}
function roles(day, who) {
  const mine = who === 'y';
  if (day === 'm') return mine ? { con: 'I', 'bác': 'you' } : { con: 'you', 'bác': 'I' };
  if (day === 'f') return { 'mình': 'I', 'bạn': 'you' };
  const p = pair();
  return mine ? { [p.me[0]]: 'I', [p.me[1]]: 'you' } : { [p.them[0]]: 'you', [p.them[1]]: 'I' };
}
function line(day, who, v, g = '') {
  const text = fill(v, who);
  hint(text, roles(day, who), fill(g, who));
  return text;
}
function build() {
  built = pair().id;
  ITEMS.clear(); SCENES.clear(); SPEECH.clear();
  hintZero();
  for (const d of ALL) {
    d.lines.forEach((l, i) => {
      const id = `h:${d.id}:${i}`, who = l.who || d.who;
      ITEMS.set(id, {
        id, lid: 'h:' + d.id, kind: 'p', heard: true, s: '', who,
        vi: line(who, who, l.v, l.g), en: l.e, rvi: line(who, 'y', l.r, l.rg), ren: l.re,
        gap: l.gap, note: l.note || '', std: l.std ? fill(l.std, who) : '',
      });
    });
    SCENES.set(d.id, { ...d.scene, rate: dayN(d.id) > HALF ? 1 : undefined, lines: d.scene.lines.map(([who, v, e, g]) => ({ who, vi: line(d.who, who, v, g), en: e })) });
  }
  for (const [, list] of H.speech) for (const l of list) SPEECH.set(l.id, { vi: line('h', 'y', l.v, l.g), en: l.e });
}
export const hearItem = (id) => ITEMS.get(id) || null;
/** Every sentence, for making the AI copy of someone's voice. Not offered on the recording pages: it's meant to stay a surprise. */
export function hearPhrases() {
  const out = [];
  for (const x of ITEMS.values()) out.push(x.vi, x.rvi);
  for (const s of SCENES.values()) out.push(...s.lines.map((l) => l.vi));
  for (const l of SPEECH.values()) out.push(l.vi);
  return [...out, ...zeroPhrases()];
}

// ---------- progress ----------
const key = (id) => 'hear:' + id;
const prog = (id) => S.progress(key(id));
const dayN = (id) => DAYS.findIndex((d) => d.id === id) + 1;
/** How fast to speak: natural for the first half, a little quicker after it. */
const pace = (id) => (dayN(id) > HALF ? 1.15 : 1);
const dayItems = (id) => ALL.find((d) => d.id === id).lines.map((_, i) => hearItem(`h:${id}:${i}`));
const due = () => S.dueCards().filter((id) => ITEMS.has(id));
const known = () => [...ITEMS.keys()].filter((id) => S.get().cards[id]?.reps > 0).length;
const isToday = (ts) => !!ts && S.today(new Date(ts)) === S.today();
/** What to do next: { id, title, n, of, done, doneToday } */
export function hearNext() {
  const next = DAYS.find((d) => !prog(d.id));
  // day 0 comes first for someone new; anyone further on finds it at the top of the list
  const zero = !prog('zero') && !DAYS.some((d) => prog(d.id));
  const mix = !zero && (!next || due().length >= MIX_AT);
  const doneToday = [...DAYS.map((d) => d.id), 'mix'].some((id) => isToday(prog(id)?.upd));
  return {
    id: zero ? 'zero' : mix ? 'mix' : next.id, title: zero ? ZERO.title : mix ? 'Mixed review' : next.title, n: zero ? 0 : next ? dayN(next.id) : DAYS.length, of: DAYS.length,
    zero, mix, doneToday, done: DAYS.filter((d) => prog(d.id)).length, mins: mins(),
  };
}

// ---------- small helpers ----------
const vi = (t) => `<span class="vi" lang="vi">${toneHTML(t)}</span>`;
const viG = (t) => glossHTML(t) || vi(t);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// speak and wait, but never hang: some browsers never report the end of speech
const say = (t, opts) => Promise.race([speak(t, opts), wait(source(t) ? 15000 : 1200 + t.length * 120)]);
const slowBtn = (t) => `<button type="button" class="btn ghost small slow" data-slow="${esc(t)}">Slow</button>`;
const finishXP = (n) => { S.addXP(n); Y.scheduleSync(); };
const whoSays = (who) => ({ h: 'She says', m: 'Her family says', f: 'A friend says' })[who];
const NAMES = { h: 'Her', m: 'Her family', f: 'Friend', y: 'You' };

/** Play a scene aloud. onLine(i) runs before each line and with -1 at the end. Stops when `el` leaves the page. */
async function playScene(lines, el, onLine, rate) {
  const run = (el._run = (el._run || 0) + 1);
  const live = () => el.isConnected && el._run === run;
  for (let i = 0; i < lines.length; i++) {
    if (!live()) return;
    onLine(i);
    await say(lines[i].vi, { other: lines[i].who === 'y', rate });
    if (live()) await wait(350);
  }
  if (live()) onLine(-1);
}

// ---------- exercises ----------
function exercises() {
  const { EX, $, $$, ICON, playBtn, shuffle, setKeys } = C;

  // One part of the day 0 lesson, to read and tap through.
  EX['z-part'] = (s, box, answer) => {
    const p = zeroPart(s.part);
    box.innerHTML = `<p class="prompt-label">Part ${ZERO.parts.indexOf(p) + 1} of ${ZERO.parts.length}</p><h2 class="part-title">${esc(p.title)}</h2>
      ${partHTML(p, playBtn)}<div class="scene-play"><button type="button" class="btn go">${ICON.play}<span>Hear them all</span></button></div>`;
    const el = $('.scene-play', box), rows = $$('.says li', box);
    $('.go', el).onclick = () => playScene(p.says.map(([who, , v]) => ({ who, vi: v })), el, (i) => rows.forEach((r, k) => r.classList.toggle('now', k === i)));
    answer(true, '', { graded: false, neutral: true });
    window.scrollTo(0, 0);
  };

  // First meeting: sound only, words on request.
  EX['h-meet'] = (s, box, answer) => {
    const it = s.it;
    box.innerHTML = `<p class="prompt-label">Just listen. ${whoSays(it.who)}:</p>
      <div class="listen-big">${playBtn(it.vi, 'Play again')}</div>
      <div class="row hear-tools">${slowBtn(it.vi)}<button type="button" class="btn show">Show the words</button></div>
      <div class="hear-text" hidden><p class="big sent">${viG(it.vi)}</p><p class="en">${esc(it.en)}</p>
      ${it.std ? `<p class="alt">Standard Vietnamese: ${vi(it.std)}</p>` : ''}${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}</div>`;
    speak(it.vi);
    $('.show', box).onclick = (e) => {
      e.currentTarget.hidden = true;
      $('.hear-text', box).hidden = false;
      speak(it.vi);
      answer(true, '', { graded: false, neutral: true });
    };
  };

  // Hear it at normal speed, pick the meaning. Phrases from earlier days also move along their flashcard schedule.
  EX['h-catch'] = (s, box, answer) => {
    const it = s.it, base = (t) => t.toLowerCase().replace(/[^a-z' ]/g, '').trim();
    const clash = (a, b) => base(a).includes(base(b)) || base(b).includes(base(a));
    const near = [...ITEMS.values()].filter((x) => x.lid === it.lid && !clash(x.en, it.en));
    const far = shuffle([...ITEMS.values()].filter((x) => x.lid !== it.lid && !clash(x.en, it.en)));
    const opts = [it];
    for (const x of [...shuffle(near), ...far]) if (opts.length < 4 && !opts.some((o) => clash(o.en, x.en))) opts.push(x);
    box.innerHTML = `<p class="prompt-label">${s.grade ? 'From an earlier day. ' : s.quick ? 'Quicker this time. ' : ''}What does it mean?</p>
      <div class="listen-big">${playBtn(it.vi, 'Play again')}</div>
      <div class="choices">${shuffle(opts).map((o, i) => `<button class="choice" data-id="${o.id}"><kbd>${i + 1}</kbd>${esc(o.en)}</button>`).join('')}</div>
      <div class="row hear-tools">${slowBtn(it.vi)}</div>`;
    speak(it.vi, { rate: pace(it.lid.slice(2)) * (s.quick ? 1.2 : 1) });
    pickOne(box, (b) => b.dataset.id === it.id, (ok) => {
      if (s.grade && !s.retry) S.gradeCard(it.id, ok ? 2 : 0);
      answer(ok, `${viG(it.vi)} <span class="sol-en">${esc(it.en)}</span> ${playBtn(it.vi)}`);
    });
  };

  // Which of three sound-alikes was said?
  EX['h-gap'] = (s, box, answer) => {
    const it = s.it, [word] = it.gap;
    const at = new RegExp(`(^|[^\\p{L}])(${word})(?![\\p{L}])`, 'iu').exec(it.vi);
    const from = at.index + at[1].length, shown = at[2], cap = (w) => (shown[0] === shown[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w);
    box.innerHTML = `<p class="prompt-label">Which word did you hear?</p>
      <p class="big sent hear-gap" lang="vi">${esc(it.vi.slice(0, from))}<span class="blank" aria-label="missing word"></span>${esc(it.vi.slice(from + shown.length))}</p>
      <div class="listen-big">${playBtn(it.vi, 'Play again')}</div>
      <div class="choices three">${shuffle(it.gap).map((w, i) => `<button class="choice" data-w="${esc(w)}"><kbd>${i + 1}</kbd>${vi(cap(w))}</button>`).join('')}</div>
      <div class="row hear-tools">${slowBtn(it.vi)}</div>`;
    speak(it.vi);
    pickOne(box, (b) => b.dataset.w === word, (ok) => answer(ok, `${viG(it.vi)} <span class="sol-en">${esc(it.en)}</span> ${playBtn(it.vi)}`));
  };
  function pickOne(box, right, done) {
    const btns = $$('.choice', box);
    const choose = (b) => {
      if (b.disabled) return;
      btns.forEach((x) => { x.disabled = true; if (right(x)) x.classList.add('right'); });
      const ok = right(b);
      if (!ok) b.classList.add('wrong');
      done(ok);
    };
    btns.forEach((b) => (b.onclick = () => choose(b)));
    setKeys(box, (e) => { const n = +e.key; if (n >= 1 && n <= btns.length) choose(btns[n - 1]); });
  }

  // Learn a natural answer to a line you now understand.
  EX['h-reply'] = (s, box, answer) => {
    const it = s.it;
    box.innerHTML = `<p class="prompt-label">A natural answer</p>
      <ol class="chat"><li class="them"><div class="bub"><p>${vi(it.vi)}</p><p class="en">${esc(it.en)}</p></div>${playBtn(it.vi)}</li></ol>
      <div class="intro-card"><p class="big sent">${viG(it.rvi)}</p><div class="row">${playBtn(it.rvi)}${slowBtn(it.rvi)}</div><p class="en">${esc(it.ren)}</p></div>
      <p class="hint-line">Say it out loud with the voice, two or three times. Next you'll say it without seeing it.</p>`;
    const el = $('.chat', box);
    say(it.vi).then(() => { if (el.isConnected) speak(it.rvi, { other: true }); });
    answer(true, '', { graded: false, neutral: true });
  };

  // Hear the line, say the answer from memory. Checked by the microphone if there is one, otherwise by you.
  EX['h-say'] = (s, box, answer) => {
    const it = s.it;
    box.innerHTML = `<p class="prompt-label">${whoSays(it.who)}:</p>
      <div class="listen-big">${playBtn(it.vi, 'Play again')}</div>
      <p class="prompt-label">Answer out loud</p><p class="prompt">${esc(it.ren)}</p>
      <div class="mic-area">${canListen() ? `<button class="mic">${ICON.mic}<span>Tap and speak</span></button>` : ''}<p class="heard" aria-live="polite"></p></div>
      <div class="row hear-check"><button class="btn${canListen() ? '' : ' primary wide'} show">I've said it, show me</button></div>`;
    speak(it.vi, { rate: pace(it.lid.slice(2)) });
    const heard = $('.heard', box), mic = $('.mic', box), sol = `${viG(it.rvi)} <span class="sol-en">${esc(it.ren)}</span> ${playBtn(it.rvi)}`;
    $('.show', box).onclick = () => {
      if (mic) mic.hidden = true;
      heard.innerHTML = `<span class="hear-sol">${sol}</span>`;
      $('.hear-check', box).innerHTML = '<button class="btn no">Not quite</button><button class="btn primary yes">I said that</button>';
      $('.yes', box).onclick = () => { lock(); answer(true, ''); };
      $('.no', box).onclick = () => { lock(); answer(false, 'It comes round again before the end.'); };
      speak(it.rvi, { other: true });
    };
    const lock = () => $$('.hear-check button', box).forEach((b) => (b.disabled = true));
    if (mic) mic.onclick = async () => {
      const lab = $('span', mic);
      mic.classList.add('on'); lab.textContent = 'Listening…';
      try {
        const alts = await listen();
        if (!mic.isConnected) return;
        if (!alts.length) { heard.textContent = 'Didn\'t catch anything. Try again, a bit louder.'; return; }
        const [best, r] = alts.map((a) => [a, wordRecall(a, it.rvi)]).sort((a, b) => b[1] - a[1])[0];
        const html = `I heard <span class="vi diff" lang="vi">${diffVi(best, it.rvi)}</span>`;
        if (r >= 0.8) { lock(); answer(true, `${html}<br>${sol}`, r < 1 ? { warn: 'Close enough to understand' } : {}); }
        else heard.innerHTML = `${html}<br>Have another go, or tap the button below to see it.`;
      } catch (e) { heard.textContent = e.message; } finally { mic.classList.remove('on'); lab.textContent = 'Tap and speak'; }
    };
  };

  // All the lines in a row against a shrinking bar: the same answers twice, faster the second time.
  EX['h-race'] = (s, box, answer) => {
    const list = s.ids.map(hearItem).filter(Boolean);
    box.innerHTML = `<p class="prompt-label">Beat the bar, round ${s.round} of 2</p>
      <div class="race"><p class="prompt">${s.round === 1 ? 'Each line plays, then the bar runs down. Answer out loud before it\'s empty.' : 'Same lines, less time, and no English to help.'}</p></div>
      <div class="race-bar" aria-hidden="true"><i></i></div>
      <div class="row"><button class="btn ghost skip">Skip</button><button class="btn primary start">Start</button></div>`;
    const el = $('.race', box), bar = $('.race-bar i', box), live = () => el.isConnected;
    const end = () => { $('.start', box)?.closest('.row').remove(); answer(true, '', { graded: false, neutral: true }); };
    let over = false;
    $('.skip', box).onclick = () => { if (over) return; over = true; hush(); end(); };
    $('.start', box).onclick = async (e) => {
      e.currentTarget.hidden = true;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        el.innerHTML = `<p class="muted">${i + 1} of ${list.length}</p>${s.round === 1 ? `<p class="prompt">${esc(it.ren)}</p>` : '<p class="prompt">Listen and answer</p>'}`;
        bar.style.cssText = 'transition:none;width:100%';
        await say(it.vi, { rate: pace(it.lid.slice(2)) });
        if (!live() || over) return;
        bar.getBoundingClientRect(); // start the bar from full
        bar.style.cssText = `transition:width ${s.secs}s linear;width:0`;
        await wait(s.secs * 1000);
        if (!live() || over) return;
        el.innerHTML = `<p class="muted">${i + 1} of ${list.length}</p><p class="big sent">${viG(it.rvi)}</p><p class="en">${esc(it.ren)}</p>`;
        await say(it.rvi, { other: true });
        if (!live() || over) return;
        await wait(500);
        if (!live() || over) return;
      }
      over = true;
      el.innerHTML = `<p class="prompt">${s.round === 1 ? 'Round one done.' : 'That\'s both rounds.'}</p><p class="en">If you missed some, that\'s normal. They come back on other days.</p>`;
      bar.style.cssText = 'transition:none;width:0';
      end();
    };
  };

  // A whole conversation by ear.
  EX['h-scene'] = (s, box, answer) => {
    const sc = SCENES.get(s.day);
    box.innerHTML = `<p class="prompt-label">${s.old ? 'A conversation from an earlier day' : s.again ? 'Once more. How much of it comes through now?' : 'Listen to the whole conversation'}</p><p class="prompt">${esc(sc.set)}</p>
      ${scenePlayer(sc)}<p class="hint-line">Don't try to catch every word. Go for what it's about, and play it as often as you like.</p>`;
    wireScene(box, sc, true);
    answer(true, '', { graded: false, neutral: true });
  };
  EX['h-q'] = (s, box, answer) => {
    const sc = SCENES.get(s.day), q = sc.q[s.n];
    box.innerHTML = `<p class="prompt-label">${esc(sc.set)}</p>${scenePlayer(sc)}<p class="prompt">${esc(q.q)}</p>
      <div class="choices">${shuffle(q.options.map((o, i) => i)).map((i, n) => `<button class="choice" data-i="${i}"><kbd>${n + 1}</kbd>${esc(q.options[i])}</button>`).join('')}</div>`;
    wireScene(box, sc, false);
    pickOne(box, (b) => +b.dataset.i === q.a, (ok) => { hush(); $('.scene-play', box)._run = -1; answer(ok, ok ? '' : `<span>${esc(q.options[q.a])}</span>`); });
  };
  EX['h-read'] = (s, box, answer) => {
    const sc = SCENES.get(s.day);
    box.innerHTML = `<p class="prompt-label">Now with the words</p>${scenePlayer(sc)}
      <ol class="chat">${sc.lines.map((l) => `<li class="${l.who === 'y' ? 'you' : 'them'}"><div class="bub"><p>${viG(l.vi)}</p><p class="en">${esc(l.en)}</p></div>${playBtn(l.vi)}</li>`).join('')}</ol>`;
    wireScene(box, sc, false);
    answer(true, '', { graded: false, neutral: true });
  };
  const scenePlayer = (sc) => `<div class="scene-play"><button type="button" class="btn go">${ICON.play}<span>Play it</span></button><p class="scene-now muted" aria-live="polite">${sc.lines.length} lines</p></div>`;
  function wireScene(box, sc, auto) {
    const el = $('.scene-play', box), now = $('.scene-now', el), lab = $('.go span', el);
    const run = () => {
      lab.textContent = 'Start again';
      playScene(sc.lines, el, (i) => {
        now.textContent = i < 0 ? 'Finished' : `${NAMES[sc.lines[i].who]}, line ${i + 1} of ${sc.lines.length}`;
        if (i < 0) lab.textContent = 'Play it again';
      }, sc.rate);
    };
    $('.go', el).onclick = run;
    if (auto) run();
  }

  // The learner's own few lines, all together, from memory.
  EX['h-speech'] = (s, box, answer) => {
    const list = s.ids.map((id) => SPEECH.get(id)).filter(Boolean);
    box.innerHTML = `<p class="prompt-label">Now all of it, from memory</p>
      <ol class="speech-lines">${list.map((l) => `<li><p class="prompt">${esc(l.en)}</p><div hidden>${viG(l.vi)} ${playBtn(l.vi)}</div></li>`).join('')}</ol>
      <div class="row"><button type="button" class="btn show">Show the Vietnamese</button></div>`;
    $('.show', box).onclick = (e) => { e.currentTarget.hidden = true; $$('.speech-lines div', box).forEach((d) => (d.hidden = false)); };
    answer(true, '', { graded: false, neutral: true });
  };
}

// ---------- sessions ----------
function sceneSteps(id, old) {
  const q = SCENES.get(id).q;
  return [{ t: 'h-scene', day: id, old }, ...q.map((x, n) => ({ t: 'h-q', day: id, n, q: x.q })), { t: 'h-read', day: id }];
}
const raceSteps = (ids) => [{ t: 'h-race', ids, secs: 6, round: 1 }, { t: 'h-race', ids, secs: 3.5, round: 2 }];

/** Roughly how many seconds a step takes, listening and thinking included. */
const talk = (t) => 0.8 + t.length * 0.075;
const reading = (html) => html.replace(/<.*?>/g, '').split(/\s+/).length / 3.5;
function secs(s) {
  if (s.t === 'z-part') {
    const p = zeroPart(s.part);
    return 2 + reading([...p.text, ...(p.after || [])].join(' ')) + (p.table || []).length * 2.5 + p.says.reduce((n, x) => n + 1.5 + 2 * talk(x[2]), 0);
  }
  if (s.t === 'choice') return 6 + reading(s.q) + (s.audio || s.qvi ? 1.5 * talk(s.audio || s.qvi) : 0);
  if (s.t === 'h-race') return s.ids.map(hearItem).reduce((n, x) => n + talk(x.vi) + s.secs + talk(x.rvi) + 0.8, 8);
  if (s.t === 'shadow') return 10 + 3 * talk(s.vi);
  if (s.day) {
    const lines = SCENES.get(s.day).lines, all = lines.reduce((n, l) => n + talk(l.vi) + 0.4, 0);
    return s.t === 'h-scene' ? 6 + all * 1.5 : s.t === 'h-read' ? 5 + all * 2 : 10;
  }
  const said = talk(s.it.vi), ans = talk(s.it.rvi);
  return { 'h-meet': 8 + 2 * said, 'h-catch': 6 + 2 * said, 'h-gap': 5 + 2 * said, 'h-reply': 9 + said + 4 * ans, 'h-say': 6 + said + 3 * ans }[s.t];
}
const total = (steps) => steps.reduce((n, s) => n + secs(s), 0);
/** Take extras in order of how much they're worth, as long as they fit in the time. */
function fillTo(base, extras, minutes) {
  let left = minutes * 60 - total(base);
  return extras.filter((e) => { const n = e.length ? total(e) : 0; if (!n || n > left + 20) return false; left -= n; return true; });
}
/** Two conversations from other days that have been done, if there are any. */
function oldScenes(id) {
  const [a, b] = C.shuffle(DAYS.filter((x) => x.id !== id && prog(x.id))).map((d) => sceneSteps(d.id, true));
  return [a || [], b || []];
}
const chunk = (a, n) => a.reduce((out, x, i) => (i % n ? out[out.length - 1].push(x) : out.push([x]), out), []);

function daySteps(id, m = mins()) {
  const { shuffle } = C, its = dayItems(id);
  const back = shuffle(due().filter((x) => !x.startsWith(`h:${id}:`))).slice(0, 12).map((x) => ({ t: 'h-catch', it: hearItem(x), grade: true }));
  const groups = chunk(its, 3).map((grp) => ({
    main: [...grp.map((it) => ({ t: 'h-meet', it })), ...shuffle(grp).map((it) => ({ t: 'h-catch', it }))],
    talk: [...grp.map((it) => ({ t: 'h-reply', it })), ...shuffle(grp).map((it) => ({ t: 'h-say', it }))],
    gap: shuffle(grp).map((it) => ({ t: 'h-gap', it })),
  }));
  const scene = sceneSteps(id), race = raceSteps(shuffle(its).map((x) => x.id));
  const first = back.slice(0, 4), later = chunk(back.slice(4), 4);
  const gaps = [groups.map((g) => g.gap[0]), groups.flatMap((g) => g.gap.slice(1))];
  const old = oldScenes(id), quick = shuffle(its).map((it) => ({ t: 'h-catch', it, quick: true })), again = chunk(shuffle(its).map((it) => ({ t: 'shadow', vi: it.rvi, en: it.ren })), 3);
  const say2 = chunk(shuffle(its).map((it) => ({ t: 'h-say', it })), 3), last = [{ t: 'h-scene', day: id, again: true }];
  // in order of how much each is worth; the later ones only come in on short or early days, or in long sessions
  const extras = m > 10 ? [gaps[0], race, later[0] || [], quick, old[0], gaps[1], again[0], later[1] || [], again[1], last, say2[0], say2[1], old[1]] : [gaps[0], gaps[1], quick];
  const got = new Set(fillTo([...first, ...groups.flatMap((g) => [...g.main, ...g.talk]), ...scene], extras, LENGTHS[m]));
  const has = (x) => (got.has(x) ? x : []);
  const picked = new Set(gaps.flatMap(has));
  return [
    ...first, ...later.flatMap(has),
    ...groups.flatMap((g) => [...g.main, ...g.gap.filter((x) => picked.has(x)), ...g.talk]),
    ...again.flatMap(has), ...scene, ...has(quick), ...say2.flatMap(has), ...has(race), ...old.flatMap(has), ...has(last),
    ...penBlock(id, m),
  ];
}
/** Day 0: the whole lesson at any length, then as much practice as fits. */
function zeroSteps(m = mins()) {
  const { shuffle } = C, its = dayItems('zero'), label = ZERO.title;
  const ask = (q) => ({ t: 'choice', label, mistakeKey: `choice:zero:${q.audio || q.qvi || q.q}`, ...q });
  const parts = ZERO.parts.map((p) => ({ card: { t: 'z-part', part: p.id }, first: [ask(p.q[0])], more: p.q.slice(1).map(ask) }));
  const more = parts.map((p) => p.more), ear = chunk(shuffle(ZERO.ear).map((q) => ask({ ...q, label: 'Listen for who it is' })), 4);
  const learn = [...its.map((it) => ({ t: 'h-meet', it })), ...shuffle(its).map((it) => ({ t: 'h-catch', it }))];
  const talk = chunk(its, 3).map((g) => [...g.map((it) => ({ t: 'h-reply', it })), ...shuffle(g).map((it) => ({ t: 'h-say', it }))]);
  const scene = sceneSteps('zero');
  const got = new Set(fillTo(parts.flatMap((p) => [p.card, ...p.first]), m > 10 ? [more.flat(), ear[0], scene, ear[1], learn, ...talk] : [], LENGTHS[m]));
  const has = (x) => (got.has(x) ? x : []);
  // fillTo is handed the extra questions as one list, so they come in for every part or for none
  const all = m > 10;
  return [...parts.flatMap((p) => [p.card, ...p.first, ...(all ? p.more : [])]), ...ear.flatMap(has), ...has(learn), ...talk.flatMap(has), ...has(scene), ...penBlock('zero', m)];
}
function mixSteps(m = mins()) {
  const { shuffle } = C;
  const met = shuffle([...ITEMS.keys()].filter((id) => S.get().cards[id]));
  const all = [...shuffle(due()), ...met.filter((id) => !due().includes(id))].map(hearItem), back = all.slice(0, MIX_AT);
  if (back.length < 4) return [];
  const steps = back.map((it) => ({ t: 'h-catch', it, grade: true }));
  const gaps = shuffle(back).slice(0, 3).map((it) => ({ t: 'h-gap', it }));
  const speaking = shuffle(back), say = speaking.slice(0, 5).map((it) => ({ t: 'h-say', it }));
  const day = shuffle(DAYS.filter((d) => prog(d.id)))[0], scene = day ? sceneSteps(day.id) : [], race = raceSteps(speaking.slice(0, 5).map((x) => x.id));
  const more = all.slice(MIX_AT, MIX_AT + 12).map((it) => ({ t: 'h-catch', it, grade: true })), say2 = speaking.slice(5, 10).map((it) => ({ t: 'h-say', it })), gap2 = shuffle(back).slice(3, 9).map((it) => ({ t: 'h-gap', it })), old = oldScenes(day?.id);
  const extras = [race, ...(m > 10 ? [more.slice(0, 6), say2, old[0], more.slice(6), ...chunk(speaking.slice(0, 6).map((it) => ({ t: 'shadow', vi: it.rvi, en: it.ren })), 3), old[1], gap2] : [])];
  const got = new Set(fillTo([...steps, ...gaps, ...say, ...scene], extras, LENGTHS[m]));
  const has = (x) => (got.has(x) ? x : []);
  return [...steps, ...extras.slice(1).filter((e) => e[0]?.t === 'h-catch').flatMap(has), ...gaps, ...has(gap2), ...say, ...has(say2), ...scene, ...has(race), ...old.flatMap(has), ...extras.filter((e) => e[0]?.t === 'shadow').flatMap(has), ...penBlock(null, m)];
}
/** For the tests: how long a session is reckoned to take, in minutes, not counting handwriting. */
export const sessionPlan = (id, m) => { const all = id === 'mix' ? mixSteps(m) : id === 'zero' ? zeroSteps(m) : daySteps(id, m), ear = all.filter((s) => !s.t.startsWith('w-')); return { all, minutes: total(ear) / 60 }; };

// ---------- pages ----------
export function installHear(ctx) {
  C = ctx;
  build();
  S.onChange(() => { if (pair().id !== built) build(); });
  exercises();
  const { route, view, $, $$, ICON, go, render, runSession, playBtn } = C;
  const head = (title, sub = '', back = '#/practice/hear') => `<header class="page-head"><a class="back" href="${back}" aria-label="Back">${ICON.back}</a><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div></header>`;
  const pairPicker = () => `<div class="choices pair-pick">${H.pairs.map((p) => `<button class="choice" data-pair="${p.id}"${chosen()?.id === p.id ? ' aria-pressed="true"' : ''}>${esc(p.label)}</button>`).join('')}</div>`;
  // how long today's session should be, and what that means
  const lenPicker = (id) => {
    const go = `/practice/hear/${id}/go`;
    if (P.session(go)?.n <= 1) P.restart(go); // opened but nothing answered: nothing to lose, so it takes the new length
    const half = P.session(go), m = mins(), pen = penWhat(m);
    return `<section class="len"><h2 id="len-h">How long have you got?</h2><div class="seg" role="group" aria-labelledby="len-h">${Object.keys(LENGTHS).map((n) => `<button type="button" data-mins="${n}" aria-pressed="${+n === m}">${n}<span class="sr"> minutes</span></button>`).join('')}</div>
      <p class="muted">${m} minutes. ${(id === 'zero' ? ABOUT_ZERO : ABOUT)[m]}${pen ? ` ${pen} to write by hand. Have a pen and paper ready.` : ''}</p>
      ${half ? `<p class="hint-line">You're ${half.n} of ${half.of} through this one, so a new length starts next time. <button type="button" class="link-btn len-over">Start this one over</button></p>` : ''}</section>`;
  };
  const wireLen = (id) => {
    $$('[data-mins]', view).forEach((b) => (b.onclick = () => {
      S.setSetting('mins', +b.dataset.mins); Y.scheduleSync();
      const y = window.scrollY; render(); window.scrollTo(0, y); $(`[data-mins="${b.dataset.mins}"]`, view)?.focus({ preventScroll: true });
    }));
    const over = $('.len-over', view);
    if (over) over.onclick = () => { P.restart(`/practice/hear/${id}/go`); render(); };
  };
  const wirePair = () => $$('[data-pair]', view).forEach((b) => (b.onclick = () => { S.setSetting('pair', b.dataset.pair); Y.scheduleSync(); build(); render(); }));

  route(/^\/practice\/hear$/, () => {
    if (!chosen()) {
      view.innerHTML = `${head('Listen and speak', '', '#/practice')}
        <p class="prompt">First: what do the two of you call each other?</p>
        <p class="sub">Vietnamese couples use anh, em or chị instead of "you" and "I". Pick yours and every sentence will be the one you'd really hear. You can change it later.</p>${pairPicker()}
        <p class="hint-line">Not sure what these mean? <a href="#/practice/hear/zero">Day 0 explains who to call what</a>.</p>`;
      wirePair();
      return;
    }
    const n = hearNext(), back = due().length;
    view.innerHTML = `${head('Listen and speak', 'Understand what people say to you, then answer.', '#/practice')}
      <section class="actions one"><a class="action primary wide" href="#/practice/hear/${n.id}/go"><small>${n.doneToday ? 'Done for today. If you want more:' : n.mix ? 'Today' : n.zero ? 'Start here, day 0' : `Today, day ${n.n} of ${n.of}`}</small><strong>${esc(n.title)}</strong>
      <span>${n.zero ? 'All the words for "I" and "you", and when to use them' : n.mix ? back ? `${Math.min(back, MIX_AT)} phrases to bring back, and one conversation` : 'Phrases you\'ve met, and one conversation' : back ? `6 new phrases, and ${Math.min(back, mins() > 10 ? 8 : 4)} from earlier days` : '6 new phrases and one conversation'}</span></a></section>
      ${lenPicker(n.id)}
      <p class="hear-count"><b>${known()}</b> of ${ITEMS.size} phrases recognised by ear on a later day</p>
      <h2 class="mode-head">Before day 1</h2>
      <ol class="pat-list hear-days"><li><a href="#/practice/hear/zero"><b class="day-n">0</b><div><strong>${esc(ZERO.title)}</strong><span class="muted">Pronouns, <span lang="vi">${esc(ZERO.vi)}</span></span></div>${prog('zero') ? `<span class="kw-done" title="Done">${ICON.check}</span>` : ''}</a></li></ol>
      ${[['The first twelve days', 0, HALF], ['The next twelve: longer and quicker', HALF, DAYS.length]].map(([name, from, to]) => `<h2 class="mode-head">${name}</h2>
      <ol class="pat-list hear-days">${DAYS.slice(from, to).map((d, i) => `<li><a href="#/practice/hear/${d.id}"><b class="day-n">${from + i + 1}</b><div><strong>${esc(d.title)}</strong><span class="muted">${H.who[d.who]}, <span lang="vi">${esc(d.vi)}</span></span></div>${prog(d.id) ? `<span class="kw-done" title="Done">${ICON.check}</span>` : ''}</a></li>`).join('')}</ol>`).join('')}
      <h2 class="mode-head">When you're ready</h2>
      <ul class="mode-list">
        <li><a href="#/practice/hear/ai"><strong>Talk with an AI app</strong><span>Copy a ready-made message, paste it into a free voice app, and have the conversation for real.</span></a></li>
        <li><a href="#/practice/hear/speech"><strong>Something to say to her</strong><span>Choose a few lines and learn them by heart for the day you surprise her.</span></a></li>
        <li><a href="#/practice/hear/why"><strong>Why it works this way</strong><span>The research behind each part, and where it's thin.</span></a></li>
      </ul>
      <p class="hint-line hear-pair">You call each other: ${esc(chosen().label)}. <button type="button" class="link-btn change">Change</button></p><div class="pair-box" hidden>${pairPicker()}</div>`;
    wireLen(n.id);
    $('.change', view).onclick = () => { const b = $('.pair-box', view); b.hidden = !b.hidden; if (!b.hidden) b.scrollIntoView({ block: 'nearest' }); };
    wirePair();
  });

  route(/^\/practice\/hear\/ai(?:\?d=([\w-]+))?$/, (want) => {
    const last = [...DAYS].reverse().find((d) => prog(d.id)) || DAYS[0];
    let day = DAYS.find((d) => d.id === want) || last;
    view.innerHTML = `${head('Talk with an AI app')}
      <p>The app you're in can't hold a free conversation, but an AI app with a voice mode can. It won't get tired or laugh at mistakes.</p>
      <ol class="steps"><li>Choose what to talk about, then copy the message.</li><li>Open a voice app, paste the message as text and send it.</li><li>Turn on its voice mode and start talking.</li></ol>
      <label class="field"><span>Talk about</span><select class="ai-day">${DAYS.map((d, i) => `<option value="${d.id}"${d === day ? ' selected' : ''}>${i + 1}. ${esc(d.title)}</option>`).join('')}</select></label>
      <div class="row"><button class="btn primary copy">Copy the message</button><span class="saved" aria-live="polite"></span></div>
      <div class="row ai-links"><a class="btn" href="https://gemini.google.com/" target="_blank" rel="noopener">Open Gemini</a><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT</a></div>
      <textarea class="ai-text" readonly rows="12" aria-label="The message to copy"></textarea>
      <p class="hint-line">Both have a free plan with limits, and need internet. If the voice answers in English, say "speak Vietnamese". Expect a Northern or Southern accent, not hers. Claude's voice mode didn't list Vietnamese when this was written (December 2026).</p>`;
    const box = $('.ai-text', view), msg = $('.saved', view);
    const show = () => { box.value = aiText(day); msg.textContent = ''; };
    $('.ai-day', view).onchange = (e) => { day = DAYS.find((d) => d.id === e.target.value); show(); };
    $('.copy', view).onclick = async () => {
      try { await navigator.clipboard.writeText(box.value); } catch { box.focus(); box.select(); document.execCommand('copy'); }
      msg.textContent = 'Copied. Now paste it into the AI app.';
    };
    show();
  });

  route(/^\/practice\/hear\/why$/, () => {
    view.innerHTML = `${head('Why it works this way')}
      <p>No study shows one best way to learn a language, and very little research is about Vietnamese itself. Most of this comes from people learning English or Mandarin. These are the findings the section is built on.</p>
      <ul class="why">${H.why.map(([f, use, sure, link]) => `<li><h3>${esc(f)}</h3><p>${esc(use)}</p><p class="muted">${esc(sure)}${link ? ` <a href="${esc(link)}" target="_blank" rel="noopener">Read the source</a>` : ''}</p></li>`).join('')}</ul>`;
  });

  route(/^\/practice\/hear\/speech$/, () => {
    const picked = new Set(S.get().settings.speech || ['o1', 'm1', 'm2', 'e1']);
    view.innerHTML = `${head('Something to say to her')}
      <p>Three to five short lines, said slowly, will land better than a long speech. Tick the ones you like, then practise them until you don't need the screen.</p>
      ${H.speech.map(([title, list]) => `<h2 class="mode-head">${esc(title)}</h2><ul class="vocab speech-pick">${list.map((l) => { const x = SPEECH.get(l.id); return `<li><input type="checkbox" value="${l.id}" aria-label="${esc(x.en)}"${picked.has(l.id) ? ' checked' : ''}><div><p>${viG(x.vi)}</p><p class="en">${esc(x.en)}</p></div>${playBtn(x.vi)}</li>`; }).join('')}</ul>`).join('')}
      <a class="btn primary wide speech-go" href="#/practice/hear/speech/go">Practise these</a>`;
    const btn = $('.speech-go', view), boxes = $$('.speech-pick input', view);
    const upd = () => { btn.hidden = !boxes.some((b) => b.checked); };
    boxes.forEach((b) => (b.onchange = () => {
      S.setSetting('speech', boxes.filter((x) => x.checked).map((x) => x.value));
      P.restart('/practice/hear/speech/go'); // the half-done practice was for the old choice
      Y.scheduleSync(); upd();
    }));
    upd();
  });

  // Day 0: start it, or open any part to look something up.
  route(/^\/practice\/hear\/zero$/, () => {
    const done = prog('zero'), on = chosen()?.id === 'anh-em';
    view.innerHTML = `${head(ZERO.title, `Day 0. Pronouns, <span lang="vi">${esc(ZERO.vi)}</span>`)}
      <p>${esc(ZERO.tip)}</p>
      <a class="btn primary wide" href="#/practice/hear/zero/go">${done ? 'Do this day again' : 'Start'}</a>
      ${lenPicker('zero')}
      ${chosen() && !on ? `<p class="hint-line">This day uses anh and em for the two of you. The other days are set to "${esc(chosen().label)}". <button type="button" class="link-btn use-anh">Use anh and em everywhere</button></p>` : ''}
      <h2>Look something up</h2>
      ${partsHTML(playBtn)}
      <p class="pen-link"><a href="#/practice/write/d-zero">Write this day's words by hand</a></p>`;
    wireLen('zero');
    const b = $('.use-anh', view);
    if (b) b.onclick = () => { S.setSetting('pair', 'anh-em'); Y.scheduleSync(); build(); render(); };
  });

  route(/^\/practice\/hear\/([\w-]+)$/, (id) => {
    const d = DAYS.find((x) => x.id === id);
    if (!d || !chosen()) return go('#/practice/hear');
    const its = dayItems(id), sc = SCENES.get(id), done = prog(id);
    view.innerHTML = `${head(d.title, `Day ${dayN(id)}. ${H.who[d.who]}, <span lang="vi">${esc(d.vi)}</span>`)}
      <p>${esc(d.tip)}</p>
      <a class="btn primary wide" href="#/practice/hear/${id}/go">${done ? 'Do this day again' : 'Start'}</a>
      ${lenPicker(id)}
      <section class="notes"><details${done ? ' open' : ''}><summary>The phrases${done ? '' : ' (try hearing them first)'}</summary>
        <ul class="vocab hear-list">${its.map((x) => `<li>${playBtn(x.vi)}<div><p>${viG(x.vi)}</p><p class="en">${esc(x.en)}</p>${x.std ? `<p class="alt">Standard: ${vi(x.std)}</p>` : ''}<p class="ans">${viG(x.rvi)}</p><p class="en">${esc(x.ren)}</p></div></li>`).join('')}</ul></details>
      ${done ? `<details><summary>The conversation</summary><p class="muted">${esc(sc.set)}</p><ol class="chat">${sc.lines.map((l) => `<li class="${l.who === 'y' ? 'you' : 'them'}"><div class="bub"><p>${viG(l.vi)}</p><p class="en">${esc(l.en)}</p></div>${playBtn(l.vi)}</li>`).join('')}</ol></details>` : ''}</section>
      ${done ? `<p><a href="#/practice/hear/ai?d=${id}">Talk about this with an AI app</a></p>` : ''}
      <p class="pen-link"><a href="#/practice/write/d-${id}">Write this day's words by hand</a></p>`;
    wireLen(id);
  });

  route(/^\/practice\/hear\/([\w-]+)\/go$/, (id) => {
    if (id === 'zero' && !chosen()) { S.setSetting('pair', 'anh-em'); Y.scheduleSync(); build(); } // what this day teaches
    if (!chosen()) return go('#/practice/hear');
    if (id === 'speech') {
      const ids = (S.get().settings.speech || ['o1', 'm1', 'm2', 'e1']).filter((x) => SPEECH.has(x));
      if (!ids.length) return go('#/practice/hear/speech');
      const steps = [...ids.map((x) => ({ t: 'shadow', ...SPEECH.get(x) })), { t: 'h-speech', ids }];
      return runSession(steps, { exit: '#/practice/hear/speech', finish: (score, gained) => { finishXP(5 + gained); return { xp: 5 + gained, back: '#/practice/hear/speech' }; } });
    }
    const day = ALL.find((x) => x.id === id), zero = id === 'zero';
    if (id !== 'mix' && !day) return go('#/practice/hear');
    const steps = zero ? zeroSteps() : day ? daySteps(id) : mixSteps();
    if (!steps.length) return go('#/practice/hear');
    // a short day 0 leaves its phrases out, so they shouldn't turn up later as if they'd been met
    const met = !zero || (P.session(`/practice/hear/${id}/go`)?.data?.queue || steps).some((s) => s.t === 'h-meet');
    runSession(steps, {
      exit: zero ? '#/practice/hear/zero' : '#/practice/hear',
      finish: (score, gained) => {
        S.markDone(key(id), score);
        if (day && met) dayItems(id).forEach((x) => S.ensureCard(x.id));
        finishXP(10 + gained);
        if (zero) { const n = hearNext(); return { xp: 10 + gained, back: '#/practice/hear/zero', nextHref: `#/practice/hear${n.mix ? '' : `/${n.id}`}`, nextLabel: n.mix ? 'On to the other days' : `On to day ${n.n}`, nextEn: true }; }
        return { xp: 10 + gained, back: '#/practice/hear', nextHref: day ? `#/practice/hear/ai?d=${id}` : null, nextLabel: 'Talk about it with an AI app', nextEn: true };
      },
    });
  });
}

function aiText(d) {
  const p = pair(), its = dayItems(d.id), later = dayN(d.id) > HALF;
  const part = {
    h: `my partner, who is Vietnamese. Call me "${p.them[0]}" and call yourself "${p.them[1]}".`,
    m: 'an older relative of my Vietnamese partner. Call me "con" and call yourself "bác".',
    f: 'a friendly Vietnamese person my age. Call me "bạn" and call yourself "mình".',
  }[d.who];
  return `Let's have a spoken conversation in Vietnamese. ${later ? 'I\'m still a beginner, but I know a couple of hundred everyday words and phrases.' : 'I\'m a beginner and only know a few words.'}

Your part: ${part}
Topic: ${d.title}.

How to talk with me:
- Speak only Vietnamese, in ${later ? 'everyday sentences of up to about ten words, at a natural speed' : 'short everyday sentences of about six words'}.
- Say one thing at a time, then stop and wait for me.
- Stay close to these lines, changing them a little as we go:
${its.map((x) => `  ${x.vi} (${x.en})`).join('\n')}
${d.id.startsWith('centre') ? '- These use everyday words from Huế and Đà Nẵng. Please keep using them.\n' : ''}- If I say "Nói lại được không?", say it again, more slowly.
- If I get something wrong, don't correct it straight away. Ask me to try once more, and only then tell me the right sentence.
- After about eight turns, stop and tell me in English what I understood well and three things to practise, with the correct Vietnamese.

Start now with your first line.`;
}
