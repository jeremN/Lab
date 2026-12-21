import test from 'node:test'
import assert from 'node:assert/strict'
import {urbanSeason,validUrban} from '../labs/emergence/urbanism.js'
import {plan} from '../labs/emergence/fabric.js'
import {trafficDistance} from '../labs/emergence/streets.js'
import {capacity} from '../labs/emergence/industry.js'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {archive,readArchive} from '../labs/emergence/archives.js'

const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function setup(){
 const c={k:2344,pop:60,grain:60,region:{air:true},depot:{blocks:7,steel:18},power:{balance:3},firm:{fund:500}}
 const w={turn:0,globe:{cities:[c],roads:{},freight:[[42,c.k,7]],routes:[],logistics:{flights:[],ships:[]}}}
 const heights=Array(4608).fill(.3)
 const step=()=>{w.turn++;urbanSeason(w,heights,[[{k:2347}]])}
 return {c,w,heights,step}
}

test('Voirie · extension raccordée, relief, noyau protégé et démolition',()=>{
 const {c,step,heights}=setup()
 heights[c.k+96]=.78
 step()
 const initial=plan(c,random)
 assert.ok(initial.axis!==0&&c.urban.gy>0)
 const core=layout=>layout.blocks.filter(p=>p.heritage).map(p=>p.key)
 const start=core(initial)
 assert.equal(start.length,3)
 for(let i=0;i<5;i++)step()
 assert.ok(plan(c,random).blocks.some(p=>p.commerce))
 c.pop=85
 for(let i=0;i<20;i++)step()
 const grown=plan(c,random)
 assert.ok(grown.blocks.length>initial.blocks.length)
 assert.deepEqual(core(grown),start)
 const seen=[{i:0,j:0}]
 for(const p of grown.blocks){
  assert.ok(seen.some(q=>Math.abs(p.i-q.i)+Math.abs(p.j-q.j)===1))
  seen.push(p)
 }
 c.pop=5;c.depot.blocks=0
 for(let i=0;i<200;i++)step()
 const shrunk=plan(c,random)
 assert.ok(shrunk.blocks.length<grown.blocks.length)
 assert.deepEqual(core(shrunk),start)
 assert.ok(c.urban.retail.every(i=>i<shrunk.blocks.length))
 assert.ok(validUrban(c.urban))
})
test('Mobilité · acier, congestion, courant et priorités de livraison',()=>{
 const {c,w,step}=setup()
 step()
 const u=c.urban,steel=c.depot.steel,load=u.congestion
 u.policy=2
 for(let i=0;i<4;i++)step()
 assert.equal(u.mode,'Tramway')
 assert.equal(c.depot.steel,steel-8)
 assert.ok(u.congestion<load)
 step()
 assert.equal(c.depot.steel,steel-8)
 c.power.balance=-1;step()
 assert.equal(u.mode,'Bus')
 const before=capacity(w.globe,c,c)
 u.policy=3;step()
 assert.ok(capacity(w.globe,c,c)>before)
 assert.ok(trafficDistance(1,.1,0,1,80)<trafficDistance(1,.1,0,1,0))
 assert.equal(trafficDistance(.5,.1,0,1,0,true),0)
})
test('Parties anciennes · reprise des chantiers et validation des parcelles',async()=>{
 const w=initialize(create(247))
 advance(w)
 for(const c of w.globe.cities)delete c.urban
 advance(w)
 const town=w.globe.cities.find(c=>c.pop)
 town.urban.policy=1
 const replay=await readArchive(await archive(w),v=>v.recovery)
 advance(replay);advance(w)
 assert.deepEqual(replay.globe.cities.map(c=>c.urban),w.globe.cities.map(c=>c.urban))
 town.urban.retail=[-1]
 await assert.rejects(readArchive(await archive(w),()=>true),/incompatible/)
})

test('Express · desserte entre deux mégapoles alimentées',()=>{
 const {w,c,heights}=setup()
 const other=structuredClone(c)
 other.k+=3
 c.region.metro=other.region.metro=true
 w.globe.cities.push(other)
 w.globe.roads.line={a:c.k,b:other.k,level:2}
 const step=()=>urbanSeason(w,heights,[[other],[c]])
 step()
 assert.equal(other.urban.express,8)
 c.power.balance=-1;step()
 assert.equal(other.urban.express,0)
})
