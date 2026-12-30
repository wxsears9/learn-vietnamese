// Offline support. Bump VERSION whenever app files change so phones pick up the update.
const VERSION = 'v35';
const SHELL = `htv-shell-${VERSION}`;
const DICT = 'htv-dict-v2'; // keep in step with DICT_CACHE in js/dict.js
const VENDOR = 'htv-vendor-v1';
const PICS = 'htv-pics-v1'; // photos, kept from one version to the next. Give a changed photo a new file name. In step with PHOTOS in js/pics.js

const SHELL_FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'css/look.css', 'css/fonts.css',
  'js/app.js', 'js/look.js', 'js/map.js', 'js/extra.js', 'js/hear.js', 'js/day0.js', 'js/order.js', 'js/write.js', 'js/pics.js', 'js/typing.js', 'js/gloss.js', 'js/place.js', 'js/voice.js', 'js/voicepage.js', 'js/store.js', 'js/viet.js', 'js/speech.js', 'js/dict.js', 'js/translate.js', 'js/sync.js', 'js/mt-worker.js',
  'data/lessons.js', 'data/keywords.js', 'data/patterns.js', 'data/pronouns.js', 'data/sounds.js', 'data/stories.js', 'data/dialogues.js', 'data/hear.js', 'data/day0.js', 'data/order.js', 'data/write.js', 'data/pictures.js', 'data/pic-credits.json', 'data/gloss.js', 'data/line.js', 'data/map.js',
  'dict/manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/hand-latin.woff2', 'fonts/hand-latin-ext.woff2', 'fonts/hand-vietnamese.woff2', 'fonts/joined.woff2',
  'fonts/bvp-400-latin.woff2', 'fonts/bvp-400-latin-ext.woff2', 'fonts/bvp-400-vietnamese.woff2',
  'fonts/bvp-500-latin.woff2', 'fonts/bvp-500-latin-ext.woff2', 'fonts/bvp-500-vietnamese.woff2',
  'fonts/bvp-700-latin.woff2', 'fonts/bvp-700-latin-ext.woff2', 'fonts/bvp-700-vietnamese.woff2',
  'fonts/bvp-800-latin.woff2', 'fonts/bvp-800-latin-ext.woff2', 'fonts/bvp-800-vietnamese.woff2',
];

// Each version saves its own complete copy of the app. The ?v= query makes GitHub Pages' cache hand over the files
// from this deploy rather than a copy it kept from the last one, so old and new files never get mixed.
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await Promise.all(SHELL_FILES.map(async (f) => {
      const r = await fetch(new Request(`${f}?v=${VERSION}`, { cache: 'reload' }));
      if (!r.ok) throw new Error(`Couldn't save ${f}`);
      await cache.put(new URL(f, self.registration.scope).href, r);
    }));
    await self.skipWaiting();
  })());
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
  } else if (path.includes('/pics/')) {
    e.respondWith(cacheFirst(PICS, e.request).catch(() => new Response('Offline', { status: 503 })));
  } else if (e.request.mode === 'navigate') {
    // the page itself also comes from this version's copy, to match its scripts
    e.respondWith((async () => (await (await caches.open(SHELL)).match('index.html')) || fetch(e.request))());
  } else {
    // App files come from this version's saved copy, so they always match each other. A new version is fetched
    // whole when it installs, and the page switches to it at a quiet moment (see app.js).
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const r = await fetch(e.request);
        if (r.ok) cache.put(e.request, r.clone());
        return r;
      } catch { return new Response('Offline', { status: 503 }); }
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
