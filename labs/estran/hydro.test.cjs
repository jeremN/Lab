const test=require('node:test')
const assert=require('node:assert/strict')
const Shore=require('./hydro.js')
const n=65,center=32*n+32
function fixture(){
 const bed=new Float32Array(n*n)
 for(let i=0;i<bed.length;i++)bed[i]=Math.min(.5,(21-Math.hypot(i%n-32,Math.floor(i/n)-32))*.08)
 const water=new Shore(n,bed)
 water.reset()
 water.erosion=false
 return water
}
function run(w,t){
 for(let i=1;i<=t*60;i++){
  w.step()
  if(i%6===0)w.shore()
 }
 assert.ok(w.depth.every(v=>Number.isFinite(v)&&v>=0))
}
function pond(w){
 for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)w.bed[center+x+n*y]=-.53
}
function canal(w,h){
 for(let x=5;x<27;x++)for(let y=-1;y<=1;y++)w.sculpt(center+x+n*y,h)
}
test('Bassin isolé et migration de la version 1.0',()=>{
 const w=fixture()
 pond(w)
 w.mode='high'
 run(w,12)
 assert.equal(w.depth[center],0)
 assert.equal(w.moisture[center],0)
 w.reset()
 assert.equal(w.depth[center],0)
})
test('Propagation depuis la mer, fermeture et recharge',()=>{
 const w=fixture()
 pond(w);canal(w,-.37)
 w.step()
 assert.equal(w.depth[center],0)
 run(w,12)
 assert.ok(w.depth[center]>.35)
 for(let z=-2;z<=2;z++){
  const i=center+9+n*z
  w.sculpt(i,.6)
 }
 const saved=w.snapshot()
 w.reset(saved)
 w.mode='low'
 run(w,15)
 assert.ok(w.depth[center]>.35)
})
test('Un seuil laisse passer la marée haute et retient une flaque au reflux',()=>{
 const w=fixture()
 pond(w);canal(w,.08)
 w.mode='low';run(w,9)
 assert.equal(w.depth[center],0)
 w.mode='high';run(w,30)
 assert.ok(w.depth[center]>.6)
 w.mode='low';run(w,20)
 assert.ok(w.depth[center]>.49&&w.depth[center]<.67)
})
test('Érosion facultative, transfert de sable et plateau sec préservé',()=>{
 const w=fixture(),before=w.bed.slice()
 run(w,15)
 assert.deepEqual(w.bed,before)
 w.erosion=true
 run(w,35)
 const sum=a=>a.reduce((x,y)=>x+y,0)
 assert.ok(Math.abs(sum(before)-sum(w.bed))<.002)
 assert.ok(w.bed.some((v,i)=>Math.abs(v-before[i])>.001))
 assert.equal(w.bed[center],.5)
})
function wall(angle=Math.PI/2,len=1.2){
 return {kind:'wall',x:1.2,z:0,angle,len,size:1}
}
test('Mur droit ou oblique, même après sauvegarde et retrait',()=>{
 for(const a of [Math.PI/2,Math.PI/4,-Math.PI/4]){
  const w=fixture()
  pond(w);canal(w,-.37)
  w.setWalls([wall(a)],.1)
  w.reset()
  w.mode='high'
  run(w,12)
  assert.equal(w.depth[center],0)
  assert.ok(w.depth[center+17]>.35)
  w.reset(w.snapshot())
  run(w,2)
  assert.equal(w.depth[center],0)
  w.setWalls([],.1)
  run(w,10)
  assert.ok(w.depth[center]>.35)
 }
})
test('Pose en eau vive, murs superposés et eau retenue au reflux',()=>{
 const w=fixture()
 pond(w);canal(w,-.37)
 w.mode='high';run(w,15)
 const amount=w.depth[center]
 w.setWalls([wall(),wall(Math.PI/3)],.1)
 w.setWalls([wall()],.1)
 w.mode='low';run(w,15)
 assert.ok(w.depth[center]>amount-.05)
 assert.equal(w.depth[center+12],0)
})
test('L’eau contourne un mur trop court et traverse une arche',()=>{
 for(const item of [wall(Math.PI/2,.12),{...wall(),kind:'gate'}]){
  const w=fixture()
  pond(w);canal(w,-.37)
  w.setWalls([item],.1)
  run(w,12)
  assert.ok(w.depth[center]>.32)
 }
})
test('Pluie progressive dans un bassin isolé, sable humide et rétention après éclaircie',()=>{
 const w=fixture()
 pond(w)
 w.mode='hold'
 for(let i=0;i<100;i++)w.shore(.5)
 assert.ok(Math.abs(w.depth[center]-.09)<.001)
 assert.equal(w.depth[center+8],0)
 assert.ok(w.moisture[center+8]>0)
 run(w,3)
 assert.ok(Math.abs(w.depth[center]-.09)<.001)
 for(let i=0;i<700;i++)w.shore(1)
 assert.ok(Math.abs(w.depth[center]-1.03)<.001)
})
test('Le mur retient la pluie, une brèche rétablit le drainage',()=>{
 const w=fixture()
 pond(w);canal(w,-.53)
 w.setWalls([{kind:'wall',angle:Math.PI/2,x:1,z:0,size:1,len:1.6}],.1)
 for(let i=0;i<60;i++){w.step();if(i%6===0)w.shore(1)}
 assert.ok(w.depth[center]>.01)
 assert.equal(w.depth[center+10],0)
 w.setWalls([],.1)
 w.shore(1)
 assert.ok(w.spill[center]<0)
 w.sculpt(center+1,-.8)
 assert.equal(w.spill,null)
})
test('Sable meuble facultatif, volume conservé et meilleure tenue humide',()=>{
 const w=fixture()
 w.bed[center]=.64
 const volume=()=>w.bed.reduce((a,b)=>a+b,0)
 const before=volume()
 w.shore()
 assert.ok(w.bed[center]>.639)
 w.loose=true
 w.moisture[center]=1
 w.shore()
 assert.ok(w.bed[center]>.639)
 w.moisture[center]=0
 w.shore()
 assert.ok(w.bed[center]<.639)
 assert.ok(Math.abs(before-volume())<1e-6)
 const state=w.snapshot()
 w.reset(state)
 assert.ok(w.loose)
 w.reset()
 assert.equal(w.loose,false)
})
test('Plateau plein rectangulaire sec, entrée par un bord creusé et retour au carré',()=>{
 const bed=new Float32Array(n*n).fill(.5)
 const w=new Shore(n,bed)
 w.setBounds(16)
 w.reset();run(w,1)
 assert.ok(w.depth.every(v=>v===0))
 for(let i=0;i<=16;i++)w.sculpt(center-i*n,-.4)
 run(w,3)
 assert.ok(w.depth[center]>.1)
 assert.ok(w.depth.slice(0,16*n).every(x=>x===0))
 w.setBounds(0)
 w.reset()
 assert.equal(w.depth[center],0)
 assert.ok(w.blocked.every(x=>!x))
})
