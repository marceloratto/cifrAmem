/* O app de cerâmica mudou para https://ratto.app.br. Este arquivo só limpa o que ficou guardado no celular e se desliga.
   O número abaixo faz a bolinha de versão do app antigo, se ainda estiver aberto, avisar que há novidade: lulux-v99 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('lulux-') === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.registration.unregister(); }));
});
