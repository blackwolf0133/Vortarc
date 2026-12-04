/* VORTARC — çevrimdışı önbellek (yalnızca web sürümü) */
const CACHE = 'vortarc-v1.3.0';
const ASSETS = ['./', 'index.html', 'privacy.html', 'manifest.webmanifest', 'js/config.js', 'js/audio-data.js', 'js/i18n.js', 'js/i18n-extra.js', 'js/platform.js', 'js/skins.js', 'js/game.js',
  'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/lilita-one-latin-400-normal.woff2', 'fonts/lilita-one-latin-ext-400-normal.woff2',
  'fonts/nunito-latin-600-normal.woff2', 'fonts/nunito-latin-ext-600-normal.woff2',
  'fonts/nunito-latin-800-normal.woff2', 'fonts/nunito-latin-ext-800-normal.woff2',
  'fonts/nunito-latin-900-normal.woff2', 'fonts/nunito-latin-ext-900-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, çevrimdışı da çalışır.
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
