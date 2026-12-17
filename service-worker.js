const CACHE_NAME = 'cyber-classica-v50';
const urlsToCache = [
  './',
  './index.html',
  './css/style.css',
  './js/game.js',
  './js/entities.js',
  './js/renderer.js',
  './js/audio.js',
  './js/map.js',
  './js/boss_intro.js',
  './js/boss_versus.js',
  './js/progression.js',
  './js/arcade_modes.js',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/icon-180x180.png',
  './assets/icon-192x192.png',
  './assets/icon-512x512.png',
  './assets/claudio_card_v2_sm.png',
  './assets/jessica_card_v2_sm.png',
  './assets/cyber-classica-home.jpg',
  './assets/arenas/manhattan_3d.jpg',
  './assets/arenas/volcano_3d.jpg',
  './assets/arenas/temple_3d.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Service Worker: Arquivos essenciais em cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Service Worker: Removendo cache antigo', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isStaticAsset = /\/assets\/|\.(png|jpg|jpeg|webp|svg|gif|ico)$/i.test(url.pathname);

  if (isStaticAsset) {
    // Cache-First respecting ?v= query strings so versioned assets bust cache cleanly!
    // Falls back to ignoreSearch only when offline.
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return response;
        }).catch(() => caches.match(req, { ignoreSearch: true }));
      })
    );
    return;
  }

  // Network-First for HTML/CSS/JS so game updates deploy immediately
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, responseToCache));
        }
        return response;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
