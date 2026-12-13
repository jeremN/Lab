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
