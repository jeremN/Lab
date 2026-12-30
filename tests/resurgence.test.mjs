import {level,trace,rotate} from '../labs/resurgence/eau.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
for(let id=0;id<12;id++)test('Vallée '+(id+1),()=>{
 const g=level(id)
 assert.equal(trace(g).won,false)
 const goal=trace({...g,board:g.solution})
 assert.ok(goal.won)
 for(const i of goal.path){
  for(let n=0;n<3&&g.board[i]!==g.solution[i];n++)g.board[i]=rotate(g.board[i])
 }
 assert.ok(trace(g).won)
})
