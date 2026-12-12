const GHPATH = '';
const APP_PREFIX = 'skormj_';
const VERSION = 'version_089';
const CACHE_NAME = APP_PREFIX + VERSION;

const SVG_MASTER = 'https://raw.githubusercontent.com/budijoe13/skor-mahjong/main';

// Aset wajib agar PWA dapat diinstal
const CORE_URLS = [
  `${GHPATH}/`,
  `${GHPATH}/index.html`,
  `${GHPATH}/manifest.webmanifest`,
  `${GHPATH}/icon-192.png`,
  `${GHPATH}/icon-512.png`
];

// Aset pendukung (jika salah satu gagal/404, SW tetap berhasil terpasang)
const OPTIONAL_URLS = [
  `${GHPATH}/apple-touch-icon.png`,
  `${GHPATH}/icon-192-rules.png`,
  `${GHPATH}/icon-512-rules.png`,
  `${GHPATH}/apple-touch-icon-rules.png`,
  `${GHPATH}/table.svg`,
  `${GHPATH}/sounds/shuffle_the_mahjong_tiles.mp3`,
  `${GHPATH}/sounds/mahjong_tile_3.mp3`,
  `${SVG_MASTER}/budijoe-pixel.svg`,
  `${SVG_MASTER}/svg/01-white-dragon.svg`,
  `${SVG_MASTER}/svg/02-green-dragon.svg`,
  `${SVG_MASTER}/svg/03-red-dragon.svg`,
  `${SVG_MASTER}/svg/04-east-wind.svg`,
  `${SVG_MASTER}/svg/05-south-wind.svg`,
  `${SVG_MASTER}/svg/06-west-wind.svg`,
  `${SVG_MASTER}/svg/07-north-wind.svg`,
  `${SVG_MASTER}/svg/08-characters-1.svg`,
  `${SVG_MASTER}/svg/09-characters-2.svg`,
  `${SVG_MASTER}/svg/10-characters-3.svg`,
  `${SVG_MASTER}/svg/11-characters-4.svg`,
  `${SVG_MASTER}/svg/12-characters-5.svg`,
  `${SVG_MASTER}/svg/13-characters-6.svg`,
  `${SVG_MASTER}/svg/14-characters-7.svg`,
  `${SVG_MASTER}/svg/15-characters-8.svg`,
  `${SVG_MASTER}/svg/16-characters-9.svg`,
  `${SVG_MASTER}/svg/17-circles-1-variant-4.svg`,
  `${SVG_MASTER}/svg/18-circles-2.svg`,
  `${SVG_MASTER}/svg/19-circles-3.svg`,
  `${SVG_MASTER}/svg/20-circles-4.svg`,
  `${SVG_MASTER}/svg/21-circles-5.svg`,
  `${SVG_MASTER}/svg/22-circles-6.svg`,
  `${SVG_MASTER}/svg/23-circles-7.svg`,
  `${SVG_MASTER}/svg/24-circles-8.svg`,
  `${SVG_MASTER}/svg/25-circles-9.svg`,
  `${SVG_MASTER}/svg/26-bamboos-1.svg`,
  `${SVG_MASTER}/svg/27-bamboos-2.svg`,
  `${SVG_MASTER}/svg/28-bamboos-3.svg`,
  `${SVG_MASTER}/svg/29-bamboos-4.svg`,
  `${SVG_MASTER}/svg/30-bamboos-5.svg`,
  `${SVG_MASTER}/svg/31-bamboos-6.svg`,
  `${SVG_MASTER}/svg/32-bamboos-7.svg`,
  `${SVG_MASTER}/svg/33-bamboos-8.svg`,
  `${SVG_MASTER}/svg/34-bamboos-9.svg`,
  `${SVG_MASTER}/svg/35-spring.svg`,
  `${SVG_MASTER}/svg/36-summer.svg`,
  `${SVG_MASTER}/svg/37-autumn.svg`,
  `${SVG_MASTER}/svg/38-winter.svg`,
  `${SVG_MASTER}/svg/39-plum.svg`,
  `${SVG_MASTER}/svg/40-orchid.svg`,
  `${SVG_MASTER}/svg/41-chrysanthemum.svg`,
  `${SVG_MASTER}/svg/42-bamboo.svg`,
  `${SVG_MASTER}/svg/44-joker-clown.svg`
];

// 1. Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_URLS);
      await Promise.allSettled(
        OPTIONAL_URLS.map((url) =>
          fetch(url).then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              return cache.put(url, res);
            }
          }).catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// 2. Activate & hapus cache versi lama
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key.startsWith(APP_PREFIX) && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Fetch Strategy
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(`${GHPATH}/index.html`))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request).then((networkResponse) => {
        const isAllowedOrigin =
          event.request.url.startsWith(self.location.origin) ||
          event.request.url.startsWith('https://raw.githubusercontent.com/') ||
          event.request.url.startsWith('https://cdn.tailwindcss.com') ||
          event.request.url.startsWith('https://cdnjs.cloudflare.com') ||
          event.request.url.startsWith('https://fonts.googleapis.com') ||
          event.request.url.startsWith('https://fonts.gstatic.com');

        if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque') && isAllowedOrigin) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      }).catch(() => {});
    })
  );
});
