import test from 'node:test'
import assert from 'node:assert/strict'
import {assemble,districtsList,families} from '../labs/emergence/blueprints.js'
import {circuit,streetTour,grade} from '../labs/emergence/streets.js'
import {plan} from '../labs/emergence/fabric.js'
import {random} from '../labs/emergence/sphere.js'

test('Blender · 266 variantes distinctes, quinze familles et trois niveaux de détail',()=>{
 assert.equal(families.length,15)
 assert.equal(districtsList.length,266)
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
 assert.equal(unique.size,266)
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

test('Balcons solaires · rénovations reproductibles et centres préservés',async()=>{
 const {solarLot}=await import('../labs/emergence/blueprints.js')
 const city={k:1327}
 const variants=new Set()
 for(let key=0;key<80;key++){
  const lot={key}
  const result=solarLot(city,lot,true)
  assert.deepEqual(result,solarLot(city,JSON.parse(JSON.stringify(lot)),true))
  assert.equal(result[0],14)
  variants.add(result[1])
  assert.equal(solarLot(city,{key,heritage:true},true),null)
  assert.equal(solarLot(city,{key,commerce:true},true),null)
 }
 assert.equal(variants.size,6)
 for(const i of variants){
  const [p,f]=assemble(14,i)
  assert.ok(p.every((v,k)=>k%3===1?v>=-71&&v<800:Math.abs(v)<=500))
  assert.ok(f.length/4<11000)
 }
})
test('Les modules courbes Blender sont fermés et orientés vers l’extérieur',async()=>{
 const {arcs}=await import('../labs/emergence/balcons.js')
 for(const [name,[v,f]] of Object.entries(arcs)){
  const edges=new Map()
  let volume=0
  for(let i=0;i<f.length;i+=4){
   const [a,b,c]=f.slice(i,i+3).map(k=>v.slice(3*k,3*k+3))
   for(let j=0;j<3;j++){
    const u=f[i+j],w=f[i+(j+1)%3]
    edges.set(u+','+w,(edges.get(u+','+w)||0)+1)
    volume+=a[j]*(b[(j+1)%3]*c[(j+2)%3]-b[(j+2)%3]*c[(j+1)%3])
   }
  }
  assert.ok(volume>0,name)
  for(const [key,n] of edges){
   assert.equal(n,1)
   assert.equal(edges.get(key.split(',').reverse().join(',')),1)
  }
 }
})
