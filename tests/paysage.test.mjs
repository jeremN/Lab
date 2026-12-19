import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {packSlices} from '../labs/emergence/atmosphere.js'
import {districts} from '../labs/emergence/districts.js'

test('Nuages · raccord des tranches de bruit, y compris au bord de la texture',()=>{
 const bytes=Uint8Array.from({length:256*256*4},(_,i)=>(i*31+(i>>10))%256)
 packSlices(bytes)
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const next=(x+37)%256+256*((y+17)%256)
  assert.equal(bytes[(x+y*256)*4+1],bytes[next*4])
 }
})
test('Cités · croissance, limites des tampons et disparition des villes vides',()=>{
 const vec=(a,b)=>new T.Vector3(Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b))
 for(const small of [true,false]){
  const scene=new T.Scene(),eye=vec(0,0)
  const model=districts(T,scene,vec,()=>1.01,()=>()=>.45,small,()=>-15)
  const cities=Array.from({length:120},(_,i)=>({k:(19+Math.floor(i/12))*96+i%12,pop:12,skill:5,trial:true}))
  const meshes=scene.children[0].children
  const size=()=>meshes.reduce((n,m)=>n+m.count,0)
  model.draw(cities,eye,3,true)
  const before=size()
  assert.ok(before>0)
  for(const c of cities)c.pop=88
  model.refresh();model.draw(cities,eye,3,true)
  assert.ok(size()>before)
  for(const m of meshes){
   assert.ok(m.count<=m.instanceMatrix.count)
   assert.ok(m.instanceMatrix.array.every(Number.isFinite))
  }
  model.refresh();model.draw([],eye,3,true)
  assert.equal(size(),0)
 }
})
