/* Lulux (e os outros ateliês do mesmo programa): abre a tela mesmo sem internet depois da primeira visita */
var CACHE = 'lulux-v16';
var FILES = ['./', 'index.html', 'ateliers.js', 'manifest.webmanifest', 'lulux.webp', 'lulux-escrita.png', 'vaso.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-48.png',
  'ateliers/juliana/logo.webp', 'ateliers/juliana/logo-mini.png', 'ateliers/juliana/favicon-48.png', 'ateliers/juliana/icon-192.png', 'ateliers/juliana/apple-touch-icon.png', 'ateliers/juliana/manifest.webmanifest'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('lulux-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Rede primeiro (para receber atualizações); sem internet, usa a cópia guardada. Só arquivos do próprio Lulux.
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
    return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('index.html'); }); }));
});
