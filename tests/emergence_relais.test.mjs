import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {planet} from '../labs/emergence/planet.js'
import {assemble,commissionRelay,relayNetwork} from '../labs/emergence/relais.js'
import {observatory,orbit} from '../labs/emergence/science.js'
import {lineId} from '../labs/emergence/industry.js'

test('Une piste et un rail transportent de l’acier disponible, le réseau partage le bénéfice',()=>{
 const cities=[1,2,3].map(k=>({k,pop:20,power:{balance:0},depot:{steel:9,oil:2}}))
 const [site]=cities
 const g={cities,freight:[],roads:{[lineId(1,2)]:{level:3,grid:true},[lineId(1,3)]:{level:0}}}
 const w={turn:1,globe:g}
 observatory(g)
 assert.ok(commissionRelay(g,site))
 assert.ok(!commissionRelay(g,cities[1]))
 assemble(w);assemble(w)
 const [r]=g.orbit.relays
 assert.equal(r.steel,4)
 assert.deepEqual(g.freight,[[2,1,3,'steel']])
 cities[1].depot.steel=2
 w.turn++;assemble(w)
 assert.equal(r.steel,6)
 assert.equal(cities[1].depot.steel,2)
 w.turn++;assemble(w)
 assert.ok(r.online)
 assert.equal(site.depot.oil,0)
 const net=relayNetwork(g)
 assert.equal(net.get(1).solar,5)
 assert.equal(net.get(2).solar,2)
 assert.equal(net.has(3),false)
 r.mode='scan';orbit(w)
 assert.equal(cities[1].scanned,true)
 assert.equal(cities[2].scanned,false)
 assert.equal(relayNetwork(g).get(1).solar,0)
})
test('Partie sans relais, sauvegarde en cours de montage et livraison finale',()=>{
 const w=initialize(create(247)),g=planet(w)
 observatory(g)
 assert.equal(relayNetwork(g).size,0)
 commissionRelay(g,[...g.cities].sort((a,b)=>b.pop-a.pop)[0])
 for(let i=0;i<5;i++)advance(w)
 const copy=JSON.parse(JSON.stringify(w))
 for(let i=0;i<12;i++){advance(w);advance(copy)}
 assert.ok(g.orbit.relays[0].online)
 assert.deepEqual(g,copy.globe)
})
test('Déficit, abandon de la cité, panne de pétrole et limite de trois relais',()=>{
 const cities=[1,2,3,4].map(k=>({k,pop:20,power:{balance:-1},depot:{steel:8,oil:1}}))
 const g={cities,freight:[]},w={turn:0,globe:g}
 observatory(g)
 for(const site of cities.slice(0,3)){
  assert.ok(commissionRelay(g,site))
  w.turn++;assemble(w)
  assert.equal(site.depot.steel,8)
  site.power.balance=0;site.pop=0
  w.turn++;assemble(w)
  assert.equal(site.depot.steel,8)
  site.pop=20
  for(let i=0;i<8;i++){w.turn++;assemble(w)}
  const r=g.orbit.relays.at(-1)
  assert.equal(r.online,false)
  assert.equal(r.oil,1)
  site.depot.oil++
  w.turn++;assemble(w)
  assert.equal(r.online,true)
  assert.equal(site.depot.oil,0)
 }
 assert.ok(!commissionRelay(g,cities[3]))
})
