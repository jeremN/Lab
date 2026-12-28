import test from 'node:test'
import assert from 'node:assert/strict'
import {init,step,dispatch} from '../labs/sillage/rts/orbites.mjs'
import {engagement,screenHit} from '../labs/sillage/rts/ligne.mjs'
import {veil,deflect,recover} from '../labs/sillage/rts/voile.mjs'
import {rupture} from '../labs/sillage/rts/combat.mjs'

test('216 coques, 24 générateurs collectifs, limites de rendu et tirs croisés',()=>{
 const g=engagement(init())
 for(let i=0;i<100;i++){
  step(g)
  assert.ok(g.debris.length<=256)
 }
 assert.equal(g.ships.length,216)
 assert.equal(g.ships.filter(q=>q.dome!=null).length,24)
 assert.ok(g.wrecks.length>0&&g.wrecks.length<=24)
 assert.ok(g.ships.some(q=>q.pulse?.held))
 assert.ok(g.ships.some(q=>q.pulse&&!q.pulse.held))
 assert.ok(g.ships.every(q=>Number.isFinite(q.x+q.y+q.z+q.charge)))
})
test('un rempart occupe trois dimensions autour du point de rendez-vous',()=>{
 const g=engagement(init())
 dispatch(g,[0,1,2,3,4,5,6,7,8],{mode:'go',x:10,y:15,z:20},'wall')
 const rows=g.ships.slice(0,9).map(q=>q.order)
 assert.equal(new Set(rows.map(o=>o.z)).size,3)
 assert.equal(new Set(rows.map(o=>o.y)).size,3)
 assert.equal(rows[4].z,20)
})
test('la passerelle garde les ordres et coupe la poussée au relâchement',()=>{
 const g=init(),q=g.ships[0],order=q.order
 step(g,1,true,{id:0,drive:1,yaw:1,pitch:1,fire:false})
 assert.ok(q.thrust&&q.pitch>0&&q.a>0)
 step(g,1,true,{id:0,drive:0,yaw:0,pitch:0,fire:false})
 assert.equal(q.order,order);assert.equal(q.thrust,0);assert.ok(Math.abs(q.vz)>0)
})
test('voile de coque, recharge, vitesse relative et sauvegarde sans générateur',()=>{
 const g=init(),q=g.ships[1]
 assert.ok(veil(q).depth>veil(g.ships[0]).depth)
 const d=veil(q).depth
 q.kit={generator:2}
 assert.ok(veil(q).depth>d)
 recover(q,0,180)
 assert.equal(q.charge,veil(q).capacity)
 const shot={rail:true,vx:q.vx+48,vy:q.vy,vz:0}
 assert.equal(deflect(g,q,shot),true)
 const before=q.charge
 recover(q,2,1);assert.equal(before,q.charge)
 recover(q,28,1);assert.ok(q.charge>before)
 assert.equal(deflect(g,q,{...shot,vx:q.vx+1}),false)
 assert.deepEqual(veil(JSON.parse(JSON.stringify(q))),veil(q))
})
test('égide collective, un tir intérieur passe et un tir entrant est arrêté',()=>{
 const g=engagement(init()),q=g.ships[0]
 const m={x:q.x,y:q.y,z:q.z,vx:q.vx+5,vy:0,vz:0,team:1}
 assert.equal(screenHit(g,m,1,[q]),false)
 assert.equal(screenHit(g,{...m,vx:100},1,[q]),true)
 assert.equal(q.dome,209)
})
test('deux réacteurs en chaîne ne produisent que deux épaves',()=>{
 const g=init(),[a,b]=g.ships
 Object.assign(b,{x:a.x+1,y:a.y,hp:1,reactor:0})
 a.reactor=0;rupture(g,a)
 assert.equal(g.wrecks.length,2)
 assert.equal(g.events.length,2)
})
