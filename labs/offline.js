'use strict'
// Separate scopes and caches allow either game to be installed by itself.
// Only this release's explicitly listed, public resources enter the cache.
const root=self.registration.scope,prefix='next:'+root+':',store=prefix+revision
const files=new Set(assets.map(file=>new URL(file,root).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(store)
 await cache.addAll([...files].map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==store)await caches.delete(id)
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const target=new URL(event.request.url)
 target.search='';target.hash=''
 const url=target.href===root?root+'index.html':target.href
 if(files.has(url))event.respondWith(caches.open(store).then(async cache=>
  await cache.match(url)||fetch(event.request)))
})
