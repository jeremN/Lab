import {miniature} from '../epreuves/miniature.js'
const T=THREE
// Partage du contexte WebGL. Seuls les décors visités sont chargés.
export function pieces(r,quay){
 const names=quay?['chambre','atelier','chambre']:['chambre','chambre','atelier']
 const titles=quay?['Cabine du capitaine','Salle des turbines','Logement orbital']:['Maison de la plage','Chambre du matin','Banc d’essai']
 const cache=new Map(),interior=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,42)
 const sun=new T.DirectionalLight(0xffdfad,2.4),sky=new T.HemisphereLight(0xffffef,0xf6debc,1.9)
 sun.position.set(6,10,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.1,far:28})
 sun.shadow.mapSize.setScalar(1024);sun.shadow.normalBias=.018
 interior.add(sun,sky)
 interior.background=new T.Color()
 const door=document.querySelector('#outside'),title=document.querySelector('h1'),view=document.querySelector('main')
 let current,request=0,phase=0,leaving=false,night,frame,active=-1
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function close(){
  request++
  leaving=true
 }
 door.onclick=close
 async function show(i){
  const token=++request,name=names[i]
  try{
   if(!cache.has(name))cache.set(name,miniature(name))
   const room=await cache.get(name)
   if(request!==token)return
   if(current)interior.remove(current)
   interior.add(room);current=room;night=null
   active=i;leaving=false;door.hidden=false
   title.textContent=titles[i]
   document.body.classList.add('inside')
   r.shadowMap.needsUpdate=true
  }catch(e){cache.delete(name);console.warn(e)}
 }
 function draw(dt,dark,angle,elevation,zoom){
  if(!current)return false
  phase=Math.max(0,Math.min(1,phase+(leaving?-1:1)*(reduced?1:dt*1.6)))
  view.style.opacity=Math.abs(2*phase-1)
  if(!phase){
   interior.remove(current);current=null;door.hidden=true;title.textContent='Alcôve'
   document.body.classList.remove('inside')
   r.shadowMap.needsUpdate=true
   return false
  }
  if(phase<.5)return false
  const key=[angle,elevation,zoom,innerWidth,innerHeight,dark,phase,active].join(',')
  if(phase===1&&frame===key&&night!==null)return true
  frame=key
  if(night!==dark){
   const palettes=quay?[
    {a0c9b8:0x508592,f97649:0x355d84,'86bda9':0xf4af56},
    {de3922:0xec7c18,fff2d6:0x9bd4cd},
    {a0c9b8:0x485576,f97649:0xbfcfea,'86bda9':0x5ca7ce,e99f65:0xc2a8ab}
   ]:[{a0c9b8:0x7dc7cf,'86bda9':0xffc66b,f97649:0x28a192},{},{}]
   current.userData.shade(0,dark,palettes[active])
   if(names[active]==='atelier')current.userData.spread(quay?.82:0)
   sun.intensity=dark?.67:2.4;sky.intensity=dark?.42:1.9
   interior.background.setHex(dark?0x20243a:quay?0x93bdc3:0xf5c797)
   night=dark
  }
  const ratio=innerWidth/innerHeight,h=Math.max(5.3,4.32/ratio)*(1+(1-phase)*.7)/zoom
  Object.assign(camera,{top:h,bottom:-h,left:-h*ratio,right:h*ratio})
  camera.updateProjectionMatrix()
  camera.position.setFromSphericalCoords(18,Math.PI/2-elevation,angle)
  camera.position.y+=1.86;camera.lookAt(0,1.86,0)
  r.render(interior,camera)
  return true
 }
 return {draw,show,close,get active(){return !!current},get mix(){return phase}}
}
