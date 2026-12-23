/* Dino Aventura y Refugio Jurásico - Service Worker
   Subí la versión (v15 -> v16) cada vez que cambies cualquier archivo
   para que los juegos se refresquen en los aparatos ya instalados. */
const CACHE = 'dino-aventura-v16';

const ASSETS = [
  './', './index.html', './tv.html', './manifest.json',
  './pixel.html', './pixel-tv.html', './manifest-pixel.json',
  './refugio.html', './refugio-tv.html', './manifest-refugio.json',
  './icon-192.png', './icon-512.png'
];

self.addEventListener('install', (e) => {
  // si falta algún archivo, el resto se guarda igual
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((a) => c.add(new Request(a, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf('dino-aventura-') === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(e.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    })
  );
});
