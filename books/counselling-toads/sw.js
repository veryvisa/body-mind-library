// Offline cache: pages network-first, assets cache-first. Cache name changes with every build. PDFs are not pre-cached.
const PFX = 'bml-counselling-toads-';
const CACHE = 'bml-counselling-toads-5aa9804da1';
const FILES = ["activity-01.html", "activity-02.html", "activity-03.html", "activity-04.html", "activity-05.html", "activity-06.html", "activity-07.html", "activity-08.html", "activity-09.html", "activity-10.html", "activity-11.html", "activity-12.html", "activity-13.html", "activity-14.html", "activity-15.html", "activity-16.html", "app.js", "cards.html", "downloads.html", "img/cat-listen.svg", "img/cat-read.svg", "img/cat-sign.svg", "img/cat-sleep.svg", "img/cat-think.svg", "index.html", "listen.html", "manifest.webmanifest", "map.html", "notes.html", "pace.html", "part-1.html", "part-2.html", "part-3.html", "part-4.html", "style.css", "../../vendor/mermaid-11.6.0.min.js", "your-turn.html"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith(PFX)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate' || req.destination === 'document') {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
  }
});
