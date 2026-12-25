import assert from 'node:assert/strict'
import {init,order,step,forecast,gravity,bodies,distance,primary} from '../labs/sillage/rts/orbites.mjs'
const simulate=(g,n)=>{for(let i=0;i<n;i++)step(g,1,false)}
const setup=o=>{
 const g=init(),q=g.ships[0]
 if(o)order(q,o)
 return [g,q]
}
{
 const [g,q]=setup()
 const f=forecast(g,0,320)
 assert.equal(g.time,0)
 const r=distance(q,primary),fuel=q.fuel
 simulate(g,f.at(-1).t)
 assert.equal(distance(q,f.at(-1)),0)
 assert.ok(Math.abs(distance(q,primary)-r)<20)
 assert.equal(q.fuel,fuel)
 assert.ok(gravity(q,bodies(g.time)).x>0)
}
{
 const [g,q]=setup({mode:'go',x:3100,y:500})
 simulate(g,2400)
 assert.ok(g.ships.every(b=>b.hp>0))
 assert.ok(distance(q,q.order)<1)
 assert.ok(q.fuel<4000)
}
{
 const [g,q]=setup({mode:'orbit',body:0,radius:2450})
 simulate(g,1300)
 assert.ok(Math.abs(distance(q,primary)-2450)<5)
 assert.equal(q.phase,'En orbite')
}
{
 const [g,q]=setup({mode:'go',x:-3500,y:-2400,vx:2,vy:0})
 order(q,{mode:'avoid',body:0,radius:4600},true)
 simulate(g,780)
 assert.equal(q.order.mode,'avoid')
 assert.ok(Math.abs(q.vx-2)<.1&&Math.abs(q.x+3500)<10)
 simulate(g,800)
 assert.equal(q.order.mode,'drift')
}
{
 const speeds=[0,72000].map(cargo=>{
  const g=init(),q=g.ships[2]
  q.cargo=cargo
  order(q,{mode:'go',x:-8000,y:680})
  simulate(g,100)
  return q.vx
 })
 assert.ok(speeds[0]<speeds[1])
}
console.log('Nacre OK')
import {dispatch} from '../labs/sillage/rts/orbites.mjs'
import {impact} from '../labs/sillage/rts/combat.mjs'
{
 const tilt=Math.PI/6
 const [g,q]=setup({mode:'orbit',body:0,radius:2450,tilt})
 const preview=forecast(g,0,2400)
 simulate(g,preview.at(-1).t)
 assert.ok(Math.abs(q.z)>300)
 assert.ok(Math.abs(q.z-q.y*Math.tan(tilt))<1)
 assert.equal(distance(q,preview.at(-1)),0)
 assert.equal(q.phase,'En orbite')
}
{
 const g=init(),arrivals=[]
 dispatch(g,[0,1,2],{mode:'go',x:-4800,y:-2500,z:500},'wedge')
 for(let i=0;i<2200;i++){
  step(g,1,false)
  for(const q of g.ships.slice(0,3))if(distance(q,q.order)<10)arrivals[q.id]??=i
 }
 assert.equal(arrivals.filter(Number.isFinite).length,3)
 assert.ok(Math.max(...arrivals)-Math.min(...arrivals)<100)
 assert.ok(distance(g.ships[1],g.ships[2])>290)
}
{
 const [g,q]=setup()
 const m={vx:q.vx+20,vy:q.vy,vz:0}
 impact(g,q,m)
 assert.ok(q.hp&&q.reactor<100)
 impact(g,q,m)
 assert.equal(q.hp,0)
 assert.ok(g.debris.length>=30)
}
{
 const g=init(),seen=new Set()
 let ballistic=false,guided=false
 for(let i=0;i<4000;i++){
  step(g)
  for(const m of g.shots){
   if(m.rail&&m.fuel===0)ballistic=true
   if(!m.rail&&m.fuel<30)guided=true
  }
  for(const e of g.events)seen.add(e.type)
 }
 assert.ok(ballistic&&guided&&seen.has('Défense')&&seen.has('Brèche')&&seen.has('Rupture'))
 assert.ok(g.debris.length<=200)
}
console.log('Nacre 6.4 OK')
