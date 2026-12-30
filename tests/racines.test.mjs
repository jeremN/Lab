import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
const ctx={self:{}}
runInNewContext(readFileSync(new URL('../labs/estran-next/ages.js',import.meta.url),'utf8'),ctx)
test('Racines · aire de protection et conservation des sédiments',()=>{
 const n=81,mid=40*n+40,zeros=()=>new Float32Array(n*n)
 const map=kind=>ctx.rootMap([{kind,x:0,z:0,size:1}],.2,n)
 const sizes=['duneGrass','scrub','mangrove'].map(k=>map(k).filter(x=>x>0).length)
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2])
 function coast(roots){
  const bed=zeros().fill(.28);bed[mid]=.54
  ctx.years({n,bed,blocked:zeros(),east:zeros(),south:zeros(),margin:2,wind:0,roots,compaction:zeros()},10)
  assert.ok(Math.abs(bed.reduce((a,b)=>a+b)-(.28*n*n+.26))<.001)
  return bed[mid]
 }
 assert.ok(coast(map('duneGrass'))>coast(map('stone')))
})
