// Offline dictionary: alphabetical JSON shards, loaded on demand and cached by the service worker.
import { fold, hasViMarks, esc, toneHTML } from './viet.js';

// Rename when the shard contents change, so devices fetch the new dictionary instead of keeping the old one.
export const DICT_CACHE = 'htv-dict-v2';
const shards = new Map();
let manifest = null;

export async function getManifest() {
  if (!manifest) manifest = await (await fetch('dict/manifest.json')).json();
  return manifest;
}
async function shard(dir, key) {
  const id = dir + '/' + key;
  if (!shards.has(id)) {
    shards.set(id, fetch(`dict/${id}.json`).then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); }).then((rows) => {
      rows.forEach((r) => (r.k = dir === 'ev' ? r[0].toLowerCase() : fold(r[0])));
      return rows;
    }).catch((e) => { shards.delete(id); throw e; }));
  }
  return shards.get(id);
}
const shardKey = (s) => { const c = s[0]; return c >= 'a' && c <= 'z' ? c : '0'; };

function lower(rows, k) {
  let lo = 0, hi = rows.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (rows[m].k < k) lo = m + 1; else hi = m; }
  return lo;
}
function prefix(rows, k, limit) {
  const out = [];
  for (let i = lower(rows, k); i < rows.length && out.length < limit && rows[i].k.startsWith(k); i++) out.push(rows[i]);
  return out;
}

async function searchEN(q, limit) {
  const k = q.toLowerCase().trim();
  if (!k) return [];
  const rows = await shard('ev', shardKey(k));
  return prefix(rows, k, limit).map((r) => ({ dir: 'ev', head: r[0], ipa: r[1], body: r[2] }));
}
async function searchVI(q, limit) {
  const raw = q.toLowerCase().trim().normalize('NFC');
  const k = fold(raw);
  if (!k) return [];
  const rows = await shard('ve', shardKey(k));
  let res = prefix(rows, k, 400);
  // exact-diacritics matches first, then exact folded, then shorter
  const richness = (r) => (r[1] || '').length + (r[2] || '').length * 3;
  res.sort((a, b) => score(a) - score(b) || a[0].length - b[0].length || richness(b) - richness(a));
  function score(r) {
    const h = r[0].toLowerCase();
    return (h === raw ? 0 : r.k === k ? 1 : h.startsWith(raw) ? 2 : 3) * 10 + (r[1] ? 0 : 1);
  }
  return res.slice(0, limit).map((r) => ({ dir: 've', head: r[0], body: r[1], also: r[2] }));
}

/** mode: 'auto' | 'ev' | 've' */
export async function search(q, mode = 'auto', limit = 40) {
  q = q.trim();
  if (!q) return [];
  try {
    if (mode === 'ev') return await searchEN(q, limit);
    if (mode === 've' || hasViMarks(q)) return await searchVI(q, limit);
    const [en, vi] = await Promise.all([searchEN(q, limit).catch(() => []), searchVI(q, 12).catch(() => [])]);
    const k = q.toLowerCase();
    const enExact = en.some((r) => r.head.toLowerCase() === k);
    const viExact = vi.filter((r) => fold(r.head) === fold(k));
    if (!enExact && viExact.length) return [...viExact, ...en, ...vi.filter((r) => !viExact.includes(r))];
    return [...en.slice(0, 28), ...vi.slice(0, 8)];
  } catch {
    throw new Error('offline-missing');
  }
}

/** Short one-line gloss for result lists. */
export function gloss(e) {
  const defs = (e.body || '').split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  // two sources often give the same meaning, so each one is shown once
  const seen = new Set(), once = (m) => { const k = m.trim().toLowerCase(); return !seen.has(k) && seen.add(k); };
  if (defs.length) return defs.slice(0, 3).join('; ').split('; ').filter(once).join('; ');
  return e.also || '';
}

/** Render a full entry body as HTML. */
export function renderBody(e) {
  const viSide = e.dir === 'ev' ? 'tr' : 'src'; // which half of an example is Vietnamese
  let html = '', open = false;
  const close = () => { if (open) { html += '</ol>'; open = false; } };
  const fmtVi = (s) => `<span class="vi">${toneHTML(s.trim())}</span>`;
  for (const line of (e.body || '').split('\n')) {
    if (line.startsWith('*')) { close(); html += `<h4 class="pos">${esc(line.replace(/^\*\s*/, ''))}</h4>`; }
    else if (line.startsWith('!')) { close(); html += `<h4 class="idiom">${e.dir === 've' ? fmtVi(line.slice(1)) : esc(line.slice(1))}</h4>`; }
    else if (line.startsWith('- ')) {
      if (!open) { html += '<ol class="defs">'; open = true; }
      const t = line.slice(2);
      html += `<li>${e.dir === 'ev' ? fmtVi(t) : esc(t)}</li>`;
    } else if (line.startsWith('=')) {
      const [src, tr = ''] = line.slice(1).split('+');
      const a = viSide === 'src' ? fmtVi(src) : esc(src.trim());
      const b = viSide === 'tr' ? fmtVi(tr) : esc(tr.trim());
      html += `<p class="dx">${a}<br><span class="ex-tr">${b}</span></p>`;
    } else if (line.startsWith('~')) {
      close(); html += `<p class="src">Source: ${esc(line.slice(1))}</p>`;
    }
  }
  close();
  return html;
}

/** Fetch every shard so the whole dictionary is available offline. */
export async function downloadAll(onProgress) {
  const m = await getManifest();
  const files = [...Object.keys(m.ev).map((k) => ['ev', k, m.ev[k].bytes]), ...Object.keys(m.ve).map((k) => ['ve', k, m.ve[k].bytes])];
  const total = files.reduce((s, f) => s + f[2], 0);
  let done = 0;
  const cache = await caches.open(DICT_CACHE);
  const queue = [...files];
  async function worker() {
    while (queue.length) {
      const [d, k, b] = queue.shift();
      const url = new URL(`dict/${d}/${k}.json`, location.href).href;
      if (!(await cache.match(url))) {
        const r = await fetch(url, { cache: 'no-cache' });
        if (!r.ok) throw new Error('Download failed');
        await cache.put(url, r);
      }
      done += b;
      onProgress?.(done / total);
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  localStorage.setItem('htv-dict-ready', '1');
}
export async function dictStatus() {
  try {
    const m = await getManifest();
    const cache = await caches.open(DICT_CACHE);
    const keys = await cache.keys();
    const want = Object.keys(m.ev).length + Object.keys(m.ve).length;
    const have = keys.filter((r) => /\/dict\/(ev|ve)\//.test(r.url)).length;
    const bytes = [...Object.values(m.ev), ...Object.values(m.ve)].reduce((s, x) => s + x.bytes, 0);
    return { have, want, bytes, counts: m.counts };
  } catch { return { have: 0, want: 1, bytes: 0 }; }
}
