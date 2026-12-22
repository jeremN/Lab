import {jobs,role} from '../labs/sillage/voyage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../labs/sillage/sim.js'
import {readOrders,align,accept,advanceOrder} from '../labs/sillage/mandates.js'
import {passages,crossing,nextHeading,resumeSpace} from '../labs/sillage/passage.js'
import {manifest} from '../labs/sillage/horizons.js'
import {catalog} from '../labs/sillage/architecture.js'
const fresh=()=>({space:true,kind:'mante',sector:'yard',seed:721,marks:0,elapsed:0,guilds:[0,0],visited:['yard'],horizons:manifest(),orders:readOrders(null,passages)})
test('Reprise des anciennes sauvegardes pour toutes les coques du catalogue',()=>{
 const storage=globalThis.localStorage
 try{
  for(const kind of Object.keys(catalog)){
   const data={...fresh(),kind,orders:undefined}
   globalThis.localStorage={getItem:()=>JSON.stringify(data)}
   const saved=resumeSpace()
   assert.equal(saved.kind,kind)
   assert.ok(jobs[kind])
   assert.ok(["tanker","corvette","frigate","flagship"].includes(role(kind)))
   assert.equal(saved.orders.active,null)
  }
 }finally{globalThis.localStorage=storage}
})
test('Les données malformées et les contrats déjà soldés ne créent pas de prime',()=>{
 const value=readOrders({active:{origin:'yard',stage:2,type:'salvage'},done:{yard:'rescue',relay:'none',xx:'rescue'}},passages)
 assert.deepEqual(value.done,{yard:'rescue'})
 assert.equal(value.active,null)
})
for(const id of passages)for(const type of ['salvage','rescue'])test('Guide de bout en bout avec changement de secteur · '+type+' · '+id,()=>{
 let plan=fresh()
 plan.sector=id
 const origin=plan.sector
 assert.ok(accept(plan,type))
 assert.ok(!accept(plan,type))
 function start(){
  const g=duel(plan.seed,0,()=>{},'inertia',plan.kind,plan)
  if(plan.entry)Object.assign(g.player,plan.entry)
  align(plan,g.route,nextHeading)
  return g
 }
 let g=start()
 const dt=1/120
 for(let i=0;i<120*150&&plan.orders.active;i++){
  const p=g.player,r=g.route
  g.step({guide:true,x:0,y:0},dt)
  plan.elapsed+=dt
  advanceOrder(plan,r,p,dt,nextHeading)
  if(Math.abs(p.x)>19&&Math.abs(p.y)<4){
   plan=crossing(plan,Math.sign(p.x),p)
   g=start()
  }
 }
 assert.equal(plan.sector,'yard')
 assert.equal(plan.orders.done[origin],type)
 assert.equal(plan.orders.active,null)
 advanceOrder(plan,g.route,g.player,dt,nextHeading)
 assert.equal(plan.horizons.cash,type==='rescue'?280:315)
 assert.deepEqual(plan.guilds,type==='rescue'?[0,1]:[1,0])
})
test('Suspension et reprise conservent la boîte noire à bord',()=>{
 const plan=fresh(),r={port:{port:true}}
 accept(plan,'salvage')
 plan.orders.active.stage=2
 plan.orders.paused=true
 plan.orders=readOrders(JSON.parse(JSON.stringify(plan.orders)),passages)
 align(plan,r,nextHeading)
 assert.equal(r.order,null)
 plan.orders.paused=false
 align(plan,r,nextHeading)
 assert.equal(r.order,r.port)
 r.done=true
 advanceOrder(plan,r,{},0,nextHeading)
 assert.equal(plan.horizons.cash,315)
 assert.equal(accept(plan,'rescue'),false)
})
