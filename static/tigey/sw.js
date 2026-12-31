/* Tigey Meeowy — Relative-Scope Offline Service Worker
 * Legacy Safari (iOS 11.3+) compatible ES5 Promise syntax (no async/await, ?., ??).
 */
var CACHE_NAME = 'tigey-v3';
var PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './maze-engine.js',
  './audio.js',
  './storage.js',
  './art.js',
  './confetti.js',
  './app.js',
  './icon-180.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME && key.indexOf('tigey-') === 0) {
            return caches.delete(key);
          }
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (!req || req.method !== 'GET') {
    return;
  }
  if (req.url && self.location && req.url.indexOf(self.location.origin) !== 0) {
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        return cached;
      }
      return fetch(req).then(function (networkRes) {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          var clone = networkRes.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, clone);
          }).catch(function () {});
        }
        return networkRes;
      }).catch(function () {
        if (req.mode === 'navigate') {
          return caches.match('./index.html').then(function (fallback) {
            return fallback || new Response('Offline', { status: 503, statusText: 'Offline' });
          });
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
