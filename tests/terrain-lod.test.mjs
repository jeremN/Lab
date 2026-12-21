import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {terrainLOD} from '../labs/emergence/terrain-lod.js'

test('Le relief détaillé remplace les triangles visibles puis restaure le globe sans perte',()=>{
 const width=288
 const geo=new T.SphereGeometry(1,width,width/2,Math.PI/2)
 const indices=geo.index.array.slice()
 const lod=terrainLOD(T,geo,width,()=>1.01,true,true)
 assert.equal(lod.update(0,0,1,1),false)
 assert.equal(lod.update(0,0,50,1),true)
 assert.ok(geo.index.array.some((v,i)=>!v&&indices[i]))
 const fine=lod.geometry.attributes.position
 const point=k=>new T.Vector3().fromBufferAttribute(fine,k)
 assert.ok(Math.abs(point(40*81+40).length()-1.01)<1e-6)
 for(let i=0;i<=80;i+=8){
  const k=67*(width+1)+(width-5+i/8)%width
  assert.ok(point(i).distanceTo(new T.Vector3().fromBufferAttribute(geo.attributes.position,k))<1e-6)
 }
 const version=fine.version
 lod.update(Math.PI*2,.00001,50,1)
 assert.equal(fine.version,version)
 assert.ok(fine.array.every(Number.isFinite))
 geo.attributes.position.needsUpdate=true
 lod.update(0,0,50,1)
 assert.ok(fine.version>version)
 for(const x of [-10.3,1,3.8,5.9])lod.update(x,1.3,15,2)
 assert.equal(lod.update(0,0,2,1),false)
 assert.deepEqual(geo.index.array,indices)
})

test('Un rayon au centre rencontre le nouveau sol et non la sphère masquée',()=>{
 const geo=new T.SphereGeometry(1,384,192,Math.PI/2)
 const lod=terrainLOD(T,geo,384,()=>1.004,true,false)
 const ray=new T.Raycaster(new T.Vector3(0,0,2),new T.Vector3(0,0,-1))
 const ground=new T.Mesh(geo),detail=new T.Mesh(lod.geometry)
 lod.update(0,0,17,1)
 assert.equal(ray.intersectObject(ground).length,0)
 const hit=ray.intersectObject(detail)[0]
 assert.ok(Math.abs(hit.point.z-1.004)<1e-5)
 lod.update(0,0,1,1)
 assert.ok(ray.intersectObject(ground).length>0)
})
