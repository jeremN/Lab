import test from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../labs/sillage/sim.js'
import {systems} from '../labs/sillage/systems.js'
import {puncture,depressurize,report,unbalance,fragmentMotion} from '../labs/sillage/pressure.js'
const range=()=>duel(7,0,()=>{},'inertia','orque',null,'bastide')
const idle={x:0,y:0}
test('Rail · les deux flancs sont percés, cible fixe et réparable',()=>{
 const g=range()
 g.range.arm('rail')
 g.step({...idle,fire:true},1/120)
 for(let i=0;i<110;i++)g.step(idle,1/120)
 assert.equal(g.bot.cells.filter(Boolean).length,2)
 assert.equal(g.bot.vx,0)
 assert.equal(g.range.damage,2)
 g.range.reset()
 assert.equal(report(g.bot),'')
 g.range.shield=true
 for(let i=0;i<120;i++)g.step({...idle,fire:true},1/120)
 assert.ok(g.range.hits)
 assert.equal(report(g.bot),'')
})
test('Le feu consomme le compartiment, puis manque d’air',()=>{
 const p=range().player
 const h=puncture(p,{x:p.x+.7,y:p.y+.5,type:'plasma'})
 assert.match(report(p),/^Feu/)
 for(let i=0;i<600;i++)depressurize(p,1/120)
 assert.equal(h.fire,0)
 assert.ok(p.heat>0&&p.vy<0&&p.omega<0)
 for(let i=0;i<490;i++)systems(p,{...idle,power:2},1/120)
 assert.equal(report(p),'')
})
test('Un moteur coupé inverse le lacet selon le côté sans freiner la dérive',()=>{
 const a=range().player,b=range().player
 a.leak=1;b.leak=2
 unbalance(a,1,0,.1);unbalance(b,1,0,.1)
 assert.ok(a.omega<0&&b.omega===-a.omega)
 assert.equal(a.vy,-b.vy)
 const v=a.vy
 unbalance(a,0,0,.1)
 assert.equal(a.vy,v)
})
test('La vitesse d’une plaque suit la translation et la rotation du parent',()=>{
 const p={size:1,vx:4,vy:1,omega:2,rupture:true}
 const m=fragmentMotion(p,0,1,{vx:1,vy:0})
 assert.deepEqual(m,{vx:3.6,vy:6,spin:0})
})
