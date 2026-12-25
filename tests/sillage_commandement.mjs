import assert from 'node:assert/strict'
import {init,step,dispatch,bodies} from '../labs/sillage/rts/orbites.mjs'
import {delegate,refit,director,systems} from '../labs/sillage/rts/capitaines.mjs'
import {battle,impact} from '../labs/sillage/rts/combat.mjs'
import {chooseRoute} from '../labs/sillage/rts/campagne.mjs'
const g=init(true),q=g.ships[1],b=g.ships[3]
refit(q,'carrier')
delegate(g,q,'attack',bodies(0,true))
Object.assign(b,{x:q.x+350,y:q.y,z:q.z,vx:q.vx,vy:q.vy,vz:q.vz})
step(g)
assert.equal(q.order.target,b.id)
assert.equal(g.ships.filter(f=>f.wing===1).length,2)
assert.equal(g.shots.filter(m=>m.source===1&&!m.rail).length,4)
assert.equal(director(g,0),1)
dispatch(g,[1],{mode:'drift'})
for(let i=0;i<20;i++)step(g)
assert.equal(q.order.mode,'drift')
assert.ok(!q.doctrine)
assert.equal(g.ships.length,9)
for(const s of g.ships)assert.ok(Number.isFinite(s.x+s.y+s.z))
const a=init()
a.ships.length=3
for(const [i,s] of a.ships.entries()){
 Object.assign(s,{team:i?1:0,x:20*i,y:0,z:0,vx:0,vy:0,vz:0,rail:10,cool:10,a:Math.PI/2})
}
a.shots=[{id:1,source:0,team:0,rail:true,x:0,y:0,z:0,vx:48,vy:0,vz:0,life:5,target:1}]
battle(a,1,[],()=>({x:0,y:0,z:0}))
assert.deepEqual(a.ships.map(b=>b.maxHp-b.hp),[0,13,7])
const victim=a.ships[1]
victim.a=0;victim.reactor=1
impact(a,victim,{vx:1,vy:0,vz:0})
assert.equal(victim.hp,0)
assert.ok(a.ships[0].hp<a.ships[0].maxHp)
for(const [i,name] of systems.entries()){
 const s=init(true,i)
 assert.equal(bodies(0,s.front)[0].name,name)
 dispatch(s,[0,1],{mode:'sector',target:-7})
 while(!s.front.result&&s.time<6000){
  step(s)
  if(s.front.stage===1&&!s.front.route)chooseRoute(s,'forge')
  if(s.front.stage===2&&s.ships[0].order.target===-7)dispatch(s,[0,1],{mode:'sector',target:-8})
 }
 assert.match(s.front.result,/Victoire/)
 console.log(name,s.time)
}
