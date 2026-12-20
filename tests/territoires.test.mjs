import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {planet} from '../labs/emergence/planet.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {territoriesSeason,priority} from '../labs/emergence/regions.js'
import {urban} from '../labs/emergence/urban.js'
import {shipment} from '../labs/emergence/freight.js'

const town=(k,grain,nation=0)=>({k,grain,nation,pop:84,skill:4,water:40,harvest:42,
 power:{balance:0},port:{dist:.7},depot:{damage:0,steel:18,blocks:10}})
function world(...cities){
 return {cities,roads:{},waterways:{cover:[40,30,20]},currents:{haze:[25,10,5]}}
}
test('Les navires puis les avions acheminent les surplus sans créer de céréales',()=>{
 const a=town(0,225),b=town(1,55),c=town(2,20)
 a.region={silo:18}
 const g=world(a,b,c)
 g.roads.ship={kind:'mer',a:0,b:1}
 const total=()=>g.cities.reduce((n,q)=>n+q.grain+(q.region?.silo||0),0)
 const before=total()
 territoriesSeason({turn:1},g)
 assert.deepEqual(g.logistics.ships,[[0,1,6]])
 assert.deepEqual(g.logistics.flights,[[0,2,3]])
 assert.equal(g.traded,9)
 assert.equal(total()-before,g.logistics.harvest)
 assert.equal(a.region.sent,b.region.received+c.region.received)
 assert.ok(shipment([0,2,3,'vivres-air'],[1,1,1]).points.every(p=>p.mode===3))
})
test('Les convois respectent les embargos et les tempêtes',()=>{
 const a=town(0,250),b=town(1,33,1)
 const g=world(a,b)
 g.relations={1:-16}
 g.roads.ship={kind:'mer',a:0,b:1}
 territoriesSeason({turn:1},g)
 assert.equal(g.logistics.aid,0)
 b.storm=true;g.relations={}
 territoriesSeason({turn:2},g)
 assert.equal(g.logistics.aid,0)
 assert.equal(b.region.air,false)
})
test('Investissement, dépollution, incendie et chantier de reconstruction',()=>{
 const a=town(0,35)
 const g=world(a)
 priority(a,3)
 territoriesSeason({turn:1},g)
 assert.equal(a.region.sea,1)
 assert.equal(a.depot.steel,13)
 priority(a,2)
 territoriesSeason({turn:2},g)
 assert.equal(g.waterways.cover[0],46)
 assert.equal(g.currents.haze[0],13)
 priority(a,1)
 territoriesSeason({turn:3},g)
 assert.equal(a.region.machines,4)
 a.water=5
 territoriesSeason({turn:43},g)
 assert.equal(a.region.fire,3)
 assert.equal(a.depot.damage,1)
 assert.equal(a.region.air,false)
 assert.ok(g.logistics.losses>0)
 priority(a,4)
 territoriesSeason({turn:44},g)
 assert.equal(a.region.works,3)
 assert.equal(a.depot.damage,0)
})
test('Reprise d’une ancienne partie et conservation du programme régional après archivage',async()=>{
 const w=initialize(create(247)),g=planet(w)
 for(let i=0;i<8;i++)advance(w)
 delete g.logistics
 for(const c of g.cities)delete c.region
 advance(w)
 const town=g.cities.find(c=>c.pop)
 priority(town,2)
 const copy=await readArchive(await archive(w),()=>true)
 advance(copy);advance(w)
 assert.equal(copy.globe.cities.find(c=>c.k===town.k).region.policy,2)
 assert.deepEqual(copy.globe.logistics,g.logistics)
 copy.globe.cities[0].region={sea:40}
 await assert.rejects(readArchive(await archive(copy),()=>true),/incompatible/)
})
test('Blender · onze modèles complets sans indice hors du maillage',()=>{
 assert.equal(Object.keys(urban).length,11)
 for(const [v,f] of Object.values(urban)){
  assert.equal(v.length%3,0)
  assert.ok(v.every(Number.isFinite))
  assert.equal(f.length%4,0)
  for(let i=0;i<f.length;i+=4){
   const face=f.slice(i,i+3)
   assert.equal(new Set(face).size,3)
   assert.ok(face.every(j=>Number.isInteger(j)&&j>=0&&j<v.length/3))
   assert.ok(f[i+3]>=0&&f[i+3]<=10)
  }
 }
})
