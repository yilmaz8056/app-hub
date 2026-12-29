/* ============================================================
   ETHEREAL v7.0 — Service Worker (Offline Resilient)
   ============================================================ */
const CACHE_NAME = 'ethereal-love-v70';
const CORE_ASSETS = [
    './',
    './index.html',
    './style.css',
    './manifest.json',
    './icon.svg',
    './icon-192.png',
    './icon-512.png',
    './js/content.js',
    './js/storage.js',
    './js/audio.js',
    './js/canvas-fx.js',
    './js/magic.js',
    './js/studio.js',
    './js/app.js'
];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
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

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    let url;
    try {
        url = new URL(req.url);
    } catch (e) {
        return;
    }

    // Skip external radio streams and third-party CDNs
    if (url.origin !== self.location.origin) return;
    if (url.pathname.includes('duhnet') || url.pathname.includes('stream') || url.pathname.includes('radyo')) return;

    const isIcon = url.pathname.endsWith('.png') || url.pathname.endsWith('.svg');

    if (isIcon) {
        // Cache-first for static icons
        event.respondWith(
            caches.match(req).then((cached) => cached || fetch(req).then((res) => {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((c) => c.put(req, copy));
                }
                return res;
            }))
        );
        return;
    }

    // Network-first for core app files, falling back to cache offline
    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((c) => c.put(req, copy));
                }
                return res;
            })
            .catch(() => caches.match(req, { ignoreSearch: true }))
    );
});
