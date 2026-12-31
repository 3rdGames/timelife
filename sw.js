const CACHE='timelife-5.4';
const FILES=['./','./index.html','./style.css?v=5.4','./playful.css?v=5.4','./simple.css?v=5.4','./assets/toy-curto.webp?v=4.0','./assets/toy-longo.webp?v=4.0','./assets/toy-cacheado.webp?v=4.0','./assets/toy-careca.webp?v=4.0','./playful.js?v=5.4','./world.js?v=5.4','./lifeplus.js?v=5.4','./game.js?v=5.4','./assets/intro-comic.webp?v=5.4','./assets/intro-stork.webp?v=5.4','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('timelife-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 e.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}return res}).catch(()=>caches.match(req).then(hit=>hit||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
