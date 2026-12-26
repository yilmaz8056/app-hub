/* ===================================================
   VetAssist Pro v3.0 – Offline PWA Service Worker
   =================================================== */

const CACHE_NAME = 'vetassist-pro-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './css/main.css',
  './css/components.css',
  './css/modules.css',
  './css/pro.css',
  './css/mobile.css',
  './js/data/medications.js',
  './js/data/diseases.js',
  './js/data/labParams.js',
  './js/data/quizData.js',
  './js/db.js',
  './js/auth.js',
  './js/ui.js',
  './js/modules/dashboard.js',
  './js/modules/patients.js',
  './js/modules/cases.js',
  './js/modules/icuBoard.js',
  './js/modules/bodyMap.js',
  './js/modules/appointments.js',
  './js/modules/emergency.js',
  './js/modules/symptomChecker.js',
  './js/modules/calculator.js',
  './js/modules/labInfo.js',
  './js/modules/drugBank.js',
  './js/modules/diseaseBank.js',
  './js/modules/academy.js',
  './js/modules/quiz.js',
  './js/modules/notes.js',
  './js/modules/profile.js',
  './js/pwa.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Same-origin: network-first so Vercel deploys update immediately while offline keeps working
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // External CDN assets: cache-first with graceful network fill
  if (
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('unpkg.com') ||
    url.hostname.includes('cdn.jsdelivr.net')
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
      })
    );
  }
});
