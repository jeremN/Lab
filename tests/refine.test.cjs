const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const Shore=require('../labs/estran/hydro.js')
const subdivide=vm.runInNewContext(fs.readFileSync(__dirname+'/../labs/estran-next/refine.js','utf8')+'\nsubdivide',{Shore})
for(const n of [321,513])test('Changement de résolution '+n+'²',()=>{
 const m=new Shore(161,Float32Array.from({length:161**2},(_,i)=>Math.sin(i*.012)))
 m.setBounds(20)
 for(let i=0;i<161**2;i++){
  if(i%161===79)m.blocked[i]=1
  m.depth[i]=m.blocked[i]?0:Math.max(0,.27-m.bed[i])
  m.moisture[i]=.45
  m.compaction[i]=.31
 }
 const baseline=structuredClone(m.seed())
 const {fine,commit}=subdivide(m,n)
 assert.equal(fine.n,n)
 assert(fine.depth.every((d,i)=>d>=0&&(!fine.blocked[i]||!d)))
 commit()
 for(const field of Shore.fields)assert(m[field].every((v,i)=>Math.abs(v-baseline[field][i])<1e-6),field)
})
test('Les assises Rust couvrent la façade sans dépassement',()=>{
 const blocks=[]
 const wasm=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(__dirname+'/../labs/clairiere-next/bourg.wasm')),
  {bourg:{lot(){},ashlar(...params){blocks.push(params)}}}).exports
 wasm.masonry(4.5,12,123)
 assert(blocks.length>100)
 for(const [x,y,w,h,d] of blocks)assert(Math.abs(x)+w/2<=2.25&&h>0&&d>0&&y<2.33)
 assert(Math.abs(blocks.reduce((sum,b)=>sum+b[2]+.007,0)-54)<1e-5)
})
test('Voûte de sable · portée, vide et perte des appuis',()=>{
 const mod=new WebAssembly.Module(fs.readFileSync(__dirname+'/../labs/estran-next/support.wasm'))
 const {grid,memory,support}=new WebAssembly.Instance(mod).exports
 const size=161*161,i=80*161+80
 const data=new Uint32Array(memory.buffer,grid(),size*3)
 data[i]=0b11111
 data.fill(0b10000,i+1,i+11)
 data[i+3]|=1
 data[size+i]=1
 support(8)
 const result=data.subarray(2*size)
 assert.equal(result[i+3],16)
 assert.equal(result[i+8],16)
 assert.equal(result[i+9],0)
 data.fill(0,size,2*size)
 support(8)
 assert.equal(result.some(Boolean),false)
})
