import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {create} from '../labs/flottaison/drift.js'
import {level,attitude,ocean} from '../labs/flottaison/sea.js'
import {createMotion} from '../labs/flottaison/motion.js'

function setup(){
 const g=create(),scene=new T.Scene(),sea=ocean(T,true,true),u=sea.material.uniforms
 const objects=new Map(g.docks.map(p=>[p.id,{deck:new T.Group()}]))
 const motion=createMotion(T,scene,true)
 const frame=(time,dt=1/60,still=false,boats=[])=>motion.update(g,objects,boats,u,time,dt,still)
 return {g,u,motion,frame,scene,sea,deck:id=>objects.get(id).deck}
}

test('La crête soulève les coques à son passage, sans modifier la mer du tutoriel',()=>{
 const t=20/3
 assert.ok(Math.abs(level(0,0,t,1,.82)-level(0,0,t,1)-.82)<1e-8)
 assert.ok(attitude(0,1,t,1,.5,.82)[1]>attitude(0,1,t,1,.5)[1])
 assert.equal(ocean(T,true).material.uniforms.field,undefined)
})

test('Un chargement fait enfoncer le ponton progressivement sans toucher à la sauvegarde',()=>{
 const {g,deck,frame,u}=setup()
 u.swell.value=0
 frame(0)
 const y=deck(1).position.y
 g.docks[0].stock=[15,0,0]
 const before=JSON.stringify(g)
 frame(1/60)
 assert.ok(deck(1).position.y<y&&deck(1).position.y>y-.01)
 for(let i=2;i<=120;i++)frame(i/60)
 assert.ok(Math.abs(deck(1).position.y-.32)<.001)
 assert.equal(JSON.stringify(g),before)
})

test('Une amarre tire le ponton déplacé, la rupture le libère et les défenses empêchent la superposition',()=>{
 const {g,frame,deck,motion}=setup()
 const link=g.links[0],p=g.docks[1]
 p.offsetX=-.65
 frame(0)
 assert.ok(motion.tension(link)>.5)
 for(let i=1;i<90;i++)frame(i/60)
 assert.ok(deck(2).position.x>-5.25)
 link.broken=true
 p.away=true;p.offsetX=-6
 frame(2,2)
 assert.equal(motion.tension(link),0)
 assert.ok(deck(2).position.x<-9)
 p.offsetX=3.5
 frame(4,2)
 assert.ok(deck(1).position.x-deck(2).position.x>=3.95)
})

test('Écume, sillages et embruns restent bornés, mouvements réduits stables',()=>{
 const {frame,u,scene,deck}=setup()
 u.storm.value=1;u.surge.value=.82;u.swell.value=1.86
 const boat=new T.Group()
 boat.position.set(6,0,8)
 frame(1,.1,false,[boat])
 const field=u.field.value.image.data
 assert.ok(field.some((v,i)=>i%4===1&&v>0))
 const cloud=scene.getObjectByName('spray')
 assert.ok(cloud.visible&&cloud.geometry.drawRange.count<=96)
 for(let i=1;i<=240;i++)frame(i/5,.2)
 assert.ok(deck(3).matrixWorld.elements.every(Number.isFinite))
 frame(0,0,true)
 assert.equal(deck(3).position.x,4.65)
 assert.equal(cloud.visible,false)
 assert.ok(!field.some((v,i)=>i%4===1&&v>0))
})

test('Le champ suit un îlot éloigné et les rafales cycloniques cessent à la sortie du secteur',()=>{
 const {frame,u,g,deck}=setup()
 const p=g.docks[2]
 g.links[1].broken=true
 Object.assign(p,{away:true,offsetX:36})
 g.sea.id=4;g.miles=52
 frame(0)
 assert.equal(u.cyclone.value,1)
 const {data,width}=u.field.value.image
 const x=Math.floor(width*(.5+deck(3).position.x/u.span.value))
 assert.ok(x<width-1)
 assert.ok(data[4*(width*width/2+x)]>200)
 g.miles=58
 frame(1)
 assert.equal(u.cyclone.value,0)
})

test('Voies d’eau progressives, assèchement et pontons toujours récupérables',()=>{
 const {frame,u,g,deck}=setup()
 u.swell.value=0
 frame(0)
 const p=g.docks[2],initial=deck(3).position.y
 p.flood=4
 frame(.1,.1)
 const early=deck(3).position.y
 assert.ok(early<initial&&early>initial-.1)
 for(let i=2;i<=45;i++)frame(i*.1,.1)
 assert.ok(deck(3).position.y<-1.5)
 assert.ok(Math.abs(deck(3).rotation.z)>.1)
 p.flood=0
 for(let i=46;i<=90;i++)frame(i*.1,.1)
 assert.ok(Math.abs(deck(3).position.y-initial)<.04)
})

test('Un lien diagonal de longueur libre reste détendu à sa longueur de construction',()=>{
 const {frame,u,g,motion}=setup()
 g.docks[1].x=-1.52;g.docks[1].z=.73
 u.swell.value=0
 frame(.01)
 assert.ok(motion.tension(g.links[0])<.05)
})

