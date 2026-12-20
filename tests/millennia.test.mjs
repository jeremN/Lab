import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {climate,era,snapshot} from '../labs/emergence/millennia.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {council} from '../labs/emergence/commonwealth.js'
import {depot} from '../labs/emergence/industry.js'

test('Chronologie · série réelle, élections, marchés, lune et migration des anciennes parties',async()=>{
 const w=initialize(create(247))
 for(let i=0;i<100;i++)advance(w)
 const g=w.globe,e=g.epoch
 assert.deepEqual(e.history.map(f=>f.turn),[0,20,40,60,80,100])
 assert.deepEqual(snapshot(w),e.history.at(-1))
 assert.ok(g.cities.some(c=>c.firm.jobs>0))
 assert.ok(g.societies.some(s=>s.terms===6))
 assert.ok(Object.values(e.moon).some(m=>m.sent>0&&m.food>0))
 assert.notEqual(e.prices.oil,21)
 assert.ok(e.refugees>0)
 const copy=await readArchive(await archive(w),v=>v.recovery)
 copy.globe.epoch.history[0].towns[0][3]=100000
 await assert.rejects(readArchive(await archive(copy),()=>true))
 delete g.epoch
 const restored=await readArchive(await archive(w),v=>v.recovery)
 advance(restored)
 assert.equal(restored.globe.epoch.history[0].turn,100)
})
function scenario(){
 const a={k:1,pop:3,nation:0,grain:0,soil:40,name:'A'},b={k:2,pop:20,nation:1,grain:120,soil:60,name:'B'}
 const g={cities:[a,b],relations:{1:25},routes:[],freight:[],migrants:0,displacements:[]}
 council(g)
 depot(a);depot(b)
 const w={turn:1,globe:g}
 climate(w,[0,.001,.1])
 return w
}
test('Submersion · accueil par un allié, abandon, reprise et rivalité',()=>{
 const w=scenario(),g=w.globe,[a,b]=g.cities
 g.epoch.sea=12
 w.turn=2;climate(w,[0,.001,.1]);era(w)
 assert.equal(a.ruin,2)
 assert.equal(a.pop+b.pop,23)
 assert.equal(b.arrivals,3)
 assert.equal(g.epoch.blocs[1],1)
 g.relations[1]=-26
 a.pop=4;b.pop-=4;a.highWater=false
 w.turn=3;era(w)
 assert.equal(a.ruin,undefined)
 assert.equal(g.epoch.blocs[1],-1)
})
test('Mille ans · relevés bornés, gisement profond fini et cycle glaciaire',()=>{
 const w=scenario(),g=w.globe,[a]=g.cities
 a.depot.vein=0;a.firm={fund:1000,jobs:0}
 let cold=0
 for(w.turn=1;w.turn<=4000;w.turn++){
  climate(w,[0,.1,.1]);era(w)
  cold=Math.max(cold,g.epoch.cool)
  if(w.turn===4){assert.ok(a.depot.vein>0);a.depot.vein=0}
 }
 assert.ok(cold>6&&g.epoch.cool<1)
 assert.equal(a.depot.vein,0)
 assert.equal(g.epoch.history.length,101)
 assert.equal(g.epoch.history[0].turn,2000)
 assert.equal(g.epoch.history.at(-1).turn,4000)
})
