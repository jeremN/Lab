import test from 'node:test'
import assert from 'node:assert/strict'
import * as three from '../../labs/clairiere/three.min.js'
import {evolve,cutBuilding,setStyle,buildings,animateBuilding,paintBuilding,upgradeBuilding} from '../../labs/flottaison/shipyard.js'
import {createCitizens} from '../../labs/flottaison/citizens.js'
import {assets,palette,crew} from '../../labs/flottaison/assets.js'

const T=three.default||globalThis.THREE, models=buildings(T)
const vehicles=['sub','escort','tug','diver','ark','raider']

test('Les triangles survivent à la quantification et leurs matériaux existent',()=>{
 const a=new T.Vector3(),b=a.clone(),c=a.clone()
 for(const [id,parts] of Object.entries({...assets,crew})){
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
 assert.equal(Object.keys(models).length,27)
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

test('Les équipes réutilisent leurs six lots de géométrie et changent d’outil',()=>{
 const scene=new T.Scene(),citizens=createCitizens(T,scene)
 const part=name=>scene.getObjectByName('crew.'+name)
 function sample(t,n,working){
  citizens.begin()
  for(let id=0;id<n;id++)citizens.add({id,job:id%5,working},t*.71,0,id*.1,t,id===0)
  citizens.end()
  assert.equal(scene.children.length,6)
  assert.equal(part('root').count,Math.min(300,n))
  assert.equal(part('leg').count,Math.min(300,n)*2)
  for(const mesh of scene.children)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
 }
 sample(0,5,false)
 const geometry=part('root').geometry
 const before=part('leg').instanceMatrix.array.slice()
 sample(.1,5,false)
 assert.notDeepEqual(before,part('leg').instanceMatrix.array)
 assert.equal(part('scope').count,0)
 sample(.3,5,true)
 for(const tool of ['hammer','case','scope'])assert.equal(part(tool).count,1)
 citizens.setLevel(0)
 sample(.5,301,true)
 assert.equal(part('hammer').count,0)
 assert.ok(part('root').geometry.attributes.position.count<geometry.attributes.position.count)
 citizens.setLevel(3)
 assert.equal(part('root').geometry,geometry)
 sample(.7,0,false)
 assert.ok(scene.children.every(mesh=>!mesh.visible))
 citizens.dispose()
 assert.equal(scene.children.length,0)
})

test('Les cinq types de coupe et les styles sont réversibles sur les 21 bâtiments',()=>{
 const layouts=new Set()
 for(const original of Object.values(models)){
  const clone=original.clone()
  const shell=clone.children[0]
  upgradeBuilding(T,clone,2)
  const count=shell.children.length
  for(const style of [1,1,2,0]){
   setStyle(T,clone,style)
   cutBuilding(T,clone)
   if(vehicles.includes(clone.name)){
    assert.equal(shell.visible,true)
    assert.equal(clone.children.length,1)
    continue
   }
   assert.equal(shell.children.length,count+Number(style!==0))
   assert.equal(shell.visible,false)
   assert.equal(original.children[0].visible,true)
   const section=clone.getObjectByName('section')
   layouts.add(section.geometry)
   assert.equal(section.visible,true)
   animateBuilding(clone,1)
   paintBuilding(clone,0x218b88)
   assert.equal(section.material,shell.material)
   cutBuilding(T,clone,false)
   assert.equal(section.visible,false)
   assert.equal(shell.visible,true)
   assert.equal(clone.children.length,2)
  }
 }
 assert.equal(layouts.size,5)
})

test('Les couleurs de famille se retrouvent sur les écussons avec les deux niveaux de détail',()=>{
 const scene=new T.Scene(),citizens=createCitizens(T,scene)
 citizens.families([{id:1,size:2},{id:2,size:1}])
 for(const level of [0,3]){
  citizens.setLevel(level)
  citizens.begin()
  for(let id=1;id<=3;id++)citizens.add({id,job:0},id,0,0,1)
  citizens.end()
  const crest=scene.getObjectByName('crew.root').geometry.attributes.crest.array
  assert.deepEqual(crest.slice(0,3),crest.slice(3,6))
  assert.notDeepEqual(crest.slice(0,3),crest.slice(6,9))
 }
 citizens.dispose()
})

test('Les quartiers grandissent sans perdre leur livrée, leur coupe ni leur mécanique',()=>{
 const skylines=new Set()
 for(const original of Object.values(models)){
  const clone=original.clone()
  for(let stage=0;stage<5;stage++){
   const opts={stage,work:true,market:true,defense:stage+1}
   setStyle(T,clone,stage%3)
   evolve(T,clone,opts)
   const exterior=clone.getObjectByName('exterior')
   if(vehicles.includes(clone.name)){assert.equal(exterior,undefined);continue}
   const part=exterior.children[0]
   if(stage===4)skylines.add(part.name)
   evolve(T,clone,opts)
   assert.equal(exterior.children.length,4)
   assert.equal(exterior.children[0],part)
   paintBuilding(clone,0x218b88)
   animateBuilding(clone,1)
   exterior.traverse(o=>{if(o.isMesh)assert.equal(o.material,clone.children[0].material)})
   cutBuilding(T,clone,true)
   assert.equal(exterior.visible,false)
   cutBuilding(T,clone,false)
   assert.equal(exterior.visible,true)
  }
  assert.equal(original.children.length,1)
 }
 assert.deepEqual([...skylines].sort(),['industry','port','stage4'])
})

test('Les six défenses suivent leur pivot et la fermeture du port',()=>{
 const model=models.dock.clone()
 for(let defense=1;defense<=6;defense++){
  evolve(T,model,{stage:4,defense,closed:false})
  const mechanism=model.getObjectByName('defense'+defense).children[0]
  animateBuilding(model,0)
  mechanism.updateMatrix()
  const before=mechanism.matrix.clone()
  evolve(T,model,{stage:4,defense,closed:true})
  animateBuilding(model,1)
  mechanism.updateMatrix()
  assert.notDeepEqual(mechanism.matrix.elements,before.elements)
  assert.ok(mechanism.matrix.elements.every(Number.isFinite))
  if(defense===3)assert.equal(mechanism.scale.y,1)
 }
 evolve(T,model,{stage:0})
 assert.equal(model.getObjectByName('exterior').children.length,1)
})

import {gallery,liftHeight,services} from '../../labs/flottaison/shipyard.js'
test('Coursives · géométries partagées, cages indépendantes et course bornée',()=>{
 for(const id of ['dock','home','tower','clinic','harbour','kitchen'])for(let i=0;i<3;i++){
  const a=gallery(models[id],i),b=gallery(models[id].clone(),i)
  const lift=a.getObjectByName('cage')
  assert.equal(a.geometry,b.geometry)
  assert.equal(a.material,models[id].children[0].material)
  assert.ok((a.geometry.attributes.position.count+lift.geometry.attributes.position.count)/3<3200)
  assert.equal(lift.position.y,.127)
  for(let k=0;k<200;k++){
   lift.position.y=liftHeight(k*.05,i,true)
   assert.ok(lift.position.y>=.127&&lift.position.y<=.982)
  }
  assert.equal(b.getObjectByName('cage').position.y,.127)
  assert.equal(liftHeight(3,i,false),.127)
 }
})
test('Coursives · câbles et conduites réagissent aux pannes et aux réserves',()=>{
 const dock={damage:0},grid={generation:4,demand:2}
 assert.deepEqual(services(dock,true,grid,2),{live:true,water:true})
 assert.deepEqual(services(dock,false,grid,2),{live:false,water:false})
 assert.deepEqual(services(dock,true,grid,0),{live:true,water:false})
 assert.deepEqual(services(dock,true,{...grid,demand:6},2),{live:false,water:true})
 for(const state of [{damage:8},{fire:1},{flood:2}])
  assert.deepEqual(services({...dock,...state},true,grid,2),{live:false,water:false})
})
