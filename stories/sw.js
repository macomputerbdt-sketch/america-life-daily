/* Stories service worker — SEPARATE from the newspaper worker (/sw.js).
   Scope: /stories/ only, so Stories updates never touch News and a News
   update never delays Stories. Version 9.29 (2026-12-26): Tanvir's phone
   stayed on 9.13 after refresh because the root worker served Stories
   pages stale-while-revalidate (cached page first, fresh copy in the
   background). Here HTML is NETWORK-FIRST: a refresh always gets the
   newest Stories page immediately; the cached copy is only an offline
   fallback. New worker versions skipWaiting + clients.claim, so they
   take over in the background with no forced reload / scroll loss
   (see ald-stories-update.js, mirrored from the newspaper method). */
var VERSION = 'ald-stories-v9.91.29-rollback1';
var PAGES = VERSION + '-pages';
var STATIC = VERSION + '-static';
var IMAGES = 'ald-stories-images-v1'; // story photos survive updates
var SIGNED = 'ald-signed-in-v1'; // 9.91.2 Google sign-in flag: NEVER delete on update

/* 9.63 light offline cache: precache only core (~250KB: page, CSS, JS,
   data.js with all story text). Photos cache as reader views them
   (each <=100KB), never all at once — site stays light/fast. */
var VNUM = VERSION.replace('ald-stories-v','');
var CORE = ['/stories/',
  '/stories/stories.css?v='+VNUM, '/stories/stories.js?v='+VNUM,
  '/stories/data.js?v='+VNUM,
  '/stories/ald-stories-translate.css?v='+VNUM,
  '/stories/ald-stories-translate.js?v='+VNUM,
  '/stories/ald-stories-lang-sync.js?v='+VNUM,
  '/stories/ald-stories-update.js', '/stories/ald-stories-visitor.js',
  '/stories/ald-stories-bell-autohide.js', '/stories/manifest.webmanifest'];
self.addEventListener('install', function(e) {
  e.waitUntil(Promise.all([
    caches.open(PAGES).then(function(c) {
      return c.add(new Request('/stories/', {cache: 'no-store'})).catch(function() {});
    }),
    caches.open(STATIC).then(function(c) {
      return Promise.all(CORE.slice(1).map(function(u) {
        return c.add(new Request(u, {cache: 'no-store'})).catch(function() {});
      }));
    })
  ]).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.map(function(k) {
      var ours = k.indexOf('ald-stories-') === 0;
      return (ours && k !== PAGES && k !== STATIC && k !== IMAGES && k !== SIGNED)
        ? caches.delete(k) : null;
    }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('message', function(e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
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
  if (path.indexOf('/stories/') !== 0) return;
  var isPage = req.mode === 'navigate' || /\.html$/.test(path) ||
    path === '/stories/' || /\/stories\/[a-z-]+\/$/.test(path);
  if (isPage) {
    /* Network-first: refresh = newest version at once, never stale.
       Cache only when offline / network fails. */
    e.respondWith(fetch(req.url, {cache: 'no-store', credentials: 'same-origin'})
      .then(function(res) { return put(PAGES, req, res); })
      .catch(function() {
        return caches.match(req, {ignoreSearch: true}).then(function(hit) {
          return hit || caches.match('/stories/');
        });
      }));
    return;
  }
  if (req.destination === 'image' || /\.(svg|png|jpg|jpeg|webp|gif|ico)$/.test(path)) {
    e.respondWith(caches.open(IMAGES).then(function(c) {
      return c.match(req, {ignoreSearch: true}).then(function(hit) {
        var net = fetch(req).then(function(res) {
          if (res && res.status === 200) c.put(req, res.clone());
          return res;
        }).catch(function() { return hit; });
        if (hit) { e.waitUntil(net.catch(function() {})); return hit; }
        return net;
      });
    }));
    return;
  }
  if (/\.(css|js)$/.test(path)) {
    /* Versioned (?v=) assets: exact-URL cache-first + background refresh.
       A fresh index references the new ?v=, so new code loads at once. */
    e.respondWith(caches.match(req).then(function(hit) {
      var net = fetch(req).then(function(res) { return put(STATIC, req, res); })
        .catch(function() { return hit; });
      if (hit) { e.waitUntil(net.catch(function() {})); return hit; }
      return net;
    }));
    return;
  }
  e.respondWith(fetch(req).catch(function() { return caches.match(req); }));
});

/* Push: same behaviour as the newspaper worker, for any subscription
   created under this Stories registration. Existing subscriptions stay
   on the root registration and keep working there. */
self.addEventListener('push', function(e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {
    try { d = {title: 'America Life Daily', body: e.data.text()}; } catch (e2) {}
  }
  e.waitUntil(self.registration.showNotification(d.title || 'America Life Daily', {
    body: d.body || 'New stories on America Life Daily',
    icon: '/assets/icon-192.svg', badge: '/assets/icon-192.svg',
    data: {url: d.url || '/stories/'}
  }));
});
self.addEventListener('notificationclick', function(e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/stories/';
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(function(list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.location.origin) === 0 && 'focus' in list[i]) {
        list[i].navigate(url); return list[i].focus();
      }
    }
    return clients.openWindow(url);
  }));
});
