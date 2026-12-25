import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/miso/instinct.js',import.meta.url))
const {tailWave,stretchPose,reflexes}=await import('data:text/javascript;base64,'+code.toString('base64'))
const still={up:0,bow:0,reach:0,lift:0}
assert.deepEqual(stretchPose(0),still)
assert.deepEqual(stretchPose(1),still)
assert.ok(stretchPose(.17).up>stretchPose(.17).bow)
assert.ok(stretchPose(.44).reach>.99)
assert.ok(stretchPose(.7).lift>stretchPose(.7).bow)
const traces=[]
for(const hz of [20,30,60,120]){
 const state={},samples=[]
 for(let i=0;i<=hz*3;i++){
  const t=i/hz
  const w=tailWave(state,1/hz,Math.sin(t*5))
  if(i%(hz/10)===0)samples.push(w[26])
 }
 traces.push(samples)
}
for(const samples of traces)for(const [i,n] of samples.entries()){
 assert(Math.abs(n-traces[0][i])<.015,'Retard dépendant de la cadence')
}
for(const pal of [true,false]){
 const state={}
 let blinks=0,asymmetry=0
 for(let i=0;i<600;i++){
  const motion=reflexes(state,i/60,1/60,i<180?-.9:.9,0,0,pal,0)
  assert(motion.blink>=0&&motion.blink<=1)
  if(motion.blink>.85)blinks++
  asymmetry=Math.max(asymmetry,Math.abs(motion.ear(-1)-motion.ear(1)))
 }
 assert(blinks>1&&asymmetry>.12)
}
console.log('Paupières, oreilles, étirement et propagation de 20 à 120 Hz OK')

// A cancelled action should retain its position and velocity at the switch.
const {poseBlend}=await import('data:text/javascript;base64,'+code.toString('base64'))
const poses=[]
for(const hz of [20,30,60,120]){
 const state={},samples=[]
 poseBlend(state,0,'',0,1,-1,0)
 for(let i=1;i<=hz*3;i++){
  const t=i/hz
  const p=poseBlend(state,1/hz,t<=1?'wash':t<=2?'loaf':'',1,t<=1?.4:1,t<=1?-1:1,t<=1?1:0)
  for(const x of Object.values(p))assert(Number.isFinite(x)&&x>=0&&x<=1)
  if(i===hz+1){
   assert(p.wash>.72&&p.up>.8&&p.left>.32)
   assert(p.loaf<.5&&p.right<.7)
  }
  if(i%(hz/10)===0)samples.push({...p})
 }
 assert.equal(state.pose.loaf,0)
 poses.push(samples)
}
for(const samples of poses)for(const [i,p] of samples.entries())
 for(const key of Object.keys(p))assert(Math.abs(p[key]-poses[0][i][key])<.001,key)
console.log('Interruptions et reprises de pose vérifiées de 20 à 120 Hz')
