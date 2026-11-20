const CACHE_NAME = 'mon-cycle-v2';
const FICHIERS = ['./', './index.html', './manifest.json', './icon.png'];


self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(FICHIERS)));
});

self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(rep => rep || fetch(e.request)));
});
