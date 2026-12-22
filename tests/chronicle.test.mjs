import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance,budget,wave,outlook,restoreTower} from '../labs/veille/vigil.mjs'
import {entries,choose,plan,launch,epilogue} from '../labs/veille/chronicle.mjs'
const reload=s=>restoreTower(JSON.parse(JSON.stringify(s)))
test('Un choix par chapitre, coûts et effets conservés',()=>{
 assert.equal(new Set(entries).size,30)
 for(let chapter=0;chapter<6;chapter++)for(const opt of [0,1]){
  const s=fresh()
  Object.assign(s,{day:1+5*chapter,oil:25,wood:20})
  assert.ok(choose(s,opt))
  const copy=reload(s)
  assert.ok(!choose(copy,1-opt))
  assert.deepEqual(copy,s)
  const next=outlook(s)
  assert.ok(advance(copy))
  assert.deepEqual(next,copy)
 }
 const s=fresh();s.oil=1
 assert.equal(choose(s,0),false)
 assert.ok(choose(s,1))
 assert.equal(s.wood,12)
 assert.equal(choose(fresh(1,true),0),false)
})
test('Le Silence décale le retour, le col débloque la carte du ciel',()=>{
 let s=fresh(71);s.oil=40;s.heat=2
 assert.equal(launch(s,3),false)
 const p=plan(s,2)
 assert.equal(p.arrival,5)
 assert.ok(launch(s,2))
 assert.equal(launch(s,1),false)
 for(let i=1;i<=p.arrival;i++){
  s=reload(s)
  const next=outlook(s)
  assert.ok(advance(s));assert.deepEqual(next,s)
  assert.equal(!!s.pass,i===p.arrival)
 }
 assert.ok(launch(s,3))
 while(s.scouts)assert.ok(advance(s))
 assert.ok(s.sky)
 assert.equal(launch(s,3),false)
 s.day=30
 assert.equal(launch(s,0),false)
})
test('Ancienne expédition et avantages durables',()=>{
 const s=fresh();s.scouts=1;s.day=8
 const before=s.wood
 assert.ok(advance(s))
 assert.equal(s.wood,before+5);assert.equal(s.outposts,1)
 s.day=16
 const oil=budget(s).oil
 assert.ok(choose(s,0));assert.equal(budget(s).oil,oil+1)
 s.day=22
 const reach=wave(s)[0].reach
 assert.ok(choose(s,1));assert.equal(wave(s)[0].reach,reach+1)
})
test('Six épilogues déterministes avec priorité à la survie',()=>{
 const s=fresh();assert.equal(epilogue(s),null)
 s.day=31
 const endings=new Set()
 function capture(){endings.add(epilogue(reload(s))[0])}
 capture();s.votes={4:0};capture()
 s.tower=5;s.lastDawn=30;capture()
 s.sky=true;s.votes[5]=0;capture()
 s.wards.forEach(w=>w.n=2);capture()
 s.fear=100;capture()
 assert.equal(endings.size,6)
})
