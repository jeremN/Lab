import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {create,valid} from '../labs/flottaison/drift.js'
import {relief} from '../labs/flottaison/society.js'
const read=path=>readFileSync(new URL('../labs/'+path,import.meta.url),'utf8')
const {start,train,build,advance,order,stats}=runInNewContext(read('braise/war.js')+';({start,train,build,advance,order,stats})')
for(const attack of [false,true])test(attack?'Braise · assaut groupé':'Braise · base abandonnée',()=>{
 const s=start()
 if(attack){
  assert.equal(build(s,'mine',165,345),undefined)
  assert.ok(build(s,'mine',165,345))
  assert.equal(s.money[0],65)
 }
 while(!s.end&&s.time<180){
  if(attack){
   if(s.money[0]>=45){
    train(s,'tank',0)
    if(s.time>34)for(const u of s.units)if(!u.team&&stats[u.type].speed)order(u,550,185)
   }
   if(s.steam>=50&&s.time>16){s.steam-=50;s.boost=7}
  }
  advance(s,.05,()=>{})
  for(const u of s.units)if(u.type==='tank'&&Math.abs(u.x-320)<44)
   assert.ok([125,315].includes(u.y))
 }
 assert.equal(s.end,attack?'Victoire':'Défaite')
})
test('Flottaison · une seule visite par relève, même après reprise',()=>{
 const g=create()
 const r=g.sea.crew[0]
 r.thirst=6;g.sea.water=2
 assert.ok(relief(g,r.family))
 assert.equal(r.thirst,3)
 assert.equal(g.sea.water,1)
 assert.ok(valid(g))
 assert.equal(relief(JSON.parse(JSON.stringify(g)),r.family),false)
})
test('Budget de pixels · réduction et reprise progressive',()=>{
 const context={devicePixelRatio:2}
 const budget=runInNewContext(read('shared/canvas-budget.js')+';canvasBudget()',context)
 for(let i=0;i<50;i++)budget.sample(.04,()=>{})
 assert.equal(budget.ratio(),1.75)
 for(let i=0;i<500;i++)budget.sample(1/60,()=>{})
 assert.equal(budget.ratio(),2)
})
