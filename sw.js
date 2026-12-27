var C = 'hagar-v6';
var CORE = ['./', './index.html', './app.css?v=6', './app.js?v=6', './data.js?v=6', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(CORE); }).catch(function () {}));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (k !== C) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (hit) {
      if (hit) {
        fetch(r).then(function (res) { if (res && res.status === 200) c.put(r, res.clone()); }).catch(function () {});
        return hit;
      }
      return fetch(r).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') c.put(r, res.clone());
        return res;
      });
    });
  }));
});
