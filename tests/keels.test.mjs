import test from 'node:test'
import assert from 'node:assert/strict'
import {ship} from '../labs/sillage/render.js'
import {fracture} from '../labs/sillage/fracture.js'
import {battle} from '../labs/sillage/tactics.js'

for(const kind of ['cruiser','dread','hive']){
 test(kind+' · trois niveaux de détail et indices valides',()=>{
  let count=0
  for(let tier=0;tier<3;tier++){
   const mesh=ship([70,194,225],false,tier>0,kind,tier===2)
   assert.ok(mesh.faces.length>count)
   count=mesh.faces.length
   assert.ok(mesh.points.every(Number.isFinite))
   assert.ok(mesh.faces.every(i=>i<mesh.points.length/10))
   if(kind==='hive')continue
   const first=fracture(mesh,{type:'breach',side:1,axial:0,born:1})
   assert.equal(first.body.armor.length,11)
   assert.ok(first.y>0)
   assert.equal(first.body.faces.length+first.debris.faces.length,count)
   const second=fracture(first.body,{type:'breach',side:-1,axial:0,born:2})
   assert.equal(second.body.armor.length,10)
   assert.ok(second.y<0)
   assert.equal(second.body.points,mesh.points)
  }
 })
}
test('Nacre · régénération interrompue, un seul essaim, aucune résurrection',()=>{
 const g=battle('orbite'),f=g.wing
 g.time=14;f.update()
 assert.equal(f.hive,undefined)
 g.time=29;f.update()
 const h=f.hive
 h.hp=30
 g.time=31;f.update()
 assert.equal(h.hp,30)
 g.time=34;f.update()
 assert.ok(h.hp>30)
 assert.equal(g.ships.filter(q=>q.larva).length,3)
 h.hp=0;g.time=44;f.update()
 assert.equal(h.hp,0)
 assert.equal(g.ships.filter(q=>q.larva).length,3)
})

for(const name of ['rempart','zenith','chrysalide','halo','alveole'])test(name+' · géométrie Blender complète et douze plaques distinctes',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {decodeCapital}=await import('../labs/sillage/capital.js')
 const bytes=await readFile(new URL('../labs/sillage/'+name+'.bin',import.meta.url))
 const parts=decodeCapital(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 const ids=new Set(parts.map(p=>p.id))
 for(let i=-6;i<=6;i++)assert.ok(ids.has(i))
 for(const {faces} of parts)for(const {tri} of faces){
  assert.ok(tri.every(point=>point.every(Number.isFinite)))
  assert.equal(new Set(tri).size,3)
  for(const p of tri){assert.ok(p.uv.every(t=>t>=0&&t<=1));assert.ok(Math.abs(Math.hypot(...p.normal)-127)<1)}
 }
 assert.throws(()=>decodeCapital(new ArrayBuffer(0)))
})

import {aimBatteries} from '../labs/sillage/batteries.js'
import {articulate} from '../labs/sillage/mechanics.js'
for(const kind of ['cruiser','dread']){
 test(kind+' · débattement, recul et rétraction sans dérive',()=>{
  const mesh=ship([72,195,222],false,true,kind)
  const {rig,points}=mesh,initial=points.slice()
  assert.equal(rig.mounts.length,kind==='dread'?4:2)
  const m=rig.mounts[0]
  aimBatteries(mesh,()=>({age:.039}))
  assert.equal(points[m.start],initial[m.start])
  assert.ok(points[m.barrels]<initial[m.barrels])
  const aim=q=>({bearing:q.side*1.1,pitch:.25,age:1})
  assert.ok(aimBatteries(mesh,aim))
  const pose=points.slice(m.start)
  assert.ok(rig.mounts.every(q=>q.yaw*q.side>1&&q.tilt>.2))
  articulate(mesh,.64);articulate(mesh,0)
  assert.deepEqual(points.slice(m.start),pose)
  assert.equal(aimBatteries(mesh,aim),false)
  aimBatteries(mesh,()=>({}))
  assert.deepEqual(points,initial)
 })
}

test('Chrysalide · ouverture, recul et fermeture des douze pièces sans dérive',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {prepareCapital}=await import('../labs/sillage/capital.js')
 const {openHive}=await import('../labs/sillage/hive.js')
 const fetch=globalThis.fetch
 try{
  globalThis.fetch=async url=>new Response(await readFile(url))
  await prepareCapital('hive','high')
 }finally{globalThis.fetch=fetch}
 const mesh=ship([70,194,225],false,true,'hive')
 const {rig,points}=mesh,initial=points.slice()
 assert.equal(mesh.authored,'hive')
 assert.equal(mesh.uv.length,points.length/5)
 openHive(mesh,1,.2)
 assert.ok(points.every(Number.isFinite))
 assert.deepEqual(points.slice(0,rig.offset),initial.slice(0,rig.offset))
 for(const p of rig.petals)assert.notEqual(points[p.start*10],initial[p.start*10])
 assert.equal(openHive(mesh,1,.2),false)
 openHive(mesh,0,1)
 assert.deepEqual(points,initial)
})

