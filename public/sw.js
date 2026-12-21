/* ScamBuster NG service worker: lets the app open and run without a connection.
 *
 * - The page shell and every hashed JS/CSS chunk are cached when the worker
 *   installs (fonts are not: they download on first use, so Low-data mode
 *   users never pay for them).
 * - Navigations go to the network first (so a new deploy shows up) and fall
 *   back to the cached shell when offline.
 * - Hashed /assets/* files never change, so they are served cache-first.
 * - Self-hosted fonts live in /assets/ too and are cached the first time they are used.
 *
 * BUILD_ID is replaced at build time (see vite.config.js); every deploy gets
 * fresh caches and old ones are deleted on activation.
 */
const BUILD_ID = '__BUILD_ID__';
const SHELL_CACHE = `scambuster-shell-${BUILD_ID}`;
const RUNTIME_CACHE = `scambuster-runtime-${BUILD_ID}`;
const CORE = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];
// Replaced at build time with the list of /assets/ files (see vite.config.js).
// In an unbuilt copy it stays a placeholder and the page's own references are used.
let PRECACHE = [];
try {
  PRECACHE = JSON.parse('__PRECACHE__');
} catch {
  PRECACHE = [];
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(
        CORE.map((url) => cache.add(url).catch(() => undefined)) // one miss must not block install
      );
      // Cache every hashed script and stylesheet (including the on-demand
      // chunks), so the very first visit also works fully offline afterwards.
      try {
        let assets = PRECACHE;
        if (assets.length === 0) {
          const html = await (await fetch('/', { cache: 'no-store' })).text();
          assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
        }
        await Promise.all(assets.map((url) => cache.add(url).catch(() => undefined)));
      } catch {
        /* offline during install: the runtime cache will fill in later */
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, RUNTIME_CACHE]);
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith('scambuster-') && !keep.has(n)).map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put('/', response.clone());
    return response;
  } catch {
    const cached = await cache.match('/');
    if (cached) return cached;
    return new Response('You are offline and the app has not been saved yet. Reconnect once to use it offline.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  const refresh = fetch(request)
    .then((response) => {
      // Opaque (cross-origin) responses have status 0 but are fine to keep.
      if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  return hit || (await refresh) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      event.respondWith(networkFirstNavigation(request));
    } else if (url.pathname.startsWith('/assets/')) {
      event.respondWith(cacheFirst(request, SHELL_CACHE));
    } else if (url.pathname !== '/sw.js') {
      event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
    }
    return;
  }

  // Everything else (analytics pixels, etc.) goes straight to the network.
});
