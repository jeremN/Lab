import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {found,worksSeason,kits} from '../labs/emergence/megas.js'
import {territoriesSeason} from '../labs/emergence/regions.js'
import {grands} from '../labs/emergence/grands.js'

test('Fondations, suspension, pénurie puis récolte plafonnée',()=>{
 const c={pop:10,k:0,water:50,grain:1,depot:{blocks:2,damage:0,steel:6}}
 const g={cities:[c]}
 assert.ok(!found({space:{elevator:0}},c,0))
 assert.ok(found(g,c,0))
 assert.ok(!found(g,c,1))
 c.mega.paused=true
 territoriesSeason({turn:1},g)
 assert.equal(c.depot.steel,3)
 c.mega.paused=false
 for(const turn of [2,3])territoriesSeason({turn},g)
 assert.equal(c.mega.stage,2)
 assert.equal(c.depot.steel,0)
 assert.equal(c.grain,1)
 c.depot.steel=3
 territoriesSeason({turn:4},g)
 assert.equal(c.grain,9)
 c.grain=497
 territoriesSeason({turn:5},g)
 assert.equal(c.grain,500)
 assert.equal(g.logistics.harvest,3)
})
test('Le vent traverse le méridien dans les deux sens et le feu suspend la filtration',()=>{
 for(const [k,to] of [[2304,2399],[1055,960]]){
  const c={pop:10,k,depot:{steel:9}}
  const g={currents:{haze:Array(4608).fill(17)}}
  found(g,c,1)
  worksSeason(g,[c])
  worksSeason(g,[c])
  assert.equal(g.currents.haze[k],5)
  assert.equal(g.currents.haze[to],11)
  c.region={fire:1}
  worksSeason(g,[c])
  assert.equal(g.currents.haze[k],5)
 }
})
test('Archive antérieure, chantier en pause et rejet des étapes impossibles',async()=>{
 const w=initialize(create(247))
 for(let i=0;i<12;i++)advance(w)
 const old=await readArchive(await archive(w),()=>true)
 const c=old.globe.cities.find(c=>c.pop&&c.depot.steel>=3)
 assert.ok(found(old.globe,c,1))
 c.mega.paused=true
 const copy=await readArchive(await archive(old),()=>true)
 advance(copy)
 const m=copy.globe.cities.find(q=>q.k===c.k).mega
 assert.deepEqual(m,c.mega)
 m.stage=4
 await assert.rejects(readArchive(await archive(copy),()=>true),/incompatible/)
})
test('Les six maillages Blender conservent leurs matériaux et leurs indices',()=>{
 for(const kit of kits)for(const level of [1,2,3]){
  const [v,f]=grands[kit+level]
  assert.ok(v.every(Number.isFinite)&&v.length%3===0)
  assert.ok(f.length>300&&f.length%4===0)
  for(let i=0;i<f.length;i+=4){
   assert.ok(f.slice(i,i+3).every(n=>Number.isInteger(n)&&n>=0&&n<v.length/3))
   assert.ok(f[i+3]>=0&&f[i+3]<=10)
  }
 }
})
