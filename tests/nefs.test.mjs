import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {prepareCapital} from '../labs/sillage/capital.js'
import {articulate} from '../labs/sillage/mechanics.js'
import {ship} from '../labs/sillage/render.js'

async function loadShip(kind){
  const fetch=globalThis.fetch
  try{
   globalThis.fetch=async url=>new Response(await readFile(url))
   await prepareCapital(kind,'high')
  }finally{globalThis.fetch=fetch}
}
import {nefs,expose} from '../labs/sillage/nefs.js'

for(const kind of Object.keys(nefs)){
 test(kind+' · passage libre et retour des douze plaques',async()=>{
  await loadShip(kind)
  const data=ship([212,127,81],false,true,kind,true)
  const {rig,points,faces,armor}=data,initial=points.slice()
  assert.equal(data.authored,kind)
  assert.equal(armor.length,12)
  assert.ok(data.uv.every(x=>x>=0&&x<=1))
  assert.ok(faces.every(i=>i<points.length/10))
  for(const size of [1024,2048,4096])for(const suffix of ['','-relief']){
   const map=await readFile(new URL('../labs/sillage/'+kind+suffix+'-'+size+'.webp',import.meta.url))
   assert.equal(map.toString('ascii',8,12),'WEBP')
  }
  for(let i=0;i<faces.length;i+=3){
   const f=[faces[i],faces[i+1],faces[i+2]]
   assert.ok([1,-1].some(s=>f.every(j=>points[j*10+1]*s>.066)||f.every(j=>points[j*10+2]*s>.05)),kind+' triangle '+i/3)
  }
  articulate(data,1,1,0)
  const straight=points.slice(rig.cassetteOffset)
  articulate(data,1,1,.8)
  assert.ok(straight.some((v,i)=>v!==points[rig.cassetteOffset+i]))
  expose(data,1)
  for(const plate of armor)assert.notEqual(points[plate.start*10+1],initial[plate.start*10+1])
  assert.ok(points.every(Number.isFinite))
  articulate(data,0)
  expose(data,0)
  assert.ok(points.every((v,i)=>v===initial[i]))
 })
}
