// Bump this string on every release. A new worker installs and deletes the
// previous cache; network-first navigation below prevents a cached, old index
// from pointing to asset files that the new deploy has already removed.
const CACHE_NAME = 'ritmolab-shell-v1.20.0';
const APP_SHELL = [
  './', './manifest.webmanifest', './icons/ritmolab.svg',
  './fonts/Bravura.woff2',
  './samples/shh.mp3', './samples/choir-55.mp3', './samples/choir-60.mp3',
  './samples/choir-64.mp3', './samples/choir-67.mp3',
  './samples/accent.mp3', './samples/bass-43.mp3', './samples/bass-48.mp3', './samples/bass-55.mp3',
  './samples/chest.mp3', './samples/clap.mp3', './samples/claves.mp3', './samples/cymbals.mp3',
  './samples/feet.mp3', './samples/flute-55.mp3', './samples/flute-60.mp3', './samples/flute-64.mp3',
  './samples/flute-67.mp3', './samples/flute-72.mp3', './samples/flute-77.mp3',
  './samples/glockenspiel-55.mp3', './samples/glockenspiel-60.mp3', './samples/glockenspiel-64.mp3',
  './samples/glockenspiel-67.mp3', './samples/glockenspiel-72.mp3', './samples/glockenspiel-77.mp3',
  './samples/hat.mp3', './samples/kick.mp3', './samples/piano-48.mp3', './samples/piano-55.mp3',
  './samples/piano-60.mp3', './samples/piano-67.mp3', './samples/piano-72.mp3',
  './samples/snap.mp3', './samples/tambourine.mp3', './samples/thighs.mp3', './samples/tick.mp3',
  './samples/triangle.mp3', './samples/xylophone-55.mp3', './samples/xylophone-60.mp3',
  './samples/xylophone-64.mp3', './samples/xylophone-67.mp3', './samples/xylophone-72.mp3',
  './samples/xylophone-77.mp3',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    // Precache the shell and samples. Use allSettled so a single missing file
    // does not block the whole install.
    Promise.allSettled(APP_SHELL.map(url => cache.add(url).catch(() => null)))
  ));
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

// Notify clients when offline/online state changes.
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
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

    try {
      const response = await fetch(request);
      if (response.ok && (url.pathname.includes('/assets/') ||
          url.pathname.includes('/samples/') || url.pathname.includes('/fonts/'))) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
