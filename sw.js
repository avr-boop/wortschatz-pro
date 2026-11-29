/**
 * WortSchatz Pro — Service Worker
 * Uses relative paths for GitHub Pages compatibility.
 * Strategy:
 *   - Static assets (HTML, CSS, JS, manifest): Cache-first
 *   - JSON data files: Network-first with cache fallback
 */

const CACHE_VERSION = 'v1.0.1';
const STATIC_CACHE = `wsp-static-${CACHE_VERSION}`;
const DATA_CACHE = `wsp-data-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/card-renderer.js',
  './js/svg-engine.js',
  './js/audio-player.js',
  './manifest.json',
];

const DATA_FILES = [
  './data/manifest.json',
  './data/trennbare_verben.json',
  './data/untrennbare_verben.json',
  './data/nomen.json',
  './data/adjektive.json',
  './data/adverbien.json',
  './data/andere_wortarten.json',
];

// ---- Install ----
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ---- Activate ----
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== STATIC_CACHE && key !== DATA_CACHE)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// ---- Fetch ----
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const path = url.pathname;

  // JSON data files: Network-first, cache fallback
  if (path.includes('/data/') && path.endsWith('.json')) {
    event.respondWith(networkFirstWithCache(request, DATA_CACHE));
    return;
  }

  // Static assets: Cache-first
  event.respondWith(cacheFirstWithNetwork(request, STATIC_CACHE));
});

/**
 * Cache-first strategy: try cache, fallback to network, store result.
 * @param {Request} request
 * @param {string} cacheName
 */
async function cacheFirstWithNetwork(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    // Return offline fallback for navigation requests
    if (request.mode === 'navigate') {
      const cached = await caches.match('./index.html');
      if (cached) return cached;
    }
    return new Response('Offline — Netzwerk nicht verfügbar', { status: 503 });
  }
}

/**
 * Network-first strategy: try network, fallback to cache.
 * @param {Request} request
 * @param {string} cacheName
 */
async function networkFirstWithCache(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
      return response;
    }
    throw new Error(`HTTP ${response.status}`);
  } catch {
    const cached = await caches.match(request);
    return cached || new Response('{}', {
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
