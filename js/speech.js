// Text-to-speech (device voices, works offline) and speech recognition (online).
import { get } from './store.js';
import * as V from './voice.js';

// Test mute: open with ?mute=1 and nothing is spoken or played in this tab, reloads included (?mute=0 turns it off).
// What would have been said is listed in window.__mutedSounds, so a test can still check it.
export const TEST_MUTE = (() => {
  try {
    const q = new URLSearchParams(location.search).get('mute');
    if (q === '1') sessionStorage.setItem('testMute', '1');
    if (q === '0') sessionStorage.removeItem('testMute');
    return sessionStorage.getItem('testMute') === '1';
  } catch { return false; }
})();
if (TEST_MUTE) {
  window.__mutedSounds = [];
  // recordings played back with new Audio(...) still run (so onended fires) but silently
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { this.muted = true; window.__mutedSounds.push('audio'); return play.call(this); };
  console.info('Test mute is on: nothing will be spoken or played (?mute=0 to undo).');
}

let voices = [];
function refresh() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices().filter((v) => /^vi/i.test(v.lang));
}
if ('speechSynthesis' in window) {
  refresh();
  speechSynthesis.addEventListener?.('voiceschanged', refresh);
}
export const viVoices = () => { refresh(); return voices; };
export const canSpeak = () => 'speechSynthesis' in window;

/** Stop whatever is being said, by the device voice or a recording. */
export function hush() { V.stop(); window.speechSynthesis?.cancel?.(); }

/**
 * Say something: in the recorded person's voice if there's a clip of it, otherwise with the device voice.
 * standard: always the device voice (tone drills and sound tests, where the exact tone is the question).
 * other: a second speaker, so both sides of a conversation don't sound like one person.
 */
export async function speak(text, { rate, standard, other } = {}) {
  hush();
  const src = standard || other ? null : V.source(text);
  if (src) {
    if (TEST_MUTE) window.__mutedSounds.push(`${src}:${text}`);
    if (await V.play(text, src, { slow: rate < 0.7 })) return true;
  }
  return deviceVoice(text, rate, other);
}
function deviceVoice(text, rate, other) {
  if (TEST_MUTE) {
    // pretend to speak for about as long as the voice would, then report it finished
    window.__mutedSounds.push(text);
    return new Promise((res) => setTimeout(() => res(true), Math.min(3000, 300 + text.length * 40)));
  }
  if (!canSpeak()) return Promise.resolve(false);
  refresh();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'vi-VN';
  const pref = get().settings.voice;
  const v = voices.find((x) => x.voiceURI === pref) || voices.find((x) => x.localService) || voices[0];
  if (v) u.voice = v;
  if (other) {
    const second = voices.find((x) => x !== v && x.localService);
    if (second) u.voice = second; else u.pitch = 0.7;
  }
  u.rate = rate ?? get().settings.rate;
  return new Promise((res) => {
    u.onend = () => res(true);
    u.onerror = () => res(false);
    speechSynthesis.speak(u);
  });
}

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = () => !!SR;

/** Listen once; resolves with an array of candidate transcripts. */
export function listen() {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('Speech recognition is not available in this browser.'));
    const r = new SR();
    r.lang = 'vi-VN';
    r.interimResults = false;
    r.maxAlternatives = 5;
    let done = false;
    r.onresult = (e) => {
      done = true;
      const alts = [];
      for (const res of e.results) for (const a of res) alts.push(a.transcript);
      resolve(alts);
    };
    r.onerror = (e) => { if (!done) reject(new Error(e.error === 'not-allowed' ? 'Microphone access was blocked. Allow it in your browser settings.' : e.error === 'network' ? 'Speech checking needs an internet connection.' : 'Didn\'t catch that. Try again.')); };
    r.onend = () => { if (!done) resolve([]); };
    r.start();
  });
}

/** Voices load asynchronously in Safari/Chrome; wait briefly for them. */
export function voicesReady(ms = 1500) {
  if (!canSpeak()) return Promise.resolve([]);
  refresh();
  if (voices.length || speechSynthesis.getVoices().length) return Promise.resolve(voices);
  return new Promise((res) => {
    const done = () => { refresh(); res(voices); };
    speechSynthesis.addEventListener?.('voiceschanged', done, { once: true });
    setTimeout(done, ms);
  });
}
