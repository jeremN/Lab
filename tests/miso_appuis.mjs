import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {gait,plant} from '../labs/miso/six/appuis.mjs'
const {frames,count}=JSON.parse(readFileSync(new URL('../labs/miso/six/poses.json',import.meta.url)))
const bin=readFileSync(new URL('../labs/miso/six/miso.bin',import.meta.url))
assert.ok(bin.length>32*count)
for(const run of [0,1]){
 const g=gait(),contacts=[0,0,0,0]
 g.speed=run?228:66
 const dt=1/120
 for(let i=0;i<480;i++){
  const prev=structuredClone(g.pads)
  g.x+=dt*g.speed
  g.phase=(g.phase+dt/(run?.54:.94))%1
  const M=frames[run?'run':'walk'][Math.floor(g.phase*20)].slice()
  plant(g,M,0,{walk:1-run,run},dt)
  assert.ok(M.every(Number.isFinite))
  g.pads.forEach((pad,j)=>{
   if(!pad.ground||!prev[j]?.ground)return
   contacts[j]++
   assert.equal(pad.x,prev[j].x)
   const toe=(j<2?43:-47)+M[36+j*36+27]+g.x
   assert.ok(Math.abs(toe-pad.x)<.001)
  })
 }
 assert.ok(contacts.every(n=>n>100))
}
console.log('Miso 6.3 · contacts OK')
