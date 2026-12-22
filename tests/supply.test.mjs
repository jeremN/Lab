import test from 'node:test'
import assert from 'node:assert/strict'
import {supplySeason,validSupply} from '../labs/emergence/supply.js'
import {walkers} from '../labs/emergence/pedestrians.js'
import {initialize} from '../labs/emergence/recovery.js'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {archive,readArchive} from '../labs/emergence/archives.js'

function setup(){
 const cities=[101,113].map(k=>({k,nation:0,pop:24,grain:120,urban:{},depot:{steel:0,housing:70},firm:{fund:100},power:{balance:5}}))
 const road={a:101,b:113,level:2,kind:'terre',flow:4}
 const w={turn:1,globe:{cities,roads:{road},displacements:[],migrants:0}}
 supplySeason(w)
 return {w,a:cities[0],b:cities[1],g:w.globe,road}
}
test('Pièces · livraison différée, conservation et paiement à réception',()=>{
 const {w,g,a,b}=setup()
 a.depot.steel=21
 w.turn=2;supplySeason(w)
 assert.equal(a.depot.steel,20)
 w.turn=4;supplySeason(w)
 assert.equal(g.haul[0].duration,3)
 assert.equal(a.storehouse.parts,3)
 assert.equal(b.storehouse.parts,0)
 assert.equal(b.firm.fund,100)
 a.depot.steel=0
 for(w.turn=5;w.turn<=7;w.turn++)supplySeason(w)
 assert.equal(b.storehouse.received,3)
 assert.equal(b.firm.fund,94)
 assert.equal(b.storehouse.parts,2)
 assert.equal(g.haul.length,0)
 assert.ok(validSupply(g))
})
test('Pénurie persistante · départ, conversion de l’atelier et investissement ferroviaire',()=>{
 const {w,g,a,b,road}=setup()
 b.storehouse.misses=3;a.storehouse.parts=12;a.firm.fund=300
 road.flow=45;w.turn=8;supplySeason(w)
 assert.equal(g.migrants,1)
 assert.equal(b.pop+a.pop,48)
 assert.equal(road.level,3)
 b.depot.steel=4
 w.turn=9;supplySeason(w)
 assert.equal(b.storehouse.workshop,true)
 assert.equal(b.storehouse.crisis,false)
 assert.equal(b.storehouse.parts,3)
})
test('Cent saisons · bilan physique et reprise des convois',async()=>{
 const w=initialize(create(247))
 for(let i=0;i<100;i++){
  advance(w)
  const {cities,haul}=w.globe
  const sum=k=>cities.reduce((s,c)=>s+c.storehouse[k],0)
  assert.equal(sum('produced'),sum('used')+sum('parts')+haul.reduce((s,l)=>s+l.n,0))
 }
 const restored=await readArchive(await archive(w),v=>v.recovery)
 advance(restored);advance(w)
 assert.deepEqual(restored.globe.haul,w.globe.haul)
 assert.deepEqual(restored.globe.cities.map(c=>c.storehouse),w.globe.cities.map(c=>c.storehouse))
 w.globe.haul=[{from:0,to:0,n:-1}]
 await assert.rejects(readArchive(await archive(w),()=>true),/incompatible/)
})
test('Piétons · mouvement sur la voie, effectif borné',()=>{
 const c={k:8,pop:80,urban:{riders:21,retail:[]}}
 const poses=[]
 const animate=walkers(c,{length:1,sample:x=>({x,y:0})},1,true,(_,x,y,z)=>poses.push([x,y,z]))
 animate(0)
 const start=poses[0]
 assert.equal(poses.length,24)
 poses.length=0;animate(1)
 assert.ok(poses.every(p=>p.every(Number.isFinite)))
 assert.ok(poses[0][0]<start[0])
})

function chain(){
 const {w,g,a,b,road}=setup()
 const hub=structuredClone(b)
 hub.k=107
 g.cities.push(hub)
 road.b=107
 g.roads.last={a:107,b:113,kind:'terre',level:3,flow:1}
 a.storehouse.parts=9;hub.storehouse.parts=3
 w.turn=2
 return {w,g,a,b,hub}
}
test('Un seul transbordement, frais à destination et fermeture en route',()=>{
 const {w,g,a,b,hub}=chain()
 supplySeason(w)
 assert.equal(a.storehouse.parts,6)
 assert.equal(g.haul.length,1)
 assert.deepEqual(g.haul[0],{from:101,to:107,n:3,elapsed:0,duration:2,destination:113,nextDuration:1})
 assert.ok(validSupply(g))
 hub.storehouse.closed=true
 w.turn=3;supplySeason(w)
 w.turn=4;supplySeason(w)
 assert.equal(hub.storehouse.parts,3)
 assert.equal(hub.firm.fund,100)
 assert.equal(b.storehouse.received,0)
 assert.deepEqual(g.haul[0],{from:107,to:113,n:3,elapsed:0,duration:1,origin:101})
 assert.ok(validSupply(g))
 const saved=JSON.parse(JSON.stringify(w))
 for(const world of [w,saved]){world.turn++;supplySeason(world)}
 assert.deepEqual(saved,w)
 assert.equal(b.storehouse.received,3)
 assert.equal(b.firm.fund,82)
 assert.equal(a.firm.fund,127)
 assert.equal(hub.firm.fund,115)
 assert.equal(hub.storehouse.fees,3)
 assert.equal(hub.storehouse.handled,3)
})
test('Pas de relais fermé, maritime ou sous embargo',()=>{
 for(const cause of ['closed','sea','embargo']){
  const {w,g,b,hub}=chain()
  if(cause==='closed')hub.storehouse.closed=true
  if(cause==='sea')g.roads.last.kind='mer'
  if(cause==='embargo'){b.nation=1;g.relations=Array(100).fill(-20)}
  supplySeason(w)
  assert.equal(g.haul.length,0,cause)
 }
})
test('Un convoi ne peut pas boucler ou sauter une étape en rechargeant',()=>{
 const {w,g}=chain()
 supplySeason(w)
 for(const mod of [{destination:101},{destination:666},{origin:107},{nextDuration:0},{nextDuration:7}]){
  assert.ok(!validSupply({...g,haul:[{...g.haul[0],...mod}]}))
 }
})
