'use strict';

/* خَطّي — كاش كامل عشان التطبيق يفتح من غير إنترنت */

const CACHE = 'khatti-v20';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=5',
  './app.js?v=4',
  './relax.js?v=2',
  './extras.js?v=3',
  './voice.js?v=4',
  './letters.js?v=3',
  './numbers.js?v=5',
  './story.js?v=4',
  './charm.js?v=2',
  './gallery.js?v=2',
  './data/media.json',
  './manifest.webmanifest',
  './offline.html',
  './icon-192.png',
  './icon-512.png',
];

// الحلقات المرفوعة كملفات بتتخزن مع التطبيق عشان تشتغل أوفلاين
async function precacheEpisodes() {
  try {
    const res = await fetch('./data/media.json', { cache: 'no-store' });
    const data = await res.json();
    const cache = await caches.open(CACHE);
    for (const ep of data.episodes || []) {
      if (ep.type === 'file' && ep.url && !/^https?:/i.test(ep.url)) {
        try { await cache.add(new URL(ep.url, self.registration.scope).href); } catch (err) { /* مش موجود */ }
      }
    }
  } catch (err) {
    /* مفيش قائمة حلقات لسه */
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => caches.open(CACHE))
      .then((cache) => cache.add('./data/media.json'))
      .then(() => precacheEpisodes())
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

  // التنقل: من الكاش فورًا (فتح سريع)، والتحديث في الخلفية
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((hit) => {
        const net = fetch(request, { cache: 'no-store' })
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put('./index.html', copy)).catch(() => {});
            }
            return response;
          })
          .catch(() => null);
        if (hit) {
          net.catch(() => {});
          return hit;
        }
        return net.then((res) => res || caches.match('./offline.html'));
      })
    );
    return;
  }

  const sameOrigin = new URL(request.url).origin === self.location.origin;

  if (!sameOrigin) {
    event.respondWith(fetch(request).catch(() => caches.match('./offline.html')));
    return;
  }

  // ملفات التطبيق: من الكاش فورًا، والتحديث في الخلفية
  event.respondWith(
    caches.match(request).then((hit) => {
      const net = fetch(request, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => null);
      if (hit) {
        net.catch(() => {});
        return hit;
      }
      return net.then((res) => res || caches.match('./offline.html'));
    })
  );
});
