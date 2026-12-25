import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/miso/gait.js',import.meta.url))
const {cycle,pawPosition,bend,scapula,spine}=await import('data:text/javascript;base64,'+code.toString('base64'))

for(const sprint of [0,1]){
 for(const front of [true,false])for(const side of [-1,1]){
  let last,planted=0
  for(let i=0;i<=400;i++){
   const p=pawPosition(2*Math.PI*i/400,front,side,sprint)
   const knee=bend(0,-65,p.x,-8-p.lift,front)
   assert(knee.every(Number.isFinite))
   assert(p.lift>=0)
   if(last){
    assert(Math.abs(p.x-last.x)<1.1,'Discontinuité de la foulée')
    if(p.lift===0&&last.lift===0){
     assert(Math.abs(p.x-last.x-cycle/400)<1e-8,'Patte en appui qui glisse')
     planted++
    }
   }
   last=p
  }
  assert(planted>100)
 }
}
console.log('Appuis des quatre pattes vérifiés au pas et au galop')
for(const pace of [0,.5,1]){
 let last
 for(let i=0;i<=400;i++){
  const phase=2*Math.PI*i/400
  const fore=[-1,1].map(s=>pawPosition(phase,true,s,pace))
  const hind=[-1,1].map(s=>pawPosition(phase,false,s,pace))
  const gather=Math.max(-1,Math.min(1,(fore[0].x+fore[1].x-hind[0].x-hind[1].x)/68))
  const back=Array.from({length:11},(_,j)=>spine(j/10,phase,1,pace,gather,0))
  assert(Math.abs(back[0].up)+Math.abs(back[10].up)<1e-8)
  for(const [j,v] of back.entries()){
   assert(Math.abs(v.up)<11&&Math.abs(v.side)<=4&&Math.abs(v.along)<=7)
   if(last)assert(Math.abs(last[j].up-v.up)<.6)
  }
  if(pace===1&&Math.abs(gather)>.5)assert(back[5].up*gather>0)
  for(const foot of fore){
   const blade=scapula(foot,1,0)
   assert(blade.slide*foot.x<=0)
   assert(blade.rise>=-1.6&&blade.rise<5)
  }
  last=back
 }
}
console.log('Colonne continue et omoplates synchronisées aux trois allures')
