import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const a=runInNewContext(readFileSync(new URL('../labs/faubourgs/almanac.js',import.meta.url),'utf8')+'\nalmanac')
const host={kind:'Hôtel de ville',x:3,z:-2,stage:3,annex:2}
const village=()=>({day:5,coins:5,wood:0,food:0,joy:95})
test('Trois versements, un seul vote par semaine et aucune dépense si le beffroi manque',()=>{
 for(let season=0;season<4;season++){
  const v=village(),field={kind:'Cultures',soil:72}
  assert.ok(!a.open(v,{...host,annex:1},season))
  assert.ok(!a.open(v,{...host,stage:2},season))
  assert.ok(a.open(v,host,season))
  assert.equal(v.coins,3)
  for(let day=6;day<=11;day++){
   v.day=day
   assert.equal(Boolean(a.settle(v,[host,field])),day<=8)
   assert.ok(!a.open(v,host,season))
  }
  assert.equal(v.wood,season===3?6:0)
  assert.equal(v.food,season===2?9:0)
  assert.equal(v.coins,season===1?9:3)
  assert.equal(field.soil,season===0?100:72)
  assert.equal(v.joy,100)
  v.day=12
  assert.ok(a.open(v,host,season))
 }
})
test('Services des monuments, sauvegarde ancienne, retrait du monument et limites de restauration',()=>{
 for(const kind of ['Château','Monastère']){
  const o={...host,kind},v=village(),copy=village(),home={kind:'Maison',family:[70,70,94]}
  a.restore(copy,{})
  assert.equal(copy.fair,undefined)
  a.open(v,o,1)
  a.restore(copy,{fair:{...v.fair,season:8}})
  assert.equal(copy.fair,undefined)
  a.restore(copy,JSON.parse(JSON.stringify(v)))
  assert.ok(a.active(copy,o))
  copy.day++
  a.settle(copy,[o,home])
  assert.equal(home.family[2],kind==='Monastère'?100:94)
  assert.equal(copy.wood,kind==='Château'?1:0)
  copy.day++
  assert.match(a.settle(copy,[home]),/interrompue/)
  assert.equal(copy.coins,7)
 }
})
