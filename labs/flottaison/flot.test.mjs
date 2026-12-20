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
