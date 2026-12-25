const version='lab-miso-4.3'
const assets=['./index.html','./style.css?v=43','./miso.js?v=43','./volume.js?v=43','./mesh.js','./touch.js?v=43','./instinct.js?v=43','./salon.js?v=43','./album.js?v=43','./gait.js?v=13','./icon-192.png','./icon-512.png','./app.webmanifest']
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lab-miso-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  if(req.mode==='navigate'){
   try{return await fetch(req)}catch{return cache.match('./index.html')}
  }
  return await cache.match(req)||fetch(req)
 })())
})
