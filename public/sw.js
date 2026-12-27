// Bump this string on every release. A new worker installs and deletes the
// previous cache; network-first navigation below prevents a cached, old index
// from pointing to asset files that the new deploy has already removed.
const CACHE_NAME = 'ritmolab-shell-v1.26.0';
const APP_SHELL = [
  ...['bossa','samba','son','cha'].flatMap(style=>[1,2,3,'triade'].map(n=>`./samples/piloti/${style}-${n}.mp3`)),
  ...['bossa-r5','bossa-r6','samba-r9','bossa-r11','samba-r12','samba-r21','bossa-m19','bossa-m20','samba-m21','samba-m35']
    .map(id=>`./samples/piloti/${id}.mp3`),
  ...['fly-1','fly-2','fly-3','sing-1','sing-2','sing-3','m3','m4','m5','m6','m7'].map(id=>`./samples/piloti/${id}.mp3`),
  ...['do-mi','battito','bordone','duetto','tamburo'].map(id=>`./samples/piloti/${id}.mp3`),
  ...('piazza mondo-0 mondo-1 mondo-2 mondo-3 mondo-4 hunt high echo detect bridge twins '+
    'fly sing answer lift slide choir drum jump body crazy train duel drop staff post rock build run '+
    'conduct band quest compose master final studio-pop studio-rnb studio-funk studio-jazz studio-blues '+
    'studio-rock studio-rap saluto festa').split(' ').map(id=>`./samples/studio/${id}.mp3`),
  './samples/ponte-pop-live.mp3', './samples/ponte-funk-live.mp3',
  './samples/ponte-rnb-live.mp3', './samples/ponte-rap-live.mp3', './samples/ponte-rock-live.mp3',
  './samples/ponte-blues-live.mp3', './samples/ponte-jazz-live.mp3',
  './manifest.webmanifest', './icons/ritmolab.svg',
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

// On the first visit the page may load its bundles before the worker controls it.
// Only commit the offline index after its matching scripts and styles are ready.
async function cachePage(cache,response){
  const html=await response.clone().text();
  const files=[...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+\.(?:js|css))"/g)].map(m=>m[1]);
  if(!files.some(url=>url.endsWith('.js')))throw new Error('Indice RitmoLab incompleto');
  await Promise.all(files.map(async file=>{
    if(!await cache.match(file))await cache.add(file);
  }));
  await cache.put('./',response);
}
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const page=await fetch('./',{cache:'reload'});
    if(!page.ok)throw new Error('RitmoLab non disponibile');
    // Ensemble replaces the Studio recordings at their existing URLs.
    const shell=APP_SHELL.map(path=>/^\.\/samples\/(studio\/|piloti\/|ponte-)/.test(path)
      ?new Request(new URL(path,self.location.href),{cache:'reload'}):path);
    await Promise.all([cachePage(cache,page),cache.addAll(shell)]);
    await self.skipWaiting();
  })());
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
        const home = new URL('./', self.location.href);
        if (response.ok && [home.pathname,home.pathname+'index.html'].includes(url.pathname)) {
          const cache = await caches.open(CACHE_NAME);
          await cachePage(cache,response.clone()).catch(()=>{});
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match('./',{ignoreVary:true})) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // The install fetch and a crossorigin module load may differ in Origin.
    // Only the app's public, same-origin static resources are interchangeable.
    const root = new URL('./',self.location.href);
    const asset = ['assets/','samples/','fonts/','icons/'].some(dir=>url.pathname.startsWith(root.pathname+dir));
    const cached = await cache.match(request,{ignoreVary:asset});
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok && asset && response.status!==206) {
        await cache.put(request, response.clone()).catch(()=>{});
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
