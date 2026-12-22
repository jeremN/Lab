import test from 'node:test'
import assert from 'node:assert/strict'
import {create,landing,total,distribute,valid} from '../labs/flottaison/drift.js'
import {shift} from '../labs/flottaison/landing.js'

test('une distribution par relève, même après rechargement',()=>{
 const g=create('survival'),stock=total(g,2)
 assert.ok(valid(g))
 g.morale=36
 assert.ok(landing(g).protest)
 assert.ok(distribute(g))
 assert.equal(total(g,2),stock-2)
 assert.equal(g.morale,42)
 assert.ok(!landing(g).protest)
 const reload=JSON.parse(JSON.stringify(g))
 assert.ok(valid(reload))
 assert.ok(!distribute(reload))
 reload.turn++
 assert.ok(distribute(reload))
 reload.meal++
 assert.ok(!valid(reload))
})
test('un quai isolé ou fermé ne sert pas de repas',()=>{
 const g=create('sandbox')
 g.docks[1].task=5
 assert.equal(landing(g).sailing,false)
 g.docks[1].fire=1
 assert.equal(landing(g),null)
 g.docks[1].fire=0
 g.links[0].broken=true
 assert.equal(landing(g),null)
 assert.ok(!distribute(g))
})
test('le treuil attend le bateau et revient à vide sans saut',()=>{
 for(let t=0;t<32;t+=.05){
  const a=shift(t),b=shift(t+.05)
  if(a.loaded)assert.equal(a.distance,4.7)
  for(const key of ['distance','heading','lift','reach'])assert.ok(Math.abs(a[key]-b[key])<.1)
 }
})
