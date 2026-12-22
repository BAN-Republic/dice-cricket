/* Dice Cricket service worker — hand-written, no libraries.
 *
 * The build (swPlugin in vite.config.ts) replaces the two placeholders below with the
 * cache version and the list of files that make up the app shell, then emits /sw.js.
 *
 * Strategy
 *  - install:   precache the app shell (HTML, hashed JS/CSS, latin fonts, icons, manifest).
 *  - activate:  delete caches from older versions. No skipWaiting(): a new version takes
 *               over once every tab of the old one is closed, so an open game never mixes
 *               old and new files.
 *  - fetch:     /api/* is never touched (live stats must be fresh, and POSTs aren't cached).
 *               Page loads: network first, cached shell when offline.
 *               /assets, /fonts, /icons: cache first (file names never change in place).
 *               Other same-origin GETs: network, falling back to cache.
 *               Cross-origin (Open-Meteo weather) goes straight to the network.
 */
const VERSION = '__SW_VERSION__';
const PRECACHE = __SW_PRECACHE__;
const CACHE = `dc-shell-${VERSION}`;
const STATIC = /^\/(assets|fonts|icons)\//;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('dc-shell-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function put(req, res) {
  if (res.ok && res.type === 'basic') {
    const c = await caches.open(CACHE);
    await c.put(req, res.clone());
  }
  return res;
}

async function page(req) {
  try {
    const res = await fetch(req);
    // The game is one page at "/": only that load refreshes the cached shell.
    return new URL(req.url).pathname === '/' ? await put('/', res) : res;
  } catch {
    return (await caches.match('/')) || Response.error();
  }
}

async function cacheFirst(req) {
  return (await caches.match(req)) || put(req, await fetch(req));
}

async function networkFirst(req) {
  try {
    return await put(req, await fetch(req));
  } catch {
    return (await caches.match(req)) || Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') return e.respondWith(page(req));
  if (STATIC.test(url.pathname)) return e.respondWith(cacheFirst(req));
  e.respondWith(networkFirst(req));
});
