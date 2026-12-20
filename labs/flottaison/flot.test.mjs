import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,count,move,brace,margin,voyage} from './flot.js'
test('La charge se déplace, le stock total reste identique',()=>{
 const g=initial(),before=margin(g,0)
 assert.ok(move(g,0,1,0))
 assert.equal(count(g,0),2)
 assert.ok(margin(g,0)>before)
 assert.equal(move(g,0,1,1),false)
})
test('Une surcharge finit la partie et bloque les transferts',()=>{
 const g=initial()
 voyage(g,2,1);voyage(g,2,1)
 assert.match(g.lost,/Tribord/)
 assert.equal(move(g,2,1,1),false)
})
test('Une répartition viable permet de passer le grain',()=>{
 const g=initial()
 assert.ok(brace(g,0))
 for(let i=0;i<10;i++){
  const k=i===9?0:i%3
  voyage(g,i===9?2:[0,2,1][k],k)
  if(i===1||i===4)assert.ok(brace(g,i===1?2:1))
 }
 assert.equal(g.lost,'')
 assert.equal(g.turn,10)
})
import {install,amount} from './flot.js'
import {level,attitude} from './sea.js'
test('Les modules nécessitent un renfort et un seul emplacement',()=>{
 const g=initial()
 assert.equal(install(g,0,'crane'),false)
 brace(g,0)
 const before=margin(g,0)
 assert.ok(install(g,0,'float'))
 assert.equal(margin(g,0),before+2)
 assert.equal(install(g,0,'crane'),false)
})
test('Les livraisons supplémentaires de la grue restent locales',()=>{
 const g=initial()
 brace(g,0);install(g,0,'crane')
 assert.deepEqual([0,1,2].map(k=>amount(g,0,k)),[3,2,3])
 assert.equal(amount(g,1,0),2)
})
test('La cantine prend en charge le troisième repas',()=>{
 const g=initial()
 brace(g,0);install(g,0,'kitchen')
 for(let j=0;j<3;j++)voyage(g,j,0)
 assert.equal(count(g,2),2)
 assert.equal(g.lost,'')
})
test('Les quatre points de flottaison suivent la houle',()=>{
 assert.ok(attitude(0,0,0,0,1).every(v=>v===0))
 for(let t=0;t<20;t+=.1){
  const [y,tilt,roll]=attitude(0,0,t,2,1)
  assert.ok(Math.abs(y)<.6&&Math.abs(tilt)<.6&&Math.abs(roll)<.6)
  assert.equal(level(1,2,t,2),2*level(1,2,t,1))
 }
})
test('Le métal supplémentaire exige une redistribution avant le grain',()=>{
 const g=initial()
 brace(g,0);install(g,0,'float')
 for(const [pier,item] of [[0,0],[2,1],[1,2],[0,0],[2,1],[1,2],[0,0],[2,1]]){
  voyage(g,pier,item)
  if(g.turn===2){brace(g,2);install(g,2,'crane')}
  if(g.turn===5){brace(g,1);install(g,1,'kitchen')}
 }
 assert.ok(margin(g,2)<0)
 const unsafe=structuredClone(g)
 voyage(unsafe,1,2)
 assert.match(unsafe.lost,/Tribord/)
 assert.ok(move(g,2,0,1))
 voyage(g,1,2);voyage(g,1,0)
 assert.equal(g.lost,'')
 assert.equal(g.turn,10)
})
