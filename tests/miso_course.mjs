import assert from 'node:assert/strict'
import {kitten,call,choose,tick,toe,delta} from '../labs/miso/dix/motion.mjs'
for(const hz of [30,60,120]){
 const s=kitten()
 s.yaw=0
 choose(s,'run')
 const planted=new Map(),contacts=new Set()
 let air=0
 for(let n=0;n<3*hz;n++){
  tick(s,1/hz,2000)
  if(n<hz)continue
  if(s.height>.01)air++
  for(let i=0;i<4;i++){
   const [x,y,z]=toe(s,i)
   if(z>10.01||s.height>.01){planted.delete(i);continue}
   contacts.add(i)
   const position=s.x+x*Math.cos(s.yaw)-y*Math.sin(s.yaw)
   if(planted.has(i))assert.ok(Math.abs(position-planted.get(i))<.8)
   planted.set(i,position)
  }
 }
 assert.equal(contacts.size,4)
 assert.ok(air>hz*.4&&air<hz*.9)
 for(const distance of [790,1200,1900]){
  const cat=kitten()
  call(cat,distance,0)
  const {prep,duration}=cat.flight
  while(cat.flight){
   const x=cat.x,t=cat.age
   tick(cat,1/hz,2000)
   if(t>prep+.05&&t<prep+duration-.05)assert.ok(cat.x>x+300/hz)
  }
  assert.ok(Math.abs(cat.x-distance+34)<1e-6)
 }
}
console.log('Galop, suspension, quatre appuis et traversées sans arrêt OK')

// Repeat tight U-turns in a phone-sized space without freezing at the edge.
for(const hz of [30,60,120]){
 const cat=kitten()
 choose(cat,'run')
 let last=0,turns=0
 for(let frame=0;frame<15*hz;frame++){
  const {x,y,yaw,face}=cat
  tick(cat,1/hz,145)
  const rate=delta(cat.yaw-yaw)*hz
  if(frame>hz){
   if(cat.face!==face)turns++
   assert.ok(Math.abs(rate-last)*hz<135)
   assert.ok(Math.abs(cat.x)<=145)
   assert.ok(Math.hypot(cat.x-x,cat.y-y)*hz>1)
  }
  last=rate
 }
 assert.ok(turns>=8)
}
