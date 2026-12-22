import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/clairiere-next/foyer.js',import.meta.url),'utf8')
const {roomPlan,roomMove}=new Function('const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));'+code.split('function buildRoom')[0]+';return {roomPlan,roomMove}')()
test('Le visiteur ne franchit pas le foyer, les meubles ou les murs à faible cadence',()=>{
 const o={w:4,d:3.7,h:2.55}
 const plan=roomPlan(o,1,0)
 const [x,z]=roomMove(plan,0,1.4,0,-12)
 assert.ok(z>-.97&&z<-.85)
 assert.equal(x,0)
 const [right]=roomMove(plan,0,0,10,0)
 const [left]=roomMove(plan,0,0,-10,0)
 assert.ok(right<=1.06&&right>.95)
 assert.ok(left>=-1.29&&left<-1.17)
 const pos=roomMove(plan,right,0,.4,1.2)
 assert.ok(pos[1]>1&&pos[0]>right)
 assert.ok(roomMove(plan,...pos,0,8)[1]<1.65)
})
test('Le seuil est accessible pour les petites maisons et les façades inversées',()=>{
 for(const w of [1.5,2.4,7,13])for(const sign of [-1,1]){
  const o={w,d:1.9,h:1.6},plan=roomPlan(o,sign,w/2)
  assert.ok(plan.door*sign>0)
  assert.ok(Math.abs(plan.door)<plan.w/2-.2)
  assert.equal(o.h,1.6)
  assert.ok(plan.h>=2.28)
 }
})
