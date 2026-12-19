import {test} from 'node:test'
import assert from 'node:assert/strict'
import {entry,sweep,canIntercept} from '../labs/sillage/flight.js'
import {battle} from '../labs/sillage/tactics.js'

const stone=(x,r)=>({x,y:0,r,hp:1,stone:true})
const hull={x:5,y:0,id:1,r:2,hp:10,a:0}
const shot=z=>({x:0,y:0,z,vx:1000,vy:0,vz:0,radius:.1,owner:{id:0}})
test('Volumes · survol, passage en dessous et premier contact à grande vitesse',()=>{
 for(const z of [-3,3])assert.equal(sweep(shot(z),.02,[stone(9,2)],[hull]),null)
 const m=shot(0)
 assert.equal(sweep(m,.02,[stone(14,3),stone(9,2)],[hull]),hull)
 assert.ok(Math.abs(m.x-2.2)<1e-8)
 assert.equal(sweep(shot(1.45),.02,[],[hull]),null)
 assert.ok(sweep(shot(1.45),.02,[],[{...hull,shield:2}]))
})
test('Volumes · plongée verticale et déplacement relatif des coques',()=>{
 const m={...shot(5),x:5,vx:0,vz:-900}
 assert.equal(sweep(m,.02,[],[hull]),hull)
 assert.ok(Math.abs(m.z-1.12)<1e-8)
 const crossing={...hull,x:10,prevY:-5,y:5}
 assert.equal(sweep(shot(0),.02,[],[crossing]),crossing)
 assert.equal(entry(shot(0),shot(0),hull),Infinity)
 assert.equal(entry(shot(0),shot(0),stone(0,1)),0)
})
test('Défense · distance oblique et ligne de vue au-dessus d’un rocher',()=>{
 const p={x:0,y:0},rocks=[stone(4,1)]
 assert.equal(canIntercept(p,{x:8,y:0,z:0},rocks),false)
 assert.equal(canIntercept(p,{x:8,y:0,z:5},rocks),true)
 assert.equal(canIntercept(p,{x:8,y:0,z:10},[]),false)
})
test('Torpilles et nuée · vitesse bornée en 3D, plongée et altitude des impacts',()=>{
 for(const swarm of [false,true]){
  const g=battle('rempart',{ships:[[75,30],[20,30]],rocks:[]})
  let above=false,below=false,impact=false
  for(let i=0;i<240;i++){
   g.step(1/60,{salvo:i===0,swarm})
   for(const m of g.shots)if(m.owner===g.p&&m.missile){
    assert.ok(Math.hypot(m.vx,m.vy,m.vz)<=27.000001)
    above||=m.z>2;below||=m.z< -2
   }
   impact||=g.events.some(e=>e.type===(swarm?'ember':'pulse')&&e.x<40&&Math.abs(e.z)>.001)
  }
  assert.ok(above&&below&&impact)
 }
})
