import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance,construct,grid,ending,population,outlook,canBuild,focusLight,budget} from '../labs/veille/vigil.mjs'
test('Une coupure isole un secteur, un relais le reconnecte',()=>{
 const s=fresh()
 s.wards[0].on=s.wards[2].on=false
 assert.equal(grid(s)[1],false)
 assert.ok(construct(s,1,'lamp',9,-5))
 assert.equal(grid(s)[1],true)
 assert.equal(construct(s,1,'lamp',9,-5),false)
 assert.equal(s.wood,6)
})
test('Campagne de 30 nuits et prolongation sans fin',()=>{
 for(const endless of [false,true]){
  const s=fresh(33,endless)
  s.law=2
  for(let i=0;i<35;i++){
   for(const [j,w] of s.wards.entries()){
    w.job=j%2?2:1
    if(!w.sites.length)construct(s,j,'wall',10*Math.sin(j*Math.PI/3),-10*Math.cos(j*Math.PI/3))
   }
   if(!endless&&i===30)break
   assert.equal(advance(s),true,'nuit '+s.day)
   assert.ok(population(s)<=36)
  }
  assert.equal(ending(s),endless?'':'L’aube est revenue')
 }
})
test('Une extinction prolongée entraîne la défaite',()=>{
 const s=fresh()
 for(const w of s.wards)w.on=false
 while(!ending(s)&&s.day<10)advance(s)
 assert.equal(ending(s),'La dernière flamme s’éteint')
})

test('Prévision · une éclipse et un retour de mission sans modifier la sauvegarde',()=>{
 const s=fresh(35);s.day=10;s.scouts=1
 assert.ok(construct(s,0,'lamp',0,-10))
 const before=structuredClone(s),next=outlook(s)
 assert.deepEqual(s,before)
 assert.equal(next.wards[0].sites.length,0)
 assert.equal(next.outposts,1)
 advance(s)
 assert.deepEqual(s,next)
 s.oil=0;s.wards.forEach(w=>{w.on=true;w.job=0})
 assert.equal(outlook(s),null)
})

test('Les repères de chantier ne dépensent rien et disparaissent après la pose',()=>{
 const s=fresh(),before=structuredClone(s)
 assert.equal(canBuild(s,0,'wall',0,-11),true)
 assert.equal(canBuild(s,0,'wall',0,-7),false)
 assert.deepEqual(s,before)
 assert.ok(construct(s,0,'wall',0,-11))
 assert.equal(canBuild(s,0,'wall',0,-11),false)
 assert.equal(canBuild(s,0,'lamp',1,-11),false)
 assert.equal(s.wood,4)
})

test('Faisceau · une seule cible, révocable et protégée malgré l’éclipse',()=>{
 const s=fresh()
 s.day=10;s.oil=20
 assert.ok(construct(s,0,'lamp',0,-10))
 const initial=budget(s).oil
 assert.ok(focusLight(s,0))
 assert.equal(budget(s).oil,initial-2)
 assert.ok(focusLight(s,0))
 assert.equal(budget(s).oil,initial)
 assert.ok(focusLight(s,0))
 const next=outlook(s)
 assert.equal(next.wards[0].sites.length,1)
 assert.equal(next.wards[0].rot,0)
 assert.equal(next.beam,undefined)
 assert.equal(s.beam,0)
 advance(s)
 assert.deepEqual(s,next)
})

import {restoreTower,wave,upgrade,direct,risks} from '../labs/veille/vigil.mjs'

test('2.5 → 3.0 · reprise sans dépense et réglages invalides',()=>{
 const s=fresh(71)
 focusLight(s,0)
 const legacy=structuredClone(s)
 for(const key of ['tower','aim','split','sweep','heat','lock'])delete legacy[key]
 assert.deepEqual(restoreTower(legacy),s)
 assert.deepEqual(restoreTower({...s,tower:8,heat:99,aim:-1}),s)
})

