// Sentence translation: online (MyMemory) when connected, on-device models otherwise.
import { get } from './store.js';

let worker = null;
let seq = 0;
const pending = new Map();
let progressListener = null;

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./mt-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') { progressListener?.(data); return; }
      const p = pending.get(data.id);
      if (!p) return;
      pending.delete(data.id);
      data.type === 'error' ? p.reject(new Error(data.error)) : p.resolve(data);
    };
  }
  return worker;
}
function call(msg) {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ ...msg, id });
  });
}

const MODEL_FILES = (dir) => {
  const repo = dir === 'en-vi' ? 'Xenova/opus-mt-en-vi' : 'Xenova/opus-mt-vi-en';
  return `https://huggingface.co/${repo}/resolve/main/onnx/decoder_model_merged_quantized.onnx`;
};
export async function modelReady(dir) {
  try {
    const c = await caches.open('transformers-cache');
    return !!(await c.match(MODEL_FILES(dir)));
  } catch { return false; }
}
export const allModelsReady = async () => (await modelReady('en-vi')) && (await modelReady('vi-en'));

/** Download both directions. onProgress(fraction, label) */
export async function downloadModels(onProgress) {
  // also make sure the runtime files are cached for offline use
  const cache = await caches.open('htv-vendor-v1');
  for (const f of ['ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm', 'transformers.min.js']) {
    const url = new URL(`../vendor/transformers/${f}`, import.meta.url).href;
    if (!(await cache.match(url))) await cache.put(url, await fetch(url));
  }
  const files = {};
  progressListener = (p) => {
    files[p.dir + p.file] = [p.loaded || 0, p.total || 0];
    const vals = Object.values(files);
    const loaded = vals.reduce((s, v) => s + v[0], 0);
    const expected = 205e6; // ~2 x (encoder + decoder) quantized
    onProgress?.(Math.min(0.99, loaded / Math.max(expected, vals.reduce((s, v) => s + v[1], 0))));
  };
  try {
    await call({ type: 'load', dir: 'en-vi' });
    await call({ type: 'load', dir: 'vi-en' });
  } finally { progressListener = null; }
  onProgress?.(1);
}

async function online(text, dir) {
  const [from, to] = dir.split('-');
  // onlyprivate=1&mt=1: machine translation only. MyMemory's shared memory of user-submitted translations is full of
  // wrong Vietnamese pairs ("anh yêu em" -> "there's a lot to think about", "anh yeu em" -> empty).
  const url = `https://api.mymemory.translated.net/get?langpair=${from}|${to}&onlyprivate=1&mt=1&q=${encodeURIComponent(text.slice(0, 500))}`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    const j = await r.json();
    if (+j.responseStatus !== 200 || !j.responseData?.translatedText?.trim()) throw new Error('online failed');
    const txt = j.responseData.translatedText;
    if (/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(txt)) throw new Error('online limit');
    return txt;
  } finally { clearTimeout(t); }
}

/** Returns { text, engine: 'online' | 'device' } */
export async function translate(text, dir) {
  const pref = get().settings.mt; // auto | device | online
  const tryOnline = pref !== 'device' && navigator.onLine && text.length <= 500;
  if (tryOnline) {
    try { return { text: await online(text, dir), engine: 'online' }; }
    catch (e) { if (pref === 'online') throw new Error('Online translation failed. Check your connection, or switch to on-device translation in Settings.'); }
  }
  if (!(await modelReady(dir)) && !navigator.onLine) {
    throw new Error('The on-device translator isn\'t downloaded yet. Connect to the internet and download it in Settings.');
  }
  const r = await call({ type: 'translate', dir, text });
  return { text: r.text, engine: 'device' };
}
export function setProgressListener(f) { progressListener = f; }
