import {test} from 'node:test'
import assert from 'node:assert/strict'
import {operation,start,route,step,spawn} from '../labs/braise/vallee.mjs'
import {terrainFor,legacy,unlocked,evaluate} from '../labs/braise/front.mjs'
test('La campagne 3.5 reprend sans réinitialiser le compteur',()=>{
 const s=start(4,1,12,[],true)
 s.score=7;s.time=65;s.next=70
 legacy(s)
 assert.deepEqual(s.won,[0,1,2,3])
 step(s,.05)
 assert.equal(s.score,7)
 assert.ok(s.dispatched)
})
test('Les deux branches sont nécessaires avant chaque nouveau front',()=>{
 assert.ok(unlocked([0],1)&&unlocked([0],2))
 assert.ok(!unlocked([0,2],3))
 assert.ok(unlocked([0,2,1],3))
 assert.ok(!unlocked([9],11))
})
test('Douze terrains accessibles et victoires pour les deux camps',()=>{
 for(const team of [0,1]){
  const won=[]
  terrainFor.forEach((id,op)=>{
   assert.ok(unlocked(won,op))
   const s=Object.assign(start(id,team,12+op*37,[],true),{op,won,stars:[]})
   const own=s.units.filter(u=>u.team===team)
   for(const tank of own.filter(u=>u.type==='tank')){
    for(const v of [...s.wells,...s.towns,...s.units.filter(u=>u.type==='hq')])assert.ok(route(s,tank,v).length)
   }
   for(const t of s.towns)t.owner=team
   if(op===1)s.score=8
   if(op===4)s.score=12
   if(op===5||op===11)s.end='Victoire'
   if(op===7)s.money[team]=900
   for(const type of ['air','air','air','gun','radar','radar','lab','twin','twin','twin','twin'])spawn(s,type,team,8,22)
   s.time=op===2?180:60
   evaluate(s,60,true)
   assert.equal(s.end,'Victoire',String(op))
   evaluate(s,60,true)
   assert.deepEqual(s.stars,[op])
   assert.equal(won.length,op+1)
  })
 }
})
test('Le raid ne revient pas après rechargement',()=>{
 let s=start(1,0,12,[],true)
 s.time=39.99;s.next=55
 step(s,.05)
 s=JSON.parse(JSON.stringify(s));step(s,.05)
 assert.equal(s.units.filter(u=>u.type==='tank'&&u.team).length,4)
})
test('Reconstruction et repli, puis réparation au QG',()=>{
 const s=start()
 s.units=s.units.filter(u=>!(u.team&&u.type==='factory'))
 const tank=s.units.find(u=>u.team&&u.type==='tank')
 tank.hp=5;s.next=0
 step(s,.05)
 assert.ok(s.units.some(u=>u.team&&u.type==='factory'&&u.build))
 assert.ok(tank.retreat)
 tank.x=56;tank.y=22;s.next=0;s.money[1]=500
 step(s,.05)
 assert.ok(!tank.retreat&&tank.hp>5)
})
test('La chute du premier QG ne termine pas la finale',()=>{
 for(const team of [0,1]){
  const s=operation(11,team,{won:[],stars:[0,1]})
  assert.equal(s.money[team],390)
  const [a,b]=s.units.filter(u=>u.type==='hq'&&u.team!==team)
  const tank=s.units.find(u=>u.type==='tank'&&u.team===team)
  assert.ok(route(s,tank,b).length)
  a.hp=0;step(s,.05)
  assert.equal(s.end,'')
  b.hp=0;step(s,.05)
  assert.equal(s.end,'Victoire')
 }
})
