import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/miso/gait.js',import.meta.url))
const {cycle,pawPosition,bend}=await import('data:text/javascript;base64,'+code.toString('base64'))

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
