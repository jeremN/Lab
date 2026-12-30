// Exerce le solveur avec une caméra orthographique au-dessus du plan XZ.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const script=readFileSync(new URL('../labs/velins/courant.js',import.meta.url),'utf8')
const camera={
 project:([x,,z])=>[(x+1)/2,(1-z)/2],
 ivp:[1,0,0,0, 0,0,-1,0, 0,1,0,0, 0,0,0,1]
}
for(const id of [2,3,10,11]){
 for(const hz of [30,60,120]){
  const flow=runInNewContext(script+'\ncourant',{
   id,sin:Math.sin,cos:Math.cos,hypot:Math.hypot,
   clamp:(x,l=0,h=1)=>Math.max(l,Math.min(x,h)),
   smooth:(l,h,x)=>{const a=Math.max(0,Math.min(1,(x-l)/(h-l)));return a*a*(3-2*a)}
  })
  for(let i=0;i<31;i++)for(let j=0;j<31;j++)flow.register([(i-15)/16,0,(j-15)/16])
  flow.prepare(camera)
  for(let i=0;i<hz;i++){
   flow.push(.36+.24*i/hz,.49,i===0)
   flow.step(1/hz,true)
  }
  assert(flow.activity>.01&&flow.activity<.22)
  flow.points.forEach(([x,,z],i)=>{
    if(Math.abs(x)>.65||Math.abs(z)>.45){
      assert(flow.body.slice(8*i+2,8*i+6).every(n=>n===0))
      assert.equal(flow.texture.data[4*i+3],0)
    }
  })
  for(let i=0;i<8*hz;i++)flow.step(1/hz,false)
  assert.equal(flow.activity,0)
  assert(flow.texture.data.every(Number.isFinite))
  console.log('Page',id+1,hz+' Hz OK')
 }
}
