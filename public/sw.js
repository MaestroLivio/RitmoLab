// Bump this string on every release. A new worker installs and deletes the
// previous cache; network-first navigation below prevents a cached, old index
// from pointing to asset files that the new deploy has already removed.
const CACHE_NAME = 'ritmolab-shell-v1.9.2';
const APP_SHELL = ['./', './manifest.webmanifest', './icons/ritmolab.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('ritmolab-shell-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // The HTML must come from the network when it is available. A cache-first
  // navigation kept the old index alive across deploys and caused a white
  // screen because its hashed JavaScript file no longer existed.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put('./', response.clone());
        }
        return response;
      } catch {
        return (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok && (url.pathname.includes('/assets/') ||
        url.pathname.includes('/samples/') || url.pathname.includes('/fonts/'))) {
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
