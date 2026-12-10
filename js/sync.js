// Phone <-> Mac sync through a private GitHub Gist. The token never leaves this device
// except to talk to api.github.com.
import { get, replace, merge } from './store.js';

const TOKEN_KEY = 'htv-sync-token';
const GIST_KEY = 'htv-sync-gist';
const LAST_KEY = 'htv-sync-last';
const FILE = 'hoc-tieng-viet-progress.json';
const API = 'https://api.github.com';

export const syncInfo = () => ({
  connected: !!localStorage.getItem(TOKEN_KEY),
  last: +localStorage.getItem(LAST_KEY) || 0,
});

async function gh(path, opts = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const r = await fetch(API + path, {
    ...opts,
    headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (r.status === 401) throw new Error('GitHub didn\'t accept the token. Check it hasn\'t expired and has Gist access.');
  if (r.status === 403 || r.status === 404) throw new Error('The token can\'t read or write gists. Create one with the "gist" permission.');
  if (!r.ok) throw new Error('GitHub returned an error (' + r.status + '). Try again later.');
  return r.json();
}

async function findGist() {
  for (let page = 1; page <= 5; page++) {
    const list = await gh(`/gists?per_page=100&page=${page}`);
    const hit = list.find((g) => g.files && g.files[FILE]);
    if (hit) return hit.id;
    if (list.length < 100) break;
  }
  const created = await gh('/gists', {
    method: 'POST',
    body: JSON.stringify({ description: 'Học Tiếng Việt progress (synced by the app)', public: false, files: { [FILE]: { content: JSON.stringify(get()) } } }),
  });
  return created.id;
}

export async function connect(token) {
  localStorage.setItem(TOKEN_KEY, token.trim());
  try {
    const id = await findGist();
    localStorage.setItem(GIST_KEY, id);
    await syncNow();
  } catch (e) {
    localStorage.removeItem(TOKEN_KEY);
    throw e;
  }
}
export function disconnect() {
  [TOKEN_KEY, GIST_KEY, LAST_KEY].forEach((k) => localStorage.removeItem(k));
}

let running = null;
export function syncNow() {
  if (running) return running;
  running = (async () => {
    if (!localStorage.getItem(TOKEN_KEY) || !navigator.onLine) return false;
    let id = localStorage.getItem(GIST_KEY);
    if (!id) { id = await findGist(); localStorage.setItem(GIST_KEY, id); }
    const g = await gh('/gists/' + id);
    const f = g.files[FILE];
    let remote = null;
    if (f) {
      let content = f.content;
      if (f.truncated) content = await (await fetch(f.raw_url)).text();
      try { remote = JSON.parse(content); } catch {}
    }
    const merged = remote && remote.v === 1 ? merge(get(), remote) : get();
    replace(merged);
    await gh('/gists/' + id, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: JSON.stringify(merged) } } }) });
    localStorage.setItem(LAST_KEY, String(Date.now()));
    return true;
  })().finally(() => { running = null; });
  return running;
}

let timer = null;
/** Sync quietly a few seconds after a change. */
export function scheduleSync() {
  if (!syncInfo().connected) return;
  clearTimeout(timer);
  timer = setTimeout(() => syncNow().catch(() => {}), 4000);
}
