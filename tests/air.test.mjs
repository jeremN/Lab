import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {transport} from '../labs/emergence/currents.js'
import {territoriesSeason} from '../labs/emergence/regions.js'
import {retrofit} from '../labs/emergence/air.js'

test('Les filtres réduisent le panache local et sous le vent, sans double achat',()=>{
 const terrain=Array(4608).fill(1)
 const run=level=>{
  const c={pop:30,k:2304,depot:{steel:9,output:2},power:{fuel:4}}
  const g={cities:[c],rain:terrain}
  for(let i=0;i<level;i++)assert.equal(retrofit(c),true)
  if(level===2){
   c.depot.steel=10
   assert.equal(retrofit(c),false)
   assert.equal(c.depot.steel,10)
  }
  transport(g,terrain,()=>0)
  const local=g.currents.haze[c.k]
  transport(g,terrain,()=>0)
  return [local,g.currents.haze[c.k+95]]
 }
 assert.deepEqual(run(0),[16,6])
 assert.deepEqual(run(1),[8,3])
 assert.deepEqual(run(2),[4,1])
 const poor={pop:1,depot:{steel:2}}
 assert.equal(retrofit(poor),false)
 assert.equal(poor.depot.steel,2)
})
test('Trois saisons polluées coûtent un sac, la dépollution interrompt la série',()=>{
 const c={k:0,pop:20,skill:2,water:40,harvest:2,grain:1,power:{balance:0},depot:{steel:5,blocks:4,damage:0}}
 const g={cities:[c],currents:{haze:[30]},waterways:{cover:[5]}}
 for(const turn of [1,2,3,4]){
  if(turn===4)c.region.policy=2
  territoriesSeason({turn},g)
  assert.equal(g.logistics.harvest,turn===3?3:4)
 }
 assert.deepEqual(c.region.samples,[32,34,36,22])
})
test('Migration, sauvegarde des filtres et rejet des historiques invalides',async()=>{
 const w=initialize(create(247))
 for(let i=0;i<12;i++)advance(w)
 for(const c of w.globe.cities)if(c.region){delete c.region.samples;delete c.region.spoiled}
 const old=await readArchive(await archive(w),()=>true)
 advance(old)
 const city=old.globe.cities.find(c=>c.pop&&c.depot.steel>=3)
 assert.equal(city.region.samples.length,1)
 assert.ok(retrofit(city))
 for(let i=0;i<9;i++)advance(old)
 const copy=await readArchive(await archive(old),()=>true)
 const r=copy.globe.cities.find(c=>c.k===city.k).region
 assert.equal(r.filter,1)
 assert.equal(r.samples.length,8)
 assert.deepEqual(r.samples,city.region.samples)
 r.samples.push(999)
 await assert.rejects(readArchive(await archive(copy),()=>true),/incompatible/)
})
