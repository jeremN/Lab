import {sling} from './fronde.js'
import {bombardment} from './bombardement.js'
import {tiltAfter,aftermath,cool,ejecta} from './impacts.mjs'
import {companion} from './compagnons.js'
import {excavate,binaryWorld,tides,season,tideAxis} from './dynamique.mjs?v=16'
import {plates,lavaStep,reservoirs} from './geosphere.mjs'
import {extraction,steering} from './pilotage.js'
import {belt} from './anneau.js'
import {oceanGrid,convection} from './fluides.mjs?v=15'
import {transfer} from './accretion.mjs?v=15'
import {observatory} from './observatoire.js'
import {fracture} from './fracture.mjs?v=15'
let split=null
import {biosphere} from './effets.js'
import {cluster,irradiance,drift} from './evolution.mjs?v=15'
import {mesh,planet,brush,climate,system,orbit,clamp,snapshot,recover,tectonics,nearest,forecast} from './monde.mjs?v=16'
import {heavens} from './ciel.js?v=15'
import {surface} from './sol.js?v=15'
const T=THREE,$=s=>document.getElementById(s),canvas=document.querySelector('canvas'),V=T.Vector3
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=matchMedia('(pointer:coarse)').matches
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.localClippingEnabled=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.001,320)
const catalogue=observatory(T,camera)
const root=new T.Group();scene.add(root)
const sun=new T.DirectionalLight(0xffefd6,2.4),sky=new T.HemisphereLight(0xc0eaff,0x94858c,1.08)
scene.add(sun,sky)
const budget=canvasBudget(45),geo=mesh(),key='tellure.v1'
let game,bodies,locked=false,stored=null
function fresh(seed){
 game=planet(geo,seed);bodies=system()
 for(let i=0;i<6;i++)climate(game,false)
}
try{
 const raw=stored=localStorage.getItem(key)
 if(raw){
  const result=recover(geo,raw);game=result.g;bodies=result.bodies;climate(game,false)
 }else fresh(53)
}catch{fresh(53);locked=true}
const air=heavens(scene,root,mobile,geo),soil=surface(root,geo,air.common)
const life=biosphere(root,air)
const quality=budget.mode==='auto'?(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=3?0:mobile?1:2):Math.min(2,budget.detail)
const tear=extraction(T,scene)
const pilot=steering(camera,scene,quality),ringView=belt(T,root,[360,760,1400][quality])
let repel=false,lastPull=null,swipe=new T.Vector3(),lavaClock=0,eruption=false
const home=new V(),light=new V(),normal=new V(),target=new V(),eye=new V(),north=new V(),east=new V(),axis=new V(0,0,1)
const ray=new T.Raycaster(),ptr=new T.Vector2(),pointers=new Map(),history=[]
let tool='move',tab='shape',yaw=-.42,pitch=.21,dist=3.9,want=dist,cut=false,follow=false,systemView=false
let nextClimate=0,nextOrbit=0,pause=false,speed=1,clock=0,day=0,dirty=true,elapsed=0,stamp=0,toast=0,autoSave=0,lastPaint=null
$('spin').checked=!reduced;$('day').checked=!reduced
function sync(){
 $('tilt').value=game.tilt??23;$('rotation').value=game.rotation??1
 $('level').value=game.sea*1000;$('climate').value=game.temp;$('degrees').textContent=game.temp+' °C'
}
sync()
function resize(){
 const w=innerWidth,h=innerHeight
 camera.aspect=w/h
 renderer.setPixelRatio(Math.min(2,budget.ratio(w,h)));renderer.setSize(w,h,false)
}
resize();addEventListener('resize',resize)
const globe=new T.IcosahedronGeometry(1,4)
const craterMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
const lunar=new T.MeshStandardMaterial({color:0xa69b92,flatShading:true})
const other=new T.MeshStandardMaterial({color:0xdc9a6d,flatShading:true})
const cold=other.clone(),mild=other.clone()
cold.color.setHex(0x9acaee);mild.color.setHex(0x5ca894)
for(const m of [cold,other,mild])companion(m,air.common.field)
const planetShape=new T.IcosahedronGeometry(1,quality===0?8:16)
let nearby=false
const stellar=new T.MeshBasicMaterial({color:0xffe6a1})
const objects=new Map(),routes=new T.Group();scene.add(routes)
const pathMat=new T.LineBasicMaterial({color:0x9ecce9,transparent:true,opacity:.37})
function predict(){
 routes.visible=systemView&&tool!=='sling'&&dist>9
 if(pilot.active)routes.visible=false
 if(!routes.visible||clock<nextOrbit)return
 nextOrbit=clock+1.6
 for(const o of routes.children)o.geometry.dispose()
 routes.clear()
 forecast(bodies).forEach((a,i)=>{
  if(!i||bodies[i].kind==='moon')return
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(a,3))
  routes.add(new T.Line(geo,pathMat))
 })
}
const sunSprite=document.createElement('canvas');sunSprite.width=sunSprite.height=128
const cx=sunSprite.getContext('2d'),glow=cx.createRadialGradient(64,64,5,64,64,64)
glow.addColorStop(0,'#fff0ae');glow.addColorStop(.24,'#ffb74c99');glow.addColorStop(1,'#ff691100')
cx.fillStyle=glow;cx.fillRect(0,0,128,128)
const flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(sunSprite),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
flare.scale.setScalar(13);scene.add(flare)
function syncBodies(){
 for(const [b,o] of objects)if(!bodies.includes(b)){if(o.userData.scar)o.geometry.dispose();scene.remove(o);objects.delete(b)}
 for(const b of bodies){
  if(b.kind==='home')continue
  if(!objects.has(b)){
   const o=new T.Mesh(b.kind==='world'?planetShape:globe,['sun','star'].includes(b.kind)?stellar:b.kind==='world'?other:lunar)
   if(b.kind==='star'){
    const halo=flare.clone()
    halo.position.set(0,0,0);halo.scale.setScalar(8);o.add(halo)
   }
   objects.set(b,o);scene.add(o)
  }
  const o=objects.get(b);o.position.copy(b);o.scale.setScalar(b.r)
  if(b.kind==='rock'){o.geometry=casting.stone;o.rotation.y=clock}
  if(b.kind==='moon'&&b.scar&&o.userData.scar!==b.scar){
    if(o.userData.scar)o.geometry.dispose()
    o.userData.scar=b.scar
    o.geometry=new T.IcosahedronGeometry(1,25)
    const p=o.geometry.attributes.position,d=new V(...b.scar),v=new V()
    const colors=[]
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i)
      const r=v.distanceTo(d)/b.scar[3],rim=Math.exp(-90*(r-.87)**2)
      const dent=Math.max(0,1-r*r)
      v.multiplyScalar(1+b.scar[3]*(.09*rim-.31*dent))
      p.setXYZ(i,v.x,v.y,v.z)
      const l=.46-.32*dent+.28*rim
      colors.push(l,l*.85,l*.77)
    }
    o.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    o.geometry.computeVertexNormals();o.material=craterMat
  }
  if(b.kind==='world'){
   const flux=irradiance(bodies,b,game.years)
   o.geometry=planetShape
   o.rotation.y=.27*clock+b.m*39
   o.rotation.z=.38*Math.cos(21*b.m)
   o.material=flux<.55?cold:flux>1.45?other:mild
  }
  if(b.kind==='ejecta'){o.geometry=globe;o.material=lunar}
  if(b.kind==='sun')flare.position.copy(o.position)
 }
 home.copy(bodies[1]);root.position.copy(home);air.common.center.value.copy(home)
}
const casting=bombardment(scene,camera),bow=sling(scene,camera,casting.stone)
let lunarTarget=null,catastrophe=null,reentry=0,axisUntil=0,freezeUntil=0
let launchSpeed=1,angled=false
const mode=()=>tool==='drop'||tool==='lunar'
function moons(){return bodies.filter(b=>b.kind==='moon'&&!b.fall)}
function focusMoon(m){
 lunarTarget=m
 if(m){
   const out=new V().copy(m).sub(home).normalize()
   yaw=Math.atan2(out.x,out.z);pitch=Math.asin(out.y)
   want=5.1*m.r
 }else want=5.1
}
function castBegin(e){
 if(bodies.length>=16){message('16 corps · Annule une pose ou attends une collision');return}
 if(tool==='create'){casting.start(e,bodies[0],tool);return}
 if(!lunarTarget){
   const m=moons().find(o=>{
     const p=new V().copy(o).project(camera)
     return Math.abs(p.z)<1&&Math.hypot((p.x+1)*innerWidth/2-e.clientX,(1-p.y)*innerHeight/2-e.clientY)<21
   })
   if(m){focusMoon(m);actions()}
 }
 casting.start(e,lunarTarget||bodies[1],tool)
}
function release(e){
 if(!casting.active)return
 casting.move(e)
 const b=casting.update(bodies,launchSpeed,angled)
 casting.cancel()
 if(!b){message('Espace occupé · Essaie un autre emplacement');return}
 remember();bodies.push(b);actions()
 if(pause)$('pause').click()
 message(b.kind==='world'?'Planète ajoutée · Orbites recalculées':'Chute en cours')
}
const pole=new T.Line(new T.BufferGeometry().setFromPoints([new V(0,-1.47,0),new V(0,1.47,0)]),new T.LineDashedMaterial({color:0xffe791,dashSize:.062,gapSize:.025}))
pole.computeLineDistances();root.add(pole)
function climateView(){
 const tilt=(game.tilt??23)*Math.PI/180
 pole.visible=!lunarTarget&&!cut&&(tab==='sky'||clock<axisUntil)
 pole.quaternion.setFromUnitVectors(new V(0,1,0),new V(...(game.axis||[Math.sin(tilt),Math.cos(tilt),0])))
 const transmission=Math.exp(-(game.dust||0))
 sun.intensity=2.4*(.15+.85*transmission)
 sky.intensity=1.08*(.3+.7*transmission)
 sky.color.setHex(0xc0eaff).lerp(new T.Color(0xff7143),Math.min(1,game.fire||0))
 const temp=80*(game.fire||0)-(game.winter||0)
 const report=[]
 if(tab==='sky'||clock<axisUntil)report.push('Axe '+(game.tilt??23).toFixed(1)+'°')
 if(reentry&&clock<freezeUntil)report.push(reentry+' retombée'+(reentry>1?'s':''))
 if(Math.abs(temp)>1)report.push((temp<-8?'Hiver d’impact ':temp>8?'Surchauffe ':'')+(temp>0?'+':'')+Math.round(temp)+' °C')
 if((game.dust||0)>.08)report.push('Soleil '+Math.round(transmission*100)+' %')
 $('report').textContent=report.join(' · ')
}
const fragments=new T.Group();root.add(fragments)
const debris=Array.from({length:90},(_,i)=>{
 const o=new T.Mesh(globe,i%4?lunar:stellar);fragments.add(o);o.visible=false;return o
})
// The wave front travels over the crust. Ash expands from the local impact frame.
const plume=new T.BufferGeometry(),ashCount=[100,200,360][quality]
const ashPos=new T.BufferAttribute(new Float32Array(ashCount*3),3)
plume.setAttribute('position',ashPos)
const ash=new T.Points(plume,new T.PointsMaterial({map:flare.material.map,transparent:true,size:.11,color:0xdf9a69,depthWrite:false}))
ash.visible=false;ash.frustumCulled=false;root.add(ash)
const burst={origin:new V(),tangent:new V(),cross:new V(),time:-100,power:0}
function erupt(p,power){
 burst.origin.copy(p);burst.time=clock;burst.power=Math.min(1.7,power)
 burst.tangent.set(0,Math.abs(p.y)<.9?1:0,Math.abs(p.y)<.9?0:1).cross(p).normalize()
 burst.cross.crossVectors(p,burst.tangent)
 air.common.hit.value.set(p.x,p.y,p.z,clock)
 air.common.power.value=burst.power
}
function plumeFrame(){
 const t=clock-burst.time
 ash.visible=t<3.6&&!cut&&!systemView
 if(!ash.visible)return
 ash.material.opacity=.55*(1-t/3.6)
 const h=1+Math.max(game.sea,nearest(game.cells,burst.origin).h)
 for(let i=0;i<ashCount;i++){
   const angle=i*2.39996+.17*t,r=(.05+.12*t)*burst.power*(.6+.4*Math.sin(i*31))
   const y=h+(.1+.1*Math.cos(i*13))*Math.sqrt(t)*burst.power
   const x=r*Math.cos(angle),z=r*Math.sin(angle)
   const {origin:a,tangent:b,cross:c}=burst
   ashPos.setXYZ(i,y*a.x+x*b.x+z*c.x,y*a.y+x*b.y+z*c.y,y*a.z+x*b.z+z*c.z)
 }
 ashPos.needsUpdate=true
}
function shatter(p){
 for(const o of debris){
  const v=new V(Math.random()-.5,Math.random()-.5,Math.random()-.5)
  o.position.copy(p);o.scale.setScalar(.006+Math.random()*.018)
  o.userData={v:v.addScaledVector(p,.49),life:.4+Math.random()*1.8}
  o.visible=true
 }
}
function message(txt){$('status').textContent=txt;toast=performance.now()+3600}
function remember(){
 nextOrbit=0
 history.push(snapshot(game,bodies));if(history.length>6)history.shift()
}
function save(){
 if(locked||pilot.active)return false
 try{
  if(localStorage.getItem(key)!==stored){locked=true;message('Monde modifié ailleurs · sauvegarde suspendue');return false}
  const data=snapshot(game,bodies);localStorage.setItem(key,data);stored=data;return true
 }
 catch{locked=true;message('Stockage indisponible · session temporaire');return false}
}
if(locked)message('Copie illisible ou stockage bloqué · session temporaire')
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
let ocean,world,sea,waterTime=0,magma=convection(),wasCut=false,acc=0,stirPoint=null
function fluids(dt){
 if(world===game&&sea!==game.sea&&Math.abs(game.sea-sea)<.002){
   const delta=game.sea-sea
   for(const c of game.cells)ocean.depth[c.id]=Math.max(0,ocean.depth[c.id]+Math.max(0,game.sea-c.h)-Math.max(0,sea-c.h))
   sea=game.sea
 }
 if(world!==game||sea!==game.sea){
   if(world!==game){magma=convection();eruption=game.cells.some(c=>c.lava>0)}
   world=game;sea=game.sea;ocean=oceanGrid(game.cells,sea)
   waterTime=1
 }
 acc+=dt
 while(acc>=1/30){
   if(!systemView&&!cut){
     ocean.force(tideAxis(bodies,day),game.pressure??1)
     waterTime=Math.max(.1,waterTime)
   }
   if(waterTime>0){
     ocean.step(1/60);ocean.step(1/60)
     waterTime-=1/30
   }
   if(cut||clock%1<.14)magma.step(1/30)
   if(eruption&&(lavaClock+=1/30)>.16){
     eruption=lavaStep(game);lavaClock=0;dirty=true
   }
   acc-=1/30
 }
 if(cut){
   const image=air.mantle.image.data
   for(let i=0;i<image.length;i++)image[i]=Math.round(255*magma.heat[i])
   air.mantle.needsUpdate=true
 }
 if((waterTime>0&&dt>0)||wasCut!==cut||dirty||(air.ocean.userData.active&&dt>0)){
   air.ocean.userData.active=waterTime>0
   const levels=air.ocean.geometry.attributes.levels
   for(const c of game.cells){
     const depth=ocean.depth[c.id]
     const change=Math.abs(depth-levels.getY(c.id))
     const surge=dt>0?Math.max(change,levels.getZ(c.id)*Math.exp(-dt*7)):levels.getZ(c.id)
     levels.setXYZ(c.id,1+(depth>.00001?c.h+depth:Math.min(c.h,game.sea)),depth,waterTime>0?surge:0)
   }
   levels.needsUpdate=true
 }
 wasCut=cut
}
function shock(dir,r,strength){
 fluids(0)
 erupt(dir,strength)
 ocean.strike(dir,r,strength)
 waterTime=12
 const p=dir.clone().applyQuaternion(air.core.quaternion.clone().invert())
 const length=Math.hypot(p.x,p.y)||1
 magma.stir(.8*p.x/length,.8*p.y/length,0,0,strength)
}
function stir(e){
 ptr.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(ptr,camera)
 const hit=ray.intersectObject(air.core,false)[0]
 if(!hit)return
 const p=air.core.worldToLocal(hit.point)
 const r=p.length()
 if(r<.44||r>.98)return
 const dx=stirPoint?p.x-stirPoint.x:0,dy=stirPoint?p.y-stirPoint.y:0
 magma.stir(p.x,p.y,clamp(dx*170,-20,20),clamp(dy*170,-20,20))
 stirPoint=p
}
function vent(){
 let best=0
 for(let i=0;i<magma.heat.length;i++){
   const x=(i%magma.size+.5)*2/magma.size-1,y=(Math.floor(i/magma.size)+.5)*2/magma.size-1
   const r=Math.hypot(x,y)
   if(r>.84&&r<.9&&(!best||magma.heat[i]>magma.heat[best]))best=i
 }
 const x=(best%magma.size+.5)*2/magma.size-1,y=(Math.floor(best/magma.size)+.5)*2/magma.size-1
 const dir=new V(x,y,0).normalize().applyQuaternion(air.core.quaternion)
 const strength=.55+magma.heat[best]*1.4
 remember()
 shock(dir,.22,strength)
 brush(game,dir,'lava',.22,strength);eruption=true
 uncut();adjust();actions()
 pitch=Math.asin(dir.y);yaw=Math.atan2(dir.x,dir.z)
 message('Percée du manteau · soulèvement et vague locale')
}
function rebuild(){soil.update(game);life.update(game);dirty=false}
function adjust(){
 climate(game,false);dirty=true;sync();waterTime=Math.max(waterTime,2)
}
function uncut(){if(cut)dirty=true;cut=false;soil.cut(false);air.core.visible=false}
function restoreGlobe(){
 if(!split)return
 split.dispose();split=null;root.visible=flare.visible=true
 for(const o of objects.values())o.visible=true
}
function reset(){
 bow.clear();casting.cancel();lunarTarget=null;catastrophe=null;reentry=0
 tear.clear();nearby=false;burst.time=-100;air.common.hit.value.w=-100
 pilot.end(false);lastPull=null;swipe.setScalar(0)
 restoreGlobe()
 catalogue.update(bodies,game.years,false)
 for(const o of debris)o.visible=false
 uncut();follow=systemView=false;tool='move';want=3.9;yaw=-.42;pitch=.21;actions()
}
function eject(a,dir,mass,power){
 const count=Math.min(8,16-bodies.length)
 if(count<=0)return
 const side=new V().crossVectors(dir,Math.abs(dir.y)<.9?new V(0,1,0):new V(1,0,0)).normalize()
 const up=new V().crossVectors(dir,side),kick=new V()
 if(power>.31){
   game.ring=new V().crossVectors(dir,side).normalize().toArray()
   $('rings').checked=true
 }
 const r=1.25,mu=a.m,m=Math.min(mass,.01*mu)/count
 for(let i=0;i<count;i++){
   const t=i*2.39996
   const velocity=side.clone().multiplyScalar(.64+.49*power+.12*Math.cos(t))
     .addScaledVector(up,.17*Math.sin(t)).addScaledVector(dir,.12+.32*power)
     .multiplyScalar(Math.sqrt(mu/r))
   const pos=dir.clone().multiplyScalar(r).addScaledVector(up,(i-count*.5)*.084)
   bodies.push({x:a.x+pos.x,y:a.y+pos.y,z:a.z+pos.z,vx:a.vx+velocity.x,vy:a.vy+velocity.y,vz:a.vz+velocity.z,m,r:.02,kind:'ejecta'})
   kick.addScaledVector(velocity,m)
 }
 a.m-=m*count
 a.vx-=kick.x/a.m;a.vy-=kick.y/a.m;a.vz-=kick.z/a.m
 nextOrbit=0
}
function collision(a,b,hit){
 nextOrbit=0
 const dir=new V().copy(b).sub(a).normalize()
 if(a.kind==='home'){
   const old=game.tilt??23
   tiltAfter(game,a.m,b,hit);axisUntil=clock+12
   const c=nearest(game.cells,dir)
   aftermath(game,hit,c.h<game.sea);cool(game,0)
   const strength=clamp(2.4*hit.severity**.21,.055,2.1)
   const radius=clamp(.36*strength,.045,.85)
   shock(dir,radius,strength)
   brush(game,dir,'impact',radius,strength)
   if(strength>.45)shatter(dir)
   if(hit.severity>.012){
     for(const cell of game.cells){
       const heat=clamp(hit.severity*4+Math.max(0,dir.dot(cell)-.5)*strength)
       cell.heat=Math.max(cell.heat,heat);cell.green*=1-heat
       if(heat>.78)cell.lava=.012
     }
     eruption=true
   }
   adjust()
   if(hit.broken){catastrophe={dir,energy:Math.min(2.2,1.25*Math.sqrt(hit.severity))};return}
   if(b.kind==='ejecta'){reentry++;freezeUntil=clock+12;return}
   if(hit.severity>.000001)ejecta(bodies,a,dir,hit)
   if(hit.severity>.0002){
     const n=new V(...hit.angular)
     if(n.lengthSq()>1e-12){game.ring=n.normalize().toArray();$('rings').checked=true}
   }
   message((strength<.45?'Impact local':'Impact majeur')+' · Axe '+old.toFixed(1)+'° → '+game.tilt.toFixed(1)+'°')
 }else if(a.kind==='moon'){
   a.scar=[dir.x,dir.y,dir.z,clamp(.9*hit.severity**.21,.08,.72)]
   if(b.kind!=='ejecta')ejecta(bodies,a,dir,hit)
   if(hit.broken){a.kind='ejecta';message('Lune disloquée · Débris en vol')}
   else if(b.kind!=='ejecta')message('Impact lunaire · Cratère et recul')
 }else if(b.kind!=='ejecta')message(bow.hit(a,b)||'Fusion orbitale · masse réunie')
}
function satellite(){
 if(bodies.length>=16){message('Limite de 16 corps');return}
 const a=bodies[1],t=bodies.length*2.4,r=2.2+Math.random()*.89,v=Math.sqrt(a.m/r)
 bodies.push({x:a.x+Math.cos(t)*r,y:a.y,z:a.z+Math.sin(t)*r,vx:a.vx-v*Math.sin(t),vy:a.vy+.07,vz:a.vz+v*Math.cos(t),m:.002,r:.127,kind:'moon'})
}
function experiment(genesis,energy=1,axis){
 repel=false;const orientation=[yaw,pitch]
 reset()
 ;[yaw,pitch]=orientation
 if(dirty)rebuild()
 split=fracture(T,geo,game,soil.land,genesis,energy,axis,quality)
 root.visible=routes.visible=flare.visible=false
 for(const o of objects.values())o.visible=false
 split.system.position.copy(home);scene.add(split.system)
 split.tick(0);want=genesis?9:5.8
 split.waiting=genesis
 if(pause)$('pause').click()
 actions()
 message(genesis?'Maintiens le doigt pour attirer les roches':'Glisse pour attirer les fragments · Deux doigts pour tourner')
}
function form(){
 const big=split.bodies.reduce((a,b)=>a.m>b.m?a:b)
 if(big.m<.5)return
 remember()
 const oldSeed=game.seed
 // Only the dominant body becomes editable. Transfer its mass, heat and spin
 // to the existing terrain for reunions, or to a new seed after genesis.
 if(split.genesis){
   game=planet(geo,(oldSeed+Math.round(1e6*big.m+1e4*big.sy))>>>0)
 }
 const axis=new V(big.sx,big.sy,big.sz)
 const bulge=Math.min(.052,axis.length()*.18)
 axis.normalize()
 for(const c of game.cells){
   c.h=clamp(c.h+bulge*(1/3-axis.dot(c)**2),-.19,.235)
   c.heat=Math.max(c.heat,big.heat*(.6+.4*Math.sin(20*c.h)))
 }
 const companions=transfer(bodies,split.bodies,big)
 reset();adjust();syncBodies()
 if(companions)want=7
 message(companions?'Monde formé · '+companions+' corps secondaires en vol':'Monde formé · Annuler restaure le monde précédent')
}
function pull(e){
 ptr.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(ptr,camera)
 const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,home)
 const p=ray.ray.intersectPlane(plane,new V())
 if(!p)return
 split.manual=true;want=dist
 split.waiting=false
 p.sub(home);p.repel=repel
 const now=performance.now()
 if(lastPull)swipe.subVectors(p,lastPull.p).multiplyScalar(260/Math.max(16,now-lastPull.time)).clampLength(0,3.8)
 lastPull={p,time:now}
 split.attract(p,camera.quaternion)
}
let charge=null
function aim(e){
 ptr.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(ptr,camera)
 return ray.intersectObject(soil.land,false)[0]?.point.sub(home).normalize()
}
function strike(e){
 const dir=aim(e)||charge.dir
 const power=clamp((performance.now()-charge.time)/2100)
 charge=null
 if(!dir)return
 if(power>=.8){experiment(false,.85+(power-.8)*2.1,dir);return}
 remember()
 shock(dir,Math.min(.52,+$('brush').value*.01+power*.4),.84+power*1.65)
 brush(game,dir,'impact',Math.min(.52,+$('brush').value*.01+power*.4),.84+power*1.65)
 shatter(dir);adjust();actions()
 if(power>=.32){
   eject(bodies[1],dir,.0006*power,power)
   message('Éjection · observe les retombées')
 }else message('Impact · cratère')
}
const sets={
 shape:[['genesis','Genèse'],['move','Tourner'],['mountain','Élever'],['sea','Creuser'],['wave','Vague'],['undo','Annuler']],
 life:[['move','Tourner'],['rain','Pluie'],['forest','Forêt'],['bug','Suivre'],['undo','Annuler']],
 rock:[['fracture','Fracturer'],['slice','Coupe'],['plates','Plaques'],['eon','+1 Ga'],['lava','Volcan'],['impact','Cratère'],['undo','Annuler']],
 sky:[['drop','Astéroïde'],['sling','Fronde'],['system','Système'],['twin','Scinder'],['tear','Arracher'],['moon','Lune +'],['create','Planète +'],['binary','Binaire'],['ring','Anneaux'],['undo','Annuler']]
}
function actions(){
 $('actions').replaceChildren();$('fallbar').hidden=!mode()
 const items=tool==='sling'?[['sizeShot','Tir · '+bow.size],['undo','Annuler'],['backSky','Système'],['system','Globe']]:mode()?[['drop','Astéroïde'],['lunar','Lune'],['targetMoon',lunarTarget?'Cible · Lune '+(moons().indexOf(lunarTarget)+1):'Cible · Tellure'],['undo','Annuler'],['exitDrop','Retour']]:split?[['repel',repel?'Repousser':'Attirer'],['form','Former'],['retry','Rejouer'],['fracture','Retour']]:systemView?[['system','Globe'],['near',nearby?'Large':'Proche'],['sling','Fronde'],['launch','Lancer'],['drag','Déplacer'],['create','Planète +'],['undo','Annuler']]:cut?[['slice','Refermer'],['vent','Percée'],['undo','Annuler']]:sets[tab]
 for(const [id,name] of items){
  const b=document.createElement('button');b.textContent=name;b.id=id
  b.setAttribute('aria-pressed',String(id==='repel'?repel:id==='slice'?cut:id==='bug'?follow:id==='system'?systemView&&tool==='move':id==='ring'?$('rings').checked:id===tool))
  b.disabled=id==='form'||id==='undo'&&!history.length&&!split;b.onclick=()=>choose(id);$('actions').append(b)
 }
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.tab)))
}
function choose(id){
 if(id==='sizeShot'){bow.cycle();actions();return}
 if(id==='backSky'){bow.clear();tool='move';actions();return}
 if(id==='sling'){
   reset();systemView=true;tool='sling';yaw=0;pitch=1.48;dist=want=56
   view(0);actions();message('Pose dans le vide · Tire en arrière · Relâche');return
 }
 if(id==='undo'&&tool==='sling'&&history.length){
   const prev=recover(geo,history.pop());game=prev.g;bodies=prev.bodies;adjust()
   choose('sling');message('Tir annulé · Essaie un autre angle');return
 }
 if(id==='drop'||id==='lunar'){
   tool=id;casting.cancel()
   if(!lunarTarget)want=5.1
   actions();message('Maintiens pour grossir · Relâche pour lancer')
   return
 }
 if(id==='targetMoon'){
   const all=moons()
   if(!all.length){message('Aucune lune · Retour puis Lune +');return}
   focusMoon(all[all.indexOf(lunarTarget)+1]||null);actions();return
 }
 if(id==='exitDrop'){reset();return}
 if(id==='create'){
   if(!systemView)choose('system')
   tool=tool==='create'?'move':'create'
   if(nearby){nearby=false;want=56}
   actions();message('Maintiens puis déplace la planète · Relâche pour la créer');return
 }
 if(id==='vent'){vent();return}
 if(id==='near'){
   nearby=!nearby;want=nearby?11:56
   actions();return
 }
 if(id==='repel'){repel=!repel;actions();message(repel?'Repousse la matière':'Attire puis lance en glissant');return}
 if(id==='launch'||id==='drag'){
   tool=tool===id?'move':id;actions()
   message(tool==='launch'?'Tire depuis un astre pour lui donner une impulsion':tool==='drag'?'Déplace un astre · La courbe dorée prédit sa trajectoire':'Glisse pour tourner')
   return
 }
 if(id==='twin'){
   if(bodies.length>=16){message('Limite de 16 corps');return}
   remember();binaryWorld(bodies);reset();yaw=-1.28;pitch=.47;want=8.75;syncBodies()
   message('Deux mondes · Ouvre Système pour les piloter')
   return
 }
 if(split){
  if(id==='form')form()
  else if(id==='retry')experiment(split.genesis,split.energy,split.axis)
  else reset()
  return
 }
 if(id==='fracture'||id==='genesis'){experiment(id==='genesis');return}
 if(id==='undo'){
  if(history.length){const prev=recover(geo,history.pop());game=prev.g;bodies=prev.bodies;adjust();reset();message('État précédent restauré')}
  return
 }
 if(id==='system'){
  if(systemView)reset()
  else{reset();systemView=true;nextOrbit=0;want=56;pitch=1.07;yaw=0;message('Gravité mutuelle · distances stylisées')}
 }else if(id==='ring')$('rings').checked=!$('rings').checked
 else if(id==='binary'){
  remember()
  bodies=cluster(system(),game.seed+Math.floor(game.years/25000))
  reset();systemView=true;want=innerWidth<innerHeight?156:129;pitch=1.38;yaw=0;nextOrbit=0
  message('Deux soleils · Annuler restaure les orbites')
 }

 else if(id==='moon'){remember();satellite();if(!systemView)want=6.9}

 else if(id==='slice'){
  if(cut)reset()
  else{reset();cut=true;soil.cut(true);air.core.visible=true;want=3.95;message('Brasse le manteau · Percée soulève le point le plus chaud')}
  dirty=true
 }else if(id==='eon'){
  remember()
  for(let i=0;i<16;i++){game.years+=62500000;drift(game);plates(game,magma)}
  eruption=true
  game.forcing=clamp(irradiance(bodies,bodies[1],game.years)-1,-1,1)*18
  adjust();message('Un milliard d’années · extrapolation géologique')
 }else if(id==='plates'){remember();for(let i=0;i<5;i++)plates(game,magma);eruption=true;adjust();message('Convergence · failles et subduction')}
 else if(id==='bug'){
  if(follow)reset()
  else if(soil.bugs[0].group.visible){reset();follow=true;want=.074;message('Coccinelle · glisse pour reprendre la caméra')}
  else message('Crée des terres tempérées pour accueillir la vie')
 }else{
  if(split||cut||follow||systemView)reset()
  tool=id
  if(id==='tear')message('Tire depuis la surface · Relâche pour lancer')
  else if(id==='wave')message('Touche la mer ou glisse pour pousser l’eau')
  else if(id==='impact')message('Touche pour creuser · Maintiens pour éjecter ou fracturer')
  else if(id!=='move')message('Un doigt pour peindre · deux pour naviguer')
 }
 actions()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 tab=b.dataset.tab;if(mode()||split||cut||follow||systemView)reset();tool='move';actions()
})
$('angle').onclick=()=>{angled=!angled;$('angle').textContent=angled?'Oblique':'Direct'}
$('force').onclick=()=>{launchSpeed=launchSpeed===1?3:launchSpeed===3?0:1;$('force').textContent=['Chute libre','Rapide','','Extrême'][launchSpeed]}
document.addEventListener('visibilitychange',()=>{if(document.hidden){casting.cancel();bow.cancel()}})
$('new').onclick=()=>{
 if(!confirm('Créer un nouveau monde ? Annuler permettra de revenir au précédent pendant cette session.'))return
 remember();fresh(Math.floor(Math.random()*1e6));sync();reset();dirty=true
}
$('home').onclick=reset
for(const id of ['tilt','rotation'])$(id).onchange=()=>{remember();game[id]=+$(id).value;if(id==='tilt')delete game.axis;actions()}
$('options').onclick=()=>{$('info').textContent=soil.update(game)+' · Glace '+Math.round(100*game.cells.filter(c=>c.ice>.001).length/game.cells.length)+' % · Air '+Math.round(100*(game.pressure??1))+' % · Physique '+['Éco','Standard','Haute'][quality];$('settings').showModal()}
$('art').onchange=()=>{air.common.art.value=$('art').selectedIndex;soil.land.material.flatShading=!!$('art').selectedIndex;soil.land.material.needsUpdate=true}
$('level').onchange=()=>{remember();game.sea=+$('level').value/1000;delete game.water;sea=NaN;adjust();actions()}
$('climate').onchange=()=>{remember();game.temp=+$('climate').value;adjust();actions()}
$('rings').onchange=actions
$('save').onclick=()=>{$('info').textContent=save()?'Monde enregistré sur cet appareil':'Stockage indisponible ou copie incompatible'}
$('photo').onclick=()=>canvas.toBlob(b=>{
 if(!b)return
 const link=document.createElement('a');link.download='Tellure-'+game.seed+'.png';link.href=URL.createObjectURL(b);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
})
$('pause').onclick=()=>{pause=!pause;$('pause').textContent=pause?'▶':'II';$('pause').setAttribute('aria-label',pause?'Reprendre':'Suspendre')}
$('speed').onclick=()=>{speed=speed===1?10:speed===10?100:1;$('speed').textContent='×'+speed}
function zoom(f){
 if(split)split.manual=true
 if(follow)follow=false
 want=clamp(want*f,systemView?(nearby?5:10):split?1.55:cut?2.45:.086,systemView?180:split?20:10)
 actions()
}
$('plus').onclick=()=>zoom(.68);$('minus').onclick=()=>zoom(1.47)
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))}
function wave(e){
 ptr.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(ptr,camera)
 const hit=ray.intersectObject(air.ocean,false)[0]
 if(!hit)return
 const p=hit.point.sub(home).normalize(),radius=Math.max(.12,+$('brush').value*.01)
 if(lastPaint&&lastPaint.distanceTo(p)<radius*.63)return
 fluids(0)
 if(ocean.depth[nearest(game.cells,p).id]<.0001){
   if(!lastPaint)message('Vise une zone en eau')
   return
 }
 ocean.strike(p,radius,lastPaint ? .65 : 1.55)
 waterTime=12;lastPaint=p
 message(pause?'Vague préparée · Relance le temps':'Vague · Observe les reflets sur la côte')
}
function paint(e){
 if(tool==='wave'){wave(e);return}
 ptr.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(ptr,camera)
 const hit=ray.intersectObject(soil.land,false)[0]
 if(!hit)return
 const dir=hit.point.sub(home).normalize(),radius=+$('brush').value*.01
 if(lastPaint&&lastPaint.distanceTo(dir)<radius*.16)return
 const first=!lastPaint
 if(first){remember();actions()}
 if(tool==='lava'){shock(dir,radius,1);eruption=true}
 if(['mountain','sea'].includes(tool))waterTime=6
 brush(game,dir,tool,radius,first?1:.52);dirty=true;lastPaint=dir
 if(tool==='impact')shatter(dir)
}
const gap=()=>{const [a,b]=pointers.values();return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0}
let gesture=false
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size>1){bow.cancel();casting.cancel();gesture=true;charge=null;tear.clear();pilot.end(false);split?.attract(null);lastPull=null}
 else if(tool==='sling')message(bow.begin(e,bodies))
 else if(mode()||tool==='create')castBegin(e)
 else if(systemView&&tool!=='move'){
   if(!pilot.begin(e,bodies,tool==='drag'))message('Touche directement une planète ou une lune')
 }
 else if(cut)stir(e)
 else if(split)pull(e)
 else if(tool==='tear'){
   if(bodies.length>=16)message('Limite de 16 corps')
   else tear.start(aim(e),e)
 }
 else if(tool==='impact')charge={time:performance.now(),dir:aim(e)}
 if(follow){follow=false;actions()}
}
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return
 const d=gap();pointers.set(e.pointerId,e)
 if(d)zoom(d/Math.max(1,gap()))
 if(tool==='sling'){
   const txt=bow.drag(e,bodies)
   if(txt)message(txt)
   return
 }
 if(!gesture&&(mode()||tool==='create')){casting.move(e);return}
 if(tear.active){
   const ratio=tear.drag(e,bodies,east,north,+$('brush').value*.01)
   if(ratio!==undefined)message('Lancer · '+ratio.toFixed(2)+' × vitesse circulaire')
   return
 }
 if(systemView&&!gesture&&tool!=='move'){
   if(pilot.active)pilot.drag(e,bodies)
   return
 }
 if(cut&&!gesture){stir(e);return}
 if(split&&!gesture){pull(e);return}
 if(tool==='move'||gesture){
  const k=Math.min(1,dist)*.006/(d?2:1)
  yaw-=(e.clientX-prev.clientX)*k;pitch=clamp(pitch+(e.clientY-prev.clientY)*k,-1.49,1.49)
 }else if(tool!=='tear'&&tool!=='impact'&&tool!=='lava')paint(e)
}
function end(e){
 if(!pointers.has(e.pointerId))return
 if(tool==='sling'){
   if(e.type==='pointerup'&&!gesture){
     const rock=bow.drag(e,bodies,true)
     if(rock){
       remember();bodies.push(rock);actions()
       if(pause)$('pause').click()
       message('Or · Trajet réel   /   Bleu · Prévision')
     }
   }else bow.cancel()
 }else if(mode()||tool==='create'){
   if(e.type==='pointerup'&&!gesture)release(e)
   else casting.cancel()
 }else if(systemView&&tool!=='move'){
   if(pilot.active&&e.type==='pointerup'&&pilot.moved){
     pilot.drag(e,bodies,true)
     if(pilot.body===bodies[1]&&new V().copy(bodies[1]).distanceTo(bodies[0])<bodies[0].r+1){
       pilot.end(false);message('Trajet annulé · la planète chevauche son étoile')
       pointers.delete(e.pointerId);return
     }
     const original=pilot.initial
     const i=bodies.findIndex(b=>b===pilot.body)
     if(i!==-1){
       Object.assign(bodies[i],original);remember()
       pilot.drag(e,bodies,true)
     }
     pilot.end(true);actions();message('Trajectoire modifiée · Annuler pour revenir')
   }else pilot.end(false)
 }else if(tool==='tear'){
   if(tear.active&&e.type==='pointerup'){
     const {n,t,speed,radius}=tear.drag(e,bodies,east,north,+$('brush').value*.01,true)
     if(speed>.08){
       remember();excavate(bodies,n,t,speed,radius)
       shock(n,radius,1);brush(game,n,'impact',radius,1);shatter(n);adjust()
       want=6.9;actions();message('Fragment lancé · Observe son orbite')
     }
   }
   tear.clear()
 }else if(split&&!gesture){
   if(e.type==='pointerup'&&lastPull&&performance.now()-lastPull.time<130)split.fling(swipe)
   lastPull=null;swipe.setScalar(0);split.attract(null);split.manual=false
 }
 else if(e.type==='pointerup'&&!gesture&&tool!=='move'){
   if(tool==='impact'){if(charge)strike(e)}
   else paint(e)
 }
 charge=null;stirPoint=null
 pointers.delete(e.pointerId)
 if(!pointers.size){
  if(lastPaint&&tool!=='wave')adjust()
  lastPaint=null;gesture=false
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
function view(dt){
 dist+=(want-dist)*(1-Math.exp(-dt*6))
 if(follow){
  const bug=soil.bugs[0].group
  if(!bug.visible){reset();message('La coccinelle a quitté la surface')}
  else{normal.copy(bug.position).normalize();pitch=Math.asin(normal.y);yaw=Math.atan2(normal.x,normal.z)}
 }
 normal.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 east.set(Math.cos(yaw),0,-Math.sin(yaw));north.crossVectors(normal,east).normalize()
 const local=lunarTarget?0:clamp((2.1-dist)/1.53)
 let radius=1
 if(local>0)radius=follow?soil.bugs[0].group.position.length():1+Math.max(game.sea,nearest(game.cells,normal).h)
 target.copy(pilot.body===bodies[1]?pilot.initial:home).addScaledVector(normal,radius*local)
 if(lunarTarget)target.copy(lunarTarget)
 if(systemView&&!nearby)target.lerp(bodies[0],clamp((dist-4)/28))
 const tilt=local*clamp((.55-dist)*2.1)*.86
 camera.position.copy(target).addScaledVector(normal,dist*Math.cos(tilt)).addScaledVector(north,-dist*Math.sin(tilt))
 camera.up.copy(north);camera.lookAt(target)
 const factor=clamp((dist-.9)/2)
 const frameScale=1+factor*(camera.aspect>.88?(innerHeight<520?.59:.31):.09)
 camera.fov=2*Math.atan(.365*frameScale/Math.min(1,camera.aspect))*180/Math.PI
 camera.setViewOffset(innerWidth,innerHeight,0,factor*Math.min(42,innerHeight*.057),innerWidth,innerHeight)
 camera.near=dist>12?.1:.001;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 air.sky.position.copy(camera.position)
 if(cut){
  eye.copy(normal).addScaledVector(east,.94).normalize()
  soil.clip.setFromNormalAndCoplanarPoint(eye.clone().negate(),home)
  air.core.quaternion.setFromUnitVectors(axis,eye);air.core.scale.setScalar(.999+game.sea)
 }
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.09,(now-stamp)/1000);stamp=now
 if(document.hidden)return
 budget.sample(dt,resize)
 const running=!bow.active&&!casting.active&&!tear.active&&!pilot.active&&!pause&&!$('settings').open
 if(split){
  if(running&&!split.waiting){
   const r=split.tick(dt*Math.min(3,Math.sqrt(speed)))
   if(!split.manual)want=clamp(3.2*(r+.84),4.4,12)
  }
  const fraction=Math.max(...split.bodies.map(b=>b.m))
  $('form').disabled=fraction<.5
  if(now>toast||split.waiting)$('status').textContent=split.waiting?(repel?'Maintiens pour repousser':'Maintiens le doigt pour attirer les roches'):split.bodies.length+' corps · Masse principale '+(fraction*100).toFixed(1)+' %'+(fraction<.5?' · Objectif 50 %':' · Former ou continuer')
  view(dt);renderer.render(scene,camera)
  return
 }
 if(running){
  clock+=dt;elapsed+=dt*speed;autoSave+=dt
  if($('day').checked)day+=dt*.083*(game.rotation??1)
  if(!pointers.size&&!follow&&!cut&&!systemView&&tool==='move'&&$('spin').checked&&dist>2)yaw+=dt*.032
  cool(game,dt*Math.min(3,Math.sqrt(speed)))
  const fast=bodies.some(b=>b.fall)
  const delta=dt*Math.max(bow.flying?3.5:fast?1.05:0,.085*Math.min(speed,12)),steps=Math.ceil(delta/(fast?.002:.008))
  for(let i=0;i<steps;i++){
    orbit(bodies,delta/steps,collision)
    const result=bow.step(delta/steps,bodies)
    if(result)message(result)
    if(fast)for(const o of bodies)if(o.fall){
      o.age=(o.age||0)+delta/steps
      if(o.age>3)delete o.fall
    }
    if(catastrophe){
      const {energy,dir}=catastrophe
      game.ring=undefined;syncBodies();experiment(false,energy,dir)
      message('Rupture globale · Les fragments se dispersent')
      return
    }
    const b=tides(bodies)
    if(b){
      const n=new V().copy(b).sub(bodies[1]).cross(new V(b.vx-bodies[1].vx,b.vy-bodies[1].vy,b.vz-bodies[1].vz))
      if(n.lengthSq()>.00001)game.ring=n.normalize().toArray()
      $('rings').checked=true;nextOrbit=0;message('Limite de Roche · dislocation')
    }
  }
  if(lunarTarget&&(!bodies.includes(lunarTarget)||lunarTarget.kind!=='moon')){focusMoon(null);actions()}
  season(game,bodies)
  if(elapsed>=2&&!lastPaint&&clock>=nextClimate){
   nextClimate=clock+.18
   const cycles=Math.floor(elapsed/2)
   elapsed%=2
   game.forcing=clamp(irradiance(bodies,bodies[1],game.years)-1,-1,1)*18
   climate(game)
   reservoirs(game,bodies[1].m)
   if(Math.floor((game.years-25000)/250000)!==Math.floor((game.years+(cycles-1)*25000)/250000)){plates(game,magma);eruption=true}
   waterTime=Math.max(waterTime,.4);game.years+=(cycles-1)*25000;dirty=true
  }
  if(autoSave>22){save();autoSave=0}
 }
 fluids(running?dt:0)
 if(dirty)rebuild()
 syncBodies();soil.wildlife(game,running?dt:0);view(dt);predict();soil.meadow(game,normal,dist<.38)
 light.set(Math.sin(day-1.22),.2+(game.declination||0),Math.cos(day-1.22)).normalize()
 sun.position.copy(light);air.common.sun.value.copy(light);air.common.time.value=clock
 const level=1+game.sea
 life.frame(game,clock,cut,$("cloud").checked,normal)
 air.ocean.visible=!cut;air.common.sea.value=level
 air.haze.visible=!cut&&dist>1.5;air.haze.scale.setScalar(level+.16)
 air.clouds.scale.setScalar(level+.11);air.clouds.visible=!cut&&$('cloud').checked&&dist>.55
 air.rings.visible=!cut&&$('rings').checked&&!game.ring
 ringView(!cut&&$('rings').checked&&game.ring,bodies[1].m,clock)
 plumeFrame()
 air.common.pressure.value=game.pressure??1
 for(const o of debris)if(o.visible){
  if(running){
    o.userData.v.addScaledVector(o.position,-dt*.62/Math.max(.5,o.position.length()**3))
    o.position.addScaledVector(o.userData.v,dt);o.userData.life-=dt
    if(o.position.lengthSq()<.97)o.userData.life=0
  }
  o.visible=o.userData.life>0
 }
 $('age').textContent=game.years>=1e9?(game.years/1e9).toFixed(2)+' Ga':game.years>=1e6?(game.years/1e6).toFixed(2)+' Ma':Math.round(game.years/1000)+' ka'
 const details=catalogue.update(bodies,game.years,systemView&&dist>10&&tool==='move')
 climateView()
 if(casting.active){
   const b=casting.update(bodies,launchSpeed,angled)
   $('status').textContent=b?(tool==='create'?'Planète':tool==='lunar'?'Lune':'Astéroïde')+' · Rayon '+b.r.toFixed(3)+' · Masse '+b.m.toPrecision(2):'Position occupée · Glisse pour viser'
 }else if(charge){
  const u=clamp((performance.now()-charge.time)/2100)
  $('status').textContent='Relâche · '+(u<.32?'Cratère':u<.8?'Éjection':'Fracture')+' · '+Math.round(100*u)+' %'
 }else if(pilot.active)$('status').textContent=tool==='drag'?'Relâche pour déplacer · Deux doigts pour annuler':'Relâche pour lancer · Deux doigts pour annuler'
 else if(details)$('status').textContent=details
 else if(now>toast)$('status').textContent=follow?'Suivi · coccinelle':cut?'Brasse à un doigt · Deux doigts pour tourner':tool==='sling'?(bow.flying?'Or · Trajet réel   /   Bleu · Prévision':'Tire en arrière · Relâche pour lancer'):mode()?'Maintiens pour grossir · Relâche pour lancer':tool==='create'?'Maintiens pour créer une planète':systemView?bodies.length+' corps · '+bodies.filter(b=>['home','world'].includes(b.kind)&&Math.abs(irradiance(bodies,b,game.years)-1)<.45).length+' en zone tempérée':tool==='tear'?'Tire depuis le globe pour lancer un fragment':tool==='wave'?'Glisse sur la mer pour pousser l’eau':tab==='life'?'Herbivores · '+(game.herds||[]).reduce((n,h)=>n+h[1],0):tool==='move'?'Glisse pour tourner · Pince pour zoomer':'Un doigt pour peindre · deux pour naviguer'
 renderer.render(scene,camera)
}
actions();requestAnimationFrame(frame)
