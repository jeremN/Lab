const test=require('node:test')
const assert=require('node:assert/strict')
const Shore=require('../labs/estran/hydro.js')
const brush=require('../labs/estran-next/pinceau.js')
const sum=a=>a.reduce((s,v)=>s+v,0)
test('Bords fermés, inertie extérieure inchangée et mur étanche',()=>{
 const n=19,m=new Shore(n,new Float32Array(n*n)),p=9*n+7
 const flow={x0:4,x1:14,z0:4,z1:14}
 m.depth[p]=1
 for(let j=0;j<n;j++)m.blocked[j*n+9]=1
 m.depth[5]=.5;m.east[8*n+14]=.06;m.south[3*n+7]=-.03
 const saved=[m.east[8*n+14],m.south[3*n+7]]
 for(let i=0;i<120;i++)m.integrate(1,flow)
 assert.ok(Math.abs(sum(m.depth)-1.5)<1e-5)
 assert.equal(m.depth[5],.5)
 assert.deepEqual([m.east[8*n+14],m.south[3*n+7]],saved)
 assert.ok(m.depth[p]<.2)
 m.depth.forEach((v,i)=>{
  const x=i%n,z=Math.floor(i/n)
  assert.ok(v>=0)
  if(i!==5&&(x<4||x>=9||z<4||z>14))assert.equal(v,0)
 })
})
test('Même propagation locale avant que le front atteigne la limite',()=>{
 const n=51,models=[1,2].map(()=>new Shore(n,new Float32Array(n*n)))
 for(const m of models)m.depth[25*n+25]=1
 const a={x:0,z:0},gesture={local:brush.bounds(a,a,1,'dig',0,n,.1)}
 for(let i=0;i<12;i++)models[0].integrate(1)
 for(let i=0;i<24;i++)brush.advance(models[1],gesture,1/120)
 for(const field of ['east','south','depth'])assert.deepEqual(models[0][field],models[1][field])
})
test('La zone couvre les deux extrémités, le râteau et les marges',()=>{
 const {draw}=brush.bounds({x:-7.9,z:-4},{x:0,z:0},1,'rake',40,161,.1)
 assert.deepEqual(draw,{x0:0,x1:102,z0:40,z1:102})
})
