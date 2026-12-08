/* Flute service worker — offline-first app shell + images.
   Scope is /flute/ (registered from /flute/sw.js). Takes over immediately
   so an older Flute SW (flute-v1) cannot keep serving a stale index.html.

   v1.9.29 (item 8): full offline. The old SW only cached index.html —
   the JS/CSS bundle was never stored, so opening offline showed a
   blank page. Now the first online load stores the whole UI plus
   every cover already seen, and the app opens offline with its UI
   and pictures intact. Library, Liked Songs, playlists, Downloads
   and the queue already live in localStorage, so they work offline
   too. Limits: search and streaming still need the network, and
   only songs already downloaded play offline — the SW never caches
   search/stream APIs, so it can never serve stale results. */
const CACHE_NAME = 'flute-msc-v2';
const SHELL_URLS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const sameOrigin = url.origin === self.location.origin;
  const isImage =
    e.request.destination === 'image' ||
    /\.(png|jpe?g|webp|avif|gif|svg|ico)$/i.test(url.pathname);

  // Navigations: network first so a new deploy shows up, cache as fallback.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Images (any origin — covers come from iTunes / YouTube): cache
  // first, so artwork already seen on screen shows offline. <img>
  // fetches are opaque (no CORS), and opaque responses are
  // cacheable — a failed fetch falls back to the stored copy.
  if (isImage) {
    e.respondWith(
      caches.match(e.request).then((hit) => {
        const network = fetch(e.request).then((res) => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit);
        return hit || network;
      })
    );
    return;
  }

  if (!sameOrigin) return; // search / stream APIs: network only, never cached.

  // version.json must stay fresh or the in-app updater misses new
  // releases — network first, cache only as an offline fallback.
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sw.js')) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  // Same-origin static assets (hashed JS/CSS/fonts): cache first with
  // runtime fill. Filenames are content-hashed, so a new deploy
  // means new URLs — cache-first can never serve a stale bundle.
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request)))
  );
});
