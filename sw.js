const PREFIX = 'zal-pwa-';
const CACHE = PREFIX + 'v1';
const SHELL = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'fonts/sofia-cyr.woff2', 'fonts/sofia-lat.woff2', 'fonts/golos-cyr.woff2', 'fonts/golos-lat.woff2'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // У соседних проектов GitHub Pages то же хранилище кэшей.
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const scope = self.registration.scope;
  if (!url.href.startsWith(scope)) return;
  const path = url.pathname.slice(new URL(scope).pathname.length);
  const key = !path || path === 'index.html' ? './' : path;
  if (!SHELL.includes(key)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(key)) || fetch(event.request)));
});
