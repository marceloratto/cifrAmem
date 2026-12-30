/* Agenda Pastoral (cifrAmem): funciona sem internet depois da primeira visita */
var CACHE = 'agenda-pastoral-v225';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'rezando.png', 'pix-inapaf.png', 'firebase-config.js', 'manual.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('agenda-pastoral-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Rede primeiro (para receber atualizações); sem internet, usa a cópia guardada.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  var pagina = u.origin + u.pathname;
  // Aberta pela lista "Compartilhar" do celular, a agenda recebe o conteúdo no endereço (?comp_…). A página é buscada sem ele:
  // o que a pessoa compartilhou não sai do aparelho antes de ela tocar em Publicar.
  var comp = e.request.mode === 'navigate' && /[?&]comp_[txu]=/.test(u.search);
  e.respondWith(fetch(comp ? pagina : e.request, { cache: 'no-cache' }).then(function (res) {
    // guarda sem o "?…": uma cópia só por página, sempre a mais nova
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(pagina, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
  }));
});
// Alertas: mensagens enviadas pelo servidor (lembretes) e clique no alerta
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { notification: { title: 'Agenda Pastoral', body: e.data ? e.data.text() : '' } }; }
  var n = d.notification || d.data || d;
  e.waitUntil(self.registration.showNotification(n.title || 'Agenda Pastoral', { body: n.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: n.tag || undefined, data: { url: (d.data && d.data.url) || n.url || './' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
