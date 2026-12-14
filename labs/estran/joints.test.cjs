const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const Shore=require('./hydro.js')
function editor(){
 const context=vm.createContext({
  objects:[],tool:'wall',size:1,magnetOn:true,
  PI:Math.PI,cos:Math.cos,sin:Math.sin,hypot:Math.hypot,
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
test('Une voie traversante ouvre la digue et son retrait la referme',()=>{
 const e=editor(),n=65,w=new Shore(n,new Float32Array(n*n))
 const wall=e.segment('wall',p(-3.2,0),p(3.2,0))
 const path=e.segment('road',p(0,-2),p(0,2))
 const centre=32*n+32
 for(const extra of [[],[e.segment('road',p(0,-2),p(0,.1))],[e.segment('paving',p(-1,0),p(1,0))],[path,{kind:'tower',size:1,x:0,z:0}]]){
  w.setWalls([wall,...extra],.1)
  assert.equal(w.blocked[centre],1)
 }
 w.mode='fixed'
 w.setWalls([wall,path,{...path,kind:'paving'}],.1)
 assert.equal(w.passages.get(wall).length,1)
 assert.equal(w.blocked[centre],0)
 assert.equal(w.blocked[centre+6],1)
 w.depth[centre-n*4]=1
 for(let i=0;i<50;i++)w.step(true)
 assert.ok(w.depth[centre+n*4]>0)
 w.setWalls([wall],.1)
 assert.equal(w.blocked[centre],1)
 assert.equal(w.depth[centre],0)
})
test('Les créneaux laissent la place aux tours et au parapet continu du T',()=>{
 const e=editor()
 vm.runInContext(fs.readFileSync(require.resolve('./remparts.js'),'utf8'),e)
 const wall=e.segment('wall',p(-2,0),p(2,0))
 const cross=e.segment('wall',p(0,0),p(0,2))
 const tower={kind:'tower',size:1,x:-2,z:0}
 const trim=e.joints([cross,wall,tower])
 assert.equal(trim.get(wall).length,1)
 assert.ok(trim.get(wall)[0][0]<-2&&trim.get(wall)[0][1]>-2)
 assert.equal(trim.get(cross).length,1)
 assert.ok(trim.get(cross)[0][1]>-1)
 assert.equal(e.joints([wall]).size,0)
})
test('La marche haute rejoint une digue, puis s’en détache après rotation',()=>{
 const e=editor()
 vm.runInContext(fs.readFileSync(require.resolve('./remparts.js'),'utf8'),e)
 const wall=e.segment('wall',p(-2,0),p(2,0))
 const stairs={kind:'stairs',x:0,z:1,size:1,angle:0}
 const flight=e.segment('flight',p(0,2),p(0,.3))
 for(const o of [stairs,flight]){
  const trim=e.joints([wall,o])
  assert.equal(trim.links.get(o).q,wall)
  assert.ok(Math.abs(trim.arrivals.get(wall)[0][0])<1e-6)
  assert.equal(e.joints([o]).links.size,0)
 }
 assert.equal(e.joints([wall,{...stairs,angle:Math.PI}]).links.size,0)
 const tower={kind:'tower',size:1,x:0,z:-.4,angle:0}
 assert.equal(e.joints([tower,stairs]).links.size,1)
 assert.equal(e.joints([{...tower,roof:'spire'},stairs]).links.size,0)
})
test('Angles arrondis, croix et portions communes',()=>{
 const e=editor()
 vm.runInContext(fs.readFileSync(require.resolve('./remparts.js'),'utf8'),e)
 const main=e.segment('wall',p(-2,0),p(2,0))
 const second=e.segment('wall',p(0,0),p(3,0))
 const corner=e.segment('wall',p(2,0),p(2,2))
 const cross=e.segment('wall',p(0,-1),p(0,1))
 assert.equal(e.joints([main,corner]).corners.size,1)
 assert.equal(e.joints([main,cross]).get(cross).length,1)
 assert.equal(e.joints([main,second]).get(second).length,1)
})
