/* Lulux (e os outros ateliês do mesmo programa): abre a tela mesmo sem internet depois da primeira visita */
var CACHE = 'lulux-v42';
var FILES = ['./', 'index.html', 'ateliers.js?v=42', 'manifest.webmanifest', 'lulux.webp', 'lulux-escrita.png', 'vaso.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-48.png',
  'ateliers/juliana/logo.webp', 'ateliers/juliana/logo-mini.png', 'ateliers/juliana/favicon-48.png', 'ateliers/juliana/icon-192.png', 'ateliers/juliana/apple-touch-icon.png', 'ateliers/juliana/manifest.webmanifest'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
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
  // 'no-cache' pergunta sempre ao servidor: sem isso o celular reaproveita arquivo antigo por até 10 minutos
  e.respondWith((e.request.mode === 'navigate' ? fetch(e.request) : fetch(e.request, { cache: 'no-cache' })).then(function (r) {
    if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
    return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('index.html'); }); }));
});