test('Passerelles flexibles sur des coques différentes, sans altérer la géométrie partagée',async()=>{
 const {shipyard,hullEdge}=await import('../labs/flottaison/models.js')
 const kit=shipyard(T)
 const left=kit.dock(null,1),right=kit.dock(null,2)
 left.position.set(6,.2,-1)
 right.position.set(-1,-.4,-1)
 left.updateMatrixWorld();right.updateMatrixWorld()
 const start=new T.Vector3(),end=new T.Vector3()
 const bridge=kit.bridge(true),clone=bridge.clone()
 const sag=kit.placeBridge(clone,left,right,start,end,.1,true)
 assert.ok(sag>.15)
 assert.ok(Math.abs(start.x-(6-hullEdge(1,1,0)+.21))<1e-6)
 assert.ok(Math.abs(end.x-(-1+hullEdge(2,1,0)-.21))<1e-6)
 assert.equal(bridge.morphTargetInfluences[0],0)
 assert.equal(clone.morphTargetInfluences[1],1)
 assert.equal(clone.geometry,bridge.geometry)
 assert.ok(new T.Vector3(0,1,0).applyQuaternion(clone.quaternion).y>.9)
 assert.ok(kit.placeBridge(clone,left,right,start,end,.93)<sag)
 assert.equal(kit.bridge().morphTargetInfluences,undefined)
})

test('Les passes optiques sont désactivées en plongée et sur le profil économique',()=>{
 const sea=ocean(T,true,true),u=sea.material.uniforms
 assert.equal(sea.material.transparent,true)
 sea.capture(null,null,null,0)
 u.dive.value=1
 sea.capture(null,null,null,2)
 assert.equal(u.optics.value,0)
 assert.equal(u.depthMap.value,null)
})

test('Le vent tourne les trains de vagues et la glace amortit la houle',()=>{
 const t=3.7
 for(const [x,z] of [[2,-1],[-3,8],[6,4]]){
  const south=level(x,z,t,1.52,.62,Math.PI/2)
  const east=level(z,-x,t,1.52,.62,0)
  assert.ok(Math.abs(south-east)<1e-8)
 }
 const sea=ocean(T,true,true),u=sea.material.uniforms
 u.surge.value=1
 sea.climate({wind:Math.PI-.03,ice:1},.033,false)
 assert.ok(u.swell.value<.4&&u.surge.value<.6)
 const previous=u.wind.value
 sea.climate({wind:-Math.PI+.03,ice:0},.1,false)
 assert.ok(u.wind.value>previous&&u.wind.value-previous<.06)
 assert.ok(u.ice.value>0&&u.ice.value<1)
})

test('Un tablier soudé reste fermé aux deux extrémités de chaque joint sous une vague',()=>{
 const {g,u,frame,deck}=setup()
 for(const e of g.links)e.welded=true
 Object.assign(g.docks[1],{x:0,z:-1,shape:2})
 Object.assign(g.docks[2],{shape:1,stock:[15,0,0]})
 u.surge.value=.82;u.storm.value=1;u.swell.value=1.86
 const seam=(id,x,z)=>new T.Vector3(x,0,z).applyMatrix4(deck(id).matrixWorld)
 for(let i=0;i<80;i++){
  frame(4+i*.06,.06,i===0)
  for(const d of [-2.325,2.325]){
   assert.ok(seam(1,d,-2.325).distanceTo(seam(2,d,2.325))<1e-7)
   assert.ok(seam(1,2.325,d).distanceTo(seam(3,-2.325,d))<1e-7)
  }
 }
 g.links[0].broken=true
 frame(9,.2)
 assert.ok(seam(1,0,-2.325).distanceTo(seam(2,0,2.325))>.01)
 assert.ok(seam(1,2.325,0).distanceTo(seam(3,-2.325,0))<1e-7)
})

test('Les rues soudées conservent les trajets à pied et partagent leurs géométries',async()=>{
 const {shipyard}=await import('../labs/flottaison/models.js')
 const kit=shipyard(T)
 const left=kit.dock(null,0,1),right=kit.dock(null,2,4)
 assert.equal(left.geometry,kit.dock(null,0,1).geometry)
 assert.notEqual(left.geometry,kit.dock(null,0,2).geometry)
 assert.equal(left.userData.weldMask,1)
 right.position.x=4.65
 right.updateMatrixWorld()
 const start=new T.Vector3(),end=new T.Vector3()
 assert.equal(kit.placeBridge(null,left,right,start,end),0)
 assert.ok(start.x<2.325&&end.x>2.325)
 const position=left.geometry.attributes.position
 for(let i=0;i<position.count;i++)if(position.getX(i)>2.24){
  assert.ok(position.getY(i)<.09)
 }
})

