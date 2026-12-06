/* MASTSKILLY office - service worker
   Purpose: installability only. It NEVER serves a cached document or asset.
   Every request goes to the network, bypassing the HTTP cache. */
var VERSION = '2026-12-06-4';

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
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' }).catch(function () {
      return fetch(e.request, { cache: 'reload' });
    })
  );
});
