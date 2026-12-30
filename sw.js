// Bei jeder Änderung an der App VERSION hochzählen, sonst bleibt am Handy die alte Fassung im Speicher.
const VERSION = 'satzbuch-v16';
const FILES = ['./', 'index.html', 'plan.js', 'extras.js', 'varianten.js', 'katalog.js', 'wochenplan.js', 'videos.js', 'bewegungen.js', 'figur3d.js', 'vendor/three.module.min.js',
  'fonts/InstrumentSerif-Regular.woff2', 'fonts/InstrumentSerif-Italic.woff2', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Netz zuerst, damit Updates sofort ankommen; offline aus dem Speicher.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
