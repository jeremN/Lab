import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const load=name=>readFileSync(new URL('../labs/miso/six/'+name,import.meta.url))
const {count,frames}=JSON.parse(load('poses.json'))
const mesh=load('miso.bin')
const bones=frames.sit[0].length/12
assert.ok(count<65536)
assert.equal((mesh.length-count*32)%6,0)
for(let i=0;i<count;i++){
 let sum=0
 const limbs=new Set()
 for(let j=4*i;j<4*i+4;j++){
  const w=mesh.readFloatLE(count*16+j*4)
  const k=mesh[count*12+j]
  assert.ok(k<bones&&w>=0&&w<=1)
  if(w>0)limbs.add(k<3?k:k<15?3+Math.floor((k-3)/3):k<25?'tail':'spine')
  sum+=w
 }
 assert.ok(Math.abs(sum-1)<1e-6)
 // Face, tail and each paw must move independently.
 if([...limbs].some(k=>k==='tail'||k>=2))assert.equal(limbs.size,1)
}
for(let i=32*count;i<mesh.length;i+=2)assert.ok(mesh.readUInt16LE(i)<count)
console.log(count,'sommets · indices et influences OK')
