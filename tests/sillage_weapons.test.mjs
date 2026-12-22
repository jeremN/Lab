import test from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../labs/sillage/sim.js'
import {front} from '../labs/sillage/front.js'
import {career} from '../labs/sillage/career.js'
import {flightState} from '../labs/sillage/passage.js'
import {reactorHit,batteries} from '../labs/sillage/weapons.js'

const tick=1/120,idle={x:0,y:0}
function arena(){
 const g=duel(7,0,()=>{})
 g.rocks.length=0
 g.bot.cd=100
 return g
}
test('Les deux réacteurs ont des conduites indépendantes et une proue protégée',()=>{
 const p={...arena().player,a:0,x:0,y:0}
 const hit={x:-.95,y:p.span,vx:12,vy:0}
 reactorHit(p,{...hit,x:.9},5)
 assert.ok(!p.leak)
 reactorHit(p,hit,5)
 assert.equal(p.leak,2)
 reactorHit(p,{...hit,y:-p.span},4)
 assert.equal(p.leak,3)
 reactorHit(p,hit,3)
 assert.equal(p.hp,0)
 assert.ok(p.rupture)
})
test('Le bouclier arrête le rail et protège le moteur',()=>{
 const g=arena(),p=g.player
 p.a=0;p.shield=1
 g.pulses.push({x:p.x-1.3,y:p.y+p.span,vx:54,vy:0,type:'rail',owner:g.bot})
 g.step({...idle,angle:0},tick)
 assert.equal(p.hp,p.maxHp)
 assert.equal(g.pulses.length,0)
 assert.ok(!p.leak)
})
test('Un rail touche deux coques alignées une seule fois chacune',()=>{
 const g=arena(),f=front(g,0,()=>{})
 f.tick=()=>{}
 f.invaders.splice(2)
 f.invaders.forEach((q,i)=>Object.assign(q,{x:4*i,y:0,hp:5,maxHp:5,a:0}))
 g.pulses.push({x:-2,y:0,vx:54,vy:0,type:'rail',owner:g.player})
 for(let i=0;i<30;i++)g.step(idle,tick)
 assert.deepEqual(f.invaders.map(q=>q.hp),[3,4])
 assert.equal(g.pulses.length,0)
})
test('Le faisceau est intercepté par la roche',()=>{
 const g=duel(1,0,()=>{})
 g.weapon='beam';g.bot.cd=99
 g.rocks.splice(1)
 Object.assign(g.rocks[0],{x:0,y:0,hp:12})
 for(let i=0;i<102;i++)g.step({...idle,fire:true},tick)
 assert.ok(g.rocks[0].hp<12)
 assert.equal(g.bot.hp,5)
})
test('Le plasma chauffe la cible puis inflige un dégât différé',()=>{
 const g=arena()
 g.pulses.push({x:g.bot.x,y:g.bot.y,vx:10,vy:0,owner:g.player,type:'plasma'})
 g.step(idle,tick)
 assert.equal(g.bot.hp,4)
 for(let i=0;i<180;i++)g.step(idle,tick)
 assert.equal(g.bot.hp,3)
})
test('Chaque batterie est utilisable en escadre',()=>{
 for(const weapon of Object.keys(batteries)){
  const g=arena()
  g.weapon=weapon
  front(g,2,()=>{})
  for(let i=0;i<320;i++)g.step({...idle,fire:true},tick)
  assert.ok(Number.isFinite(g.player.heat+g.player.cd),weapon)
  assert.ok(g.pulses.every(b=>Number.isFinite(b.x+b.y)),weapon)
 }
})
test('La reprise filtre les coordonnées invalides et le carnet conserve les acquis',()=>{
 const p=arena().player
 assert.equal(flightState({...p,x:Infinity}),undefined)
 assert.equal(flightState({...p,vx:-7}).vx,-7)
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 const log=career(storage)
 log.unlock('campaign');log.unlock('campaign')
 log.survey(['moon','moon','well'])
 assert.equal(log.earned.size,1)
 log.survey(['moon','well','yard'])
 const g=arena(),f=front(g,0,()=>{})
 career(storage).outfit(g)
 assert.deepEqual([f.kits,f.reserve],[2,2])
})
test('La réparation colmate les conduites, le rail peut détruire un réacteur fragile',()=>{
 const g=arena(),f=front(g,0,()=>{}),p=g.player
 Object.assign(p,{a:0,leak:1,fault:'engine',hp:2})
 f.mend()
 for(let n=0;n<370;n++)f.tick(tick,()=>{})
 assert.equal(p.leak,0)
 const shot={type:'rail',x:p.x-.95,y:p.y+p.span,vx:32,vy:0}
 const fragile={...p,hp:1}
 reactorHit(fragile,shot,2)
 assert.equal(fragile.rupture,true)
 reactorHit(p,shot,5)
 assert.equal(p.leak,2)
 assert.ok(p.hp>0)
})

