import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {scenery,decodeDecor,decor,loadDecor,plated,stones} from '../labs/sillage/decors.js'

const asset=file=>readFile(new URL('../labs/sillage/'+file,import.meta.url))
for(const key of Object.keys(scenery)){
 test('Décor · '+key,async()=>{
  const data=await asset(key+'.bin')
  const {points,faces,uv}=decodeDecor(key,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
  assert.ok(points.every(Number.isFinite))
  assert.equal(uv.length,points.length/5)
  assert.ok(uv.every(x=>x>=0&&x<=1))
  assert.ok(faces.length>0&&faces.length%3===0&&faces.every(x=>x<points.length/10))
  let extent=0
  for(let i=0;i<points.length;i+=10){
   const len=Math.hypot(points[i+3],points[i+4],points[i+5])
   assert.ok(len>.98&&len<1.02)
   assert.equal(points[i+6]<0,stones.includes(key))
   extent=Math.max(extent,Math.hypot(points[i],points[i+1],points[i+2]))
  }
  if(key==='anneau')assert.ok(Math.abs(extent*600-1200)<10)
  if(key==='convoi')assert.ok(Math.abs(extent-1.651)<.02)
  if(plated.includes(key))for(const size of [1024,2048,4096])for(const stem of ['','relief-']){
   const map=await asset(key+'-'+stem+size+'.webp')
   assert.equal(map.toString('ascii',8,12),'WEBP')
   assert.equal(map.readUInt16LE(26)&16383,size)
   assert.equal(map.readUInt16LE(28)&16383,size)
  }
 })
}
test('Économie et distance · aucun chargement inutile, un seul téléchargement par décor',async()=>{
 const original=globalThis.fetch
 let count=0
 try{
  globalThis.fetch=async url=>{count++;return new Response(await readFile(url))}
  assert.equal(decor('relais',300,.65),null)
  assert.equal(decor('relais',4,1),null)
  assert.equal(count,0)
  assert.equal(decor('relais',100,1),null)
  const [a,b]=await Promise.all([loadDecor('relais'),loadDecor('relais')])
  assert.equal(count,1)
  assert.equal(a,b)
  assert.equal(decor('relais',100,1),a)
  assert.equal(decor('relais',100,.65),null)
 }finally{globalThis.fetch=original}
})
