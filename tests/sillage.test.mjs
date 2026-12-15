import test from 'node:test'
import assert from 'node:assert/strict'
import {duel,dist} from '../labs/sillage/sim.js'
const tick=1/120
const idle={x:0,y:0}
test('A dash returns a pulse and spends charge',()=>{
 const events=[]
 const g=duel(6,0,e=>events.push(e))
 g.pulses.push({x:g.player.x+1.4,y:g.player.y,vx:-18,vy:0,owner:g.bot})
 g.step({...idle,dash:true},tick)
 assert.ok(events.includes('parry'))
 assert.equal(g.player.hp,5)
 assert.equal(g.player.charge,0)
 assert.equal(g.pulses[0].owner,g.player)
})
test('Arena obstacles intercept pulses',()=>{
 const g=duel(7,1,()=>{})
 g.pulses.push({x:-14,y:-5,vx:1,vy:0,owner:g.bot})
 g.step(idle,tick)
 assert.equal(g.pulses.length,0)
})
test('A duel can end and stops updating',()=>{
 const g=duel(17,1,()=>{})
 for(let i=0;i<3600;i++)g.step({...idle,fire:true},tick)
 assert.equal(Math.min(g.player.hp,g.bot.hp),0)
 const end=g.time
 g.step(idle,tick)
 assert.equal(end,g.time)
 assert.ok(dist(g.player,g.bot)>2)
})
