/* ScamBuster NG service worker: lets the app open and run without a connection.
 *
 * - The page shell and its hashed JS/CSS are cached when the worker installs.
 * - Navigations go to the network first (so a new deploy shows up) and fall
 *   back to the cached shell when offline.
 * - Hashed /assets/* files never change, so they are served cache-first.
 * - Google Fonts are cached as they are used, so the app keeps its look offline.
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
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(
        CORE.map((url) => cache.add(url).catch(() => undefined)) // one miss must not block install
      );
      // Cache the hashed bundles that the page references, so the very first
      // visit also works offline afterwards.
      try {
        const html = await (await fetch('/', { cache: 'no-store' })).text();
        const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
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

  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
  }
  // Everything else (analytics pixels, etc.) goes straight to the network.
});
