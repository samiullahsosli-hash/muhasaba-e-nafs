const CACHE_NAME = 'muhasaba-offline-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './lock.html',
  './record.html',
  './profile.html',
  './about.html',
  './aao-namaaz-seekhen.html',
  './namaz-entry.html',
  './qada-mizan.html',
  './salah-times.html',
  './quran.html',
  './wazaif.html',
  './widgets.html',
  './app-helper.js',
  './date-link.js',
  './manifest.json',
  './icon.svg',
  './dev-signature.png'
];

// انسٹال ہوتے ہی بنیادی فائلیں موبائل میں محفوظ کرنا
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

// پرانا کیش صاف کرنا
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// نیٹ ہو تو تازہ فائل لانا، نیٹ نہ ہو تو محفوظ شدہ فائل سے آف لائن چلانا
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});