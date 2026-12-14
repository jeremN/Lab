const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const {sin,cos,hypot,abs,min,max}=Math
const ctx=vm.createContext({sin,cos,hypot,abs,min,max,low:false,smoke:[],base:null,
 T:{Vector3:class{constructor(x,y,z){Object.assign(this,{x,y,z})}applyMatrix4(){return this}}}})
for(const file of ['./architecture.js','./noues.js'])
 vm.runInContext(fs.readFileSync(require.resolve(file),'utf8'),ctx)
function pair(angle=Math.PI/2){
 const a={kind:'Maison',x:0,z:0,floor:0,w:6,d:3,h:2.4,c:1,s:0,a:0,order:0,chimney:0}
 const b={...a,z:1,w:5,d:2.65,c:cos(angle),s:sin(angle),a:angle,order:1}
 a.near=[b];b.near=[a]
 return [a,b]
}
test('Une seule noue par intersection, alignée sur les deux pans',()=>{
 for(const a of [Math.PI/2,1.22,-.86]){
  const [o,q]=pair(a)
  let count=0
  ctx.valleys(o,(x,y,z,len)=>{
   const [u,v]=ctx.relativeTo(q,x,z)
   assert.ok(abs(ctx.roofY(o,x,z)-ctx.roofY(q,u,v))<.12)
   assert.ok(len>0&&Number.isFinite(y))
   count++
  })
  assert.ok(count>5)
  ctx.valleys(q,()=>assert.fail('raccord en double'))
 }
})
test('Pas de noue sur les toits coplanaires ou disjoints',()=>{
 const [o,q]=pair(0)
 q.d=o.d;q.z=0
 ctx.valleys(o,()=>assert.fail())
 q.x=12
 ctx.valleys(o,()=>assert.fail())
})
test('Une cheminée masquée retrouve sa position après séparation',()=>{
 const [o,q]=pair()
 q.h+=.6
 const moved=ctx.stackSite(o)
 assert.ok(moved&&Math.abs(moved.u)>1)
 assert.equal(o.chimney,0)
 o.near=[]
 assert.equal(ctx.stackSite(o).u,0)
})
