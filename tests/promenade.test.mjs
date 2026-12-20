import test from 'node:test'
import assert from 'node:assert/strict'
import {walker} from '../labs/emergence/walk.js'
import {streetTour} from '../labs/emergence/streets.js'
import {random} from '../labs/emergence/sphere.js'
import {recipes,pieces} from '../labs/emergence/boulevards.js'

test('Les modules occupés, les jardins et les toits reposent sur une surface porteuse',()=>{
 // Every placement in the highest detail starts on or inside a supporting
 // module. Bridges may instead bear on both sides of their span.
 for(const group of recipes)for(const recipe of group){
  const volumes=recipe.filter(p=>p.at(-1)>=0)
  for(const [index,x,y,z,w,d,h] of volumes){
   if(z<=0)continue
   const supported=px=>volumes.some(([,u,v,b,W,D,H])=>b<z&&b+H>=z&&
    Math.abs(u-px)<=W*.5&&Math.abs(v-y)<=D*.5)
   assert.ok(supported(x)||(supported(x-w*.49)&&supported(x+w*.49)),
    'Module sans appui '+[index,x,y,z,w,d,h])
  }
 }
})
test('Les composants Blender sont fermés, y compris les sous-faces',()=>{
 for(const [,faces] of pieces){
  const counts=new Map()
  for(let i=0;i<faces.length;i+=4)for(let k=0;k<3;k++){
   const a=faces[i+k],b=faces[i+(k+1)%3]
   const key=a<b?a+':'+b:b+':'+a
   counts.set(key,(counts.get(key)||0)+1)
  }
  assert.ok([...counts.values()].every(n=>n===2))
 }
})
test('Caméra libre · rotation, montée, mouvement borné et retour au sol',()=>{
 const c={k:96*23+95,pop:84,depot:{blocks:12}}
 const tour=streetTour(c,random,0)
 const camera=walker(c,random,tour(0)),a=camera.view()
 camera.look(.4,.1)
 const b=camera.view()
 assert.notEqual(a.ahead.lat,b.ahead.lat)
 camera.rise(.1)
 assert.equal(camera.view().eyeHeight,.033)
 camera.move(.003,.004)
 const moved=camera.view()
 assert.notEqual(moved.lon,a.lon)
 camera.move(.2,.3)
 const {lon,lat}=camera.view()
 assert.ok(Math.hypot(lon-a.lon,lat-a.lat)<.16)
 camera.rise(-.1)
 assert.equal(camera.view().eyeHeight,.00055)
})
