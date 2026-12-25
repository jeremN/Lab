import assert from 'node:assert/strict'
import {galaxy,send,advance,quote,stars,detected} from '../labs/sillage/rts/galaxie.mjs'
import {init,step} from '../labs/sillage/rts/orbites.mjs'
let a=galaxy()
const g=a.worlds[0]=init(true)
for(let i=0;i<stars.length;i++){
 const w=init(true,i)
 step(w)
 assert.equal(w.front.reserve.length,3)
 assert.ok(w.yard.stock.every(Number.isFinite))
}
assert.ok(!send(a,0,1,[2]))
const q=g.ships[0]
q.hp=31;q.ammo=3;q.reactor=69
const v=quote(a,0,1,[0,1])
assert.ok(v.duration>quote(a,0,1,[0]).duration)
assert.ok(send(a,0,1,[0,1]))
assert.equal(q.hp,0)
assert.ok(!send(a,0,1,[0,1]))
for(let t=0;t<v.duration;t++){
 if(t===33)a=JSON.parse(JSON.stringify(a))
 advance(a,a.worlds[1])
}
assert.equal(a.flights.length,0)
const dest=a.worlds[1],arr=dest.ships[7]
assert.deepEqual([arr.hp,arr.ammo,arr.reactor],[31,3,69])
assert.ok(arr.fuel<q.fuel)
assert.equal(a.worlds[0].time,v.duration)
assert.ok(dest.ships.every((q,i)=>q.id===i))
assert.equal(detected(dest,{...arr,x:1e6,team:2}),false)
arr.fuel=0
assert.ok(!send(a,1,0,[7]))
import {intercept} from '../labs/sillage/rts/galaxie.mjs'
import {upgrade,specialize} from '../labs/sillage/rts/industrie.mjs'
const b=galaxy()
const home=b.worlds[0]=init(true),other=b.worlds[1]=init(true,1)
assert.ok(upgrade(home,0)&&specialize(home,0,'depot'))
assert.ok(!specialize(home,0,'forge'))
for(const q of home.ships)if(q.team===1)q.hp=0
b.clock=599
advance(b,other)
const f=b.flights.find(f=>f.j===0)
assert.ok(intercept(b,0,f,[1]))
f.left=1
advance(b,home)
assert.equal(home.ships[1].order.target,home.ships.length-1)
assert.equal(home.ships.at(-1).team,1)
