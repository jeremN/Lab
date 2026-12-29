import test from 'node:test'
import assert from 'node:assert/strict'
import {init,step} from '../labs/sillage/rts/orbites.mjs'
import {build} from '../labs/sillage/rts/logistique.mjs'
import {galaxy,send} from '../labs/sillage/rts/galaxie.mjs'
import {attack,pressure,restoreRig} from '../labs/sillage/siege35.mjs'
test('Port Nacre · portiques, blocus et réparation après sauvegarde',()=>{
 const g=init(true,0),a=galaxy()
 assert.equal(pressure(a,g).loss,0)
 const p=g.front.posts
 Object.assign(p[0],{station:true,owner:0,contested:true})
 for(let i=0;i<91;i++)attack(a,g)
 assert.equal(Math.floor(g.yard.loss35),1)
 p[0].contested=false
 const loss=g.yard.loss35
 attack(a,g);assert.equal(g.yard.loss35,loss)
 for(const i of [3,4])Object.assign(p[i],{owner:1,contested:false})
 assert.ok(pressure(a,g).siege)
 for(let i=0;i<600;i++)attack(a,g)
 assert.equal(g.yard.loss35,3)
 const copy=JSON.parse(JSON.stringify(g)),metal=copy.yard.metal
 assert.ok(restoreRig(copy));assert.equal(copy.yard.metal,metal-2000)
 assert.equal(copy.yard.loss35,2)
 copy.yard.metal=0;assert.equal(restoreRig(copy),false)
})
for(const kind of ['corvette','cruiser'])test('Construction puis transfert · '+kind,()=>{
 const g=init(true,0),a=galaxy()
 a.worlds[0]=g
 g.yard.metal=50000
 assert.ok(build(g,kind))
 assert.ok(!build(g,kind))
 g.yard.build.remaining=1
 step(g,1,false)
 const ship=g.ships.at(-1)
 assert.equal(ship.kind,kind)
 assert.ok(send(a,0,1,[ship.id]))
 assert.ok(ship.departed)
 assert.equal(a.flights[0].ships[0].kind,kind)
})
