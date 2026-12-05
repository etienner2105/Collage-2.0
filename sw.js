// Garde l'application disponible sans réseau. Les pages se mettent à jour au rechargement suivant.
var CACHE = 'dl2027-v5';
var TILES = 'dl2027-tiles';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'config.js', 'documentation.js', 'actualites.json', 'archives.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== TILES; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'DL 2027', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'DL 2027', { body: d.body || '', tag: d.tag || 'dl2027', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.openWindow(url));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // Les appels à la base de données ne passent jamais par le cache : les données doivent rester à jour.
  var u = new URL(e.request.url);
  // Fonds de carte : gardés pour les zones déjà consultées, afin que la carte reste utilisable hors connexion.
  if (/(^|\.)tile\.openstreetmap\.org$/.test(u.hostname)) {
    e.respondWith(caches.open(TILES).then(function (c) {
      return c.match(e.request).then(function (hit) {
        var net = fetch(e.request).then(function (r) {
          if (r && (r.ok || r.type === 'opaque')) { c.put(e.request, r.clone()); c.keys().then(function (ks) { if (ks.length > 800) ks.slice(0, ks.length - 800).forEach(function (k) { c.delete(k); }); }); }
          return r;
        }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if (u.origin !== location.origin && !/(^|\.)(jsdelivr\.net|unpkg\.com|googleapis\.com|gstatic\.com)$/.test(u.hostname)) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (r) {
        if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
