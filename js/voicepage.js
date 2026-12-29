// The "Real voice" pages: record someone saying the app's phrases, add an AI copy of their voice, move both between devices.
import * as S from './store.js';
import * as V from './voice.js';
import { esc, normAnswer } from './viet.js';
import { speak } from './speech.js';
import { glossHTML } from './gloss.js';
import { hearPhrases } from './hear.js';
import { picPhrases } from './pics.js';
import { orderPhrases } from './order.js';

// What they read out for the AI copy: about 7 seconds, with all six tones in it.
export const SAMPLE_TEXT = 'Chào bạn, hôm nay trời đẹp quá. Mình đi uống cà phê, rồi đi dạo một chút nhé. Bạn có muốn ăn phở không?';

export function installVoice(C) {
  const { route, view, $, $$, ICON, go, render, viHTML, viOf, ITEMS, setCleanup, item } = C;
  const vi = (t) => glossHTML(t) || viHTML(t);

  // ---------- what can be recorded ----------
  const fill = (v) => v && !/…/.test(v);
  function groups() {
    const out = [];
    const add = (id, sec, title, list) => {
      const seen = new Set();
      const items = list.filter(([v]) => { const k = v && normAnswer(v); if (!fill(v) || !k || seen.has(k)) return false; seen.add(k); return true; });
      if (items.length) out.push({ id, sec, title, items });
    };
    add('own', 'Their own phrases', 'Phrases you added', S.customList().map(([, c]) => [c.vi, c.en]));
    for (const g of window.KEYWORDS) add('kw-' + g.id, 'Key words', g.title, g.words.flatMap((w) => w.ex));
    for (const d of window.DIALOGUES) add('talk-' + d.id, 'Conversations', d.title, d.lines.map(([, v, e]) => [v, e]));
    for (const p of window.PATTERNS) add('pat-' + p.id, 'Sentence patterns', p.title, p.ex);
    for (const s of window.STORIES) add('story-' + s.id, 'Stories', s.en, s.lines);
    for (const u of window.UNITS) for (const id of u.lessons) {
      if (window.LESSONS[id].tones) continue; // the tone lesson keeps the standard voice
      add('les-' + id, 'Lessons', window.LESSONS[id].title, [...ITEMS.values()].filter((x) => x.lid === id).map((x) => [viOf(x), x.en]));
    }
    return out;
  }
  /** Everything worth generating for the AI copy: sentences and words of two syllables or more. */
  function aiPhrases() {
    const all = new Map();
    const add = (v) => { const k = normAnswer(v); if (fill(v) && k.includes(' ') && !V.hasReal(v)) all.set(k, v); };
    groups().forEach((g) => g.items.forEach(([v]) => add(v)));
    for (const d of window.DIALOGUES) for (const l of d.lines) (l[3] || []).forEach(add);
    hearPhrases().forEach(add);
    picPhrases().forEach(add);
    orderPhrases().forEach(add);
    return [...all.values()];
  }
  const doneIn = (g) => g.items.filter(([v]) => V.hasReal(v)).length;
  const name = () => S.get().settings.voiceName || '';
  const whose = () => (name() ? `${name()}'s` : 'their');

  // one recording at a time; leaving the page stops it
  let live = null, starting = false, visit = 0;
  const drop = () => { if (live) { live.dropped = true; live.stop(); live = null; } visit++; };
  const leave = () => { drop(); V.stop(); };
  /** Wire a record button. onSaved runs after a clip is stored. */
  function recorder(btn, say, save, { idle, max, rate, onSaved }) {
    const lab = $('span', btn) || btn;
    btn.onclick = async () => {
      if (btn.classList.contains('on')) { live?.stop(); return; }
      if (live || starting) return;
      say('');
      let r;
      const now = visit;
      starting = true;
      try { r = await V.record({ max, rate }); } catch (e) { say(e.message, true); return; } finally { starting = false; }
      if (now !== visit) { r.stop(); return; } // moved on while the browser was asking for the microphone
      live = r;
      btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); lab.textContent = 'Stop';
      try {
        const clip = await r.done;
        if (r.dropped) return;
        await save(clip);
        if (btn.isConnected) onSaved(clip);
      } catch (e) { if (btn.isConnected && !r.dropped) say(e.message, true); }
      if (live === r) live = null;
      btn.classList.remove('on'); btn.removeAttribute('aria-pressed'); lab.textContent = idle();
    };
  }

  // ---------- main page ----------
  route(/^\/voice$/, async () => {
    const here = location.hash;
    await V.ready;
    const sample = await V.getSample();
    if (location.hash !== here) return;
    const s = S.get().settings, n = V.counts(), gs = groups();
    let sec = '';
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/practice" aria-label="Practice">${ICON.back}</a><div><h1>Real voice</h1></div></header>
      <p class="sub">Hear someone you know instead of the device voice. Recordings keep their exact accent, work offline, and stay on your devices.</p>
      <label class="field voice-name"><span>Whose voice is it?</span><input name="voiceName" autocomplete="off" maxlength="30" value="${esc(name())}" placeholder="Name"></label>
      <p class="voice-msg" aria-live="polite"></p>

      <section class="set">
        <h2>Recordings</h2>
        <p><b>${n.real}</b> ${n.real === 1 ? 'phrase' : 'phrases'} recorded. The app plays ${esc(whose())} recording wherever that phrase comes up.</p>
        ${V.canRecord() ? '' : '<p class="error">This browser can\'t record. Open the app in Safari or Chrome.</p>'}
        <form class="own-form"><h3>Add a phrase of their own</h3>
          <input name="vi" lang="vi" autocomplete="off" placeholder="Vietnamese" aria-label="Phrase in Vietnamese">
          <input name="en" autocomplete="off" placeholder="What it means in English" aria-label="Meaning in English">
          <button class="btn">Add and record</button>
          <p class="hint-line">It also joins your flashcards.</p></form>
        ${gs.map((g) => `${g.sec !== sec ? `${sec ? '</ul></details>' : ''}<details class="voice-sec"${g.sec === 'Key words' || g.sec === 'Their own phrases' ? ' open' : ''}><summary>${esc(sec = g.sec)}</summary><ul class="pat-list">` : ''}<li><a href="#/voice/g/${g.id}"><div><strong>${esc(g.title)}</strong></div><span class="muted vcount">${doneIn(g)} of ${g.items.length}</span></a></li>`).join('')}</ul></details>
      </section>

      <section class="set">
        <h2>AI copy</h2>
        <p>Fills in every sentence they haven't recorded, in a copy of their voice made on your Mac. It sounds like them, but it can smooth out their accent and get a tone wrong, so trust the recordings first.</p>
        <p><b>${n.ai}</b> ${n.ai === 1 ? 'sentence' : 'sentences'} on this device.</p>
        <ol class="steps ai-steps">
          <li><b>Record a sample.</b> Somewhere quiet, they read this in their normal voice:
            <p class="sample-text" lang="vi">${esc(SAMPLE_TEXT)}</p>
            <div class="row"><button type="button" class="btn rec-sample"><span>${sample ? 'Record again' : 'Record the sample'}</span></button>${sample ? '<button type="button" class="btn ghost play-sample">Play it</button>' : ''}</div></li>
          <li><b>Send it to the Mac.</b> Save the file to the Mac's Downloads folder (AirDrop does this).
            <div class="row"><button type="button" class="btn send-sample"${sample ? '' : ' disabled'}>Save the sample file</button></div></li>
          <li><b>Make the voice.</b> On the Mac, open <code>learn-vietnamese/tools/voice</code> and double-click <code>make-voice.command</code>. It leaves <code>viet-ai-voice.json</code> in Downloads.</li>
          <li><b>Add that file</b> below, on each device.</li>
        </ol>
      </section>

      <section class="set">
        <h2>Move to another device</h2>
        <div class="row"><label class="btn">Add a voice file<input type="file" class="voice-in" hidden></label><button type="button" class="btn ghost out-real"${n.real ? '' : ' disabled'}>Save recordings to a file</button></div>
        <p class="muted">Recordings aren't part of sync. Save them to a file on one device and add it on the other.</p>
      </section>

      <section class="set">
        <h2>When to use it</h2>
        <label class="toggle"><input type="checkbox" name="useReal" ${s.useReal !== false ? 'checked' : ''}><span>Play recordings when there is one</span></label>
        <label class="toggle"><input type="checkbox" name="useAI" ${s.useAI !== false ? 'checked' : ''}><span>Play the AI copy for other sentences</span></label>
        <p class="muted">Tone drills and the Sounds tests always use the device voice, so the answers match the standard tones.</p>
        <div class="row">${n.real ? '<button type="button" class="btn danger-ghost del-real">Delete recordings</button>' : ''}${n.ai || sample ? '<button type="button" class="btn danger-ghost del-ai">Delete AI copy and sample</button>' : ''}</div>
        <p class="muted">Only record someone who's happy to be recorded and copied. They can ask you to delete it here at any time.</p>
      </section>`;
    setCleanup(leave);
    const msg = $('.voice-msg', view);
    const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('error', !!bad); if (t) msg.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    const again = (t) => { render(); setTimeout(() => { const m = $('.voice-msg', view); if (m) { m.textContent = t; m.scrollIntoView({ block: 'center' }); } }, 60); };
    $('[name=voiceName]', view).onchange = (e) => S.setSetting('voiceName', e.target.value.trim());
    $$('[name=useReal], [name=useAI]', view).forEach((c) => (c.onchange = () => S.setSetting(c.name, c.checked)));
    $('.own-form', view).onsubmit = (e) => {
      e.preventDefault();
      const v = e.target.vi.value.trim(), en = e.target.en.value.trim();
      if (!v || !en) return say('Fill in both the Vietnamese and the English.', true);
      if (!S.customList().some(([, c]) => normAnswer(c.vi) === normAnswer(v))) S.addCustom(v, en);
      go('#/voice/g/own');
    };
    C.wireVi($('.own-form [name=vi]', view));
    recorder($('.rec-sample', view), say, (c) => V.saveSample(c), { idle: () => 'Record again', max: 15000, rate: 48000, onSaved: (c) => again(c.dur < 4 ? 'Saved, but it\'s short. The copy works better if they read the whole text.' : 'Sample saved.') });
    $('.play-sample', view)?.addEventListener('click', () => V.playSample());
    $('.send-sample', view).onclick = async () => { try { await V.handOver(await V.exportSample(SAMPLE_TEXT, aiPhrases()), 'viet-voice-sample.json'); } catch (e) { say(e.message, true); } };
    $('.out-real', view).onclick = async () => { try { await V.handOver(await V.exportClips('real'), 'viet-recordings.json'); } catch (e) { say(e.message, true); } };
    $('.voice-in', view).onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      say('Adding…');
      try {
        const r = await V.importFile(f, (p) => { msg.textContent = `Adding… ${Math.round(p * 100)}%`; });
        again(`Added ${r.n} ${r.src === 'ai' ? 'AI sentences' : 'recordings'}.`);
      } catch (err) { say(err.message, true); }
      e.target.value = '';
    };
    $('.del-real', view)?.addEventListener('click', async () => { if (confirm(`Delete all ${n.real} recordings from this device? This can't be undone.`)) { await V.removeAll('real'); again('Recordings deleted.'); } });
    $('.del-ai', view)?.addEventListener('click', async () => { if (confirm('Delete the AI copy and the voice sample from this device? This can\'t be undone.')) { await V.removeAll('ai'); await V.removeSample(); again('AI copy deleted.'); } });
  });

  // ---------- one group: list ----------
  route(/^\/voice\/g\/([\w-]+)$/, async (id) => {
    const here = location.hash;
    await V.ready;
    if (location.hash !== here) return;
    const g = groups().find((x) => x.id === id);
    if (!g) return go('#/voice');
    const n = doneIn(g);
    view.innerHTML = `
      <header class="page-head"><a class="back" href="#/voice" aria-label="Real voice">${ICON.back}</a><div><h1>${esc(g.title)}</h1><p class="sub"><span class="vdone">${n}</span> of ${g.items.length} recorded</p></div></header>
      <a class="btn primary wide" href="#/voice/rec/${id}">${n && n < g.items.length ? 'Record the rest one by one' : n ? 'Record them all again' : 'Record one by one'}</a>
      <p class="voice-msg" aria-live="polite"></p>
      <ul class="ex-list voice-list">${g.items.map(([v, e], i) => `<li data-i="${i}"><button class="play vplay" aria-label="Play: ${esc(v)}">${ICON.play}</button><div><p>${viHTML(v)}</p><p class="en">${esc(e)}</p></div><button type="button" class="btn small rec"><span></span></button><button type="button" class="icon-btn del" aria-label="Delete recording of ${esc(v)}">${ICON.close}</button></li>`).join('')}</ul>`;
    setCleanup(leave);
    const msg = $('.voice-msg', view);
    const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('error', !!bad); };
    $$('.voice-list li', view).forEach((li) => {
      const [v] = g.items[+li.dataset.i], rec = $('.rec', li), del = $('.del', li);
      const show = () => { const has = V.hasReal(v); li.classList.toggle('has', has); del.hidden = !has; if (!rec.classList.contains('on')) $('span', rec).textContent = has ? 'Redo' : 'Record'; $('.vdone', view).textContent = doneIn(g); };
      $('.vplay', li).onclick = () => speak(v);
      del.onclick = async () => { await V.removeClip(v); show(); };
      recorder(rec, say, (c) => V.saveClip(v, c), { idle: () => (V.hasReal(v) ? 'Redo' : 'Record'), onSaved: () => { show(); V.play(v, 'real'); } });
      show();
    });
  });

  // ---------- one group: one by one ----------
  route(/^\/voice\/rec\/([\w-]+)$/, async (id) => {
    const here = location.hash;
    await V.ready;
    if (location.hash !== here) return;
    const g = groups().find((x) => x.id === id);
    if (!g) return go('#/voice');
    const left = g.items.filter(([v]) => !V.hasReal(v)), list = left.length ? left : g.items;
    let i = 0, made = 0;
    view.innerHTML = `<div class="session"><div class="session-top"><a class="close" href="#/voice/g/${id}" aria-label="Stop">${ICON.close}</a><div class="bar thin"><i></i></div><span class="left"></span></div><div class="ex"></div></div>`;
    const box = $('.ex', view);
    setCleanup(leave);
    const show = () => {
      $('.bar i', view).style.width = `${(i / list.length) * 100}%`;
      $('.left', view).textContent = i < list.length ? `${list.length - i} left` : '';
      if (i >= list.length) {
        box.innerHTML = `<div class="result"><p class="big">All done</p><p>${made} ${made === 1 ? 'phrase' : 'phrases'} recorded.</p><div class="row"><a class="btn primary" href="#/voice">More to record</a><a class="btn" href="#/voice/g/${id}">See the list</a></div></div>`;
        return;
      }
      const [v, e] = list[i];
      box.innerHTML = `<p class="prompt-label">Say this the way you normally would</p>
        <div class="intro-card"><p class="big sent">${vi(v)}</p><p class="en">${esc(e)}</p></div>
        <div class="mic-area"><button class="mic">${ICON.mic}<span>${V.hasReal(v) ? 'Record again' : 'Record'}</span></button><p class="heard" aria-live="polite"></p></div>
        <div class="row"><button class="btn ghost skip">Skip</button><button class="btn primary next" hidden>Next</button></div>`;
      const heard = $('.heard', box), next = $('.next', box), skip = $('.skip', box);
      const fwd = () => { leave(); i++; show(); };
      let kept = false;
      skip.onclick = next.onclick = fwd;
      recorder($('.mic', box), (t) => { heard.textContent = t; }, (c) => V.saveClip(v, c), {
        idle: () => (V.hasReal(v) ? 'Record again' : 'Record'),
        onSaved: () => {
          if (!kept) { kept = true; made++; }
          heard.textContent = 'Saved. If it sounds right, go to the next one.';
          skip.hidden = true; next.hidden = false; next.focus();
          V.play(v, 'real');
        },
      });
    };
    show();
  });
}
