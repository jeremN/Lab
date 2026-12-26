import {gesture} from '../labs/miso/six/gestes.js'
import {solve,point,bones,head} from '../labs/miso/six/squelette.mjs'
import {gait} from '../labs/miso/six/appuis.mjs'
import assert from 'node:assert/strict'
for(const mode of ['sleep','roll','stretch']){
 const M=new Float32Array(bones.length*12),g=gait()
 const mix={sit:0,walk:+(mode==='stretch'),rest:+(mode!=='stretch'),run:0}
 let last
 for(let i=0;i<=300;i++){
  solve(M,g,mix,-2.4,-2.4,i/100,.01,gesture(mode,i/100))
  const p=point(M,head,bones[head].p)
  for(let k=25;k<36;k++){
   const tip=point(M,k,bones[k].p),base=point(M,k-1,bones[k-1].p)
   assert.ok(Math.hypot(...tip.map((x,j)=>x-base[j]))<14)
  }
  assert.ok(M.every(Number.isFinite))
  if(last)assert.ok(Math.hypot(...p.map((x,j)=>x-last[j]))<6)
  last=p
 }
}
console.log('Gestes et transitions OK')
