import assert from 'node:assert/strict'
import {init,step,dispatch,bodies} from '../labs/sillage/rts/orbites.mjs'
import {chooseRoute,tick,first} from '../labs/sillage/rts/campagne.mjs'

assert.equal(init().front,undefined)
const world=bodies(0,true)
const g=init(true),post=g.front.posts[1]
function station(q,b){
 for(const k of ['x','y','z','vx','vy','vz'])q[k]=b[k]
}
station(g.ships[2],world[first+1])
tick(g,world,10)
assert.equal(post.progress,0,'Atlas ne capture pas')
station(g.ships[0],world[first+1])
station(g.ships[5],world[first+1])
tick(g,world,10)
assert.ok(post.contested)
assert.equal(post.progress,0)
station(g.ships[5],world[first+2])
dispatch(g,[0],{mode:'sector',target:-7})
dispatch(g,[0],{mode:'sector',target:-8},'line',true)
for(let t=0;t<89;t++)step(g)
assert.equal(g.ships[0].order.target,-7)
step(g)
assert.equal(post.owner,0)
assert.equal(g.ships[0].order.target,-8)
assert.ok(chooseRoute(g,'raid'))
assert.ok(!chooseRoute(g,'forge'))
g.ships[0].hp=30
g.front.posts[2].owner=0
step(g)
assert.equal(g.front.stage,2)
assert.equal(g.ships[0].hp,g.ships[0].maxHp)
assert.equal(g.front.next[1],1550)

for(const rival of [1,2]){
 const h=init(true)
 for(const i of [1,3,4])h.front.posts[i].owner=rival
 h.front.invasion[rival]=899
 step(h)
 assert.match(h.front.result,/Défaite/)
}
const h=init(true)
h.front.posts[0].owner=-1
h.front.cut=719
step(h)
assert.match(h.front.result,/réseau/)

let sim=init(true)
dispatch(sim,[0,1],{mode:'sector',target:-7})
for(let t=0;t<6000&&!sim.front.result;t++){
 step(sim)
 if(sim.front.stage===1&&!sim.front.route){
  assert.ok(chooseRoute(sim,'forge'))
  sim=JSON.parse(JSON.stringify(sim))
 }
 if(sim.front.stage===2&&sim.ships[0].order.target===-7)dispatch(sim,[0,1],{mode:'sector',target:-8})
}
assert.match(sim.front.result,/Victoire/)
assert.ok(sim.ships.length>7,'renforts adverses')
const final=structuredClone(sim)
step(sim)
assert.deepEqual(sim,final)
console.log('Campagne, reprise, conquête, renforts et fins OK')
