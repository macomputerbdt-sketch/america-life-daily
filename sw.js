// America Life Daily service worker — fast local cache (2026-12-20)
// Strategy: pages = cache instantly + refresh in background (stale-while-
// revalidate) so the phone shows saved data with no buffering, while new
// community news still arrives live from Supabase on every visit.
// Images/CSS/JS = cache-first + background refresh. Admin/submit = fresh.
var VERSION = 'ald-v90';
var PAGES = VERSION + '-pages';
var STATIC = VERSION + '-static';
var SHELL = ['/', '/offline.html', '/manifest.webmanifest',
  '/assets/style.css', '/assets/style.css?v=20261220-contactphoto1', '/favicon.svg', '/assets/ald-logo.svg',
  '/assets/icon-192.svg', '/assets/icon-512.svg',
  '/categories/money-benefits.html', '/categories/jobs-immigration.html',
  '/categories/weather-health.html', '/categories/consumer-alerts.html',
  '/categories/top-headlines.html', '/categories/world.html',
  '/community.html', '/all-news.html', '/search.html', '/submit.html', '/support.html', '/about.html'];
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(STATIC).then(function(c) {
    return Promise.all(SHELL.map(function(u) {
      return c.add(u).catch(function() {});
    }));
  }).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.map(function(k) {
      return (k === STATIC) ? null : caches.delete(k); // drop old pages so fixes show at once
    }));
  }).then(function() { return self.clients.claim(); }));
});
function put(cacheName, req, res) {
  if (res && res.status === 200) {
    var copy = res.clone();
    caches.open(cacheName).then(function(c) { c.put(req, copy); });
  }
  return res;
}
self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase/Google: live
  var path = url.pathname;
  if (req.mode === 'navigate') {
    // Admin must always be fresh; everything else instant from phone.
    if (/\/admin\.html$/.test(path)) {
      e.respondWith(fetch(req.url, {cache: 'no-store', credentials: 'same-origin'})
        .catch(function() { return caches.match('/offline.html'); }));
      return;
    }
    if (path === '/' || path === '/index.html') {
      // Home instant like All News (Tanvir 2026-12-20): cached page opens
      // at once (logo/name/Home click), fresh copy refreshes in background;
      // community news itself still loads live from Supabase on the page.
      e.respondWith(caches.match('/index.html').then(function(hit) {
        return hit || caches.match('/');
      }).then(function(hit) {
        var net = fetch('/index.html', {credentials: 'same-origin'}).then(function(res) {
          return put(PAGES, '/index.html', res);
        }).catch(function() { return null; });
        if (hit) return hit;
        return net.then(function(res) {
          return res || caches.match('/offline.html');
        });
      }));
      return;
    }
    e.respondWith(caches.match(req, {ignoreSearch: path === '/community.html'}).then(function(hit) {
      var net = fetch(req.url, {credentials: 'same-origin'}).then(function(res) {
        return put(PAGES, req, res);
      }).catch(function() { return hit || caches.match('/offline.html'); });
      if (hit) { e.waitUntil(net.catch(function() {})); return hit; }
      // First visit: wait for network, but fall back to cache if slow.
      return Promise.race([net, new Promise(function(resolve) {
        setTimeout(function() { resolve(hit || net); }, 2500);
      })]);
    }));
    return;
  }
  var isStatic = /\.(css|js|svg|png|jpg|jpeg|webp|gif|ico|woff2?|webmanifest)$/.test(path);
  if (isStatic) {
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(hit) {
      var net = fetch(req).then(function(res) { return put(STATIC, req, res); })
        .catch(function() { return hit; });
      if (hit) { e.waitUntil(net.catch(function() {})); return hit; }
      return net;
    }));
    return;
  }
  e.respondWith(fetch(req).catch(function() { return caches.match(req); }));
});
