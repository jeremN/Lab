const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const T=require('./three.min.js')
const {sin,cos,PI}=Math
const ctx=vm.createContext({T,sin,cos,PI,TAU:PI*2,clamp:T.MathUtils.clamp})
vm.runInContext(fs.readFileSync(require.resolve('./sable.js'),'utf8'),ctx)
function bounds(g){
 for(const attr of [g.attributes.position,g.attributes.normal])assert.ok(attr.array.every(Number.isFinite))
 g.computeBoundingBox()
 return g.boundingBox.getSize(new T.Vector3())
}
test('Les moules arrondis gardent les dimensions des marches, créneaux et murs',()=>{
 for(const profile of ['step','round','tooth','wall','rim']){
  const g=ctx.pressedBlock(profile),low=ctx.pressedBlock(profile,true)
  assert.ok(low.index.count<g.index.count)
  for(const geo of [g,low]){
   const size=bounds(geo)
   for(const axis of ['x','y','z']){
    if(profile==='wall'&&axis==='z'){
     // The slumped foot widens only between joints.
     assert.ok(geo===low ? size.z>1.16&&size.z<1.26 : size.z>1.30&&size.z<1.40)
     const p=geo.attributes.position
     for(let i=0;i<p.count;i++){
      if(Math.abs(p.getX(i))>.47)assert.ok(Math.abs(p.getZ(i))<.63)
      if(Math.abs(p.getZ(i))>.63)assert.ok(p.getY(i)<0)
     }
    }else assert.ok(size[axis]>=.92&&size[axis]<1.26,profile+' '+size[axis])
   }
   assert.ok(geo.attributes.normal.array.some(n=>n>.2&&n<.9))
  }
 }
})
test('Les tours rondes et polygonales conservent leur hauteur et leurs pentes',()=>{
 for(const n of [4,5,6,8,12,32])for(const coarse of [false,true]){
  const g=ctx.bucket(n,.79,coarse),size=bounds(g)
  assert.equal(size.y,1)
  assert.ok(size.x>1.72&&size.x<2.1)
  const {position:p,normal:v}=g.attributes
  for(let i=0;i<p.count;i++){
   if(Math.abs(p.getY(i))<.42)assert.ok(v.getX(i)*p.getX(i)+v.getZ(i)*p.getZ(i)>0)
  }
 }
})
