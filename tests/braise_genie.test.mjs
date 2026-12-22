import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,cell,step,spawn,order,gaps,rebuildBridge,embark,land,energy} from '../labs/braise/vallee.mjs'
function exercise(id=0){
 const s=start(id)
 s.units=s.units.filter(u=>u.type==='hq')
 s.next=10000
 return s
}
function breakAt(s,x,y){
 assert.equal(s.tiles[cell(x,y)],'bridge')
 s.shots.push({x,y,left:0,total:1,damage:240,team:0,special:true,r:3})
 step(s,.01)
}
function run(s,n){
 for(let i=0;i<n*20;i++)step(s,.05)
}
test('Reprise d’une ancienne partie, interruption et reprise du chantier',()=>{
 const s=exercise()
 breakAt(s,32,22)
 delete s.gaps
 const p={x:32,y:22}
 assert.ok(rebuildBridge(s,p))
 const u=spawn(s,'engineer',0,26,22)
 assert.equal(rebuildBridge(s,p),undefined)
 run(s,5)
 const work=gaps(s)[0].work
 assert.ok(work>0&&work<5)
 assert.equal(s.tiles[cell(32,22)],'water')
 assert.ok(order(s,u,22,22))
 run(s,3)
 assert.equal(gaps(s)[0].work,work)
 const loaded=JSON.parse(JSON.stringify(s))
 assert.equal(rebuildBridge(loaded,p),undefined)
 run(loaded,12)
 assert.equal(gaps(loaded).length,0)
 assert.equal(loaded.tiles[cell(32,22)],'bridge')
 assert.equal(loaded.bridges[22],undefined)
 breakAt(loaded,32,22)
 assert.equal(gaps(loaded).length,1)
})
test('Deux chenaux, deux chantiers indépendants',()=>{
 const s=exercise(2)
 breakAt(s,23,19)
 breakAt(s,41,19)
 assert.equal(s.gaps.length,2)
 spawn(s,'engineer',0,15,19)
 assert.equal(rebuildBridge(s,{x:23,y:19}),undefined)
 run(s,17)
 assert.equal(s.tiles[cell(23,19)],'bridge')
 assert.equal(s.tiles[cell(41,19)],'water')
 assert.equal(s.gaps.length,1)
})
test('Le barrage réparé alimente à nouveau le village',()=>{
 const s=exercise()
 s.towns[0].owner=0
 const watts=energy(s,0)
 breakAt(s,32,10)
 assert.equal(energy(s,0),watts-6)
 spawn(s,'engineer',0,26,10)
 rebuildBridge(s,{x:32,y:10})
 run(s,14)
 assert.equal(energy(s,0),watts)
})
test('Le transport garde une seule escouade et refuse les débarquements inaccessibles',()=>{
 const s=exercise()
 const bus=spawn(s,'bus',0,28,22),troop=spawn(s,'squad',0,27,22)
 spawn(s,'squad',0,27,22)
 assert.equal(embark(s,bus),undefined)
 assert.ok(embark(s,bus))
 breakAt(s,32,22)
 assert.ok(land(s,bus,{x:31,y:22}))
 assert.ok(land(s,bus,{x:10,y:22}))
 assert.equal(troop.cargoOf,bus.id)
 assert.equal(land(s,bus,{x:25,y:22}),undefined)
 assert.equal(troop.cargoOf,undefined)
 assert.equal(troop.x,bus.x)
 run(s,3)
 assert.equal(troop.x,25)
})
test('La tourelle pivote sans faire tourner la caisse, l’épave reste après rechargement',()=>{
 const s=exercise()
 const tank=spawn(s,'tank',0,15,22),v=spawn(s,'tank',1,12,22)
 step(s,.05)
 assert.equal(tank.a,0)
 assert.ok(tank.yaw>0&&tank.yaw<Math.PI)
 assert.equal(tank.fired,undefined)
 run(s,1)
 assert.ok(tank.fired>0)
 v.hp=0
 step(s,.05)
 const copy=JSON.parse(JSON.stringify(s))
 assert.equal(copy.scars[0].type,'tank')
 assert.ok(!copy.units.some(u=>u.id===v.id))
})
test('La chute du tablier ne laisse pas une escouade bloquée sur l’eau',()=>{
 const s=exercise()
 const bus=spawn(s,'bus',0,32,22),troop=spawn(s,'squad',0,31,22)
 assert.equal(embark(s,bus),undefined)
 breakAt(s,32,22)
 assert.ok(!s.units.includes(bus)&&!s.units.includes(troop))
 assert.equal(s.scars.length,1)
})
