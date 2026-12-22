import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog} from '../labs/sillage/architecture.js'
import {metres,metricScale,radius,throughGate} from '../labs/sillage/distances.js'
import {roundScale} from '../labs/sillage/ordnance.js'
import {gateMotion} from '../labs/sillage/transit.js'
import {duel} from '../labs/sillage/sim.js'
import {flightState} from '../labs/sillage/passage.js'

test('Longueurs de coque et de projectile indépendantes du maillage',()=>{
 for(const [,length] of Object.values(catalog)){
  for(const span of [2.4,3.38,4.2])assert.ok(Math.abs(metricScale(length,span)*span*metres-length)<1e-8)
 }
 for(const unit of [32,metres]){
  assert.ok(Math.abs(roundScale({swarm:true},unit)*2.13*unit-6)<1e-8)
  assert.ok(Math.abs(roundScale({swarm:false},unit)*2.02*unit-20)<1e-8)
 }
})
test('Le passage se fait à travers la porte, jamais derrière',()=>{
 for(const side of [-1,1]){
  assert.equal(throughGate(18*side,2,{x:21*side,y:5}),true)
  assert.equal(throughGate(18*side,9,{x:21*side,y:0}),false)
  assert.equal(throughGate(47*side,5,{x:48*side,y:0}),false)
  assert.equal(gateMotion({x:48*side,vx:side,y:0},5,0),0)
 }
})
test('Vol libre et reprise au-delà des routes, limites du duel inchangées',()=>{
 const g=duel(721,0,()=>{},'inertia','frigate',{space:true,seed:721,sector:'yard'})
 assert.equal(duel(721,0,()=>{}).boundary,25)
 assert.equal(g.boundary,radius)
 assert.equal(g.rocks.filter(q=>Math.hypot(q.x,q.y)>30).length,24)
 const p=Object.assign(g.player,{x:0,y:30,vy:1})
 g.step({x:0,y:0},1/120)
 assert.ok(p.y>30)
 assert.equal(flightState(p).y,p.y)
 assert.equal(flightState({...p,y:radius+1}),undefined)
 p.y=radius
 g.step({x:0,y:0},1/120)
 assert.ok(p.y<=radius)
})
