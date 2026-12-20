import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,build,advance,decide,negotiate,launch,connected,repair,study,valid,upgrade,
 plot,coord,cell,extinguish,network,relocate,recall,demolish,weather,sector,berths} from '../labs/flottaison/drift.js'

test('Sauvegarde 1.0 enrichie sans modifier les réserves, les quarts ou la grille',()=>{
 const g=create()
 delete g.sea
 g.turn=18;g.miles=36
 const before=JSON.stringify(g.docks)
 assert.ok(valid(g))
 upgrade(g)
 assert.equal(g.sea.crew.length,36)
 assert.equal(g.sea.id,3)
 assert.equal(JSON.stringify(g.docks),before)
 assert.deepEqual(upgrade(structuredClone(g)),g)
 assert.ok(valid(g))
 for(let i=0;i<36;i++){
  const legacy={...g,sea:undefined,miles:12*i+7}
  assert.equal(sector(upgrade(legacy)).region,i%6)
 }
 g.sea.crew[0].thirst=Infinity
 assert.equal(valid(g),false)
})
test('Campagne jouable de bout en bout avec le stock initial et les relèves normales',()=>{
 const g=create('campaign')
 assert.ok(build(g,'water',0,1))
 const dock=build(g,'dock',0,-1)
 dock.task=1
 for(let i=0;i<13;i++){
  if(g.event!==null)assert.ok(decide(g,g.event===0?1:0))
  if(g.sea.contact==='rescue'||g.sea.contact==='city')assert.ok(negotiate(g,1))
  if(i===1){dock.task=0;assert.ok(build(g,'power',-1,-1))}
  if(i===2){dock.task=1;assert.ok(build(g,'farm',1,-1))}
  if(i===3)assert.ok(launch(g,dock,0))
  if(g.knowledge>=4)study(g,'rope')
  for(const p of g.docks)if(!connected(g).includes(p)&&!p.away)repair(g,p)
  assert.ok(advance(g))
  assert.ok(valid(JSON.parse(JSON.stringify(g))))
 }
 assert.equal(g.sea.chapter,5)
 assert.equal(g.sea.mergers,1)
 assert.equal(g.people,48)
 assert.ok(berths(g).length>=48)
})
test('Quartier autonome, stocks isolés, reprise en mer et retour sans doublons',()=>{
 const g=create('sandbox'),p=build(g,'farm',2,0),q=g.docks[2]
 assert.equal(launch(g,q,0),false)
 g.links[1].broken=true
 assert.ok(launch(g,p,1))
 assert.deepEqual(g.sea.mission.ids,[3,4])
 assert.equal(connected(g).length,2)
 assert.equal(repair(g,q),false)
 assert.equal(demolish(g,p),false)
 assert.equal(network(g).food,0)
 const copy=upgrade(JSON.parse(JSON.stringify(g)))
 assert.ok(valid(copy))
 for(let i=0;i<3;i++)advance(copy)
 assert.equal(connected(copy).length,4)
 assert.equal(network(copy).food,3)
 assert.equal(copy.links.length,3)
 assert.equal(recall(copy),false)
 assert.ok(valid(copy))
})
test('Déplacement, rupture de production, propagation et extinction',()=>{
 const g=create('sandbox'),q=build(g,'water',2,0)
 assert.equal(relocate(g,g.docks[2],0,1),false)
 assert.ok(relocate(g,q,0,1))
 assert.equal(network(g).water,46)
 q.fire=1
 assert.equal(network(g).water,40)
 for(let i=0;i<3;i++)advance(g)
 assert.ok(g.docks[0].fire)
 assert.ok(extinguish(g,q))
 assert.equal(q.fire,0)
 assert.ok(valid(g))
})
test('Carte reproductible et cap facturé une seule fois à l’arrivée',()=>{
 const g=create()
 const coords=new Set()
 for(let x=0;x<6;x++)for(let y=0;y<6;y++){
  const id=cell(x,y)
  coords.add(coord(id))
  assert.deepEqual(sector(g,id),sector(structuredClone(g),id))
 }
 assert.equal(coords.size,36)
 assert.equal(plot(g,11),false)
 g.tech.push('turbine')
 build(g,'engine',0,1)
 assert.equal(plot(g,7),false)
 assert.ok(plot(g,11))
 assert.ok(plot(g,11))
 g.speed=2;g.miles=10
 advance(g)
 assert.equal(g.sea.fuel,10)
 assert.equal(g.sea.id,11)
 assert.equal(g.sea.target,null)
 const h=create('sandbox')
 plot(h,4);h.miles+=4
 assert.ok(weather(h).hurricane)
})
