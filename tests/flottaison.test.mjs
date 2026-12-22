import test from 'node:test'
import assert from 'node:assert/strict'
import {create,valid,pier,connected,advance,decide,homes,build,demolish,transfer,repair,stress,strength,study,zone,course,total,sites,weather,reinforce,fleet} from '../labs/flottaison/drift.js'

test('Le chantier dépense une fois et interdit les doublons et les îlots',()=>{
 const g=create()
 const wood=total(g,0)
 const p=build(g,'store',2,0)
 assert.ok(p)
 assert.equal(total(g,0),wood-2)
 assert.equal(build(g,'store',2,0),false)
 assert.equal(build(g,'store',3,2),false)
 assert.equal(demolish(g,pier(g,3)),false)
 assert.equal(demolish(g,p),true)
 assert.ok(valid(g))
})
test('Un écart de charge rompt les amarres et isole les stocks',()=>{
 const g=create()
 g.turn=9;g.docks[1].stock=[14,0,0];g.docks[0].stock=[0,0,0];g.docks[2].stock=[0,1,0]
 g.docks[1].task=5
 assert.ok(stress(g,g.links[0])>strength(g,g.links[0]))
 advance(g)
 assert.equal(g.links[0].broken,true)
 assert.equal(connected(g).length,2)
 assert.ok(!transfer(g,g.docks[1],g.docks[2],0))
 assert.ok(repair(g,g.docks[1]))
 assert.equal(connected(g).length,3)
 assert.ok(transfer(g,g.docks[1],g.docks[0],0))
 assert.ok(reinforce(g,g.docks[1]))
})
test('La barre permet d’éviter une collision dans le couloir central',()=>{
 const g=create()
 g.miles=6
 assert.equal(course(g).hit,1)
 g.knowledge=6
 assert.ok(study(g,'turbine'))
 assert.ok(build(g,'engine',0,-1))
 g.steer=1
 assert.equal(course(g).hit,0)
 advance(g)
 assert.equal(g.lane,2)
 assert.equal(g.steer,0)
})
test('Les navettes consomment des équipes et les événements suspendent le tour',()=>{
 const g=create()
 const q=build(g,'dock',0,-1)
 q.task=0
 assert.equal(fleet(g).length,2)
 advance(g);advance(g);advance(g)
 assert.equal(g.event,0)
 assert.equal(advance(g),false)
 assert.ok(build(g,'home',0,1))
 assert.equal(homes(g),48)
 assert.ok(decide(g,0))
 assert.equal(g.rescued,6)
 assert.equal(g.people,42)
 assert.equal(decide(g,0),false)
})
test('Bac à sable · cycle complet des régions, chantier libre et sauvegarde',()=>{
 const g=create('sandbox'),regions=new Set()
 while(sites(g).length){
  const {x,z}=sites(g)[0];assert.ok(build(g,'home',x,z))
 }
 assert.equal(g.docks.length,49)
 for(let i=0;i<80;i++){
  regions.add(zone(g))
  assert.ok(advance(g))
  assert.ok(valid(JSON.parse(JSON.stringify(g))))
 }
 assert.equal(regions.size,6)
 assert.equal(g.end,'')
 g.links[0].a=1337
 assert.equal(valid(g),false)
})
test('Survie · la maladie et la pénurie ont des conséquences',()=>{
 const g=create()
 g.jobs=[0,0,0,0]
 for(let i=0;i<80&&!g.end;i++){
  if(g.event!==null)decide(g,0)
  advance(g)
 }
 assert.ok(g.end)
 assert.equal(advance(g),false)
})

import {riskReport,strike,prepareStorm} from '../labs/flottaison/tempests.js'
test('La prévision ne modifie pas la ville et annonce les mêmes impacts que la vague',()=>{
 const g=create('sandbox')
 prepareStorm(g)
 const before=structuredClone(g)
 const {risk,failures}=riskReport(g,16,2)
 assert.deepEqual(g,before)
 strike(g,16,2,3,true)
 assert.deepEqual(g.storm.wave.hits,risk.map(({id,energy})=>({id,energy})))
 assert.ok(failures.every(e=>e.broken))
})
