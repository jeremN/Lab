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

import {drift} from '../labs/sillage/sim.js'
test('La dérive conserve la vitesse sans gravité ni poussée',()=>{
 const p={x:1,y:2,vx:4,vy:-2}
 drift(p,{x:0,y:0,r:1,mu:0},.5)
 assert.deepEqual(p,{x:3,y:1,vx:4,vy:-2})
})
test('Une orbite circulaire reste stable pendant une révolution',()=>{
 const m={x:0,y:0,r:2,mu:160},p={x:10,y:0,vx:0,vy:4}
 for(let i=0;i<1885;i++)drift(p,m,1/120)
 assert.ok(dist(p,{x:10,y:0})<.03)
})
test('Freinage actif et prévision de la dérive',()=>{
 const g=duel(6,1,()=>{},true),q={...g.player}
 drift(q,g.moon,1/120);g.step(idle,1/120)
 assert.ok(dist(q,g.player)<1e-8)
 const speed=()=>Math.hypot(g.player.vx,g.player.vy)
 const before=speed()
 for(let i=0;i<20;i++)g.step({...idle,brake:true},1/120)
 assert.ok(speed()<before)
})

import {ship,rock} from '../labs/sillage/render.js'
test('Les coques et leurs niveaux de détail ont des normales et des indices valides',()=>{
 for(const [heavy,kind] of [[true,'frigate'],...Object.keys(fleet).map(k=>[false,k])]){
  const game=ship([74,151,192],heavy,false,kind)
  const detail=ship([74,151,192],heavy,true,kind)
  assert.ok(detail.faces.length>game.faces.length)
  for(const {points,faces} of [game,detail]){
   assert.ok(points.every(Number.isFinite))
   assert.ok(faces.every(i=>i<points.length/10))
   for(let i=3;i<points.length;i+=10){
    const l=Math.hypot(points[i],points[i+1],points[i+2])
    assert.ok(l>.2&&l<1.001)
   }
  }
 }
})
test('Les fragments, astéroïdes et la lune ont des sommets et indices valides',()=>{
 for(const m of [rock(1),rock(3),rock(4),rock(4,true)]){
  assert.ok(m.points.every(Number.isFinite))
  assert.ok(m.faces.every(i=>i<m.points.length/10))
  assert.ok(m.faces.length%3===0)
 }
})
import {dragCommand,fleet} from '../labs/sillage/sim.js'
test('Le doigt corrige la dérive en assistance et conserve l’inertie en orbite',()=>{
 const grip={x:100,y:100,dx:0,dy:0},p={vx:1,vy:0}
 assert.ok(dragCommand(grip,p,100,100,10,false,false).x<0)
 assert.equal(dragCommand(grip,p,100,100,10,true,false).x,0)
})
test('Escorte réservée à l’amiral, une seule réparation par retour',()=>{
 for(const kind of Object.keys(fleet)){
  const g=duel(6,0,()=>{},false,kind)
  g.player.hp=3;g.bot.cd=100
  g.step({...idle,launch:true},tick)
  assert.equal(g.drones.length,kind==='flagship'?8:0)
  for(let i=0;i<720;i++)g.step({...idle,launch:true},tick)
  assert.equal(g.drones.length,0)
  assert.equal(g.player.hp,kind==='flagship'?4:3)
 }
})
test('Impact, fragmentation et disparition des éclats',()=>{
 const g=duel(1,0,()=>{})
 const rock=g.rocks[0]
 g.bot.cd=100
 for(let i=0;i<8&&g.rocks.includes(rock);i++){
  g.pulses.push({x:rock.x,y:rock.y,vx:8,vy:0,owner:g.player})
  g.step(idle,tick)
 }
 assert.ok(rock.vx>0&&!g.rocks.includes(rock))
 assert.ok(g.rocks.some(o=>o.fragment))
 for(let i=0;i<1800;i++)g.step(idle,tick)
 assert.ok(!g.rocks.some(o=>o.fragment))
})
import {thumbCommand} from '../labs/sillage/sim.js'
test('Pouce libre, zone neutre, vitesse progressive et inversion après un grand geste',()=>{
 const g={startX:10,startY:20}
 assert.deepEqual(thumbCommand(g,13,24),{x:0,y:0})
 const half=thumbCommand(g,32.5,20)
 assert.equal(half.x,.5)
 assert.equal(thumbCommand(g,210,20).x,1)
 assert.equal(g.startX,170)
 assert.ok(thumbCommand(g,160,20).x<0)
 const diagonal=thumbCommand(g,10,250)
 assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-8)
})
