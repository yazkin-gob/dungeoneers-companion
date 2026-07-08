/* Dungeoneers Companion — offline service worker.
   Network-first with cache fallback: you always get the latest files while
   online, and the whole app keeps working with no connection at all. */
const CACHE = 'dungeoneers-v2';
const ASSETS = [
  './',
  'index.html',
  'app.js',
  'bestiary-data.js',
  'skills-data.js',
  'ancestry-background-data.js',
  'manifest.webmanifest',
  'icon.svg',
  'logo.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      // Cache successful responses (opaque ones too, so Google Fonts work offline)
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true }).then(hit =>
        hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())
      )
    )
  );
});
