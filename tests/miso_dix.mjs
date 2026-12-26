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