test('La chaleur se rabat sur le niveau finançable et la prévision reste exacte',()=>{
 const s=fresh();s.day=5;s.heat=3;s.oil=3
 const i=risks(s)[0]
 assert.equal(budget(s).heat,0)
 assert.ok(wave(s)[i].hit)
 s.oil=15
 assert.equal(budget(s).heat,3)
 assert.equal(wave(s)[i].guard,'lumière')
 const next=outlook(s)
 assert.ok(advance(s));assert.deepEqual(next,s)
})

test('Distribution, verrouillage pendant deux nuits et modes du phare',()=>{
 const s=fresh()
 s.oil=40;s.wood=30
 assert.equal(upgrade(s),false)
 s.day=3
 assert.ok(upgrade(s));assert.equal(s.wood,26)
 direct(s,2)
 assert.deepEqual(wave(s).map(f=>f.reach),[11,11,13,11,11,13])
 s.split=false
 assert.equal(wave(s)[2].reach,15)
 s.day=8;assert.ok(upgrade(s))
 assert.ok(direct(s,1))
 assert.deepEqual(wave(s).map(f=>f.reach),[13,16,13,11,11,11])
 advance(s);assert.equal(direct(s,3),false)
 advance(s);assert.ok(direct(s,3))
 s.day=15;assert.ok(upgrade(s))
 assert.equal(upgrade(s),false)
 assert.ok(wave(s).every(f=>f.reach===14))
 s.sweep=false;assert.equal(wave(s)[3].reach,18)
 assert.equal(wave(s)[0].reach,11)
})

test('Les cinq niveaux sont accessibles sur une campagne sans modifier les ressources',()=>{
 const s=fresh(42)
 for(let i=0;i<30;i++){
  s.wards.forEach((w,j)=>w.job=j<4?1:2)
  upgrade(s)
  s.heat=s.day%5===0?3:1
  assert.ok(advance(s),'nuit '+s.day)
 }
 assert.equal(s.tower,5)
 assert.equal(ending(s),'L’aube est revenue')
})

import {sunrise} from '../labs/veille/vigil.mjs'
test('Cathédrale · conserver les réglages du phare et financer deux charges',()=>{
 const s=fresh(71)
 Object.assign(s,{tower:4,day:21,wood:12,oil:40,heat:2,sweep:false,aim:3})
 assert.equal(upgrade(s),false)
 s.day=22;s.wood=11
 assert.equal(upgrade(s),false)
 s.wood=12
 assert.ok(upgrade(s))
 assert.deepEqual([s.tower,s.wood,s.sun,s.sweep,s.aim],[5,0,1,false,3])
 assert.equal(sunrise(s),false)
 advance(s)
 assert.equal(s.sun,2)
 s.day=25;s.heat=1
 assert.ok(wave(s).some(f=>f.hit))
 assert.ok(sunrise(s))
 assert.ok(wave(s).every(f=>!f.hit&&!f.cold))
 assert.ok(sunrise(s));assert.equal(s.sun,2)
 sunrise(s)
 const loaded=restoreTower(JSON.parse(JSON.stringify(s)))
 const next=outlook(loaded)
 assert.ok(advance(s));assert.deepEqual(next,s)
 assert.equal(s.sun,0);assert.equal(s.dawn,false)
})
test('Pas de recharge pendant une éclipse ou si la chaleur réellement financée est insuffisante',()=>{
 const s=fresh(32)
 Object.assign(s,{tower:5,day:25,sun:0,heat:3,oil:40})
 advance(s)
 assert.equal(s.sun,0)
 s.wards.forEach(w=>{w.on=false})
 s.oil=0
 s.wards[0].on=true;s.wards[0].job=0
 s.wards[3].on=true;s.wards[3].job=0
 assert.ok(budget(s).heat<2)
 assert.ok(advance(s))
 assert.equal(s.sun,0)
 assert.equal(restoreTower({...s,sun:7,dawn:true}).dawn,false)
})
