// Bei jeder Änderung an der App VERSION hochzählen, sonst bleibt am Handy die alte Fassung im Speicher.
const VERSION = 'satzbuch-v30';
// Bibliothek und Modell für den Technik-Check (19 MB): erst beim ersten Check laden und über Updates hinweg behalten.
// Wird eine Datei in vendor/pose getauscht, hier hochzählen.
const POSE = 'satzbuch-pose-1';
const FILES = ['./', 'index.html', 'plan.js', 'extras.js', 'varianten.js', 'katalog.js', 'wochenplan.js', 'videos.js', 'bewegungen.js', 'effekte.js', 'start.js', 'start.css', 'ki/merkmale.js', 'ki/regeln.js', 'ki/gerichte.js', 'ki/essen.js', 'ki/tipps.js', 'ki/ki.js', 'ki/technik.js', 'ki/lebensmittel.js', 'ki/wissen.js', 'ki/versteher.js', 'ki/frag.js', 'coach.js', 'pose.js', 'ki/modell.bin', 'datenschutz.html', 'figur3d.js', 'vendor/three.module.min.js',
  'fonts/InstrumentSerif-Regular.woff2', 'fonts/InstrumentSerif-Italic.woff2', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'welle.mp4', 'bg-plan.jpg', 'bg-list.jpg', 'bg-stats.jpg', 'bg-plan.mp4', 'bg-list.mp4', 'bg-stats.mp4',
  'ton/ansage-1.mp3', 'ton/ansage-2.mp3', 'ton/ansage-3.mp3', 'ton/ansage-ende.mp3', 'ton/ansage-los1.mp3', 'ton/ansage-los2.mp3', 'ton/ansage-los3.mp3', 'ton/ansage-los4.mp3', 'ton/ansage-los5.mp3', 'ton/ansage-los6.mp3', 'ton/ansage-rekord.mp3', 'ton/ansage-start.mp3', 'ton/ansage-stufe.mp3',
  'ton/auf.mp3', 'ton/ende.mp3', 'ton/pause.mp3', 'ton/rad.mp3', 'ton/rekord.mp3', 'ton/satz.mp3', 'ton/start.mp3', 'ton/stufe.mp3', 'ton/tipp.mp3', 'ton/weg.mp3', 'ton/weiter.mp3', 'ton/zahl.mp3', 'ton/zu.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache:'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== POSE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Netz zuerst, damit Updates sofort ankommen; offline aus dem Speicher.
// „no-cache“ fragt immer beim Server nach: GitHub erlaubt sonst 10 Minuten alte Dateien, und alt und neu würden sich mischen.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/\/vendor\/pose\//.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.open(POSE).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  // Glutwelle, Hintergründe und Töne ändern sich nie innerhalb einer Fassung: aus dem Speicher, spart mobile Daten.
  if (/\/(welle|bg-\w+|ton\/[\w-]+)\.(mp4|jpg|mp3)$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith(
    fetch(new URL(e.request.url).origin === location.origin ? new Request(e.request.url, { cache:'no-cache' }) : e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
