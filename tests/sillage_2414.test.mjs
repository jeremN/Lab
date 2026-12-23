import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {decodeCapital} from '../labs/sillage/capital.js'
import {ship} from '../labs/sillage/render.js'

for(const kind of ['bastide','orque','cathedrale']){
 test(kind+' · silhouette et douze panneaux indépendants',async()=>{
  const raw=await readFile(new URL('../labs/sillage/'+kind+'.bin',import.meta.url))
  const parts=decodeCapital(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  const ids=parts.filter(p=>p.id).map(p=>p.id)
  for(let i=1;i<=6;i++)assert.ok(ids.includes(i)&&ids.includes(-i))
  const vertices=parts.flatMap(p=>p.faces.flatMap(f=>f.tri))
  const max=(map,points=vertices)=>points.reduce((best,p)=>Math.max(best,map(p)),-Infinity)
  const widthAt=x=>max(p=>Math.abs(p[1]),vertices.filter(p=>Math.abs(p[0]-x)<.12))
  if(kind==='bastide'){
   assert.ok(widthAt(1.05)>.74&&widthAt(0)<.71)
   assert.ok(max(p=>p[2],vertices.filter(p=>p[1]<0))>.82)
  }else if(kind==='orque'){
   assert.ok(widthAt(-1.18)>1.21)
   assert.ok(widthAt(1.57)<.28)
   assert.ok(max(p=>p[2])>.68)
  }else{
   assert.ok(max(p=>p[2])>1.3)
   assert.ok(widthAt(-.9)>1&&widthAt(1.57)<.31)
  }
  const low=ship([135,175,182],false,false,kind)
  assert.ok(low.points.every(Number.isFinite))
  assert.ok(low.faces.every(i=>i<low.points.length/10))
 })
}
