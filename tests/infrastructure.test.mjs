import test from 'node:test'
import assert from 'node:assert/strict'
import {infrastructure} from '../labs/emergence/infrastructure.js'
test('Blender · maillages industriels, équipements du port et grands ouvrages',()=>{
 for(const id of ['works','thermal','fusion','terminalHD','jib','freighter','research','anchor','arcology']){
  const [v,f]=infrastructure[id]
  assert.equal(v.length%3,0)
  assert.ok(v.every(Number.isFinite))
  assert.equal(f.length%4,0)
  for(let i=0;i<f.length;i+=4){
   const face=f.slice(i,i+3)
   assert.equal(new Set(face).size,3)
   assert.ok(face.every(j=>Number.isInteger(j)&&j>=0&&j<v.length/3))
   assert.ok(f[i+3]>=0&&f[i+3]<=10)
  }
 }
})
