import {gerbes} from './gerbes.js'
import {battery} from './batterie.js'
import {solution} from './conduite.js'
import {retro} from './retro.js'
import {sections,finishes} from './dockyard.js'
import {alloy} from "./alloy.js"
import {dryDock} from './cale.js'
const T=THREE,V=T.Vector3,$=id=>document.getElementById(id)
const r=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,1200)
document.body.prepend(r.domElement)
function resize(){
 r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
window.onresize=resize;resize()
scene.add(new T.HemisphereLight(0xfff3ef,0x829abe,1.3))
for(const [x,y,z,col] of [[5,5,10,0xffddb4],[-7,-1,0,0x99ccff],[1,-10,-5,0xff5921]]){
 const l=new T.DirectionalLight(col,2.1);l.position.set(x,y,z);scene.add(l)
}
const factions=['Dominion','Union','Confédération','Essaim'],paint=[0xbd1928,0xabbad0,0xfa971e,0x428772]
const sectors=['Anneau','Chantier','Relais','Citadelle']
let owners=[1,2,3,1]
try{
 const data=JSON.parse(localStorage.dominion)
 if(data?.length===4&&data.every(x=>factions[x]))owners=data
}catch{}
const ledger={balance:0,armor:0,cooling:0}
try{
 const data=JSON.parse(localStorage.dominionYard)
 for(const key of Object.keys(ledger)){
  if(Number.isSafeInteger(data[key])&&data[key]>=0)ledger[key]=Math.min(data[key],key==='balance'?99999:3)
 }
}catch{}
function saveYard(){
 try{localStorage.dominionYard=JSON.stringify(ledger)}catch{msg='Stockage indisponible';timer=3}
}
function yard(){
 $('funds').textContent=ledger.balance+' crédits · améliorations permanentes'
 $('parts').replaceChildren()
 for(const [key,label] of [['armor','Blindage · +2 PV'],['cooling','Radiateurs · recharge accélérée']]){
  const n=ledger[key],cost=5+4*n
  const b=button('parts',label+' · '+n+'/3'+(n<3?' · '+cost+' crédits':''),()=>{
   if(n>=3||cost>ledger.balance)return
   ledger.balance-=cost;ledger[key]++;saveYard();reset();yard()
  })
  b.disabled=n>=3||cost>ledger.balance
 }
 if(!$('yard').open)$('yard').showModal()
}
let boarding=false,progress=0,prize=null,captures=0,take
const fragments=fragmentPool(96)
const metal=new T.InstancedMesh(new T.BoxGeometry(.14,.46,.25),new T.MeshStandardMaterial({color:0xb8a095}),96)
metal.frustumCulled=false;metal.count=0;scene.add(metal)
const tumble=new T.Object3D()
const modelIds=['ecarlate','salve'].map(id=>{
 const choices=id==='ecarlate'?['-b','-c','-ii-a','-ii-b','-ii-c']:['-b','-c']
 return choices.map(s=>id+s).find(v=>location.hash==='#'+v)||id
})
const variantNames=modelIds.map(id=>id.split('-').slice(1).map(s=>' '+s.toUpperCase()).join(''))
const templates=await Promise.all(modelIds.map(sections))
// Orbit is centred at the ship origin. Include the swept tips rather than
// assuming the same hull envelope for all versions of a class.
const inspectionRadii=templates.map(parts=>{
 let r2=0
 const point=new V()
 for(const {geo} of parts){
  const vertices=geo.getAttribute('position')
  for(let i=0;i<vertices.count;i++)r2=Math.max(r2,point.fromBufferAttribute(vertices,i).lengthSq())
 }
 return Math.sqrt(r2)
})
const finishesByType=modelIds.map(finishes)
let exhaust
const mats=paint.map(color=>[0x273342,color,0xc3894c,0x93edff,0xd1cdc0,0x8293a4].map(alloy))
const spar=new T.BoxGeometry(),pod=new T.IcosahedronGeometry(1,1)
function vessel(type,faction){
 const root=new T.Group()
 for(const {tag,m,geo} of templates[type]){
  const mesh=new T.Mesh(geo,(faction?mats[faction]:finishesByType[type])[m]);mesh.name=tag;root.add(mesh)
 }
 // Distinct silhouettes on common structural frames.
 for(const side of [-1,1]){
  const add=(geo,m,x,y,z,w,l,h)=>{
   const part=new T.Mesh(geo,(faction?mats[faction]:finishesByType[type])[m])
   part.position.set(x*side,y,z);part.scale.set(w,l,h)
   part.name=side<0?'port':'starboard';part.userData.mount=x*side
   root.add(part);return part
  }
  if(faction===1){
   add(spar,0,1.9,-.4,0,3.8,.4,.45)
   add(spar,1,3.2,-.4,0,.54,4.2,.95)
   add(spar,3,3.2,-2.53,0,.4,.07,.63)
  }else if(faction===2){
   for(const y of [-2,1])add(spar,2,2,y,0,4,.21,.23)
   for(let j=0;j<3;j++)add(spar,j%2,3.1,-2+j*1.6,0,1.36,1.49,1.48)
  }else if(faction===3){
   for(let j=0;j<5;j++)add(pod,1,1.6+Math.sin(j*.72),j-2,.35,.85,1.3,1-j*.1)
  }
 }
 if(faction===3)root.scale.set(1.23,.8,.9)
 if(faction===1)root.scale.set(.81,1.22,1)
 root.userData={type,faction,hp:type?5:10,broken:{},velocity:new V(),cool:0}
 scene.add(root);return root
}
const rim=new T.DirectionalLight(0xffbf85,2.1)
rim.position.set(-5,-4,2);scene.add(rim)
const stars=new T.BufferGeometry()
stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:9000},()=>Math.random()*800-400),3))
scene.add(new T.Points(stars,new T.PointsMaterial({color:0xc2dcff,size:.55})))
const ring=new T.Group(),arc=new T.TorusGeometry(32,1,8,72),box=new T.BoxGeometry(3,5,4)
scene.add(ring)
ring.add(new T.Mesh(arc,mats[1][0]))
for(let i=0;i<32;i++){
 const a=i*Math.PI/16,m=new T.Mesh(box,mats[1][i%3?1:2])
 m.position.set(Math.sin(a)*32,Math.cos(a)*32,0);m.rotation.z=-a;ring.add(m)
}
const ray=new T.Raycaster(),ball=new T.SphereGeometry(.24,6,5)
const fx=gerbes(T,scene)
let cinema=false
let lock=false,player,ships=[],shots=[],sector=-1,type=Number(location.hash==="#"+modelIds[1]),cut=false,slow=false,thrust=false,holding=false,yaw=.46,pitch=.65,pointer,msg='',timer=0
const labels={port:'Bâbord',starboard:'Tribord',gun:'Canon',bridge:'Passerelle',engine:'Propulsion',core:'Cœur'}
function button(id,title,click){
 const b=document.createElement('button');b.textContent=title;b.onclick=click;$(id).append(b);return b
}
function hold(title,fn){
 const b=button('actions',title,()=>{})
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);fn(true)}
 b.onlostpointercapture=()=>fn(false)
}
const turret=battery(T,scene)
let subsystem='',tracked=null,lead=null
const wheel=$('sight')
function selectSystem(trigger){
 wheel.replaceChildren()
 const options=['bridge','gun','starboard','engine','port','core']
 function choose(key){
  lock=key!==null;subsystem=key||'';tracked=lead=null
  trigger.classList.toggle('hot',lock)
  trigger.textContent=lock?labels[key]:'Cibler'
  wheel.close()
 }
 options.forEach((key,i)=>{
  const b=button('sight',labels[key],()=>choose(key))
  const a=i*Math.PI/3
  b.style.left=(145+99*Math.sin(a))+'px'
  b.style.top=(132-96*Math.cos(a))+'px'
  b.classList.toggle('hot',subsystem===key)
 })
 button('sight','Libre',()=>choose(null))
 wheel.showModal()
}
let dock,inside=location.hash==='#cale'
function inspection(){
 if(inside&&!dock){dock=dryDock(T);scene.add(dock.group)}
 if(dock)dock.group.visible=inside&&sector<0
 scene.fog=dock?.group.visible?dock.fog:null
 if(dock?.group.visible){yaw=Math.PI-.69;pitch=.16}
}
function reset(i=-1){
 sector=i;fx.reset();cinema=false
 tracked=lead=null;subsystem="";$("mark").textContent=""
 boarding=false;prize=null;progress=captures=0
 scene.remove(...ships,...shots);ships=[];shots=[];pointer=null
 lock=cut=slow=holding=thrust=false;msg='';yaw=.83;pitch=.53
 inspection()
 player=vessel(type,0);ships.push(player)
 exhaust?.dispose()
 exhaust=retro(player,modelIds[type])
 player.userData.hp+=2*ledger.armor
 for(const side of [-1,1])for(const key of ['armor','cooling']){
  for(let n=0;n<ledger[key];n++){
   const panel=new T.Mesh(spar,mats[0][key==='armor'?0:2])
   panel.name=side<0?'port':'starboard'
   panel.userData.mount=side*(key==='armor'?1.18:1.55)
   panel.position.set(panel.userData.mount,(key==='armor'?1.4:-.65)-n*.57,.16)
   panel.scale.set(key==='armor'?.42:1.1,.48,key==='armor'?1.2:.11)
   player.add(panel)
  }
 }
 $('actions').replaceChildren();$('sectors').replaceChildren()
 ring.visible=i>=0;$('aim').textContent=i>=0?'⊹':''
 if(i<0){
  sectors.forEach((s,j)=>button('sectors',s+' · '+factions[owners[j]],()=>reset(j)))
  button('actions',type?'Écarlate':'Salve',()=>{type=1-type;reset()})
  button('actions','Rétros',()=>player.userData.brake=1.6)
  button('actions','Coupe',()=>{cut=!cut})
  button('actions','×0,25',e=>{slow=!slow;e.target.classList.toggle('hot',slow)})
  button('actions',inside?'Espace':'Cale',e=>{
   inside=!inside;inspection();e.target.textContent=inside?'Espace':'Cale'
  })
  button('actions','Arsenal',yard)
  button('actions','Réparer',()=>reset())
  $('hint').textContent='Glisse pour tourner · touche une pièce pour tirer'
 }else{
  yaw=pitch=0
  ring.scale.set(1+i*.12,1-i*.11,1)
  ring.position.set(0,82,0);ring.rotation.set(1.2,i*.45,.1)
  const allies=owners.filter(v=>!v).length
  for(let n=0;n<9+i*3;n++){
   const faction=n%3===0||n<allies?0:owners[i]||1
   const s=vessel(n%2,faction);ships.push(s);s.userData.enemy=!!faction
   s.position.set((n%4-1.5)*15,faction?55+5*n:12+n*2,Math.sin(n)*13)
  }
  turret.fit(player)
  button('sectors','Caméra impact',e=>{cinema=!cinema;e.currentTarget.classList.toggle('hot',cinema)})
  button('actions','Cibler',e=>selectSystem(e.currentTarget))
  hold('Poussée',v=>thrust=v);hold('Tirer',v=>holding=v)
  hold('Prise',v=>boarding=v);take=$('actions').lastElementChild
  button('actions','Freiner',()=>player.userData.brake=.8)
  button('actions','Hangar',()=>reset())
  $('hint').textContent='Glisse pour viser en 3D · maintiens Tirer'
 }
}
function fire(s,d){
 const u=s.userData
 if(u.cool>0||u.blackout>0)return
 if(u.type&&u.broken.port&&u.broken.starboard)u.broken.gun=true
 u.cool=u.broken.gun?1.3:u.type?.32:.55
 for(const x of u.type&&!u.broken.gun?[-1,1].filter(i=>!u.broken[i<0?"port":"starboard"]):[0]){
  const m=new T.Mesh(ball,mats[0][s.userData.enemy?2:3])
  m.position.set(x,0,0).applyQuaternion(s.quaternion).add(s.position).addScaledVector(d,4)
  m.userData={source:s,v:d.clone().multiplyScalar(u.type?58:85).add(u.velocity),life:3}
  shots.push(m);scene.add(m)
 }
}
function impact(hit,s,source){
 const name=hit.object.name,u=s.userData
 // A side hit can only shear away fittings near the impact.
 const local=s.worldToLocal(hit.point.clone())
 const heavy=(name==='engine'||name==='core'||u.hp<=1)
 fx.hit(hit.point,s,heavy,cinema&&source===player)
 if(source===player){msg=labels[name]+' · impact';timer=1.35}
 u.hp--;u.broken[name]=true
 if(sector>=0)u.velocity.addScaledVector(s.position.clone().sub(hit.point).normalize(),u.type?1.35:.54)
 for(let j=0;j<12;j++){
  const v=new V().randomDirection().multiplyScalar(5).add(u.velocity)
  fragments.emit(hit.point.x,hit.point.y,hit.point.z,v.x,v.y,v.z,1.7,j)
 }
 if(sector>=0){
  if(name==='core'||name==='bridge')u.blackout=3
  else if(name==='port'||name==='starboard')u.fire=6
 }
 for(const m of s.children)if(m.name===name&&name!=='core'&&m.visible){
  if(m.userData.mount!==undefined&&m!==hit.object&&m.position.distanceTo(local)>1.65)continue
  const fragment=m.clone(false)
  scene.add(fragment);fragment.applyMatrix4(s.matrixWorld)
  fragment.userData={v:hit.point.clone().sub(s.position).normalize().multiplyScalar(3).add(u.velocity),life:2.5,spin:true}
  shots.push(fragment);m.visible=false
 }
 if(s===player){msg=labels[name]+' · brèche';timer=2}
 if(u.hp<=0&&sector>=0)s.visible=false
}
function advance(dt){
 metal.count=0
 fragments.step(dt,0,null,q=>{
  tumble.position.set(q.x,q.y,q.z);tumble.rotation.set(q.age*5,q.spin,q.age*q.spin)
  tumble.updateMatrix();metal.setMatrixAt(metal.count++,tumble.matrix)
 })
 metal.instanceMatrix.needsUpdate=true
 scene.updateMatrixWorld()
 for(let i=shots.length-1;i>=0;i--){
  const m=shots[i],u=m.userData
  if(u.source){
   ray.set(m.position,u.v.clone().normalize());ray.far=u.v.length()*dt
   const targets=ships.filter(s=>s.visible&&s!==u.source&&!!s.userData.enemy!==!!u.source.userData.enemy&&s.position.distanceToSquared(m.position)<144)
   const hit=ray.intersectObjects(targets,true).find(h=>h.object.visible&&targets.includes(h.object.parent))
   if(hit){impact(hit,hit.object.parent,u.source);u.life=0}
  }
  if(u.spin){m.rotation.x+=dt*1.4;m.rotation.z+=dt*.7}
  m.position.addScaledVector(u.v,dt)
  if((u.life-=dt)<=0){scene.remove(m);shots.splice(i,1)}
 }
}
function flight(dt){
 const enemies=ships.filter(s=>s.visible&&s.userData.enemy)
 const nearest=enemies.sort((a,b)=>a.position.distanceToSquared(player.position)-b.position.distanceToSquared(player.position))[0]
 const eligible=enemies.find(s=>player.position.distanceTo(s.position)<=38&&(s.userData.hp<=(s.userData.type?2:5)||s.userData.blackout>0))
 if(!boarding||!eligible||prize!==eligible)progress=0
 prize=eligible
 take.classList.toggle('hot',!!prize)
 take.textContent=progress?'Prise '+Math.round(progress*50)+' %':'Prise'
 if(boarding&&prize&&!player.userData.blackout){
  progress+=dt
  if(progress>=2){
   prize.userData.enemy=false;prize.userData.fire=0;prize.userData.hp+=2
   for(const m of prize.children)m.material=mats[0][m.name==='core'?3:1]
   captures++;progress=0;prize=null;boarding=false;msg='Prise · renfort allié';timer=2
  }
 }
 if(!enemies.includes(tracked)||!tracked?.userData.enemy)tracked=enemies.find(q=>q.userData.enemy)
 lead=lock&&tracked?solution(player,tracked,subsystem,type?58:85):null
 if(lead){
  const offset=lead.direction
  const delta=Math.atan2(offset.x,offset.y)-yaw
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*6)
  pitch+=(Math.asin(offset.z)-pitch)*Math.min(1,dt*6)
 }
 const focus=lock?tracked:nearest
 if(focus)$('hint').textContent=enemies.length+' hostiles · '+Math.round(player.position.distanceTo(focus.position))+' m · '+(lock?labels[subsystem]+(lead.found?' · suivi':' indisponible · centre'):'Cibler pour suivre')
 const dir=new V(Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch))
 for(const s of ships){
  if(!s.visible)continue
  const u=s.userData
  u.blackout=Math.max(0,(u.blackout||0)-dt)
  if(u.fire>0){
   // Vent a burning compartment by cutting thrust and weapons.
   const quiet=s===player?!holding&&!thrust:u.cool>0
   u.fire-=dt*(quiet?3:1)
   if(!quiet)u.heat=(u.heat||0)+dt
   if(u.heat>=4){u.hp--;u.heat=0;u.fire=0;if(!u.hp){s.visible=false;continue}}
   if(u.fire<=0)u.heat=0
  }
  u.cool-=dt*(s===player?1+ledger.cooling*.16:1)
  let d=dir
  if(s!==player){
   const target=ships.filter(q=>q.visible&&!!q.userData.enemy!==!!u.enemy).sort((a,b)=>a.position.distanceToSquared(s.position)-b.position.distanceToSquared(s.position))[0]
   if(!target)continue
   d=target.position.clone().sub(s.position)
   const range=d.length()
   d.normalize()
   if(!u.blackout&&!u.broken.engine){
    const closing=u.velocity.clone().sub(target.userData.velocity).dot(d)
    const request=T.MathUtils.clamp((range-30)*.26,-6,14)
    u.velocity.addScaledVector(d,dt*T.MathUtils.clamp(request-closing,-4,4))
   }
   if(u.cool<=0){fire(s,d.clone().addScaledVector(new V().randomDirection(),.075).normalize());u.cool+=1.2+Math.random()}
  }else{
   if(thrust&&!u.blackout)u.velocity.addScaledVector(d,dt*(u.broken.engine?2:13))
   s.rotation.set(pitch,0,-yaw,'ZXY')
   const ready=turret.update(s,lead?.direction||d,dt)
   if(holding){
    if(lead&&!u.broken.gun){if(ready)turret.fire(s,lead,shots)}
    else fire(s,d)
   }
  }
  u.velocity.clampLength(0,32);s.position.addScaledVector(u.velocity,dt)
  if(s===player)s.rotation.set(pitch,0,-yaw,'ZXY')
  else s.quaternion.setFromUnitVectors(new V(0,1,0),d)
 }
 const up=new V().crossVectors(new V(Math.cos(yaw),-Math.sin(yaw),0),dir)
 camera.up.copy(up);camera.position.copy(player.position).addScaledVector(dir,-17).addScaledVector(up,5.5)
 camera.lookAt(player.position.clone().addScaledVector(dir,46))
 if(!player.visible||!ships.some(q=>q.visible&&q.userData.enemy)){
  const won=player.visible
  const invader=owners[sector]||1+sector%3
  owners[sector]=won?0:invader
  // On a defeat the attacking fleet expands into an adjacent sector.
  if(!won)owners[(sector+1)%4]=invader
  else{
   const rival=(sector+2)%4
   if(owners[rival]&&owners[(rival+1)%4])owners[(rival+1)%4]=owners[rival]
  }
  try{localStorage.dominion=JSON.stringify(owners)}catch{}
  if(won){ledger.balance+=6+owners.filter(v=>!v).length+3*captures;saveYard()}
  reset();$('hint').textContent=won?owners.every(v=>!v)?'Campagne remportée · les quatre secteurs sont réunis':'Secteur conquis · contrôle du Dominion':'Défaite · secteur perdu'
 }
}
const canvas=r.domElement
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,yaw,pitch}}
canvas.onpointermove=e=>{
 if(!pointer)return
 const x=e.clientX-pointer.x,y=e.clientY-pointer.y
 if(Math.hypot(x,y)>6)pointer.drag=true
 yaw=pointer.yaw+x*.009;pitch=Math.max(-1.48,Math.min(1.48,pointer.pitch-y*.008))
}
canvas.onpointercancel=()=>pointer=null
canvas.onpointerup=e=>{
 if(pointer&&!pointer.drag&&sector<0){
  ray.far=100;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const hit=ray.intersectObject(player,true).find(h=>h.object.visible)
  if(hit)impact(hit,player)
 }
 pointer=null
}
reset()
let then=performance.now()
function frame(now){
 const dt=T.MathUtils.clamp((now-then)/1000,0,.05)*(wheel.open?0:slow?.25:1);then=now
 const u=player.userData,remaining=u.brake||0
 if(remaining>0){
  if(sector>=0)u.velocity.multiplyScalar(Math.pow(.15,Math.min(dt,remaining)/.8))
  u.brake=Math.max(0,remaining-dt)
 }
 const drift=sector>=0&&remaining>0?u.velocity.clone().applyQuaternion(player.quaternion.clone().invert()).normalize():null
 exhaust(now/1000,Math.min(1,remaining*7),u.broken,drift)
 if(wheel.open){r.render(scene,camera);requestAnimationFrame(frame);return}
 if(sector>=0)flight(dt)
 else{
  const shift=1-Math.exp(-dt*7)
  for(const m of player.children){
   const side=m.name==='port'?-1:m.name==='starboard'?1:0
   m.position.x+=((m.userData.mount||0)+side*(cut?2:0)-m.position.x)*shift
   m.position.z+=((cut&&m.name==='bridge'?1.5:0)-m.position.z)*shift
  }
  const halfAngle=Math.atan(Math.min(1,camera.aspect)*Math.tan(camera.fov*Math.PI/360))
  const dist=inspectionRadii[type]*(cut?1.39:1.074)/Math.sin(halfAngle)
  if(inside){pitch=Math.max(-1.5/dist,Math.min(pitch,10/dist));dock.reflect(player)}
  camera.up.set(0,0,1);camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(dist);camera.lookAt(0,0,0)
 }
 advance(dt);timer-=dt;fx.update(dt)
 if(cinema&&sector>=0)fx.view(camera,dt)
 const fault=player.userData.blackout>0?'Panne '+Math.ceil(player.userData.blackout)+' s':player.userData.fire>0?'Feu · cesse tir et poussée':''
 $('status').textContent=(type?'Salve':'Écarlate')+variantNames[type]+' · '+(fault|| (timer>0&&msg?msg:sector<0?'Inspection 3D':sectors[sector]+' · '+Math.round(player.userData.velocity.length())+' m/s'))+' · '+Math.max(0,player.userData.hp)+' PV'
 const mark=$('mark')
 mark.textContent=''
 if(lead&&sector>=0){
  camera.updateMatrixWorld()
  const p=lead.point.clone().project(camera)
  if(Math.abs(p.z)<1){
   mark.style.left=(50+p.x*50)+'%';mark.style.top=(50-p.y*50)+'%'
   mark.textContent=lead.found?'⌖':'◇'
  }
 }
 r.render(scene,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
