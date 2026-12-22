import test from 'node:test'
import assert from 'node:assert/strict'
import {start,spawn,step,train,visible,strike,route} from '../labs/braise/vallee.mjs'
import {price} from '../labs/braise/doctrines.mjs'

function trial(team){
 const s=start(0,team)
 s.units=s.units.filter(u=>u.type==='hq')
 s.next=1000
 spawn(s,'lab',team,team?58:5,20)
 s.charge[team]=100
 return s
}
function run(s,seconds,hit){
 for(let i=0;i<Math.round(seconds*20);i++)step(s,.05,hit)
}
test('La Libellule marque, puis le brouillard revient cinq secondes après son départ',()=>{
 const s=trial(0)
 const target=spawn(s,'factory',1,34,27)
 const scout=spawn(s,'scout',0,30,27)
 assert.equal(route(s,scout,{x:32,y:22}).length,1)
 step(s,.05)
 assert.ok(target.markedUntil>s.time)
 scout.x=4
 assert.equal(visible(s,target),true)
 run(s,5.1)
 assert.equal(visible(s,target),false)
})
test('Le rayon de la Ligue peut détruire une usine marquée en un tir',()=>{
 for(const marked of [false,true]){
  const s=trial(0)
  const target=spawn(s,'factory',1,35,27)
  if(marked)spawn(s,'scout',0,30,27)
  assert.equal(strike(s,0,target.x,target.y),undefined)
  run(s,1.1)
  assert.equal(s.units.includes(target),!marked)
 }
})
test('Le train s’arrête en panne et conserve les obus restants dans la sauvegarde',()=>{
 const s=trial(1)
 assert.equal(strike(s,1,25,34),undefined)
 assert.equal(s.charge[1],0)
 run(s,1)
 assert.ok(s.rail.y>22&&s.rail.y<34)
 run(s,2.1)
 const n=s.rail.index
 assert.ok(n>0&&n<6)
 const load=spawn(s,'lab',1,58,18)
 spawn(s,'factory',1,57,15)
 assert.ok(load.hp)
 run(s,1.5)
 assert.equal(s.rail.index,n)
 assert.ok(s.rail.offline)
 const saved=JSON.parse(JSON.stringify(s))
 spawn(saved,'power',1,58,25)
 const impacts=[]
 run(saved,6,(p,r)=>{if(r===2.45)impacts.push(p)})
 assert.equal(impacts.length,6-n)
 assert.equal(saved.rail.target,undefined)
 assert.equal(saved.rail.index,6)
 assert.equal(saved.shots.length,0)
})
test('Les avantages de production ne changent pas les files déjà payées',()=>{
 const s=start()
 assert.equal(train(s,'scout',0),undefined)
 assert.ok(train(s,'scout',1))
 assert.ok(price('walker',82,1)<82)
 assert.equal(train(s,'walker',1),undefined)
 assert.equal(s.money[1],360-price('walker',82,1))
 const a=spawn(s,'zeppelin',0,7,17),b=spawn(s,'zeppelin',1,57,17)
 assert.equal(b.hp,Math.round(a.hp*1.2))
})
