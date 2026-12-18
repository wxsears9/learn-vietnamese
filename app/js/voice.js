// A real person's voice in place of the device voice: recordings made in the app ("real"), and an AI copy of the
// same voice made on a Mac with tools/voice ("ai"). Everything is kept in this browser's own storage and is never
// uploaded; it moves between devices as a file (see exportClips / importFile).
import { get } from './store.js';
import { normAnswer } from './viet.js';

const DB = 'htv-voice';
let dbp = null;
function db() {
  dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('clips', { keyPath: 'id' }); r.result.createObjectStore('meta'); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => { dbp = null; rej(r.error); };
  });
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode), out = fn(t.objectStore(store));
    t.oncomplete = () => res(out?.result);
    t.onerror = t.onabort = () => rej(t.error || new Error('Couldn\'t save. This device may be out of space.'));
  });
}

// which phrases have a clip, so speak() can decide without waiting
const have = { real: new Set(), ai: new Set() };
const key = (text) => normAnswer(text);
export const ready = (async () => {
  try {
    const ids = await tx('clips', 'readonly', (s) => s.getAllKeys());
    for (const id of ids) have[id.slice(0, id.indexOf('|'))]?.add(id.slice(id.indexOf('|') + 1));
  } catch {}
})();

export const counts = () => ({ real: have.real.size, ai: have.ai.size });
export const hasReal = (text) => have.real.has(key(text));
/** 'real', 'ai' or null: which of their clips would be played for this text. */
export function source(text) {
  const k = key(text), s = get().settings;
  if (!k) return null;
  if (s.useReal !== false && have.real.has(k)) return 'real';
  if (s.useAI !== false && have.ai.has(k)) return 'ai';
  return null;
}

// ---------- playing ----------
// One audio element for everything: iPhones only let an element play by itself after it has played during a tap.
const el = new Audio();
el.preload = 'auto';
let url = null, ticket = 0, finishNow = null, unlocked = false;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
function unlock() {
  if (unlocked || !(have.real.size || have.ai.size) || finishNow) return;
  unlocked = true;
  el.src = SILENCE;
  el.play().catch(() => {});
}
for (const ev of ['touchend', 'click', 'keydown']) document.addEventListener(ev, unlock, { capture: true, passive: true });

export function stop() {
  ticket++;
  if (finishNow) { el.pause(); finishNow(true); }
}
function playBlob(blob, rate, mine) {
  return new Promise((res) => {
    if (mine !== ticket) return res(true);
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    unlocked = true;
    const done = (ok) => { if (finishNow !== done) return; finishNow = null; el.onended = el.onerror = null; res(ok); };
    finishNow = done;
    el.onended = () => done(true);
    el.onerror = () => done(false);
    el.src = url;
    el.preservesPitch = el.webkitPreservesPitch = true;
    el.defaultPlaybackRate = el.playbackRate = rate;
    el.play().catch(() => done(mine !== ticket));
  });
}
/** Plays their clip. Resolves false if it couldn't be played, so the caller can use the device voice instead. */
export async function play(text, src, { slow = false } = {}) {
  stop();
  const mine = ticket;
  try {
    const c = await tx('clips', 'readonly', (s) => s.get(`${src}|${key(text)}`));
    if (mine !== ticket) return true;
    if (!c) return false;
    return await playBlob(new Blob([c.data], { type: c.type }), slow ? 0.65 : 1, mine);
  } catch { return false; }
}

// ---------- recording ----------
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
/** Starts recording. Returns { stop(), done }: done resolves with a trimmed WAV { data, type, dur } or rejects with a message. */
export async function record({ max = 12000, rate = 24000 } = {}) {
  stop();
  window.speechSynthesis?.cancel?.();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
  } catch (e) {
    throw new Error(e.name === 'NotFoundError' ? 'No microphone found.' : 'Microphone access was blocked. Allow it in your browser settings, then try again.');
  }
  const chunks = [], rec = new MediaRecorder(stream);
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const ended = new Promise((r) => { rec.onstop = r; });
  rec.start();
  const end = () => { if (rec.state === 'recording') rec.stop(); };
  const timer = setTimeout(end, max);
  const done = (async () => {
    await ended;
    clearTimeout(timer);
    stream.getTracks().forEach((t) => t.stop()); // or the iPhone keeps playing through the earpiece
    return toClip(await new Blob(chunks, { type: rec.mimeType }).arrayBuffer(), rate);
  })();
  done.catch(() => {});
  return { stop: end, done };
}
/** Cut the silence off both ends, even out the volume and save as WAV, which plays the same on every device. */
async function toClip(buf, rate) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  let audio;
  try { audio = await ctx.decodeAudioData(buf); } catch { throw new Error('That recording couldn\'t be read. Try again.'); } finally { ctx.close?.(); }
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(audio.duration * rate)), rate);
  const node = off.createBufferSource();
  node.buffer = audio; node.connect(off.destination); node.start();
  const x = (await off.startRendering()).getChannelData(0);
  const t = trim(x, rate);
  if (!t) throw new Error('That was too quiet. Try again, closer to the microphone.');
  return { data: wav(t, rate), type: 'audio/wav', dur: t.length / rate };
}
export function trim(x, rate) {
  const hop = Math.round(rate / 100), skip = 6; // the first 60 ms can hold the sound of the tap
  const rms = [];
  for (let i = 0; i + hop <= x.length; i += hop) { let s = 0; for (let j = i; j < i + hop; j++) s += x[j] * x[j]; rms.push(Math.sqrt(s / hop)); }
  const top = Math.max(0, ...rms.slice(skip));
  if (top < 0.004) return null;
  const lim = top * 0.07;
  let a = skip, b = rms.length - 1;
  // two frames in a row above the limit, so a click doesn't count as speech
  while (a < b && !(rms[a] > lim && rms[a + 1] > lim)) a++;
  while (b > a && !(rms[b] > lim && rms[b - 1] > lim)) b--;
  if (b - a < 8) return null;
  const out = x.slice(Math.max(0, (a - 8) * hop), Math.min(x.length, (b + 18) * hop));
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const gain = Math.min(10, 0.89 / peak), fade = Math.round(rate * 0.01);
  for (let i = 0; i < out.length; i++) out[i] *= gain * Math.min(1, i / fade, (out.length - 1 - i) / fade);
  return out;
}
function wav(x, rate) {
  const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return b;
}

