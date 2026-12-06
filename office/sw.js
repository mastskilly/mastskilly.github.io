/* MASTSKILLY office - service worker
   Purpose: installability only. It never serves a cached document or asset.
   Every request goes to the network. Navigations get a unique query so no CDN
   or browser cache can answer with an older build. */
var VERSION = '2026-12-06-5';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    var bust = url.pathname + (url.search ? url.search + '&' : '?') + 'fresh=' + Date.now();
    e.respondWith(fetch(new Request(bust, { cache: 'reload', credentials: 'same-origin' })));
    return;
  }

  e.respondWith(fetch(req, { cache: 'no-store' }));
});
