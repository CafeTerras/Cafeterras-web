const CACHE_NAME = 'cafe-terras-shell-v01';
const CORE_FILES = [
  './app.html','./app.css','./app.js','./app.webmanifest',
  './index_next.html','./index_offline_next.html','./lounge.html','./intelligence.html',
  './order-optimized.html','./module-placeholder.html'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cafe-terras-') && k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const url = new URL(req.url);
  if (url.pathname.includes('/icons/')) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy));return res;})));
    return;
  }
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res => {const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy));return res;}).catch(() => caches.match(req).then(hit => hit || caches.match('./app.html'))));
  }
});
