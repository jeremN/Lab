'use strict'
// The ground point at the first midpoint stays under the moving midpoint.
let navigation='',bearing=0
const tactile=matchMedia('(any-pointer: coarse)')
function navigationUI(){
 const active=navigation||(tool==='Vue'?'move':'')
 for(const id of ['move','orbit'])$('#'+id).setAttribute('aria-pressed',String(active===id))
 document.body.classList.toggle('navigating',!!navigation)
 if(!tactile.matches&&!navigation)return
 if(active)$('#hint').textContent=active==='orbit'?'Glisse pour tourner et incliner':'Glisse · Pince · Pivote à deux doigts'
 if(navigation&&tool!=='Vue')$('#hint').textContent+=' · Retouche pour reprendre'
}
for(const id of ['move','orbit']){
 const b=$('#'+id)
 b.innerHTML=icon(id)
 b.onclick=()=>{
  if(pointers.size||action)return
  navigation=navigation===id||tool==='Vue'&&id==='move'?'':id
  settings()
 }
}
// Chrome may suppress a tap immediately after a swipe. Handle touch release
// directly on stationary controls and suppress the duplicate synthetic click.
for(const bar of document.querySelectorAll('header nav,#tools,#navTouch,#settings')){
 bar.addEventListener('touchend',e=>{
  const b=e.target.closest('button'),p=e.changedTouches[0]
  if(!b||!p)return
  e.preventDefault()
  if(!e.touches.length&&!pointers.size&&b.contains(document.elementFromPoint(p.clientX,p.clientY)))b.click()
 },{passive:false})
}
function gesture(){
 const [a,b]=pointers.values()
 if(!b)return {x:a.clientX,y:a.clientY,d:0,angle:0}
 const dx=b.clientX-a.clientX,dy=b.clientY-a.clientY
 return {x:a.clientX+dx/2,y:a.clientY+dy/2,d:hypot(dx,dy),angle:Math.atan2(dy,dx)}
}
function groundOffset(g,y){
 const scale=zoom*max(1,.83*innerHeight/innerWidth)/innerHeight
 const right=(g.x-innerWidth/2)*scale
 const forward=((g.y-innerHeight/2)*scale+(y-1.2)*cos(pitch))/sin(pitch)
 return {x:right*cos(yaw)+forward*sin(yaw),z:forward*cos(yaw)-right*sin(yaw)}
}
function cameraStart(orbit=false){
 const g=gesture()
 const y=orbit?1.2:point({clientX:g.x,clientY:g.y})?.y??1.2
 const offset=groundOffset(g,y)
 action={camera:g,orbit,y,anchorX:cx+offset.x,anchorZ:cz+offset.z,yaw,pitch,zoom,twist:0,lastAngle:g.angle}
}
function moveCamera(){
 const a=action,start=a.camera,g=gesture()
 if(a.orbit){
  yaw=a.yaw-(g.x-start.x)*.008
  pitch=clamp(a.pitch+(g.y-start.y)*.006,.23,1.45)
 }else{
  if(start.d&&g.d){
   // Ignore small involuntary changes in finger separation and angle.
   if(start.d<20&&g.d>=20){cameraStart();return}
   if(g.d>=20){
    const delta=g.angle-a.lastAngle
    a.twist+=Math.atan2(sin(delta),cos(delta))
    const turn=Math.sign(a.twist)*max(0,abs(a.twist)-.055)
    yaw=a.yaw+turn
    const stretch=g.d-start.d
    const distance=start.d+Math.sign(stretch)*max(0,abs(stretch)-3)
    zoom=clamp(a.zoom*start.d/distance,5,42)
   }
   a.lastAngle=g.angle
  }
  const offset=groundOffset(g,a.y)
  cx=clamp(a.anchorX-offset.x,-18,18)
  cz=clamp(a.anchorZ-offset.z,-18,18)
 }
 view()
}
function canOrient(k){
 return ['Maison','Tour',...extras,...greens,'Souche','Roseaux','Nénuphar'].includes(k)
}
function canPreview(){
 return tool==='Bâtir'&&kind!=='Tracé libre'&&!(typeof parcel!=='undefined'&&parcel.is(kind))||tool==='Jardin'&&canOrient(kind)
}
function orientation(el,o){
 if(!canPreview()&&!canOrient(o?.kind))return
 const row=document.createElement('div')
 row.className='bearing'
 const update=angle=>{
  const value=normalAngle(angle)
  if(o){o.a=value;dirty=deferred=true}
  else bearing=value
  slider.value=Math.round(value*180/PI)
  label.textContent=Math.round(value*180/PI)+'°'
 }
 const label=document.createElement('output'),slider=document.createElement('input')
 slider.type='range';slider.min=-180;slider.max=180;slider.step=1
 slider.setAttribute('aria-label','Angle')
 slider.value=Math.round((o?.a??bearing)*180/PI);label.textContent=slider.value+'°'
 let before
 slider.oninput=()=>{if(o)before??=copy();update(+slider.value*PI/180)}
 slider.onchange=()=>{if(before){record(before);before=null}}
 for(const sign of [-1,1]){
  const b=document.createElement('button')
  b.title=sign<0?'Tourner à droite de 45°':'Tourner à gauche de 45°'
  b.setAttribute('aria-label',b.title);b.textContent=sign<0?'↻':'↺'
  b.onclick=()=>{
   const snapshot=o&&copy()
   update((o?.a??bearing)+sign*PI/4)
   if(o)record(snapshot)
  }
  row.append(b)
  if(sign<0)row.append(slider,label)
 }
 el.append(row)
}
function normalAngle(a){
 const value=Math.atan2(sin(a),cos(a))
 return abs(value)<1e-6?0:value
}
function pivot(o){
 const [x,z]=anchor(o)
 const y=height(x,z)+(o.lift||0)+(o.onTop||0)+((o.h||0)+(o.levels||0)*1.55)/2
 const p=new T.Vector3(x,y,z).project(camera)
 return {x:(1+p.x)*innerWidth/2,y:(1-p.y)*innerHeight/2}
}
function rotateItem(o,q,delta){
 if(q.points){
  const [x,z]=anchor(q),c=cos(delta),s=sin(delta)
  o.points=q.points.map(([u,v])=>[x+(u-x)*c+(v-z)*s,z+(v-z)*c-(u-x)*s])
 }else o.a=normalAngle((q.a||0)+delta)
 action.changed=deferred=dirty=true
 $('#hint').textContent='Rotation · '+Math.round(normalAngle((q.a||0)+delta)*180/PI)+'°'
}
