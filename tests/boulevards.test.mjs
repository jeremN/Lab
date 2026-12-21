import test from 'node:test'
import assert from 'node:assert/strict'
import {assemble,districtsList,families} from '../labs/emergence/blueprints.js'
import {circuit,streetTour,grade} from '../labs/emergence/streets.js'
import {plan} from '../labs/emergence/fabric.js'
import {random} from '../labs/emergence/sphere.js'

test('Blender · 260 variantes distinctes, quatorze familles et trois niveaux de détail',()=>{
 assert.equal(families.length,14)
 assert.equal(districtsList.length,260)
 const unique=new Set()
 for(const {family,i} of districtsList){
  let count=0
  for(const detail of [0,1,2]){
   const [vertices,faces]=assemble(family,i,detail)
   assert.ok(faces.length>=count)
   count=faces.length
   assert.equal(vertices.length%3,0)
   assert.equal(faces.length%4,0)
   assert.ok(vertices.every(Number.isFinite))
   assert.ok(faces.every((k,j)=>k>=0&&k<(j%4===3?11:vertices.length/3)))
   if(detail===2)unique.add(JSON.stringify(vertices))
  }
 }
 assert.equal(unique.size,260)
})

test('Un circuit reste continu à la fermeture et dans chaque virage',()=>{
 const city={k:2230,pop:84,port:{dist:.826,angle:.67},depot:{blocks:12}}
 for(const side of [-1,1]){
  const route=circuit(plan(city,random),side)
  assert.ok(route.length>.05)
  for(const p of route.points){
   const a=route.sample(p.d-.00002),b=route.sample(p.d+.00002)
   assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.000041)
  }
  assert.deepEqual(route.sample(0),route.sample(route.length))
 }
 const view=streetTour(city,random,19)
 for(let t=0;t<100;t++){
  const {lon,lat,ahead}=view(t)
  assert.ok(Math.hypot(lon-ahead.lon,lat-ahead.lat)>.0009)
 }
})
test('Le profil conserve ses deux accès et sépare viaducs et tunnels',()=>{
 const heights=Array.from({length:48},(_,i)=>1.016+.009*Math.sin(i*Math.PI/12))
 const profile=grade(heights)
 assert.equal(profile[0].deck,heights[0])
 assert.equal(profile.at(-1).deck,heights.at(-1))
 assert.ok(profile.some(q=>q.tunnel))
 assert.ok(profile.some(q=>q.viaduct))
 assert.ok(profile.every(q=>!(q.tunnel&&q.viaduct)))
})
