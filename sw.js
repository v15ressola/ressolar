const CACHE='v15-catalogo-v13';
const ROOT=new URL('./',self.location.href).href;
const INDEX=new URL('index.html',ROOT).href;
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('v15-catalogo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(ROOT))return;
 if(req.mode==='navigate'&&(url.pathname===new URL(ROOT).pathname||url.pathname===new URL(INDEX).pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req);if(!response.ok)throw Error('unavailable');await cache.put(INDEX,response.clone());return response;}catch(e){return (await cache.match(INDEX))||Response.error();}})());return;
 }
 if(ASSETS.some(path=>new URL(path,ROOT).href===url.href))event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(req)||fetch(req)));
});