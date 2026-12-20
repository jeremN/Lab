import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {exits,linePath,portTraffic,prosperity,shuttle,tier} from '../labs/emergence/links.js'
import {structures} from '../labs/emergence/structures.js'
import {lineId} from '../labs/emergence/industry.js'

const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const vec=(a,b)=>new T.Vector3(Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b))
const left={k:96*23+95,pop:63,grain:240},right={k:96*23+1,pop:48,grain:170}
const towns=new Map([left,right].map(c=>[c.k,c]))
const line={a:left.k,b:right.k,kind:'pont',level:3,metro:true,grid:true,pipe:true}

test('Voirie · continuité entre deux carrefours réels au passage du méridien',()=>{
 const path=linePath(line,towns,random)
 assert.ok(path.length>4)
 for(const [city,end] of [[left,path[0]],[right,path.at(-1)]]){
  assert.ok(exits(city,random).some(p=>vec(p.lon,p.lat).distanceTo(vec(end.lon,end.lat))<1e-8))
 }
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  assert.ok(Math.hypot(a.lon-b.lon,a.lat-b.lat)<.0045)
 }
 assert.deepEqual(linePath({...line,b:line.a},towns,random),[])
})
test('Navette · chaque wagon reste sur la voie pendant les retournements',()=>{
 for(const length of [.006,.026,.1,.76])for(const active of [false,true]){
  const directions=new Set()
  for(let t=0;t<200;t+=.1){
   const {distance,cars,spacing,direction}=shuttle(length,145,t,active)
   directions.add(direction)
   const end=(cars-1)*spacing*.5+.0011
   assert.ok(distance>=end&&distance<=length-end)
  }
  assert.equal(directions.size,2)
 }
})
test('Réseau · circulation et caméra liées au même rail, actualisation et masquage',()=>{
 for(const small of [true,false]){
  const scene=new T.Scene()
  const id=lineId(line.a,line.b)
  const g={cities:[left,right],roads:{[id]:line},freight:[[line.a,line.b,3,'ore']]}
  const network=structures(T,scene,g,vec,()=>1.001,small,random)
  const n=vec(0,0)
  network.draw(n,true,0,id)
  const [route,vehicles,lights]=scene.children
  assert.ok(route.count>120&&vehicles.count>10&&lights.count>0)
  for(const mesh of scene.children){
   assert.ok(mesh.count<=mesh.instanceMatrix.count)
   assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  }
  const first=network.follow(id,0)
  const next=network.follow(id,4)
  assert.ok(first&&next&&first.lon!==next.lon)
  network.draw(n,true,4,id)
  const point=vec(next.lon,next.lat)
  const p=new T.Vector3()
  let nearest=Infinity
  for(let j=0;j<vehicles.count;j++){
   p.fromArray(vehicles.instanceMatrix.array,j*16+12)
   nearest=Math.min(nearest,point.distanceTo(p.normalize()))
  }
  assert.ok(nearest<.0015)
  network.draw(n,false,4,id)
  assert.ok(scene.children.every(b=>!b.visible))
  g.roads[id]={...line,kind:'mer'}
  network.refresh()
  network.draw(n,true,5)
  assert.equal(network.follow(id,5),null)
  assert.equal(route.count,0)
 }
})
test('Prospérité et activité portuaire · les compteurs suivent les échanges et dégâts',()=>{
 const wealthy={...left,depot:{housing:96,blocks:8,steel:21},power:{balance:1,demand:7}}
 const damaged={...wealthy,grain:12,depot:{housing:38,damage:5,blocks:8},power:{balance:-4,demand:7}}
 assert.equal(tier(prosperity(wealthy)),'Florissante')
 assert.equal(tier(prosperity(damaged)),'Fragile')
 assert.equal(prosperity(null),0)
 assert.deepEqual(portTraffic({routes:[[4,5,8],[6,4,3]],freight:[[4,8,2,'ore']]},4),{inbound:3,outbound:10})
})
