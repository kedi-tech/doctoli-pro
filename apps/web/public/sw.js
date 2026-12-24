/*
 * DÔCTÔLI Pro service worker.
 *
 * Pages: network first (a counter must never act on yesterday's queue), the
 * last copy if the network is down, then the offline page. Built assets
 * (/_next/static, hashed): cache first. API calls go to another origin and are
 * never touched: health data is not stored by the worker.
 */
const VERSION = 'v1';
const SHELL = `doctoli-shell-${VERSION}`;
const ASSETS = `doctoli-assets-${VERSION}`;
const OFFLINE = '/hors-ligne';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((cache) => cache.addAll([OFFLINE, '/icons/icon-192.png', '/manifest.webmanifest'])),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ??
          fetch(request).then((response) => {
            if (response.ok) caches.open(ASSETS).then((cache) => cache.put(request, response.clone()));
            return response;
          }),
      ),
    );
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) caches.open(SHELL).then((cache) => cache.put(request, response.clone()));
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit ?? caches.match(OFFLINE))),
    );
  }
});
