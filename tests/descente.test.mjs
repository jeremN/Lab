import test from 'node:test'
import assert from 'node:assert/strict'
import {approach,streetLens} from '../labs/emergence/descent.js'
const start={lon:6.26,lat:.45,zoom:1,bearing:0,pitch:.76}
const street={lon:.016,lat:.44,ahead:{lon:.019,lat:.44}}
test('Le survol passe au plus court par le méridien et vise la rue',()=>{
 const first=approach(start,street,0)
 for(const key of Object.keys(start))assert.equal(first[key],start[key])
 const last=approach(start,street,1)
 assert.ok(Math.abs(last.lon-street.lon-Math.PI*2)<1e-10)
 assert.equal(last.lat,street.lat)
 assert.ok(Math.abs(last.bearing+Math.PI/2)<.002)
 assert.ok(Math.abs(last.zoom-115)<1e-9)
 assert.equal(last.descent,1)
 let previous=first
 for(let i=1;i<=1000;i++){
  const p=approach(start,street,i/1000)
  assert.ok(Math.abs(previous.lon-p.lon)<.001)
  assert.ok(p.zoom>=previous.zoom&&p.descent>=previous.descent)
  previous=p
 }
})
test('Même échelle sur le sol au changement de projection, arrivée sans surélévation',()=>{
 for(const [w,h] of [[390,844],[1140,820]]){
  const r=Math.min(w,h)*.427*115
  const {lift,fov}=streetLens(0,h,r,w)
  assert.ok(Math.abs(lift*Math.tan(fov*Math.PI/360)*2-h/r)<1e-10)
  const street=streetLens(1,h,r,w)
  assert.equal(street.lift,0)
  assert.equal(street.pitch,1)
 }
})
