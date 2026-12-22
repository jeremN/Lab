import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const g=runInNewContext(readFileSync(new URL('../labs/faubourgs/guild.js',import.meta.url),'utf8')+'\nguild')
const family=()=>({kind:'Maison',family:[75,70,80],x:0,z:0})
test('Les cinq métiers coûtent deux écus et exigent quatre jours effectifs',()=>{
 for(const work of Object.keys(g.crafts)){
  const o=family(),v={wood:0,coins:2,food:0}
  assert.ok(g.enroll(o,v,work))
  assert.equal(v.coins,0)
  assert.ok(!g.enroll(o,{coins:4},work))
  for(let i=1;i<=5;i++){
   assert.equal(g.practice(o,work,v,1,{}),i>=4)
   assert.equal(o.lesson.progress,Math.min(i,4))
  }
  assert.equal(v.wood,work==='Bois'?2:0)
  assert.equal(v.food,['Pêche','Culture'].includes(work)?2:0)
  assert.equal(v.coins,work==='Commerce'?2:0)
 }
})
test('Pas de pratique en hiver aux champs, en convalescence ou sans accès',()=>{
 const o=family(),v={coins:4,hazards:true}
 g.enroll(o,v,'Culture')
 const site={kind:'Blé',x:1,z:0}
 assert.equal(g.workplace(o,'Culture',[site],()=>null),undefined)
 assert.equal(g.workplace(o,'Culture',[site],()=>true),site)
 g.practice(o,'Culture',v,3,site)
 g.practice(o,'Bois',v,0,site)
 g.practice(o,'Culture',v,0,null)
 o.ill=1
 g.practice(o,'Culture',v,0,site)
 o.ill=0;o.family[1]=24
 g.practice(o,'Culture',v,0,site)
 assert.equal(o.lesson.progress,0)
 o.family[1]=25
 g.practice(o,'Culture',v,0,site)
 assert.equal(o.lesson.progress,1)
})
test('Les données absentes ou hors limites sont ignorées',()=>{
 const o=family()
 for(const data of [null,{}, {work:'Transport',progress:5},{work:'Bois',progress:-1},{work:'toString',progress:2}]){
  g.restore(o,data)
  assert.equal(o.lesson,undefined)
 }
 g.restore(o,{work:'Transport',progress:3})
 assert.equal(o.lesson.progress,3)
})