test('Nacre · trois trajectoires distinctes et retour au repos',async()=>{
 const {launchPath}=await import('../labs/sillage/hive.js')
 for(let i=0;i<3;i++){
  assert.equal(launchPath(i,0),null)
  assert.equal(launchPath(i,3.4),null)
  const p=launchPath(i,1.8)
  assert.ok(p.scale>0&&Object.values(p).every(Number.isFinite))
  assert.equal(Math.sign(p.y),[1,-1,0][i])
  assert.ok(launchPath(i,2.4).x>p.x)
 }
 const g=battle('orbite'),f=g.wing
 g.time=14;f.update()
 g.time=29;f.update()
 const h=f.hive
 Object.assign(h,{x:50,y:25,a:Math.PI/2,vx:1.5,vy:2})
 g.time=31;f.update()
 const brood=g.ships.filter(q=>q.larva)
 assert.equal(brood.length,3)
 for(const q of brood){
  assert.ok(Math.hypot(q.x-h.x,q.y-h.y)>q.r+h.r)
  assert.ok(Math.abs(Math.hypot(q.vx-h.vx,q.vy-h.vy)-6)<1e-6)
  assert.ok(q.vy>h.vy)
  for(const other of brood)if(other!==q)assert.ok(Math.hypot(q.x-other.x,q.y-other.y)>q.r+other.r)
 }
})

test('Halo · rotation rigide autour du moyeu et retour sans dérive',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {prepareCapital}=await import('../labs/sillage/capital.js')
 const {spinHabitat}=await import('../labs/sillage/habitat.js')
 const fallback=ship([212,127,81],false,false,'halo')
 assert.ok(fallback.faces.length&&fallback.points.every(Number.isFinite))
 const fetch=globalThis.fetch
 try{
  globalThis.fetch=async url=>new Response(await readFile(url))
  await prepareCapital('halo','high')
 }finally{globalThis.fetch=fetch}
 const mesh=ship([212,127,81],false,true,'halo')
 const {points,rig}=mesh,initial=points.slice()
 assert.equal(rig.habitat.length,12)
 spinHabitat(mesh,Math.PI/2)
 for(const {start} of rig.habitat){
  const k=start*10
  assert.equal(points[k+1],-initial[k+2])
  assert.equal(points[k+2],initial[k+1])
 }
 assert.deepEqual(points.slice(0,rig.offset),initial.slice(0,rig.offset))
 spinHabitat(mesh,0)
 assert.deepEqual(points,initial)
})
test('Atlas · 4K réservée aux coques industrielles en Ultra sur ordinateur',async()=>{
 const {atlasSize}=await import('../labs/sillage/plating.js')
 for(const kind of ['halo','cruiser','dread']){
  assert.equal(atlasSize(kind,'film',false),4096)
  assert.equal(atlasSize(kind,'high',false),2048)
  assert.equal(atlasSize(kind,'auto',true),1024)
  assert.equal(atlasSize(kind,'film',true),2048)
 }
 assert.equal(atlasSize('hive','film',false),2048)
})

test('Nacre · impacts de coque localisés et cicatrisation après quatre secondes',()=>{
 const g=battle('orbite')
 g.time=14;g.wing.update()
 g.time=29;g.wing.update()
 const h=g.wing.hive
 h.a=Math.PI/2
 g.hit(h,1,{x:h.x+1,y:h.y})
 assert.equal(h.scar,undefined)
 h.shield=0
 g.hit(h,10,{x:h.x+1,y:h.y})
 assert.ok(h.scar[1]>.5&&Math.abs(h.scar[0])<1e-6)
 const wounded=h.hp
 g.time=33;g.wing.update()
 assert.equal(h.hp,wounded)
 g.time=33.1;g.wing.update()
 assert.ok(h.hp>wounded)
})

test('Alvéole · les douze sas coulissent indépendamment des radiateurs',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {prepareCapital}=await import('../labs/sillage/capital.js')
 const {slideBays}=await import('../labs/sillage/mechanics.js')
 const fetch=globalThis.fetch
 try{
  globalThis.fetch=async url=>new Response(await readFile(url))
  await prepareCapital('hangarship','high')
 }finally{globalThis.fetch=fetch}
 const mesh=ship([212,127,81],false,true,'hangarship')
 const {rig,points}=mesh,initial=points.slice()
 assert.equal(rig.bays.length,12)
 slideBays(mesh,1)
 for(const {start} of rig.bays)assert.ok(points[start*10+2]<initial[start*10+2]-.24)
 articulate(mesh,.7)
 slideBays(mesh,0)
 articulate(mesh,0)
 assert.deepEqual(points,initial)
})
