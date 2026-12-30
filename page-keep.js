var NAME = 'cw-page', PIECE = /\/page\/[0-9a-f]{16}\.js$/;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || !PIECE.test(new URL(e.request.url).pathname)) return;
  e.respondWith(caches.open(NAME).then(function (c) { return c.match(e.request.url); }).catch(function () { return null; }).then(function (had) { return had || fetch(e.request); }));
});
self.addEventListener('message', function (e) {
  var want = (Array.isArray(e.data) ? e.data : []).filter(function (u) { return typeof u === 'string' && PIECE.test(new URL(u).pathname); }); if (!want.length) return;
  e.waitUntil(caches.open(NAME).then(function (c) {
    return Promise.all(want.map(function (u) { return c.match(u).then(function (had) { return had || fetch(u).then(function (r) { if (r.ok && r.status === 200) return c.put(u, r); }); }); }))
      .then(function () { return c.keys(); }).then(function (all) { return Promise.all(all.map(function (q) { return want.indexOf(q.url) < 0 ? c.delete(q) : null; })); });
  }).catch(function () { /* no room: the line does it */ }));
});
