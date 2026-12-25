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
