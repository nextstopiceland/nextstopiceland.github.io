const CACHE_NAME = 'iceland-travel-offline-v7';
const OFFLINE_URLS = [
  './',
  './index.html',
  './expeditions.html',
  './aurora.html',
  './glacier.html',
  './glaciers-spas.html',
  './self-drive.html',
  './dining.html',
  './manifest.json',
  './data/articles.json',
  './data/expeditions.json',
  './data/aurora.json',
  './data/glacier.json',
  './data/self-drive.json',
  './data/dining.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        if (event.request.headers.get('accept')?.includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
