// ProSoft ERP Mobile App Service Worker (v4.5.85 — Network-First with Offline Cache)
const CACHE_NAME = 'prosoft-pwa-v4585';
const STATIC_ASSETS = [
  './',
  './index.html',
  './store.html',
  './manifest.json',
  './manifest_store.json',
  './logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // لا تخزن طلبات Firebase API في الكاش
  if (url.hostname.includes('firebaseio.com') || url.hostname.includes('googleapis.com')) {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // Network-First للملفات الثابتة مع حفظ نسخة في الكاش للعمل أوفلاين
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
