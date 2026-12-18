/**
 * Service Worker MedPlus — Cache offline completa (v10 anti-cache HTTP stantia).
 */
const CACHE_NAME = 'medplus-shell-v10';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './assets/icon.svg',
  './js/app.js',
  './js/core/storage.js',
  './js/core/sync.js',
  './js/core/search.js',
  './js/core/demo-data.js',
  './js/modules/reader.js',
  './js/modules/editor.js',
  './js/modules/settings.js',
  './js/modules/tools/registry.js',
  './js/modules/tools/template_tool.js',
  './js/modules/tools/ecg_simulator.js',
  './tools/ecg-lab.html',
  './js/modules/tools/clinical_scores.js',
  './tools/score-clinici.html',
  './js/modules/tools/ecografia.js',
  './tools/ecografia.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        APP_SHELL.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => {
            if (!res.ok) throw new Error(`Precache fallito per ${url}: ${res.status}`);
            return cache.put(url, res);
          })
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(req.url, { cache: 'no-cache' })
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(
          (cached) => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)
        )
      )
  );
});
