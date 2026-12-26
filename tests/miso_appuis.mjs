import assert from 'node:assert/strict'
import {gait} from '../labs/miso/six/appuis.mjs'
import {bones,solve,point} from '../labs/miso/six/squelette.mjs'
const M=new Float32Array(12*bones.length)
for(const run of [0,1]){
 const g=gait(),contacts=[0,0,0,0]
 g.forward=run?250:80;g.effort=1
 const dt=1/120
 for(let i=0;i<480;i++){
  const prev=structuredClone(g.pads)
  g.x+=dt*g.forward
  g.phase=(g.phase+dt/(run?.49:.87))%1
  const height=solve(M,g,{sit:0,rest:0,walk:1-run,run},0,-.73,i*dt,dt)
  assert.ok(M.every(Number.isFinite))
  if(height>0)assert.ok(g.pads.every(p=>!p.ground))
  g.pads.forEach((pad,j)=>{
   if(!pad.ground||!prev[j]?.ground)return
   contacts[j]++
   assert.equal(pad.x,prev[j].x)
   const toe=11+4*j
   const [x,y,z]=point(M,toe,bones[toe].p)
   assert.ok(Math.abs(x+g.x-pad.x)<.001)
   assert.ok(Math.abs(y-pad.y)<.001)
   assert.equal(z,10)
  })
 }
 assert.ok(contacts.every(n=>n>100))
}
console.log('Miso · contacts OK')
