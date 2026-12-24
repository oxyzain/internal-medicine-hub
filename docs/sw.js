// The scope prefix prevents accidentally clearing caches for other GitHub Pages apps.
const prefix = 'imh:' + self.registration.scope + ':';
const cacheName = prefix + '1.0.1';
const urls = [
  './', './index.html', './style.css', './app.js', './syllabus.js', './progress.js',
  './manifest.webmanifest', './heart.webp', './icons/mark.svg', './icons/symbols.svg',
  './icons/apple-touch-icon.png', './icons/app-192.png', './icons/app-512.png',
  './icons/maskable-512.png', './fonts/cairo-arabic.woff2', './fonts/inter-latin.woff2'
].map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(urls.map(url => new Request(url, { cache:'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  if (!urls.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(url.href)) || fetch(req);
  })());
});
