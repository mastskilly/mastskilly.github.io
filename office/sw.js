/* MASTSKILLY office - service worker
   Rule: a new build is always preferred over a cached one. */
var VERSION = '2026-12-06-3';
var CACHE = 'mastskilly-office-' + VERSION;
var SHELL = ['/office/manifest.webmanifest', '/office/icon-192.png', '/office/icon-512.png'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* job data: network first so the 45s polling stays live, last copy if the network is gone */
  if (url.pathname.slice(-10) === '/jobs.json') {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return r;
    }).catch(function () { return caches.match(req); }));
    return;
  }

  /* the page: ask the network first and bypass every HTTP cache, fall back to the last good copy */
  if (req.mode === 'navigate') {
    var fresh = new Request(url.pathname + '?sw=' + Date.now(), { cache: 'reload', credentials: 'same-origin' });
    e.respondWith(fetch(fresh).then(function (r) {
      if (r && r.ok) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put('/office/', copy); });
      }
      return r;
    }).catch(function () {
      return caches.match('/office/').then(function (hit) {
        return hit || caches.match('/office/index.html');
      });
    }));
    return;
  }

  e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
