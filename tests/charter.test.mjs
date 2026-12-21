import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {planet} from '../labs/emergence/planet.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {construct,proposal,points,research,yieldOf,award} from '../labs/emergence/charter.js'
import {publicWorks} from '../labs/emergence/public-works.js'
import {plan} from '../labs/emergence/fabric.js'
import {random} from '../labs/emergence/sphere.js'

test('Fondation sans création de ressources, proximité et limites maritimes',()=>{
 const source={k:2220,pop:20,grain:60,skill:1},g={cities:[source],site:2180,migrants:0,displacements:[]}
 const h=new Float32Array(4608).fill(.25),w={globe:g,turn:5}
 h[2226]=-.04
 for(const k of [2221,2226,2258,2180,-1])assert.equal(construct(w,h,k,-1),false)
 assert.equal(construct(w,h,2224,-1),true)
 assert.equal(source.pop,12)
 assert.equal(g.cities[1].pop,8)
 assert.equal(g.cities[1].grain+source.grain,60)
 assert.equal(construct(w,h,2224,-1),false)
 assert.equal(g.migrants,8)
})
test('Import sans charte, neuf techniques, trois parcelles Blender et reprise',async()=>{
 const old=initialize(create(247));planet(old)
 for(let i=0;i<8;i++)advance(old)
 delete old.globe.charter
 const w=await readArchive(await archive(old),v=>v.recovery),g=w.globe
 assert.equal(points(g),3)
 assert.equal(research(g,3),false)
 for(const i of [0,1,2])assert.ok(research(g,i))
 assert.equal(research(g,0),false)
 const c=g.cities.find(c=>c.pop>20)
 c.grain=120;c.depot.steel=8
 const h=new Float32Array(4608).fill(.22)
 const n=plan(c,random).blocks.length
 for(const i of [0,1,2]){
  assert.ok(construct(w,h,c.k,i))
  assert.ok(proposal(g,h,c.k,i).error)
 }
 assert.equal(c.depot.steel,2)
 assert.equal(c.grain,96)
 assert.equal(plan(c,random).blocks.length,n+3)
 assert.deepEqual(plan(c,random).blocks.slice(-3).map(b=>b.publicWork),[0,1,2])
 assert.ok(Object.values(publicWorks).every(([v,f])=>v.length>100&&f.length>120))
 assert.equal(yieldOf(g,c,0),4)
 award(w);assert.equal(points(g),2)
 g.charter.points=24
 for(let i=3;i<9;i++)assert.ok(research(g,i))
 assert.equal(yieldOf(g,c,0),12)
 const next=await readArchive(await archive(w),v=>v.recovery)
 advance(w);advance(next)
 assert.deepEqual(next.globe,w.globe)
 g.charter.tech.push(12)
 await assert.rejects(readArchive(await archive(w),()=>true))
})
