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
