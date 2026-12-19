import test from 'node:test'
import assert from 'node:assert/strict'
import {initialize} from '../labs/emergence/recovery.js'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {drainage,runoff} from '../labs/emergence/watershed.js'
import {shipment} from '../labs/emergence/freight.js'
import {frontier} from '../labs/emergence/overlays.js'

test('Barrage · le stock retenu est soustrait au débit aval, même au méridien',()=>{
 const h=Array(4608).fill(1),a=96*8,b=a+95
 h[a]=.7;h[b]=.4;h[b-1]=.2
 const w={turn:2,origin:1,globe:{rain:h.map(()=>0),cities:[{pop:19,k:a}],directives:{[a]:'water'}}}
 w.globe.rain[a]=90
 const other=structuredClone(w)
 other.globe.directives={}
 assert.equal(drainage(h).down[a],b)
 for(const state of [w,other])runoff(state,h,()=>18)
 const barrier=w.globe.waterways,open=other.globe.waterways
 assert.ok(barrier.lake[a]>0)
 assert.equal(open.flow[b]-barrier.flow[b],barrier.lake[a])
 w.globe.rain[a]=0
 runoff(w,h,()=>18)
 assert.ok(barrier.flow[b]>0&&barrier.lake[a]<62)
})
test('Eau · neige, fonte et couverture évoluent avec les saisons',()=>{
 const h=Array(4608).fill(.1),g={rain:h.map(()=>40),cities:[]},w={turn:7,origin:20,globe:g}
 runoff(w,h,()=>-5)
 assert.equal(g.waterways.snow[0],40)
 g.rain.fill(0);runoff(w,h,()=>20)
 assert.equal(g.waterways.snow[0],0)
 assert.ok(g.waterways.lake[0]>0)
 const cover=g.waterways.cover[0]
 runoff(w,h,()=>20)
 assert.ok(g.waterways.cover[0]<cover)
})
test('Transport · mer, rail, route et vol avec passage du méridien',()=>{
 const h=Array(4608).fill(.5)
 h[0]=-1
 const modes=(a,b,n)=>new Set(shipment([a,b,n],h).points.map(p=>p.mode))
 assert.deepEqual(modes(95,1,12),new Set([1,2]))
 assert.deepEqual(modes(3,6,5),new Set([0]))
 assert.deepEqual(modes(12,30,7),new Set([3]))
})
test('Frontières · l’influence suit les populations et respecte les océans',()=>{
 const h=Array(4608).fill(.1),g={cities:[{pop:42,k:480,nation:2}]}
 h[481]=-1
 assert.equal(frontier(g,h)[481],-1)
 assert.equal(frontier(g,h)[575],2)
 g.cities[0].pop=0
 assert.equal(frontier(g,h)[575],-1)
})
test('Réseaux · reprise à 100 saisons, bilan électrique et archives bornées',()=>{
 const w=initialize(create(247))
 for(let i=0;i<100;i++)advance(w)
 const g=w.globe
 assert.equal(g.archive.length,96)
 assert.ok(g.orbit.fleet.some(o=>o.station))
 assert.ok(g.cities.some(c=>c.power?.imported))
 for(const c of g.cities){
  const p=c.power
  if(p)assert.equal(p.total,p.hydro+p.solar+p.fuel)
 }
 assert.equal(g.cities.reduce((n,c)=>n+(c.power?.balance||0),0),g.cities.reduce((n,c)=>n+(c.power?c.power.total-c.power.demand:0),0))
 const resumed=JSON.parse(JSON.stringify(w))
 advance(w);advance(resumed)
 assert.deepEqual(w.globe,resumed.globe)
})
