import assert from 'node:assert/strict'
import {init,step,bodies,distance} from '../labs/sillage/rts/orbites.mjs'
import {board,contact,supply,standings} from '../labs/sillage/rts/patrouille.mjs'
import {galaxy} from '../labs/sillage/rts/galaxie.mjs'
const g=init(true),q=g.ships[0],b=g.ships[3]
Object.assign(b,{x:q.x+870,y:q.y,z:q.z,heat:0,thrust:0,rail:0,silent:true})
assert.ok(!contact(q,b))
q.radar=true;assert.ok(contact(q,b))
b.hp=12;assert.ok(!board(g,q))
Object.assign(b,{x:q.x+22,vx:q.vx,vy:q.vy,vz:q.vz})
assert.ok(board(g,q));assert.equal(b.team,0);assert.equal(q.wounds,1)
q.silent=true
const fuel=q.fuel
step(g)
assert.equal(q.fuel,fuel)
const a=galaxy()
a.worlds[0]=g;a.worlds[1]=init(true,1);a.clock=360
g.front.exporting=true;g.yard.metal=30000;supply(a)
assert.equal(g.yard.metal,25000);assert.equal(a.freight.length,1)
g.front.posts.forEach(p=>p.owner=1)
assert.equal(standings(a)[1],1)
for(const body of [1,2]){
 const g=init(),q=g.ships[0];q.order={mode:'swing',body}
 let low=Infinity,coast=0
 for(let i=0;i<5000&&q.order.mode!=='drift';i++){
  step(g,1,false);const b=bodies(g.time)[body]
  low=Math.min(low,distance(q,b)-b.r)
  if(q.phase==='Survol balistique'){coast++;assert.equal(q.thrust,0)}
 }
 assert.ok(coast>50&&low>0&&low<420&&q.hp>0)
 assert.equal(q.order.mode,'drift')
}
import {cargo,shipOre,orePrice} from '../labs/sillage/rts/patrouille.mjs'
import {advance} from '../labs/sillage/rts/galaxie.mjs'
g.ships[0].ore=1000
const dest=a.worlds[1],before=dest.yard.metal,rate=orePrice(dest)
assert.ok(shipOre(a,0,1,1))
assert.equal(cargo(g),0)
advance(a,dest)
assert.equal(dest.yard.metal,before+Math.round(1000*rate))
