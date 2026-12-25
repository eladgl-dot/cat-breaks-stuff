// Offline play. Made by tools/build_site.py, do not edit. Online: newest files first. Offline: the saved copy.
const CACHE = 'cat-breaks-2026.12.25-1218';
const FILES = ['./', 'fonts/Fredoka.ttf', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'img/kitchen.jpg', 'img/living.jpg', 'img/park.jpg', 'index.html', 'js/film.js', 'js/filmview.js', 'js/fx.js', 'js/kitchen.js', 'js/living.js', 'js/main.js', 'js/meow.js', 'js/music.js', 'js/news.js', 'js/park.js', 'js/paw.js', 'js/room.js', 'js/rules.js', 'js/shakes.js', 'js/sound.js', 'js/soundbank.js', 'js/text.js', 'js/things.js', 'manifest.webmanifest', 'meow/1.mp3', 'meow/2.mp3', 'meow/3.mp3', 'meow/4.mp3', 'meow/5.mp3', 'vendor/rapier.js', 'vendor/three.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cat-breaks-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(saved));
});
