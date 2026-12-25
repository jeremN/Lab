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