// ---------- keeping ----------
export async function saveClip(text, clip, src = 'real') {
  const k = key(text);
  await tx('clips', 'readwrite', (s) => s.put({ id: `${src}|${k}`, text, type: clip.type, data: clip.data, at: Date.now() }));
  have[src].add(k);
  navigator.storage?.persist?.();
}
export async function removeClip(text, src = 'real') {
  const k = key(text);
  await tx('clips', 'readwrite', (s) => s.delete(`${src}|${k}`));
  have[src].delete(k);
}
export async function removeAll(src) {
  await tx('clips', 'readwrite', (s) => { for (const k of have[src]) s.delete(`${src}|${k}`); });
  have[src].clear();
}
export const saveSample = (clip) => tx('meta', 'readwrite', (s) => s.put(clip, 'sample'));
export const getSample = () => tx('meta', 'readonly', (s) => s.get('sample')).catch(() => null);
export const removeSample = () => tx('meta', 'readwrite', (s) => s.delete('sample'));
export async function playSample() {
  const c = await getSample();
  if (!c) return false;
  stop();
  return playBlob(new Blob([c.data], { type: c.type }), 1, ticket);
}

// ---------- files ----------
// One JSON object per line, so thousands of clips never have to be held as a single huge string.
async function b64(buf) {
  const s = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(new Blob([buf])); });
  return s.slice(s.indexOf(',') + 1);
}
const unb64 = (s) => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; };

export async function exportClips(src) {
  const parts = [JSON.stringify({ kind: 'htv-voice', v: 1, src }) + '\n'];
  for (const k of have[src]) {
    const c = await tx('clips', 'readonly', (s) => s.get(`${src}|${k}`));
    if (c) parts.push(JSON.stringify({ text: c.text, type: c.type, at: c.at, data: await b64(c.data) }) + '\n');
  }
  return new Blob(parts, { type: 'application/json' });
}
export async function exportSample(refText, phrases) {
  const c = await getSample();
  if (!c) throw new Error('Record the voice sample first.');
  return new Blob([JSON.stringify({ kind: 'htv-voice-sample', v: 1, ref_text: refText, type: c.type, data: await b64(c.data), phrases })], { type: 'application/json' });
}
const TYPES = /^audio\/(wav|mp4|mpeg|webm|aac|x-m4a)$/;
/** Adds the clips in a file made by exportClips or by tools/voice. Returns { src, n }. */
export async function importFile(file, progress) {
  const lines = (await file.text()).split('\n');
  let head = null;
  try { head = JSON.parse(lines[0]); } catch {}
  if (head?.kind === 'htv-voice-sample') throw new Error('That\'s the voice sample. The file to add here is the one the Mac makes from it (viet-ai-voice.json).');
  if (head?.kind !== 'htv-voice' || !['real', 'ai'].includes(head.src)) throw new Error('That isn\'t a voice file from this app.');
  const src = head.src;
  let n = 0;
  for (let i = 1; i < lines.length; i += 50) {
    const rows = [];
    for (const l of lines.slice(i, i + 50)) {
      if (!l) continue;
      let r;
      try { r = JSON.parse(l); } catch { throw new Error(`The file is cut short. ${n} clips were added.`); }
      if (typeof r.text === 'string' && key(r.text) && TYPES.test(r.type) && typeof r.data === 'string') rows.push({ id: `${src}|${key(r.text)}`, text: r.text, type: r.type, data: unb64(r.data), at: +r.at || Date.now() });
    }
    await tx('clips', 'readwrite', (s) => rows.forEach((r) => s.put(r)));
    rows.forEach((r) => have[src].add(r.id.slice(src.length + 1)));
    n += rows.length;
    progress?.(Math.min(1, i / lines.length));
  }
  navigator.storage?.persist?.();
  return { src, n };
}
/** Share sheet on a phone (AirDrop, Files), ordinary download elsewhere. */
export async function handOver(blob, name) {
  const file = new File([blob], name, { type: 'application/json' });
  if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
