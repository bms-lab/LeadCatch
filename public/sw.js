/* LeadCatch service worker — lets the app open offline once it has been visited.
 * Strategy: network first (users always get the newest version when online),
 * falling back to the last cached copy when the connection is gone.
 * User data is NOT handled here: it lives in the browser's localStorage. */
const CACHE = 'leadcatch-v2-revenue';
const SHELL = ['/', '/favicon.svg', '/logo-icon.svg', '/manifest.webmanifest', '/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('leadcatch-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return; // fonts etc. use the normal browser cache

  event.respondWith(
    fetch(request, request.mode === 'navigate' ? {cache:'no-store'} : {})
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((hit) => {
          if (hit) return hit;
          if (request.mode === 'navigate') return caches.match('/');
          return Response.error();
        })
      )
  );
});
