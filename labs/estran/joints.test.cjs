const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const Shore=require('./hydro.js')
function editor(){
 const context=vm.createContext({
  objects:[],tool:'wall',size:1,magnetOn:true,
  cos:Math.cos,sin:Math.sin,hypot:Math.hypot,
  clamp:(n,a,b)=>Math.max(a,Math.min(n,b)),height:()=>.2
 })
 context.$=()=>({checked:context.magnetOn})
 for(const file of ['./workshop.js','./strokes.js'])
  vm.runInContext(fs.readFileSync(require.resolve(file),'utf8'),context)
 return context
}
const p=(x,z)=>({x,z})
test('Les deux extrémités se raccordent en T et le bassin retient son eau',()=>{
 const e=editor()
 for(const z of [-1,1])e.objects.push(e.segment('wall',p(-2,z),p(2,z)))
 for(const x of [-1,1]){
  const [a,b]=e.joinEnds(p(x,-.61),p(x,.63))
  assert.equal(a.z,-1)
  assert.equal(b.z,1)
  e.objects.push(e.segment('wall',a,b))
 }
 const n=65,w=new Shore(n,new Float32Array(n*n))
 w.mode='fixed'
 w.setWalls(e.objects,.1)
 w.depth[32*n+32]=1
 for(let i=0;i<150;i++)w.step(true)
 assert.ok(w.depth.every((d,i)=>!d||(Math.abs(i%n-32)<10&&Math.abs(Math.floor(i/n)-32)<10)))
 assert.ok(Math.abs(w.depth.reduce((a,b)=>a+b,0)-1)<1e-5)
})
test('Raccord oblique, mur parallèle, petite ouverture et aimant désactivé',()=>{
 const e=editor()
 e.objects.push(e.segment('wall',p(-2,0),p(2,0)))
 assert.equal(e.joinEnds(p(2.39,0),p(4,0))[0].x,2)
 assert.equal(e.joinEnds(p(-2,.28),p(2,.28))[1].z,.28)
 assert.equal(e.joinEnds(p(0,.43),p(0,2))[0].z,.43)
 e.tool='curve'
 assert.equal(e.joinEnds(p(.12,.33),p(1,2))[0].z,0)
 e.magnetOn=false
 assert.equal(e.joinEnds(p(.12,.33),p(1,2))[0].z,.33)
})
test('Le tracé libre projette ses extrémités sur une digue inclinée',()=>{
 const e=editor()
 e.objects.push(e.segment('wall',p(-2,-2),p(2,2)))
 const line=e.joinStroke([p(-1,-.7),p(-1,1),p(0,1.6)],p(1,1.3))
 for(const q of [line[0],line.at(-1)])assert.ok(Math.abs(q.x-q.z)<1e-6)
})
