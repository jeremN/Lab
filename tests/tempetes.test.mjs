import test from 'node:test'
import assert from 'node:assert/strict'
import {create,build,advance,upgrade,valid,pier,repair} from '../labs/flottaison/drift.js'
import {forecastStorm,exposure,equip,strike,stormTick,storms,salvageDebris} from '../labs/flottaison/tempests.js'
import {evolveCity,proposals,community,survey} from '../labs/flottaison/quarters.js'

test('une porte ouverte, fermée ou tournée change la pression sous le vent',()=>{
 const g=create('sandbox'),a=pier(g,2)
 a.orientation=3
 const pressure=()=>exposure(g,0).find(q=>q.id===1).factor
 assert.ok(equip(g,a,3))
 assert.equal(pressure(),1)
 g.storm.closed=true
 assert.ok(pressure()<.45)
 a.orientation=1
 assert.ok(pressure()>.8)
 a.orientation=3
 equip(g,a,2)
 assert.ok(pressure()<.4)
 assert.ok(exposure(g,Math.PI).find(q=>q.id===1).factor>.9)
})
test('un essai paisible ne détruit rien, un impact destructeur laisse une épave récupérable',()=>{
 const g=create('sandbox'),snapshot=structuredClone(g.docks)
 strike(g,28,0)
 assert.deepEqual(g.docks,snapshot)
 strike(g,28,0,3,true)
 assert.equal(pier(g,3).flood,4)
 assert.equal(salvageDebris(g),0)
 assert.ok(g.storm.scrap>0)
 assert.ok(repair(g,pier(g,1)))
 assert.ok(salvageDebris(g)>0)
 assert.ok(valid(g))
 assert.equal(forecastStorm(g),null)
})
test('alerte anticipée puis trains et accalmie, même après sauvegarde',()=>{
 const g=create('campaign')
 g.turn=3
 assert.equal(forecastStorm(g),null)
 equip(g,pier(g,2),6)
 assert.equal(forecastStorm(g).delay,11)
 for(const [,waves] of storms){
  for(const height of waves){
   g.turn=g.storm.next
   assert.equal(forecastStorm(g).height,height)
   stormTick(g,[])
   assert.equal(g.storm.wave?.height??0,height)
   assert.ok(valid(JSON.parse(JSON.stringify(g))))
   g.turn++
  }
 }
 assert.equal(g.storm.index,4)
})
test('anciens quartiers, implantation libre, historique borné et validation',()=>{
 const g=create('sandbox')
 delete g.storm;delete g.urban
 assert.ok(valid(g));upgrade(g);g.openWater=true
 for(const mode of [1,2,3]){
  g.urban.pattern=mode
  const p=proposals(g)[0]
  assert.ok(build(g,'home',p.x,p.z,2))
 }
 evolveCity(g)
 for(let i=0;i<80;i++)advance(g)
 assert.equal(g.urban.history.length,64)
 assert.equal(g.urban.blocks[1].stage,4)
 assert.ok(valid(g))
 for(let i=0;i<8;i++)assert.ok(survey(g,i).every(p=>Number.isFinite(p.value)))
 assert.ok(JSON.stringify(g).length<50000)
 g.urban.history[0].d[0][3]='inconnu'
 assert.ok(!valid(g))
})
test('un marché actif fait grandir une famille logée',()=>{
 const g=create('sandbox')
 build(g,'home',1,1);build(g,'kitchen',0,1)
 evolveCity(g);g.turn=47;evolveCity(g)
 community(g,[])
 assert.ok(g.people>36)
 assert.equal(g.sea.crew.at(-1).generation,2)
 assert.ok(valid(g))
})
