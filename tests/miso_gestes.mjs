import {gesture,pose} from '../labs/miso/six/gestes.js'
import assert from 'node:assert/strict'
for(const mode of ['sleep','roll','stretch']){
 const p=[53,19,64],v=p.slice()
 let last=p
 for(let i=0;i<=300;i++){
  const q=p.slice()
  pose(q,0,gesture(mode,i/100))
  assert.ok(q.every(Number.isFinite))
  assert.ok(Math.hypot(...q.map((x,j)=>x-last[j]))<6)
  last=q
 }
 if(mode!=='sleep')assert.ok(last.every((x,j)=>Math.abs(x-v[j])<.001))
}
console.log('Gestes et transitions OK')
