import assert from 'node:assert/strict'
import {kitten,call,choose,tick,toe} from '../labs/miso/dix/motion.mjs'
for(const hz of [30,60,90,120]){
 const s=kitten()
 function advance(n){
  for(let i=0;i<n;i++){
   tick(s,1/hz,145)
   assert.ok(s.height>=0)
   assert.ok([s.x,s.y,s.height,s.yaw,...s.pose].every(Number.isFinite))
   for(let j=0;j<4;j++)assert.ok(toe(s,j).every(Number.isFinite))
  }
 }
 assert.ok(call(s,-204,-35))
 advance(Math.round(.14*hz))
 assert.ok(s.height>0)
 const pose=[s.x,s.y,s.height,...s.pose]
 assert.ok(call(s,226,65))
 assert.deepEqual([s.x,s.y,s.height,...s.pose],pose)
 advance(hz)
 assert.ok(Math.abs(Math.hypot(s.x-226,s.y-65)-34)<.001)
 assert.equal(s.height,0)
 assert.equal(s.flight,null)
 assert.ok(call(s,1200,0))
 advance(3*hz)
 assert.ok(Math.abs(Math.hypot(s.x-1200,s.y)-34)<.001)
 s.x=s.y=0
 for(const mode of ['walk','run','roll','lie','sleep','stretch','sit']){
  choose(s,mode)
  advance(hz*6)
  assert.ok(Math.abs(s.x)<235)
 }
 assert.ok(Math.abs(s.roll)<.01)
 assert.ok(s.curl<.01)
}
console.log('Miso 10 · trajectoires, reprise en vol et poses OK')

for(const hz of [30,60,120]){
 const s=kitten()
 const step=()=>tick(s,1/hz,145)
 const feet=()=>[0,1,2,3].map(i=>toe(s,i))
 choose(s,'walk')
 for(let i=0;i<hz;i++)step()
 for(const x of [190,-165,120,-100]){
  const before=feet()
  assert.ok(call(s,x,40))
  assert.deepEqual(feet(),before)
  for(let i=0;i<Math.round(.1*hz);i++)step()
  assert.ok(s.height>0)
 }
 for(let i=0;i<hz;i++){
  step()
  assert.ok([s.tailLift,s.tailSpeed,s.hips,s.lead,s.turn].every(Number.isFinite))
 }
 assert.ok(Math.abs(s.tailLift-s.pose[11])<.001)
 assert.equal(s.height,0)
}
console.log('Miso 10.2 · continuité des quatre pattes en vol et stabilisation de la queue OK')

// A straight jump to the right should land on one paw before the other.
// The planted paw stays in world space while the shoulders move past it.
{
 const s=kitten()
 call(s,280,0)
 const dt=1/120
 while(!s.flight.hit)tick(s,dt,145)
 const mark=s.x+toe(s,0)[0]
 assert.ok(toe(s,0)[2]<toe(s,1)[2])
 for(let i=0;i<13;i++){
  tick(s,dt,145)
  assert.ok(Math.abs(s.x+toe(s,0)[0]-mark)<1e-6)
 }
}

// Sample across the exact landing time, including jumps shorter than
// the full braking distance. The toes must not snap on the contact tick.
for(const distance of [56,70,95,156,390]){
 const s=kitten()
 call(s,distance,0)
 const contact=s.flight.prep+s.flight.duration
 const dt=.001
 while(s.age+dt<contact)tick(s,dt,145)
 tick(s,contact-s.age-.000001,145)
 const paw=toe(s,0)
 tick(s,.000002,145)
 assert.ok(s.flight.hit)
 const landed=toe(s,0)
 assert.ok(Math.hypot(...landed.map((v,i)=>v-paw[i]))<.001)
 assert.equal(landed[2],10)
}
console.log('Miso 10.3 · contact continu sur cinq distances de saut OK')

