import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {streetTrees,sapling,outcrop} from '../labs/emergence/street-trees.js'

test('Canopée · silhouettes, branches et facettes aux trois distances',()=>{
 let last=0
 for(const level of [0,1,2]){
  const {trunk,foliage}=sapling(T,level)
  for(const geo of [trunk,foliage]){
   geo.computeBoundingBox()
   for(const a of Object.values(geo.attributes)){
    assert.equal(a.count,geo.attributes.position.count)
    assert.ok(a.array.every(Number.isFinite))
   }
  }
  assert.ok(trunk.boundingBox.min.y<-.5)
  assert.ok(trunk.boundingBox.max.y>foliage.boundingBox.min.y)
  assert.ok(foliage.boundingBox.max.y>.5)
  assert.ok(foliage.attributes.position.count>last)
  last=foliage.attributes.position.count
 }
 const rock=outcrop(T)
 assert.ok(rock.attributes.normal.array.every(Number.isFinite))
 assert.ok(rock.attributes.color.array.every(x=>x>0))
})

test('Allées · feuilles découpées, tronc aligné et texture libérée',()=>{
 const batch=(geometry,n,material)=>({geometry,material,count:0,instanceMatrix:{count:n}})
 const trees=streetTrees(T,batch,true)
 const {map,alphaTest}=trees.shrub.material
 assert.ok(alphaTest>0)
 const alpha=map.image.data.filter((_,i)=>i%4===3)
 const opaque=alpha.filter(x=>x>0).length
 assert.ok(opaque>.2*alpha.length&&opaque<.8*alpha.length)
 const parts=[]
 const add=(...args)=>parts.push(args)
 trees.tree(add,.002,.001,.00075,0x45704b,2,false)
 assert.equal(parts.length,2)
 assert.deepEqual(parts[0].slice(1,7),parts[1].slice(1,7))
 assert.equal(parts[0][8],parts[1][8])
 assert.equal(parts[1][0].material.map,map)
 let disposed=false
 map.addEventListener('dispose',()=>disposed=true)
 trees.dispose()
 assert.ok(disposed)
})

import {asphalt,pavement} from '../labs/emergence/materials.js'
test('Sols · granulats déterministes et textures libérées',()=>{
 for(const create of [asphalt,pavement]){
  const m=create(T),shader={uniforms:{},vertexShader:'',fragmentShader:''}
  m.onBeforeCompile(shader)
  const map=shader.uniforms.gritTile.value
  assert.equal(map.image.data.length,256*256*4)
  assert.ok(map.generateMipmaps)
  assert.equal(map.wrapS,T.RepeatWrapping)
  let disposed=0
  map.addEventListener('dispose',()=>disposed++)
  m.dispose()
  assert.equal(disposed,1)
 }
})
