import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {residence} from '../labs/emergence/habitat.js'
const city={k:146,pop:84},lot={i:1,key:24,wealth:60}
for(const field of ['phase','publicWork'])assert.equal(residence(city,{...lot,[field]:1},null,48,1),undefined)
assert.equal(new Set([0,1,2].map(i=>residence(city,{...lot,heritage:true},null,40,i))).size,3)
for(const name of ['court','twins','terraces','villas','sail','market','forum','lab','passage','verriere','ateliers']){
 const sizes=['lo','hd'].map(level=>{
  const data=gunzipSync(readFileSync(new URL('../labs/emergence/usines/'+name+'-'+level+'.bin',import.meta.url)))
  assert.equal(data.length%36,0)
  let glass=0
  for(let offset=0;offset<data.length;offset+=12){
   const [x,y,z]=[0,2,4].map(i=>data.readInt16LE(offset+i)/20000)
   assert.ok(Math.max(Math.abs(x),Math.abs(z))<=.5&&y>=-.03&&y<1,name)
   assert.ok(Math.abs(Math.hypot(...[6,7,8].map(i=>data.readInt8(offset+i)))-127)<1,name)
   if([0xffd792,0x90ecff].includes(data.readUIntBE(offset+9,3)))glass++
  }
  if(level==='hd')assert.ok(glass>0,name)
  return data.length/36
 })
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<7000)
}
console.log('11 familles, parcelles protégées, 22 maillages et éclairage validés')
