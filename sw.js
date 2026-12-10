// Offline support. Bump VERSION whenever app files change so phones pick up the update.
const VERSION = 'v6';
const SHELL = `htv-shell-${VERSION}`;
const DICT = 'htv-dict-v2'; // keep in step with DICT_CACHE in js/dict.js
const VENDOR = 'htv-vendor-v1';

const SHELL_FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/fonts.css',
  'js/app.js', 'js/store.js', 'js/viet.js', 'js/speech.js', 'js/dict.js', 'js/translate.js', 'js/sync.js', 'js/mt-worker.js',
  'data/lessons.js', 'dict/manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/bvp-400-latin.woff2', 'fonts/bvp-400-latin-ext.woff2', 'fonts/bvp-400-vietnamese.woff2',
  'fonts/bvp-500-latin.woff2', 'fonts/bvp-500-latin-ext.woff2', 'fonts/bvp-500-vietnamese.woff2',
  'fonts/bvp-700-latin.woff2', 'fonts/bvp-700-latin-ext.woff2', 'fonts/bvp-700-vietnamese.woff2',
  'fonts/bvp-800-latin.woff2', 'fonts/bvp-800-latin-ext.woff2', 'fonts/bvp-800-vietnamese.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if ((k.startsWith('htv-shell-') && k !== SHELL) || (k.startsWith('htv-dict-') && k !== DICT)) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // models, GitHub, MyMemory go straight to the network
  const path = url.pathname;

  if (path.includes('/dict/') && path.endsWith('.json') && !path.endsWith('manifest.json')) {
    e.respondWith(cacheFirst(DICT, e.request));
  } else if (path.includes('/vendor/')) {
    e.respondWith(cacheFirst(VENDOR, e.request));
  } else if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(SHELL).then((c) => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html', { ignoreSearch: true })));
  } else {
    // app files: fresh from the network when it answers quickly, otherwise the saved copy
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const net = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
      const timeout = new Promise((res) => setTimeout(() => res(null), 2500));
      const first = await Promise.race([net, timeout]);
      if (first) return first;
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || new Response('Offline', { status: 503 });
    })());
  }
});

async function cacheFirst(name, req) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const r = await fetch(req, { cache: 'no-cache' });
  if (r.ok) cache.put(req, r.clone());
  return r;
}
