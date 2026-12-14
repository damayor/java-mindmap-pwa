// Sube la versión al cambiar cualquier archivo para refrescar el caché
const VERSION = 'java-senior-v3';
const FILES = ['./', 'index.html', 'data.js', 'concepts-1.js', 'concepts-2.js', 'concepts-3.js', 'concepts-4.js', 'data-en.js', 'concepts-en-1.js', 'concepts-en-2.js', 'concepts-en-3.js', 'concepts-en-4.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('index.html'))));
});
