import test from 'node:test'
import assert from 'node:assert/strict'
import {create,valid,upgrade} from '../labs/flottaison/drift.js'
import {stations,surveyReef,colony,equipped} from '../labs/flottaison/sounder.js'
import {sample} from '../labs/flottaison/archipelago.js'
const dive=(g,k,y=-2.6)=>{
 const {x,z}=stations[k]
 g.world.dive={x,z,y}
}
test('choix unique au récif, compatible avec les parties sans relevés',()=>{
 const g=create('sandbox')
 assert.equal(g.world.reefs,undefined)
 assert.ok(valid(g))
 assert.ok(!surveyReef(g,'study'))
 dive(g,2,-2.2)
 assert.ok(!surveyReef(g,'mine'))
 dive(g,2)
 assert.ok(surveyReef(g,'study'))
 assert.equal(g.knowledge,6)
 const copy=upgrade(JSON.parse(JSON.stringify(g)))
 assert.ok(valid(copy))
 assert.equal(colony(copy),'study')
 assert.ok(!surveyReef(copy,'mine'))
 copy.world.reefs.push({...copy.world.reefs[0]})
 assert.ok(!valid(copy))
 copy.world.reefs=[{id:144,choice:'study'}]
 assert.ok(!valid(copy))
})
test('un bathyscaphe en mission ne peut pas exploiter le récif',()=>{
 const g=create('campaign')
 dive(g,2)
 assert.ok(!equipped(g))
 g.ocean.ships.push({kind:2,left:1,dest:0})
 assert.ok(!surveyReef(g,'mine'))
 g.ocean.ships[0].left=0
 g.society.parts=37
 assert.ok(!surveyReef(g,'mine'))
 g.society.parts=36
 assert.ok(surveyReef(g,'mine'))
 assert.equal(g.society.parts,40)
 assert.ok(!surveyReef(g,'study'))
})
test('le prêt en bac à sable préserve les réservations et ne crée aucun navire',()=>{
 const g=create('sandbox')
 dive(g,1)
 const p=g.ocean.ports[0]
 p.wreck=2
 g.ocean.ships.push({kind:2,left:1,dest:0})
 assert.ok(sample(g))
 assert.ok(!sample(g))
 assert.equal(p.wreck,1)
 assert.equal(g.ocean.ships.length,1)
})
