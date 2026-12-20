import test from 'node:test'
import assert from 'node:assert/strict'
import {create,valid,upgrade,advance,plot,moveSites,pier} from '../labs/flottaison/drift.js'
import {prepareAttack,weld,weldMasks,found} from '../labs/flottaison/archipelago.js'

test('migration des 36 ports et passage entre bassins',()=>{
 const g=create('sandbox')
 delete g.world
 g.ocean.ports.length=36
 const before=structuredClone(g.ocean.ports)
 assert.ok(valid(g))
 upgrade(g)
 assert.deepEqual(g.ocean.ports.slice(0,36),before)
 assert.equal(g.ocean.ports.length,144)
 assert.ok(plot(g,143))
 assert.ok(valid(g))
})
test('soudure et séparation des quais',()=>{
 const g=create('sandbox'),e=g.links[0]
 assert.ok(weld(g,e))
 assert.equal(weldMasks(g).size,2)
 assert.equal(moveSites(g,pier(g,e.b)).length,0)
 assert.ok(valid(g))
 assert.ok(weld(g,e))
 assert.equal(weldMasks(g).size,0)
})
test('les colonies produisent au mouillage',()=>{
 const g=create('sandbox')
 g.world.anchored=true
 const id=g.sea.id
 assert.ok(found(g,3))
 assert.ok(!found(g,4))
 for(let i=0;i<8;i++)advance(g)
 assert.equal(g.sea.id,id)
 assert.ok(g.world.colonies[0].stock>0)
 assert.ok(valid(g))
})
test('bataille sauvegardable et contrôle des salves',()=>{
 const g=create('sandbox')
 assert.ok(prepareAttack(g))
 assert.ok(!plot(g,143))
 advance(g)
 assert.ok(g.world.firing.shots.length)
 assert.ok(valid(g))
 const copy=structuredClone(g)
 copy.world.firing.shots={}
 assert.ok(!valid(copy))
 for(let i=0;i<6&&g.world.skirmish;i++)advance(g)
 assert.equal(g.world.skirmish,null)
 assert.ok(valid(g))
})
