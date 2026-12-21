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
