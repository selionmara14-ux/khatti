'use strict';

/* خَطّي — كاش كامل عشان التطبيق يفتح من غير إنترنت */

const CACHE = 'khatti-v6';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=4',
  './app.js?v=4',
  './relax.js?v=2',
  './extras.js?v=2',
  './data/media.json',
  './manifest.webmanifest',
  './offline.html',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// وضع اختبار: لما الصفحة تبعتله cache-only، الخدمة دي بترد من الكاش بس ولو مش لاقية ترد بصفحة الأوفلاين
let cacheOnly = false;
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'cache-only') cacheOnly = !!event.data.value;
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  if (cacheOnly) {
    event.respondWith(
      caches.match(request).then((hit) => hit || caches.match('./offline.html'))
    );
    return;
  }

  // التنقل بين الصفحات: من الكاش الأول، وبعدين الشبكة، وبعدين صفحة الأوفلاين
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((hit) => hit || fetch(request).catch(() => caches.match('./offline.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() => caches.match('./offline.html'));
    })
  );
});
