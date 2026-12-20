import test from 'node:test'
import assert from 'node:assert/strict'
import {create,build,valid,upgrade,moveSites,relocate,repair,advance,connected,plot,capacity} from '../labs/flottaison/drift.js'
import {scuttle,salvage,refit,expand,dispatch,order,vote,oceanTick} from '../labs/flottaison/horizon.js'
import {forecast} from '../labs/flottaison/outlook.js'

test('2.0 → 3.0 · migration idempotente et prévisions indépendantes',()=>{
 const g=create('sandbox')
 delete g.ocean
 for(const r of g.sea.crew){delete r.family;delete r.wound}
 assert.ok(valid(g))
 upgrade(g)
 const backup=structuredClone(g)
 assert.deepEqual(upgrade(g),backup)
 assert.equal(forecast(structuredClone(g)).length,12)
 assert.deepEqual(g,backup)
 g.ocean.ports[0].owner=3
 assert.equal(valid(g),false)
})
test('Pose libre, dégagement, surélévation et limites des caissons',()=>{
 const g=create('sandbox')
 g.openWater=true
 const p=build(g,'salvage',1.72,1.46,2)
 assert.equal(p.shape,2)
 assert.equal(build(g,'farm',1.71,1.44),false)
 assert.equal(build(g,'dock',5.7,4.2),false)
 const before=capacity(g,p)
 assert.ok(expand(g,p)&&expand(g,p))
 assert.equal(expand(g,p),false)
 assert.equal(capacity(g,p),before+6)
 assert.ok(moveSites(g,p).length)
 assert.ok(relocate(g,p,0,2.25))
 assert.ok(valid(g))
})
test('Voie d’eau progressive, sabordage, reconstruction sur épave et remise en réseau',()=>{
 const g=create('sandbox'),p=build(g,'farm',0,-1)
 p.damage=9
 for(let i=1;i<=4;i++){advance(g);assert.equal(p.flood,i)}
 assert.ok(!connected(g).includes(p)&&!repair(g,p))
 assert.ok(refit(g,p,'salvage')&&repair(g,p))
 assert.ok(connected(g).includes(p))
 assert.equal(p.type,'salvage')
 assert.ok(scuttle(g,p)&&salvage(g,p))
 assert.equal(scuttle(g,g.docks[0]),false)
 assert.ok(valid(g))
})
test('Routes, escorte et plongée avec réservation de la dernière épave',()=>{
 const g=create('sandbox')
 build(g,'harbour',0,1);build(g,'salvage',0,-1)
 plot(g,3)
 for(const i of [0,1,2,2])assert.ok(order(g,i))
 const [trade,guard,sub,other]=g.ocean.ships
 const port=g.ocean.ports[3]
 port.wreck=1;port.threat=1
 assert.ok(dispatch(g,trade,0))
 assert.ok(dispatch(g,guard,3))
 assert.ok(dispatch(g,sub,3))
 assert.equal(dispatch(g,other,3),false)
 for(let i=0;i<4;i++)advance(g)
 assert.ok(port.safe&&g.ocean.trade>0)
 assert.equal(port.wreck,0)
 plot(g,5);plot(g,3)
 assert.equal(port.wreck,0)
 assert.ok(valid(g))
})
test('Constitution unique et trois fins persistantes',()=>{
 for(let law=0;law<3;law++){
  const g=create('campaign')
  assert.equal(vote(g,law),false)
  g.sea.chapter=5
  assert.ok(vote(g,law))
  assert.equal(vote(g,1),false)
  if(law===0){g.people=60;upgrade(g);g.ocean.treaty=[true,true,false]}
  if(law===1)g.ocean.ports.slice(0,3).forEach(p=>p.safe=true)
  if(law===2)g.ocean.depths=3
  oceanTick(g,[])
  assert.equal(g.ocean.ending,law)
  assert.ok(valid(JSON.parse(JSON.stringify(g))))
 }
})
