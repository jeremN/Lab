import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/miso/touch.js',import.meta.url))
const {bodyState,stepBody,strokeAt}=await import('data:text/javascript;base64,'+code.toString('base64'))
const rig=bodyState()
assert(strokeAt(rig,27,130).cheek>.9)
assert(strokeAt(rig,-27,130).cheek<-.9)
assert(strokeAt(rig,0,95).chin>.95)
assert(strokeAt(rig,0,165).ear>.95)
assert(strokeAt(rig,0,65).back>.95)
assert(strokeAt(rig,0,130,1300).comfort<strokeAt(rig,0,130,80).comfort)
function lift(hz,up){
 const s=bodyState()
 let x=0,peak=0,flight=0
 for(let i=0;i<hz*2;i++){
  const grip=i<hz?{dx:80-x,up}:null
  x+=stepBody(s,1/hz,null,grip)
  if(i>=hz&&s.height>0)flight+=1/hz
  assert(s.height>=0&&Math.abs(s.angle)<.5)
  peak=Math.max(peak,s.impact)
 }
 assert(s.height===0&&Math.abs(s.impact)<.002&&Math.abs(x-80)<.1)
 return {peak,flight}
}
for(const hz of [20,30,60,90,120]){
 const a=lift(hz,35),b=lift(hz,160)
 assert(a.peak<b.peak&&b.peak<.95)
 assert(Math.abs(b.flight-Math.sqrt(320/1950))<1/hz+.006)
 const s=bodyState()
 for(let i=0;i<hz;i++)stepBody(s,1/hz,strokeAt(s,-25,130))
 assert(s.cheek<-.9)
 for(let i=0;i<hz;i++)stepBody(s,1/hz)
 assert(Math.abs(s.cheek)<1e-4)
}
console.log('Zones, amortissement et réception vérifiés de 20 à 120 Hz')
