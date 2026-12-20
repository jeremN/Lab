import test from 'node:test'
import assert from 'node:assert/strict'
import * as three from '../../labs/clairiere/three.min.js'
import {buildings,animateBuilding,paintBuilding,upgradeBuilding} from '../../labs/flottaison/shipyard.js'
import {assets,palette} from '../../labs/flottaison/assets.js'

const T=three.default||globalThis.THREE, models=buildings(T)
const vehicles=['sub','escort','tug','diver']

test('Les triangles survivent à la quantification et leurs matériaux existent',()=>{
 const a=new T.Vector3(),b=a.clone(),c=a.clone()
 for(const [id,parts] of Object.entries(assets)){
  for(const [key,[,,points,faces]] of Object.entries(parts)){
   for(let i=0;i<faces.length;i+=4){
    a.fromArray(points,faces[i]*3)
    b.fromArray(points,faces[i+1]*3)
    c.fromArray(points,faces[i+2]*3)
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>0,id+' '+key+' '+i)
    assert.ok(Number.isInteger(palette[faces[i+3]]))
   }
  }
 }
})

test('Les modules suivent les niveaux et la peinture de leur clone',()=>{
 assert.equal(Object.keys(models).length,23)
 for(const original of Object.values(models)){
  const clone=original.clone(),root=clone.children[0]
  const count=root.children.length
  assert.equal(root.geometry,original.children[0].geometry)
  for(const level of [0,1,1,2,2,1,0,2]){
   if(level===1)paintBuilding(clone,0x218b88)
   upgradeBuilding(T,clone,level)
   if(level===2)paintBuilding(clone,0xc74a2e)
   assert.equal(root.children.length,count+(vehicles.includes(clone.name)?0:level),clone.name)
   assert.equal(original.children[0].children.length,count)
   clone.traverse(part=>{if(part.isMesh)assert.equal(part.material,root.material)})
  }
  assert.notEqual(root.material,original.children[0].material)
 }
})

test('Les mécanismes restent dans leur emprise sur un cycle complet',()=>{
 const p=new T.Vector3()
 for(const model of Object.values(models)){
  const clone=upgradeBuilding(T,model.clone(),2)
  for(let i=0;i<52;i++){
   animateBuilding(clone,i*.25)
   clone.updateMatrixWorld(true)
   clone.traverse(part=>{
    if(!part.isMesh||i>0&&(part.name==='root'||part.name.startsWith('$')))return
    const points=part.geometry.attributes.position
    for(let n=0;n<points.count;n++){
     p.fromBufferAttribute(points,n).applyMatrix4(part.matrixWorld)
     assert.ok(p.x*p.x+p.z*p.z<=1.42**2&&p.y>=-.4&&p.y<5.4,clone.name)
    }
   })
  }
 }
})
