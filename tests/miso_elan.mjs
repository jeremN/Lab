import assert from 'node:assert/strict'
import {gait,approach} from '../labs/miso/six/appuis.mjs'
import {launch,sample} from '../labs/miso/six/bond.mjs'
import {solve,bones,point} from '../labs/miso/six/squelette.mjs'
const M=new Float32Array(12*bones.length)
for(const fps of [20,30,60,120]){
 const g=gait(),dt=1/fps
 g.speed=250
 assert.equal(approach(g,dt,Math.PI,250),0)
 for(const distance of [60,130,300,550]){
  const j=launch(0,0,0,{x:distance,y:0},1,1)
  let peak=0
  do{
   g.jump=sample(j,dt)
   const z=solve(M,g,{sit:0,rest:0,walk:1,run:0},0,-.73,j.elapsed,dt)
   peak=Math.max(peak,z)
   assert.ok(M.every(Number.isFinite))
   if(j.elapsed>=j.prep+j.duration){
    for(const i of [11,15]){
     const [x,,h]=point(M,i,bones[i].p)
     assert.ok(Math.abs(g.jump.dx+x-(j.range+35))<1e-4)
     assert.equal(h,10)
    }
   }
   for(let k=0;k<M.length;k+=12)assert.ok(Math.abs(Math.hypot(M[k],M[k+4],M[k+8])-1)<1e-6)
  }while(!g.jump.done)
  assert.ok(peak>0)
 }
}
console.log('Miso · suspension et réception OK')
