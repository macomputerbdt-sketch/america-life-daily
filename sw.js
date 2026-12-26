// America Life Daily service worker — fast local cache (2026-12-20)
// Strategy: pages = cache instantly + refresh in background (stale-while-
// revalidate) so the phone shows saved data with no buffering, while new
// community news still arrives live from Supabase on every visit.
// Images/CSS/JS = cache-first + background refresh. Admin/submit = fresh.
var VERSION = 'ald-v309'; // Version 81: Google translate button spins, never disappears // Stories Version 2 live: entry choice
var PAGES = VERSION + '-pages';
var STATIC = VERSION + '-static';
var DATA = 'ald-data-v1'; // latest news list: survives updates
var IMAGES = 'ald-images-v1'; // latest news photos: survives updates
var MAX_NEWS = 30; // light: ~30 photos x ~60KB, phone never fills
var SHELL = ['/', '/offline.html', '/manifest.webmanifest',
  '/assets/style.css', '/assets/style.css?v=20261224-scroll37', '/assets/ald-translate.js?v=40.4', '/assets/ald-translate-lang.js?v=40.4', '/assets/ald-translate-community.js?v=40.4', '/assets/community.js?v=404', '/stories/ald-stories-translate.js?v=9.56', '/stories/ald-stories-lang-sync.js?v=9.56', '/assets/lang.js?v=404', '/favicon.svg', '/assets/ald-logo.svg',
  '/assets/icon-192.svg', '/assets/icon-512.svg',
  '/categories/money-benefits.html', '/categories/jobs-immigration.html',
  '/categories/weather-health.html', '/categories/consumer-alerts.html',
  '/categories/top-headlines.html', '/categories/world.html',
  '/community.html', '/all-news.html', '/search.html', '/submit.html', '/support.html', '/about.html',
  '/share/latest.json', '/feed.xml', '/bn/', '/hi/', '/ar/'];
function trimCache(name, max) {
  return caches.open(name).then(function(c) {
    return c.keys().then(function(keys) {
      var extra = keys.slice(0, Math.max(0, keys.length - max));
      return Promise.all(extra.map(function(k) { return c.delete(k); }));
    });
  }).catch(function() {});
}
function warmLatest() {
  // Download light latest news to the phone: list + first 30 story
  // pages + their ~60KB photos, so the site opens fast/offline like
  // localhost after the first visit. No huge archive is downloaded.
  return fetch('/share/latest.json', {cache: 'no-store'}).then(function(res) {
    if (!res.ok) return null;
    var copy = res.clone();
    return caches.open(DATA).then(function(c) { return c.put('/share/latest.json', copy); })
      .then(function() { return res.json(); });
  }).then(function(d) {
    var posts = ((d && d.posts) || []).slice(0, MAX_NEWS);
    return Promise.all(posts.map(function(p) {
      var jobs = [];
      if (p && p.id) jobs.push(caches.open(PAGES).then(function(c) {
        return c.add('/share/' + encodeURIComponent(p.id) + '.html').catch(function() {});
      }));
      if (p && p.photo) jobs.push(caches.open(IMAGES).then(function(c) {
        return c.add('/' + String(p.photo).replace(/^\//, '')).catch(function() {});
      }));
      return Promise.all(jobs);
    }));
  }).then(function() {
    return Promise.all([trimCache(IMAGES, 60), trimCache(PAGES, 80)]);
  }).catch(function() {});
}
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(STATIC).then(function(c) {
    return Promise.all(SHELL.map(function(u) {
      return c.add(new Request(u,{cache:'reload'})).catch(function() {});
    }));
  }).then(warmLatest).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    var prevPages = keys.filter(function(k) { return /-pages$/.test(k) && k !== PAGES; }).pop();
    var prevStatic = keys.filter(function(k) { return /-static$/.test(k) && k !== STATIC; }).pop();
    return Promise.all(keys.map(function(k) {
      return (k === STATIC || k === PAGES || k === DATA || k === IMAGES ||
        k === prevPages || k === prevStatic) ? null : caches.delete(k);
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
var PNG_ICONS = {"/assets/icon-192.png": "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", "/assets/icon-512.png": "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", "/assets/icon-maskable.png": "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"};
function pngResponse(b64) {
  var bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Response(bytes, {headers: {'Content-Type': 'image/png',
    'Cache-Control': 'public, max-age=31536000, immutable'}});
}
self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase/Google: live
  var path = url.pathname;
  if (PNG_ICONS[path]) { e.respondWith(pngResponse(PNG_ICONS[path])); return; }
  if (req.mode === 'navigate') {
    // Admin must always be fresh; everything else instant from phone.
    if (path.indexOf('/preview/') === 0 || /\/admin\.html$/.test(path)) {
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
    if (path === '/community.html') {
      // Opened story must always get fresh HTML (date fixes etc.);
      // cached copy only if network is slow/down.
      e.respondWith(fetch(req.url, {cache: 'no-store', credentials: 'same-origin'})
        .then(function(res) { return put(PAGES, req, res); })
        .catch(function() { return caches.match(req, {ignoreSearch: true}); }));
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
  if (path === '/share/latest.json' || /^\/share\/archive-\d{4}-\d{2}\.json$/.test(path) || path === '/feed.xml') {
    // News list from phone instantly, fresh copy downloads in background.
    e.respondWith(caches.open(DATA).then(function(c) {
      return c.match(path).then(function(hit) {
        var net = fetch(req.url, {cache: 'no-store', credentials: 'same-origin'}).then(function(res) {
          if (res && res.status === 200) c.put(path, res.clone());
          return res;
        }).catch(function() { return hit; });
        if (hit) { e.waitUntil(net.then(function() {
          if (path === '/share/latest.json') return warmLatest();
        }).catch(function() {})); return hit; }
        return net;
      });
    }));
    return;
  }
  if (/^\/assets\/share\//.test(path) || req.destination === 'image') {
    e.respondWith(caches.open(IMAGES).then(function(c) {
      return c.match(req, {ignoreSearch: true}).then(function(hit) {
        var net = fetch(req).then(function(res) {
          if (res && res.status === 200) { c.put(req, res.clone()); trimCache(IMAGES, 60); }
          return res;
        }).catch(function() { return hit; });
        if (hit) { e.waitUntil(net.catch(function() {})); return hit; }
        return net;
      });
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

/* Version 13: phone notifications for readers who gave permission. */
self.addEventListener('push', function(e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {
    try { d = {title: 'America Life Daily', body: e.data.text()}; } catch (e2) {}
  }
  e.waitUntil(self.registration.showNotification(d.title || 'America Life Daily', {
    body: d.body || 'New news on America Life Daily',
    icon: '/assets/icon-192.svg', badge: '/assets/icon-192.svg',
    data: {url: d.url || '/'}
  }));
});
self.addEventListener('notificationclick', function(e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.location.origin) === 0 && 'focus' in list[i]) {
        list[i].navigate(url); return list[i].focus();
      }
    }
    return clients.openWindow(url);
  }));
});
