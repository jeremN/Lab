import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance,intervene,adopt,proven,N,W} from '../labs/emergence/basin.js'
test('Val · trois biomes reproductibles, rivière continue et village hors du lit',()=>{
 for(let climate=0;climate<3;climate++)for(const seed of [0,247,8866,999999]){
  const w=create(seed,climate)
  assert.deepEqual(w,create(seed,climate))
  assert.equal(w.cells.length,N)
  assert.ok(w.cells.every(a=>!a.river||(!a.land&&a.flow)))
  for(let y=1;y<w.river.length;y++)assert.ok(w.cells[y*W+w.river[y-1]].river)
 }
})
test('Val · ouverture, débit, fermeture et canal isolé',()=>{
 const w=create(),reference=create(),i=w.river[0]+1
 if(w.cells[i+1].tree)assert.equal(intervene(w,i+1,'cut'),'')
 const wood=w.wood
 assert.equal(intervene(w,i,'canal'),'')
 assert.equal(intervene(w,i+1,'canal'),'')
 assert.equal(w.wood,wood-4)
 advance(w);advance(reference)
 assert.ok(w.flow<reference.flow&&w.cells[i+1].flow>0)
 assert.equal(intervene(w,i,'close'),'')
 advance(w)
 assert.equal(w.cells[i+1].flow,0)
})
test('Val · les pratiques se transmettent après validation et modifient le débit',()=>{
 const w=create();w.study=1
 advance(w);advance(w);adopt(w)
 assert.deepEqual(w.practice,[])
 advance(w);advance(w)
 assert.ok(proven(w.trials[1]));adopt(w);adopt(w)
 assert.deepEqual(w.practice,[1])
 const irrigated=create(247,0,[0]),normal=create()
 advance(irrigated);advance(normal)
 assert.ok(irrigated.flow<normal.flow)
})
test('Val · mille générations, extinctions, registres bornés et reprise fidèle',()=>{
 for(let c=0;c<3;c++){
  const w=create(247,c)
  let fire=false,flood=false,dry=false
  for(let n=0;n<1010;n++){
   advance(w)
   fire||=w.cells.some(a=>a.fire)
   flood||=w.cells.some(a=>a.flood)
   dry||=w.weather==='Sécheresse'
   assert.ok(w.people>=0&&w.food>=0&&w.wood>=0)
  }
  if(!c)assert.ok(fire&&flood&&dry)
  assert.equal(w.history.length,1001)
  assert.ok(w.events.length<=160&&w.lines.length<=600&&w.lines.length>3)
  const alive=new Set(w.cells.flatMap(a=>a.id))
  w.lines.forEach((v,i)=>{
   assert.ok(v.parent<i)
   assert.equal(!v.end,alive.has(i))
   if(v.end)assert.ok(v.cause)
  })
  const copy=JSON.parse(JSON.stringify(w))
  advance(copy);advance(w)
  assert.deepEqual(copy,w)
 }
})
