import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {architecture} from '../labs/shared/architecture.mjs'
import {fresh,advance,outlook,solidarity,restoreTower} from '../labs/veille/vigil.mjs'
const read=file=>readFileSync(new URL('../labs/'+file,import.meta.url))
test('Les deux bibliothèques Blender contiennent les trois profils, avec et sans lumière',async()=>{
 const context={window:null,console,TextDecoder}
 context.window=context
 runInNewContext(read('clairiere/three.min.js').toString(),context)
 runInNewContext(read('braise/pieces.js').toString(),context)
 globalThis.loadKit=context.loadKit
 for(const file of ['rues-mini.bin','rues.bin']){
  context.fetch=async()=>({ok:true,arrayBuffer:()=>Uint8Array.from(read('veille/'+file)).buffer})
  const models=await architecture(context.THREE,file)
  for(const name of ['works','house','guild']){
   const g=models[name]
   g.computeBoundingBox()
   assert.ok(g.boundingBox.max.y>2&&g.boundingBox.max.y<3.1)
   assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
   assert.ok(g.attributes.color.array.some(x=>x>2))
   assert.ok(models[name+'Dark'].attributes.color.array.every(x=>x<=1))
  }
 }
 delete globalThis.loadKit
})
test('Une ancienne rue se développe puis perd un palier après une coupure',()=>{
 const s=restoreTower(fresh(1))
 s.oil=40;s.heat=3;s.fear=60
 assert.equal(solidarity(s.wards[0]),0)
 for(let i=1;i<=3;i++){
  const next=outlook(s)
  assert.ok(advance(s))
  assert.deepEqual(next,s)
  assert.equal(s.wards[0].bond,i)
 }
 const saved=JSON.parse(JSON.stringify(s))
 saved.wards[0].on=false
 assert.ok(advance(saved))
 assert.equal(saved.wards[0].bond,2)
})
test('Les guildes diminuent la peur sauf pendant le Silence',()=>{
 for(const day of [1,4]){
  const s=fresh();s.day=day;s.heat=3;s.fear=50
  const other=structuredClone(s)
  s.wards[0].bond=3
  assert.equal(outlook(other).fear-outlook(s).fear,day===1?1:0)
 }
})
