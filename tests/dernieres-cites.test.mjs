import test from 'node:test'
import assert from 'node:assert/strict'
import {create,valid,upgrade,network,pier,homes,advance,build,plot,launch} from '../labs/flottaison/drift.js'
import {choose,diplomacy,explore,evacuate,powerBonus} from '../labs/flottaison/society.js'

test('migration et évacuation temporaire des habitants',()=>{
 const g=create()
 delete g.society
 assert.ok(valid(g))
 upgrade(g)
 assert.equal(g.society.families.length,9)
 assert.ok(evacuate(g,pier(g,3)))
 assert.equal(homes(g),24)
 assert.equal(g.society.families.filter(f=>!f.home).length,3)
 pier(g,3).fire=1
 assert.equal(evacuate(g,pier(g,3)),false)
 pier(g,3).fire=0
 assert.ok(evacuate(g,pier(g,3)))
 assert.deepEqual(upgrade(structuredClone(g)),g)
 g.society.cities[0].stock=45
 assert.ok(!valid(g))
})
test('conseil, pacte et énergie fédérale',()=>{
 const g=create('campaign')
 assert.ok(!choose(g,0))
 g.turn=2
 assert.ok(choose(g,0))
 assert.ok(!choose(g,1))
 g.turn=7
 assert.ok(choose(g,0))
 assert.ok(diplomacy(g,0,'help'))
 assert.ok(!diplomacy(g,0,'ally'))
 g.turn=12
 assert.ok(choose(g,0))
 assert.equal(powerBonus(g),0)
 assert.ok(diplomacy(g,0,'ally'))
 assert.equal(network(g).generation,4)
 assert.ok(valid(g))
 assert.ok(!choose(g,0))
})
test('les ateliers utilisent seulement le courant disponible',()=>{
 const g=create('sandbox')
 g.society.industry=true
 build(g,'water',0,1)
 build(g,'foundry',0,-1)
 assert.equal(network(g).fabrication,false)
 build(g,'power',1,1)
 assert.ok(network(g).fabrication)
 advance(g)
 assert.equal(g.society.parts,1)
 assert.ok(valid(g))
})
test('exploration unique par secteur et remorquage',()=>{
 const g=create('sandbox')
 assert.ok(explore(g))
 assert.ok(!explore(g))
 assert.ok(plot(g,7))
 assert.ok(explore(g))
 assert.ok(launch(g,pier(g,2),0))
 for(let i=0;i<3;i++){advance(g);assert.ok(valid(g))}
 assert.equal(g.sea.mission,null)
 assert.equal(g.society.sites.length,2)
})
