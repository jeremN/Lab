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
  m.ridges[i]=i%2 ? .02 : -.04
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
test('Sol · pluie, infiltration, saturation et conservation',async()=>{
 const bytes=fs.readFileSync(__dirname+'/../labs/estran-next/soil.wasm')
 const cycle=fs.readFileSync(__dirname+'/../labs/estran-next/cycle.js','utf8')
 const run=async wasm=>{
  class Beach extends Shore{}
  const scope={Shore:Beach,URL,location:{href:'https://example.org/'},
   fetch:async()=>({arrayBuffer:()=>wasm?bytes:new Uint8Array()})}
  vm.runInNewContext(cycle,scope)
  assert.equal(!!await scope.soilReady,wasm)
  const n=17,m=new Beach(n,new Float32Array(n*n)),i=8*n+8
  m.blocked[i-1]=1
  m.compaction[i+1]=1
  m.infiltrate(1,0)
  assert.equal(m.depth[i-1],0)
  assert.equal(m.moisture[i-1],0)
  assert(m.depth[i+1]>m.depth[i])
  for(let t=1;t<45;t++)m.infiltrate(1,0)
  assert.equal(m.moisture[i],1)
  assert(Math.abs(m.depth[i]+.025-.0018*45)<1e-6)
  return m.depth
 }
 const a=await run(true),b=await run(false)
 assert(a.every((v,i)=>Math.abs(v-b[i])<1e-6))
})
test('Vent, conservation sur deux cellules de surfaces différentes',()=>{
 const mod=new WebAssembly.Module(fs.readFileSync(__dirname+'/../labs/estran-next/soil.wasm'))
 const {allocate,wind,memory}=new WebAssembly.Instance(mod).exports
 const w=17,n=w*w,ptr=allocate(n),a=new Float32Array(memory.buffer,ptr,n*4)
 a.fill(1,2*n,3*n)
 const center=8*w+8
 a[center+n]=1;a[center+2*n]=.5
 assert.equal(wind(ptr,w,1),1)
 assert(a[center]<0&&a[center+1]>0)
 assert(Math.abs(a[center]*.5+a[center+1])<1e-8)
})
test('Diorama • seuls les bords marins alimentent un chenal',()=>{
 const bed=new Float32Array(65*65).fill(.5)
 const m=new Shore(65,bed)
 m.setBounds(5,true)
 bed.fill(-.4,32*65,32*65+15)
 bed.fill(-.4,32*65+55,33*65)
 m.reset({mode:'hold',erosion:false})
 assert.equal(m.depth[32*65],0)
 assert.ok(m.depth[32*65+55]>0)
 assert.equal(m.seed().eastOnly,true)
 const {fine}=subdivide(m,131)
 assert.ok(fine.rim.length>0&&fine.rim.every(i=>i%131===130))
 for(let i=15;i<55;i++)m.sculpt(32*65+i,-.4)
 for(let i=0;i<300;i++)m.step()
 assert.ok(m.depth[32*65+12]>.01)
})

test('Incidence, retour de houle et transfert conservatif dans le delta',()=>{
 class Beach extends Shore{}
 const ctx={Shore:Beach,URL,location:{href:'https://example.org/'},fetch:async()=>{throw Error('offline')}}
 vm.runInNewContext(fs.readFileSync(__dirname+'/../labs/estran-next/cycle.js','utf8'),ctx)
 const n=33,m=new Beach(n,new Float32Array(n*n).fill(-.35))
 m.setBounds(2,true)
 m.reset({mode:'hold',incidence:35,waves:.16,erosion:true})
 m.integrate=()=>{}
 m.step()
 assert.notEqual(m.depth[m.rim[0]],m.depth[m.rim.at(-1)])
 assert.equal(m.snapshot().incidence,35)
 const j=16*n+16
 m.bed[j]=-.23;m.depth.fill(.23);m.east[j-1]=.04
 const mass=()=>m.bed.reduce((a,b)=>a+b)
 const before=mass()
 m.shore(0,0)
 assert.ok(m.bed[j]<-.23&&m.bed[j+1+n]>-.35)
 assert.ok(Math.abs(mass()-before)<1e-6)
})

