import test from 'node:test'
import assert from 'node:assert/strict'
import {atelier} from '../labs/emergence/atelier.js'
import {catalog} from '../labs/emergence/horizons.js'

test('Atelier · géométrie des îlots et des compléments de tours',()=>{
 assert.equal(Object.keys(atelier).length,18)
 for(const [vertices,faces] of Object.values(atelier)){
  assert.equal(vertices.length%3,0)
  assert.ok(vertices.every(Number.isFinite))
  assert.equal(faces.length%4,0)
  for(let i=0;i<faces.length;i+=4){
   const indices=faces.slice(i,i+3)
   assert.equal(new Set(indices).size,3)
   for(const v of indices)assert.ok(Number.isInteger(v)&&v>=0&&v<vertices.length/3)
   assert.ok(faces[i+3]>=0&&faces[i+3]<=10)
  }
 }
})
test('Atelier · correspondance entre les versions proches et éloignées',()=>{
 const top=points=>Math.max(...points.filter((_,i)=>i%3===1))
 for(let i=0;i<6;i++){
  const [detail,faces]=atelier['court'+i]
  const [far,reduced]=atelier['district'+i]
  assert.ok(reduced.length<faces.length/8)
  assert.ok(Math.abs(top(detail)-top(far))<140)
  assert.ok(Math.abs(top(atelier['crown'+i][0])-top(catalog['spire'+i][0]))<220)
 }
})
