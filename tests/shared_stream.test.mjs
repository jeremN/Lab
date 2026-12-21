import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import T from '../labs/clairiere/three.min.js'
import {decodePart,modelStream} from '../labs/shared/stream.js'
import {horizonVisible,atmosphere} from '../labs/shared/light.js'

const folder=new URL('../labs/shared/assets/',import.meta.url)

test('Les neuf GLB possèdent deux atlas KTX2, des UV et des indices valides',async()=>{
 const names=await readdir(folder)
 assert.equal(names.length,9)
 for(const name of names){
  const part=await decodePart(T,await readFile(new URL(name,folder)))
  const {geometry,material}=part
  const {position,normal,uv}=geometry.attributes
  assert.ok(position.count>0 && normal.count===position.count && uv.count===position.count)
  assert.ok(geometry.index.array.every(i=>i<position.count))
  assert.ok(uv.array.every(v=>Number.isFinite(v) && v>=0 && v<=1))
  assert.equal(material.map.colorSpace,T.SRGBColorSpace)
  assert.equal(material.roughnessMap.colorSpace,T.NoColorSpace)
  assert.ok(material.map.image.data.some(v=>v>0 && v<255))
  assert.ok(part.bytes>geometry.index.array.byteLength)
  part.dispose()
 }
 await assert.rejects(decodePart(T,new ArrayBuffer(16)))
})

test('Chargement à la demande, réutilisation, hystérésis, éviction et repli',async t=>{
 let requests=0
 const file=await readFile(new URL('thermal.glb.gz',folder))
 t.mock.method(globalThis,'fetch',async()=>{
  requests++
  return new Response(file)
 })
 let notify
 function loaded(){return new Promise(resolve=>{notify=resolve})}
 const s=modelStream(T,{baseURL:'https://example.invalid/',budgetMB:.7,invalidate:()=>notify()})
 const a=new T.Mesh(), b=new T.Mesh(), original=a.geometry
 s.update('thermal',a,12)
 assert.equal(requests,0)
 let done=loaded()
 s.update('thermal',a,2)
 s.update('thermal',b,4)
 await done
 assert.equal(requests,1)
 assert.equal(a.geometry,b.geometry)
 assert.notEqual(a.geometry,original)
 assert.ok(s.bytes<=.7*1024*1024)
 assert.ok(s.update('thermal',a,12))
 assert.equal(s.update('thermal',a,19),false)
 assert.equal(a.geometry,original)
 const detail=b.geometry
 let disposed=false
 detail.addEventListener('dispose',()=>disposed=true)
 s.release(b)
 done=loaded()
 s.update('works',a,1)
 await done
 assert.ok(disposed)
 assert.equal(requests,2)
 s.dispose()
 assert.equal(s.bytes,0)
 assert.equal(a.geometry,original)
 const disabled=modelStream(T,{enabled:false})
 assert.equal(disabled.update('thermal',a,0),false)
 assert.equal(requests,2)
})

test('Horizon planétaire, brume et restitution de la scène',()=>{
 const eye=new T.Vector3(0,0,3)
 assert.ok(horizonVisible(new T.Vector3(0,0,1),eye,1))
 assert.ok(!horizonVisible(new T.Vector3(0,0,-1),eye,1))
 assert.ok(horizonVisible(new T.Vector3(2,0,0),eye,1))
 const scene=new T.Scene(), sky=atmosphere(T,scene)
 sky.update({distance:43})
 const far=scene.fog.far
 sky.update({night:1,storm:1,fog:1,distance:43})
 assert.ok(scene.fog.far<far && scene.fog.far>scene.fog.near)
 sky.dispose()
 assert.equal(scene.fog,null)
 assert.equal(scene.children.length,0)
})

test('Une requête masquée est interrompue sans affecter la géométrie locale',async t=>{
 let aborted=false
 t.mock.method(globalThis,'fetch',async(url,{signal})=>new Promise((resolve,reject)=>{
  signal.addEventListener('abort',()=>{aborted=true; reject(signal.reason)})
 }))
 const s=modelStream(T,{baseURL:'https://example.invalid/'})
 const a=new T.Mesh(), original=a.geometry
 s.update('fusion',a,1)
 s.update('fusion',a,1,{visible:false})
 await new Promise(resolve=>setImmediate(resolve))
 assert.ok(aborted)
 assert.equal(a.geometry,original)
 assert.equal(s.bytes,0)
 s.dispose()
})

test('Le budget protège les modèles déjà affichés puis autorise le remplacement',async t=>{
 let requests=0
 const file=await readFile(new URL('thermal.glb.gz',folder))
 t.mock.method(globalThis,'fetch',async()=>{
  requests++
  return new Response(file)
 })
 let notify
 function loaded(){return new Promise(resolve=>{notify=resolve})}
 const s=modelStream(T,{baseURL:'https://example.invalid/',budgetMB:.7,invalidate:()=>notify()})
 const a=new T.Mesh(), b=new T.Mesh(), original=b.geometry
 let done=loaded()
 s.update('thermal',a,2)
 await done
 const resident=a.geometry
 s.update('works',b,3)
 for(let i=0;s.pending && i<100;i++)await new Promise(resolve=>setTimeout(resolve,10))
 assert.equal(s.pending,0)
 assert.equal(b.geometry,original)
 assert.equal(a.geometry,resident)
 s.release(a)
 done=loaded()
 s.update('works',b,3)
 await done
 assert.equal(requests,3)
 assert.notEqual(b.geometry,original)
 assert.ok(s.bytes<=.7*1024*1024)
 s.dispose()
})

import {adaptiveQuality} from '../labs/shared/lab.js'

test('Le budget varie selon le profil et conserve la pièce la plus proche',async t=>{
 const file=await readFile(new URL('thermal.glb.gz',folder))
 t.mock.method(globalThis,'fetch',async()=>new Response(file))
 const quality=adaptiveQuality({getContext:()=>({getExtension:()=>null,getParameter:()=>''}),domElement:{}},{mode:'high'})
 const s=modelStream(T,{quality,baseURL:'https://example.invalid/',budgetMB:1.2})
 const a=new T.Mesh(), b=new T.Mesh(), oldA=a.geometry, oldB=b.geometry
 s.climate({age:.4,wet:.2,salt:.1})
 s.update('thermal',a,2)
 s.update('works',b,7)
 for(let i=0;s.pending && i<100;i++)await new Promise(resolve=>setTimeout(resolve,10))
 assert.equal(quality.stats().resident,2)
 assert.notEqual(a.geometry,oldA)
 assert.notEqual(b.geometry,oldB)
 const shader={uniforms:{},vertexShader:'',fragmentShader:''}
 a.material.onBeforeCompile(shader)
 assert.deepEqual(shader.uniforms.labClimate.value.toArray(),[.4,.2,.1])
 s.climate({age:.9,wet:1,salt:0})
 assert.deepEqual(shader.uniforms.labClimate.value.toArray(),[.9,1,0])
 quality.setMode('mobile')
 s.update('thermal',a,2)
 assert.equal(quality.stats().resident,1)
 assert.equal(b.geometry,oldB)
 assert.notEqual(a.geometry,oldA)
 assert.ok(quality.stats().bytes<=quality.stats().limit)
 assert.equal(quality.stats().limit,Math.round(1.2*.55*1048576))
 s.dispose()
 assert.equal(quality.stats().limit,0)
 assert.equal(quality.stats().resident,0)
 quality.dispose()
})