test('Le lest, la forme et les voies d’eau modifient la masse, le tirant et le franc-bord',async()=>{
 const {buoyancy}=await import('../labs/flottaison/stabilite.js')
 const g=create(),p=g.docks[0],initial=buoyancy(g,p)
 p.stock[1]+=3
 const heavy=buoyancy(g,p)
 assert.ok(Math.abs(heavy.mass-initial.mass-6)<1e-8)
 assert.equal(heavy.reserve,initial.reserve-6)
 assert.ok(heavy.freeboard<initial.freeboard)
 assert.ok(buoyancy(g,{...p,shape:1}).draft<heavy.draft)
 assert.ok(buoyancy(g,p,3).freeboard<0)
 const rotated=buoyancy(g,{...p,orientation:1})
 assert.ok(Math.abs(rotated.roll+heavy.pitch)<1e-8)
})

test('Le centre de charge est indépendant des coordonnées et exclut les îlots partis',async()=>{
 const {stability}=await import('../labs/flottaison/stabilite.js')
 const g=create()
 g.docks[2].stock=[15,0,0]
 const before=stability(g)
 assert.ok(before.roll<0)
 for(const p of g.docks){p.x+=4;p.z-=2}
 const after=stability(g)
 assert.ok(Math.abs(before.roll-after.roll)<1e-8&&Math.abs(before.pitch-after.pitch)<1e-8)
 g.links[1].broken=true
 assert.ok(stability(g).mass<before.mass)
})

test('La prévision de rupture tient compte de l’incidence, du gel et de la surcharge',async()=>{
 const {lineStress}=await import('../labs/flottaison/stabilite.js')
 const g=create(),e=g.links[0],w={swell:5,wind:0,surge:true}
 const peak=lineStress(g,e,w)
 assert.ok(lineStress(g,e,{...w,ice:1})<peak)
 assert.ok(lineStress(g,e,{...w,wind:Math.PI/2})<peak)
 g.docks[1].stock=[0,12,0]
 assert.ok(lineStress(g,e,w)>peak)
})

test('Le sillage suit le virage puis disparaît quand le navire est à quai',()=>{
 const {frame,u}=setup()
 const boat=new T.Group()
 for(let i=0;i<20;i++){
  boat.position.set(3+Math.min(i,10)*.22,0,7+Math.max(i-10,0)*.22)
  frame(i*.05,.05,false,[boat])
 }
 const {data,width}=u.field.value.image
 const index=(x,z)=>4*(Math.floor(width*(x/u.span.value+.5))+width*Math.floor(width*(z/u.span.value+.5)))+1
 assert.ok(data[index(3.88,7)]>0)
 boat.userData.wake=0
 frame(1,.05,false,[boat])
 assert.ok(!data.some((v,i)=>i%4===1&&v>0))
})

test('La pluie tient compte du gel et du mode mouvements réduits',()=>{
 const sea=ocean(T,true,true),u=sea.material.uniforms
 sea.climate({ice:.25,rain:1},.05,false)
 assert.equal(u.rain.value,.75)
 sea.climate({ice:0,hurricane:true},.05,true)
 assert.equal(u.rain.value,0)
})

const wall={turn:3,height:20,speed:12,kind:3,angle:0,hits:[{id:1,energy:1},{id:3,energy:.15}]}

test('La déferlante atteint successivement chaque rive et le mur amortit la crête derrière lui',()=>{
 const {sea,frame,u}=setup()
 const f=u.front.value
 sea.advanceWave(wall,0,false,7)
 frame(0)
 const peak=x=>level(x,0,0,0,0,0,f)
 const stride=f.speed*.05
 let shielded=0,open=0
 for(let i=0;i<80;i++){
  const prev=f.z
  sea.advanceWave(wall,.05,false,7)
  assert.ok(Math.abs(f.z-prev-stride)<1e-8)
  if(Math.abs(f.z+4.65)<.2)assert.ok(peak(-4.65)>peak(4.65))
  open=Math.max(open,peak(-4.65))
  shielded=Math.max(shielded,peak(4.65))
 }
 assert.ok(open>4.5&&shielded<1.6)
})

test('Un front ne se répète pas et les mouvements réduits interdisent les éclairs',()=>{
 const {sea,u}=setup()
 let flashes=0
 for(let i=0;i<200;i++){
  sea.advanceWave(wall,.05,false,7)
  if(u.flash.value>0)flashes++
 }
 assert.ok(flashes>0&&flashes<35)
 assert.equal(u.front.value.w,0)
 sea.advanceWave({...wall,turn:4},.1,true,7)
 const still=u.front.value.z
 sea.advanceWave({...wall,turn:4},.1,true,7)
 assert.equal(u.flash.value,0)
 assert.equal(u.front.value.z,still)
})

test('Une plateforme se soulève, passe sous la lame et retrouve son assiette',()=>{
 const {sea,u,deck,frame}=setup()
 u.swell.value=0
 frame(0)
 const initial=deck(1).position.y
 let peak=0,covered=false
 for(let i=1;i<=180;i++){
  sea.advanceWave(wall,.05,false,7);frame(i*.05,.05)
  const y=deck(1).position.y
  peak=Math.max(peak,y)
  if(y<level(0,0,0,0,0,0,u.front.value))covered=true
 }
 assert.ok(peak>initial+1&&covered)
 assert.ok(Math.abs(deck(1).position.y-initial)<.02)
})
