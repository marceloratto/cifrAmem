// Partenza — funciona sem internet depois da primeira abertura
const V = 'partenza-v3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'zxing_reader.wasm', 'pdf.worker.min.mjs', 'tess/tesseract.min.js', 'tess/worker.min.js', 'tess/por.traineddata.txt'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('partenza-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.includes('aerodatabox') || u.hostname.includes('api.market')) return; // status sempre ao vivo
  if (u.hostname === 'cdn.jsdelivr.net') { // bibliotecas: cache primeiro
    e.respondWith(caches.open(V).then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; })));
    return;
  }
  if (u.origin === location.origin) { // app: rede primeiro, cache se offline
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  }
});