// Both scapulae glide independently. The trunk should bend through
// the turn, retain its state on a redirect, and settle again at rest.
for(const hz of [30,60,120]){
 const s=kitten()
 const step=()=>tick(s,1/hz,145)
 const frame=()=>[s.ribs,s.waist,s.loin,s.flex,s.compression,
  ...s.blades.flatMap(b=>[b.slide,b.lift])]
 choose(s,'walk')
 const gap=[]
 let offset=0
 for(let n=0;n<4*hz;n++){
  step()
  assert.ok(frame().every(Number.isFinite))
  gap.push(s.blades[0].slide-s.blades[1].slide)
  offset=Math.max(offset,Math.abs(s.waist-s.ribs))
 }
 assert.ok(Math.max(...gap)>8&&Math.min(...gap)<-8)
 assert.ok(offset>1)
 call(s,215,10)
 for(let n=0;n<Math.round(.1*hz);n++)step()
 const snapshot=frame()
 assert.ok(call(s,-190,30))
 assert.deepEqual(frame(),snapshot)
 for(let n=0;n<hz;n++)step()
 choose(s,'sit')
 for(let n=0;n<2*hz;n++)step()
 assert.ok(frame().every(v=>Math.abs(v)<.001))
}
console.log('Miso 10.4 · glissement alterné, flexion en virage et retour au repos OK')

// A rear paw that has landed stays fixed even during the last part
// of the braking motion. Exercise both leads and a mid-air reversal.
for(const hz of [30,60,120]){
 for(const sign of [-1,1])for(const range of [60,155,360]){
  const s=kitten()
  const step=()=>tick(s,1/hz,145)
  if(range===360){
   call(s,-sign*160,40)
   for(let n=0;n<Math.round(.09*hz);n++)step()
  }
  assert.ok(call(s,range*sign,0))
  const hits=[],marks=new Map()
  for(let n=0;n<hz;n++){
   step()
   for(const i of [2,3]){
    const [x,y,z]=toe(s,i)
    assert.ok(z+s.height>=10-1e-8)
    if(s.flight&&!s.flight.hit)continue
    const px=s.x+x*Math.cos(s.yaw)-y*Math.sin(s.yaw)
    const py=s.y+x*Math.sin(s.yaw)+y*Math.cos(s.yaw)
    if(marks.has(i)){
     const [a,b]=marks.get(i)
     assert.ok(Math.hypot(px-a,py-b)<1e-6)
     assert.equal(z,10)
    }else if(z===10){
     marks.set(i,[px,py])
     hits.push(i)
    }
   }
  }
  assert.equal(hits.length,2)
  if(hz>=60)assert.deepEqual(hits,sign===1?[3,2]:[2,3])
 }
}
console.log('Miso 10.5 · appuis arrière décalés et sans glissement dans les deux sens OK')

for(const hz of [30,60,120])for(const direction of [-1,1]){
 const s=kitten()
 s.yaw=direction===1?-.86:-2.28
 choose(s,'roll')
 let turned=0,rest=0,lead=0,lag=0
 for(let n=0;n<3*hz;n++){
  const last=s.roll
  tick(s,1/hz,145)
  const step=Math.atan2(Math.sin(s.roll-last),Math.cos(s.roll-last))
  assert.ok(Math.abs(step)*hz<=6.001)
  assert.ok(direction*step<=.001)
  turned+=step
  lead=Math.max(lead,-direction*s.rollTwist)
  if(Math.abs(Math.abs(s.roll)-Math.PI)<1e-6&&Math.abs(s.rollTwist)<1e-6){
   rest+=1/hz
   lag=Math.max(lag,Math.abs(s.tailTip))
  }
  for(let i=0;i<4;i++){
   const [,y,z]=toe(s,i)
   assert.ok(31+Math.sin(s.roll)*y+Math.cos(s.roll)*(z-31)>=9.999)
  }
 }
 assert.ok(Math.abs(turned+direction*2*Math.PI)<1e-6)
 assert.ok(rest>=.1-1e-6&&rest<.16)
 assert.ok(lead>.32&&lead<.4)
 assert.ok(lag>.12)
 assert.equal(s.rollTwist,0)
 assert.ok(Math.hypot(s.x,s.y)>135)
 assert.equal(s.mode,'sit')
 assert.ok(Math.abs(s.roll)<.001)
 choose(s,'roll')
 for(let n=0;n<1.2*hz;n++)tick(s,1/hz,145)
 choose(s,'sit')
 for(let n=0;n<hz;n++){
  const before=s.roll
  tick(s,1/hz,145)
  assert.ok(Math.abs(before-s.roll)<=6.001/hz)
 }
 assert.ok(Math.abs(s.roll)<.001)
}
console.log('Miso 12.5 · tour complet, décalage épaules/bassin, pause et queue OK')