test('Champ de tir · toutes les armes, cible infinie, bouclier et remise à neuf',()=>{
 for(const weapon of Object.keys(batteries)){
   const g=duel(7,1,()=>{},'inertia','kite',null,'courier')
   const r=g.range
   r.arm(weapon)
   for(let i=0;i<2400;i++){
     g.step({...idle,fire:true},tick)
     assert.equal(g.bot.hp,g.bot.maxHp,weapon)
   }
   assert.ok(r.damage>g.bot.maxHp,weapon)
   assert.equal(g.player.hp,g.player.maxHp)
   r.reset()
   assert.equal(r.hits,0)
   assert.equal(g.pulses.length,0)
   r.shield=true
   for(let i=0;i<600;i++)g.step({...idle,fire:true},tick)
   assert.ok(r.hits>0,weapon)
   assert.equal(r.damage,0,weapon)
   g.step({x:0,y:1},tick)
   assert.ok(g.player.vy>0)
 }
})
test('La défense de la cible laisse passer une partie de la nuée',()=>{
 const g=duel(7,1,()=>{},'inertia','kite',null,'cruiser')
 g.range.arm('swarm')
 g.range.defense=true
 for(let i=0;i<240;i++)g.step({...idle,fire:i===0},tick)
 assert.ok(g.range.stops>0&&g.range.hits>0)
 assert.equal(g.range.stops+g.range.hits,6)
})

import {wreckSite} from '../labs/sillage/career.js'
test('Les épaves de combat nécessitent la victoire et ne se récupèrent qu’une fois',()=>{
 const plan={salvage:[],sector:'orbit'},earned=new Set()
 assert.equal(wreckSite(plan,earned),null)
 earned.add('duel')
 assert.equal(wreckSite(plan,earned).bounty,75)
 plan.salvage.push('orbit')
 assert.equal(wreckSite(plan,earned),null)
})
test('Le circuit bouclier colmate la fuite après quatre secondes au repos sans restaurer la coque',()=>{
 const g=arena(),p=g.player
 Object.assign(p,{leak:1,hp:3,fault:'engine'})
 for(let i=0;i<360;i++)g.step({...idle,power:2},tick)
 assert.equal(p.leak,1)
 g.step({...idle,fire:true},tick)
 assert.equal(p.service,0)
 for(let i=0;i<500;i++)g.step({...idle,power:2},tick)
 assert.equal(p.fault,null)
 assert.equal(p.leak,0)
 assert.equal(p.hp,3)
})

test('Mitrailleuse · cadence, traçantes, arrêt immédiat et coupure thermique',()=>{
 const shots=[]
 const g=duel(7,1,(type,p,b)=>{if(type==='pulse')shots.push(b)},'inertia','frigate',null,'cruiser')
 g.range.arm('gun')
 for(let i=0;i<120;i++)g.step({...idle,fire:true},tick)
 assert.equal(shots.length,15)
 assert.equal(shots.filter(s=>s.tracer).length,5)
 for(let i=0;i<60;i++)g.step(idle,tick)
 assert.equal(shots.length,15)
 assert.equal(g.range.hits,15)
 assert.equal(g.range.damage,1)
 for(let i=0;i<600&&!g.player.hot;i++)g.step({...idle,fire:true},tick)
 assert.ok(g.player.hot)
 const count=shots.length
 for(let i=0;i<30;i++)g.step({...idle,fire:true},tick)
 assert.equal(shots.length,count)
 for(let i=0;i<420;i++)g.step(idle,tick)
 g.step({...idle,fire:true},tick)
 assert.equal(shots.length,count+1)
})
test('Les deux tourelles couvrent la coque sans viser les missiles amis',()=>{
 const g=duel(7,1,()=>{},'inertia','kite',null,'cruiser')
 g.range.arm('swarm');g.range.incoming=true
 for(let i=0;i<320;i++)g.step({...idle,fire:i===0},tick)
 assert.equal(g.range.hits,6)
 assert.ok(g.pdc.stops>0&&g.range.through>0)
 assert.equal(g.pdc.stops+g.range.through,6)
 assert.equal(g.player.hp,g.player.maxHp)
 g.range.reset()
 assert.equal(g.pdc.stops+g.range.through,0)
})
