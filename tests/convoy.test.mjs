import test from 'node:test'
import assert from 'node:assert/strict'
import {create,valid,upgrade,plot,total,coord} from '../labs/flottaison/drift.js'
import {basin,migrate,passage,rendezvous} from '../labs/flottaison/migration.js'
import {climate} from '../labs/flottaison/archipelago.js'

test('traversées voisines, prévisions reproductibles et quatre bassins',()=>{
 for(const seed of [0,19,2383,90087,186655921]){
  const g=create('sandbox'),c=g.society.cities[0],visited=new Set()
  g.sea.seed=seed;c.id=0
  for(let n=0;n<45;n++){
   const before=coord(c.id),r=passage(g,0)
   visited.add(basin(c.id))
   assert.deepEqual(r,passage(g,0))
   assert.notEqual(basin(c.id),basin(r.ids.at(-1)))
   migrate(g,0,[])
   assert.equal(c.id,r.ids[1])
   const after=coord(c.id)
   assert.equal(Math.abs(after.charCodeAt(0)-before.charCodeAt(0))+Math.abs(Number(after.slice(1))-Number(before.slice(1))),1)
   g.turn+=3
  }
  assert.equal(visited.size,4)
  assert.ok(valid(g))
 }
})
test('la prévision climatique ne déplace pas la cité du joueur',()=>{
 const g=create('campaign'),copy=structuredClone(g)
 const expected=climate(g,47,18)
 assert.deepEqual(g,copy)
 g.sea.id=47;g.turn=18
 assert.deepEqual(climate(g),expected)
})
test('pas de troc à distance, pas de duplication des habitants ou du quartier',()=>{
 const g=create('sandbox'),c=g.society.cities[0]
 assert.ok(!rendezvous(g,0,'trade'))
 plot(g,c.id)
 const count=g.people+c.people,food=total(g,2),metal=total(g,1)
 assert.ok(!rendezvous(g,0,'merge'))
 assert.ok(!rendezvous(g,0,'rescue'))
 assert.ok(rendezvous(g,0,'trade'))
 assert.equal(total(g,2),food+3)
 assert.equal(total(g,1),metal-1)
 assert.ok(!rendezvous(g,0,'trade'))
 assert.ok(rendezvous(g,0,'merge'))
 assert.ok(rendezvous(g,0,'rescue'))
 assert.equal(g.people+c.people,count)
 assert.equal(g.people,g.sea.crew.length)
 assert.ok(valid(g))
 const saved=upgrade(JSON.parse(JSON.stringify(g)))
 assert.ok(!rendezvous(saved,0,'merge'))
 assert.ok(!rendezvous(saved,0,'rescue'))
 saved.society.cities[0].heading=2
 assert.ok(!valid(saved))
})
