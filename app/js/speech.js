// Text-to-speech (device voices, works offline) and speech recognition (online).
import { get } from './store.js';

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

export function speak(text, { rate } = {}) {
  if (!canSpeak()) return Promise.resolve(false);
  refresh();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'vi-VN';
  const pref = get().settings.voice;
  const v = voices.find((x) => x.voiceURI === pref) || voices.find((x) => x.localService) || voices[0];
  if (v) u.voice = v;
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
