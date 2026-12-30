const id='miso-19-2'
const files=['chiot.js','./','../../shared/copie22.mjs','index.html','miso.svg','app.webmanifest','foyer.svg','style.css?v=190','miso.js?v=190','foyer.mjs','humeur.js','compagnon.mjs','motion.mjs?v=130','motion.mjs?v=180','pelote.mjs?v=130','model.js?v=180','../../clairiere/three.min.js']
self.oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(!files.some(s=>new URL(s,self.location.href).href===e.request.url))return
 e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(id)).match(e.request)))
}
