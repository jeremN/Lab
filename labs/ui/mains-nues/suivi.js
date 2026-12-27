/* Mains nues, le suivi. MediaPipe tourne ici, à part, et ne peut parler à personne : la bibliothèque envoie d'ordinaire des mesures d'usage à Google, on ferme la porte avant de la charger. */
const chezNous=u=>{try{const x=new URL(u instanceof Request?u.url:String(u),self.location.href);return x.protocol==='blob:'||x.protocol==='data:'||x.origin===self.location.origin}catch{return false}}
const vraiFetch=self.fetch.bind(self);let refus=0
const refuse=()=>{refus++;self.postMessage({refus});return new Response('',{status:204})}
self.fetch=(u,o)=>chezNous(u)?vraiFetch(u,o):Promise.resolve(refuse())
{const ouvre=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...r){if(chezNous(u))return ouvre.call(this,m,u,...r);refuse();return ouvre.call(this,m,'data:,',...r)}}
for(const n of['WebSocket','EventSource','WebTransport'])try{self[n]=undefined}catch{}
if(self.navigator.sendBeacon)self.navigator.sendBeacon=()=>true
let guide=null
self.onmessage=async({data:d})=>{
  if(d.modele){try{const{HandLandmarker}=await import('./mediapipe/vision_bundle.mjs'),fichiers={wasmLoaderPath:new URL('./mediapipe/vision_wasm_module_internal.js',import.meta.url).href,wasmBinaryPath:URL.createObjectURL(new Blob([d.wasm],{type:'application/wasm'}))}
      const cree=ou=>HandLandmarker.createFromOptions(fichiers,{baseOptions:{modelAssetBuffer:new Uint8Array(d.modele.slice(0)),delegate:ou},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5})
      let ou=d.ou||'GPU';try{guide=await cree(ou)}catch(e){if(ou==='CPU')throw e;guide=await cree(ou='CPU')}
      self.postMessage({pret:ou})}catch(e){self.postMessage({panne:String(e&&e.message||e)})}return}
  if(d.image){let mains=[];try{const r=guide.detectForVideo(d.image,d.t);mains=r.landmarks.map((p,i)=>({pts:p.map(q=>[q.x,q.y,q.z]),cote:(r.handedness[i]||r.handednesses[i])[0].categoryName}))}catch(e){self.postMessage({panne:String(e&&e.message||e)})}
    self.postMessage({mains,t:d.t,a:d.image.width/d.image.height});d.image.close()}}
