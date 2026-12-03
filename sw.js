const CACHE = 'kuhnya-v5';
const FILES = ['./index.html','./style.css','./app.js','./scenarios.js','./manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
