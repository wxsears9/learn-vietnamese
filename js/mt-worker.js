// Runs the on-device translation models (Marian / OPUS-MT, via transformers.js) off the main thread.
import { pipeline, env } from '../vendor/transformers/transformers.min.js';

env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.wasmPaths = new URL('../vendor/transformers/', import.meta.url).href;
env.backends.onnx.wasm.numThreads = 1;

const MODELS = { 'en-vi': 'Xenova/opus-mt-en-vi', 'vi-en': 'Xenova/opus-mt-vi-en' };
const pipes = {};

function load(dir) {
  if (!pipes[dir]) {
    pipes[dir] = pipeline('translation', MODELS[dir], {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (p) => {
        if (p.status === 'progress') postMessage({ type: 'progress', dir, file: p.file, loaded: p.loaded, total: p.total });
      },
    }).catch((e) => { delete pipes[dir]; throw e; });
  }
  return pipes[dir];
}

function sentences(text) {
  // split on sentence ends and new lines, keep it simple and robust
  return text.split(/(?<=[.!?…])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
}

onmessage = async ({ data }) => {
  const { id, type, dir, text } = data;
  try {
    if (type === 'load') {
      await load(dir);
      postMessage({ id, type: 'loaded', dir });
    } else if (type === 'translate') {
      const t = await load(dir);
      const parts = sentences(text);
      const out = [];
      for (const s of parts) {
        const r = await t(s, { max_new_tokens: 256 });
        out.push(r[0].translation_text);
      }
      postMessage({ id, type: 'result', text: out.join(' ') });
    }
  } catch (e) {
    postMessage({ id, type: 'error', error: String(e?.message || e) });
  }
};
