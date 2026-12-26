import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gait,plant} from '../labs/miso/six/appuis.mjs'
import {approach,spring} from '../labs/miso/six/elan.mjs'
const {frames}=JSON.parse(readFileSync(new URL('../labs/miso/six/poses.json',import.meta.url)))
for(const seat of [-.73,-2.41]){
 const g=gait()
 g.speed=267
 assert.equal(approach(g,1/60,Math.PI,267),0)
 for(const mode of ['sit','walk','run','rest']){
  const mix={sit:0,walk:0,run:0,rest:0,[mode]:1}
  let peak=0
  for(let n=0;n<120;n++){
   g.phase=n/120
   const M=frames[mode][Math.floor(g.phase*20)].slice()
   const height=spring(M,g,mix,seat,n/60)
   plant(g,M,seat,mix,1/60)
   assert.ok(M.every(Number.isFinite))
   if(height>0)assert.ok(g.pads.every(p=>!p.ground))
   peak=Math.max(peak,height)
   for(let k=180;k<300;k+=12){
    const length=Math.hypot(M[k],M[k+4],M[k+8])
    assert.ok(Math.abs(length-1)<1e-6)
   }
  }
  assert.equal(peak>25,mode==='run')
 }
}
console.log('Miso · suspension, demi-tour et queue OK')
