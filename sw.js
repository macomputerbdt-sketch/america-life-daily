// America Life Daily service worker (2026-12-19)
var CACHE = 'ald-v19';
var SHELL = ['/', '/index.html', '/offline.html', '/manifest.webmanifest',
  '/assets/style.css', '/favicon.svg', '/assets/ald-logo.svg',
  '/assets/icon-192.svg', '/assets/icon-512.svg'];
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) {
    return Promise.all(SHELL.map(function(u) {
      return c.add(u).catch(function() {});
    }));
  }).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.map(function(k) {
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req.url, {cache: 'no-store', credentials: 'same-origin'}).then(function(res) {
      var copy = res.clone();
      caches.open(CACHE).then(function(c) { c.put(req, copy); });
      return res;
    }).catch(function() {
      return caches.match(req).then(function(hit) {
        return hit || caches.match('/offline.html');
      });
    }));
    return;
  }
  var freshFirst = /\.(css|js)$/.test(url.pathname);
  e.respondWith(caches.match(req).then(function(hit) {
    var net = fetch(req, freshFirst ? {cache: 'no-store'} : undefined).then(function(res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function(c) { c.put(req, copy); });
      }
      return res;
    }).catch(function() { return hit; });
    return freshFirst ? net.catch(function() { return hit; }) : (hit || net);
  }));
});
