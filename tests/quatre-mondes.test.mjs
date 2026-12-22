import test from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../labs/sillage/sim.js'
import {fresh,advance,outlook,population} from '../labs/veille/vigil.mjs'
import {create,build,anchors} from '../labs/flottaison/drift.js'
import {evolveCity,proposals} from '../labs/flottaison/quarters.js'
import {start,route,cell,maps} from '../labs/braise/vallee.mjs'

test('Vecteur contourne la couverture des deux côtés',()=>{
 for(const curve of [0,-1,1]){
  const g=duel(7,1,()=>{},'inertia','dard',null,'orque')
  g.range.arm('vector')
  g.range.cover(true)
  g.range.curve=curve
  for(let i=0;i<60;i++)g.step({x:0,y:0,fire:i===0},1/120)
  assert.equal(g.range.hits,curve?1:0)
 }
})
test('Le convoi annoncé rejoint le refuge ouvert et respecte sa capacité',()=>{
 const s=fresh(11)
 s.wards[0].on=false
 s.refuge=3
 const next=outlook(s)
 assert.equal(population(s),36)
 assert.ok(next.convoys.some(c=>c.to===3&&c.from===0))
 advance(s)
 assert.deepEqual(s,next)
 const closed=fresh(11)
 closed.wards[0].on=closed.wards[3].on=false
 closed.refuge=3
 advance(closed)
 assert.ok(!closed.convoys.some(c=>c.to===3))
})
test('Rivage propose des emplacements reliés, même après extension',()=>{
 const g=create('sandbox')
 evolveCity(g)
 g.urban.pattern=4
 g.openWater=true
 for(let i=0;i<10;i++){
  const [p]=proposals(g)
  const n=anchors(g,p.x,p.z).length
  assert.ok(n)
  const q=build(g,'home',p.x,p.z)
  assert.equal(g.links.filter(l=>l.a===q.id||l.b===q.id).length,n)
 }
})
test('Les champs de bataille ont chacun leur déploiement et leurs objectifs accessibles',()=>{
 const layouts=new Set()
 for(const id of maps.keys())for(const seed of [1,12,39]){
  const s=start(id,0,seed)
  layouts.add(s.units[0].y)
  for(const p of [...s.wells,...s.towns,...s.units]){
   assert.ok(!['block','water','hill'].includes(s.tiles[cell(p.x,p.y)]))
   if(p!==s.units[5])assert.ok(route(s,s.units[5],p).length)
  }
 }
 assert.equal(layouts.size,maps.length)
})
