import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../labs/emergence/horizons.js'
import {transport,climateMoves} from '../labs/emergence/currents.js'
import {wild} from '../labs/emergence/biosphere.js'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {planet} from '../labs/emergence/planet.js'

test('Blender · trente modèles distincts, triangles valides et palette complète',()=>{
 assert.equal(Object.keys(catalog).length,30)
 assert.equal(new Set(Object.values(catalog).map(([v])=>v.join())).size,30)
 const slots=new Set()
 for(const [v,t] of Object.values(catalog)){
  assert.equal(v.length%3,0)
  assert.ok(v.every(Number.isFinite))
  assert.equal(t.length%4,0)
  for(let i=0;i<t.length;i+=4){
   for(const j of t.slice(i,i+3))assert.ok(Number.isInteger(j)&&j>=0&&j<v.length/3)
   slots.add(t[i+3])
  }
 }
 assert.deepEqual([...slots].sort(),[0,1,2,3,4,5])
})
test('Transport · panache à la jonction du globe et inertie du littoral',()=>{
 const h=Array(4608).fill(-1),k=24*96
 h[k]=1
 const g={cities:[{pop:30,k,power:{fuel:8}}],rain:h.map(()=>0)}
 const temp=i=>i===k?32:8
 transport(g,h,temp)
 assert.ok(g.currents.offset[k]<0)
 assert.equal(g.currents.haze[k],24)
 g.cities[0].power.fuel=0
 transport(g,h,temp)
 assert.ok(g.currents.haze[k+95]>0)
 assert.ok(g.currents.haze[k]<24)
 assert.ok(g.currents.heat.every(Number.isFinite))
})
test('Déplacement climatique · capacités et conservation de population',()=>{
 const a={k:10,pop:9,stress:2,desert:true},b={k:12,pop:20,water:66,grain:60,depot:{housing:21}}
 const g={cities:[a,b],migrants:0}
 climateMoves(g,[[b],[a]],3)
 assert.deepEqual(g.displacements,[[10,12,1]])
 assert.equal(a.pop+b.pop,29)
 assert.equal(b.pop,21)
})
test('Restauration · financement et effet sur la couverture végétale',()=>{
 const h=Array(4608).fill(.1),c={pop:10,grain:12,k:21,soil:40,depot:{steel:1,blocks:0}}
 const g={cities:[c],directives:{21:'restore'},rain:h.map(()=>20),waterways:{cover:h.map(()=>30)}}
 wild(g,h,()=>18)
 assert.equal(c.depot.steel,0)
 assert.equal(c.grain,10)
 assert.equal(c.reclaimed,1)
 assert.equal(g.waterways.cover[22],35)
 wild(g,h,()=>18)
 assert.equal(c.reclaimed,1)
})
test('Ancienne partie · reprise sans courants puis industrialisation lunaire',()=>{
 const w=initialize(create(247)),g=planet(w)
 for(let i=0;i<100;i++)advance(w)
 assert.equal(g.currents.offset.length,4608)
 assert.ok(g.space.bases.some(id=>g.space.workshops[id]===2))
 assert.ok(g.cities.some(c=>c.k===g.space.elevator))
 delete g.currents
 advance(w)
 assert.ok(g.currents.offset.every(Number.isFinite))
})