test('La vive-eau conserve la période et le niveau sur la grille fine',()=>{
 const m=new Shore(17,new Float32Array(17*17))
 m.mode='spring';m.phase=Math.PI/2
 const {fine}=subdivide(m,33)
 assert.equal(fine.level,.54)
 for(let i=0;i<2700;i++)m.step()
 assert.ok(Math.abs(m.level+.54)<1e-6)
})

test('Projection du rivage · bilan du sable, racines et séparation des bassins',()=>{
 const forecast=vm.runInNewContext(fs.readFileSync(__dirname+'/../labs/estran-next/ages.js','utf8')+'\nyears',{self:{}})
 const n=21,m=new Shore(n,new Float32Array(n*n).fill(.92))
 m.roots=new Float32Array(n*n)
 for(let x=0;x<8;x++)m.bed[n*10+x]=-.45
 const shore=10*n+8
 m.bed[shore]=.28;m.bed[shore+4]=-.33
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const base=sum(m.bed)
 const open=forecast(structuredClone(m.seed()),50)
 m.roots[shore]=1
 const rooted=forecast(structuredClone(m.seed()),50)
 assert.ok(open[shore]<rooted[shore])
 assert.equal(open[shore+4],m.bed[shore+4])
 assert.ok(Math.abs(sum(open)-base)<1e-4)
})
function soilPatch(){
 class Beach extends Shore{}
 const ctx={Shore:Beach,URL,location:{href:'https://example.org/'},fetch:async()=>{throw Error('offline')}}
 vm.runInNewContext(fs.readFileSync(__dirname+'/../labs/estran-next/cycle.js','utf8'),ctx)
 const n=19,m=new Beach(n,new Float32Array(n*n)),i=9*n+9
 m.cellArea=Float32Array.from(m.bed,(_,j)=>j%2?.25:1)
 return {n,m,i,mass:a=>a.reduce((s,v,j)=>s+v*m.cellArea[j],0)}
}
test('Capillarité · conservation des pores et mur étanche',()=>{
 const {n,m,i,mass}=soilPatch()
 for(let j=0;j<n;j++)m.blocked[j*n+10]=1
 m.moisture[i]=1
 const start=mass(m.moisture)
 for(let t=0;t<45;t++)m.capillary()
 assert.ok(m.moisture[i-2]>0)
 assert.equal(m.moisture[i+2],0)
 assert.ok(m.moisture.every(x=>x>=0&&x<=1))
 assert.ok(Math.abs(start-mass(m.moisture))<1e-6)
 assert.equal(m.depth.some(Boolean),false)
})
test('Capillarité · les sols tassés et argileux ralentissent le transfert',()=>{
 const {m,i,n}=soilPatch()
 m.moisture[i]=1;m.compaction[i+1]=1;m.mud[i-n]=1;m.bed[i+n]=.5
 m.capillary()
 assert.ok(m.moisture[i+1]<m.moisture[i-1])
 assert.ok(m.moisture[i-n]<m.moisture[i-1])
 assert.equal(m.moisture[i+n],0)
})
test('Berge · seuls les grains saturés non protégés rejoignent le courant',()=>{
 const {m,i,mass}=soilPatch()
 m.bed[i]=.085;m.depth[i+1]=.055
 const start=mass(m.bed)
 m.east[i+1]=.03
 assert.equal(m.undercut(),false)
 m.moisture[i]=1;m.blocked[i+1]=1
 assert.equal(m.undercut(),false)
 m.blocked[i+1]=0;m.roots=new Float32Array(m.bed.length);m.roots[i]=1
 assert.equal(m.undercut(),false)
 m.roots[i]=0;m.east[i+1]=0
 assert.equal(m.undercut(),false)
 m.east[i+1]=.03
 assert.ok(m.undercut()&&m.bed[i+1]>0)
 assert.ok(Math.abs(start-mass(m.bed))<1e-7)
})
