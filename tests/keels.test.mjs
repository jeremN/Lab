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

for(const name of ['rempart','zenith'])test(name+' · géométrie Blender complète et douze plaques distinctes',async()=>{
 const {readFile}=await import('node:fs/promises')
 const {decodeCapital}=await import('../labs/sillage/capital.js')
 const bytes=await readFile(new URL('../labs/sillage/'+name+'.bin',import.meta.url))
 const parts=decodeCapital(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 const ids=new Set(parts.map(p=>p.id))
 for(let i=-6;i<=6;i++)assert.ok(ids.has(i))
 for(const {faces} of parts)for(const {tri} of faces){
  assert.ok(tri.every(point=>point.every(Number.isFinite)))
  assert.equal(new Set(tri).size,3)
 }
 assert.throws(()=>decodeCapital(new ArrayBuffer(0)))
})
