import test from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../labs/sillage/sim.js'
import {battery,defend} from '../labs/sillage/defense.js'

function volley(counter,shield=false){
 const events=[]
 const g=duel(7,1,t=>events.push(t),'inertia','mante',null,'bastide')
 g.range.arm('swarm')
 g.range.counter=counter
 g.range.shield=shield
 for(let i=0;i<500;i++)g.step({x:0,y:0,fire:i===0},1/120)
 return {g,events}
}
test('Six étages largués, deux leurres consommés et quatre impacts',()=>{
 const {g,events}=volley('flare')
 assert.equal(events.filter(x=>x==='booster').length,6)
 assert.equal(g.range.bank.fooled,2)
 assert.equal(g.range.bank.echoes.length,0)
 assert.equal(g.range.hits,4)
 assert.equal(g.pulses.length,0)
 g.range.reset()
 assert.equal(g.range.bank.fooled,0)
 assert.equal(g.range.bank.cool,0)
})
test('Le brouillage détourne une partie de la salve sans percer le champ',()=>{
 const baseline=volley('off').g.range
 const {g}=volley('jam',true)
 assert.equal(baseline.hits,6)
 assert.ok(g.range.hits>0&&g.range.hits<baseline.hits)
 assert.equal(g.range.damage,0)
 assert.equal(g.range.bank.jamming,false)
 assert.equal(g.pulses.length,0)
})
test('Une traçante déjà en vol peut intercepter une autre fusée',()=>{
 const ship={x:0,y:0,a:0,size:1,span:.5},bank=battery()
 bank.rounds.push({x:2,y:0,vx:69,vy:0,age:0})
 const dart={x:2.1,y:.1,vx:-10,vy:0,type:'swarm',target:ship}
 defend(bank,ship,[dart],1/120,()=>{})
 assert.equal(bank.stops,1)
 assert.equal(dart.dead,true)
})
test('Une rafale perforante ressort sans recompter la cible',()=>{
 const events=[]
 const g=duel(7,1,t=>events.push(t),'inertia','mante',null,'bastide')
 g.range.arm('gun')
 for(let i=0;i<240;i++)g.step({x:0,y:0,fire:i<120},1/120)
 assert.equal(g.range.hits,15)
 assert.equal(events.filter(t=>t==='exit').length,1)
 assert.equal(g.pulses.length,0)
})
