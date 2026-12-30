// Bei jeder Änderung an der App VERSION hochzählen, sonst bleibt am Handy die alte Fassung im Speicher.
const VERSION = 'satzbuch-v18';
const FILES = ['./', 'index.html', 'plan.js', 'extras.js', 'varianten.js', 'katalog.js', 'wochenplan.js', 'videos.js', 'bewegungen.js', 'figur3d.js', 'vendor/three.module.min.js',
  'fonts/InstrumentSerif-Regular.woff2', 'fonts/InstrumentSerif-Italic.woff2', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'welle.mp4', 'bg-plan.jpg', 'bg-list.jpg', 'bg-stats.jpg', 'bg-plan.mp4', 'bg-list.mp4', 'bg-stats.mp4'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Netz zuerst, damit Updates sofort ankommen; offline aus dem Speicher.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Glutwelle und Hintergründe ändern sich nie innerhalb einer Fassung: aus dem Speicher, spart mobile Daten.
  if (/\/(welle|bg-\w+)\.(mp4|jpg)$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
