import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance,outlook,risks,wave,budget,construct,restoreTower} from '../labs/veille/vigil.mjs'
import {night} from '../labs/veille/nights.mjs'
function setup(day){
 const s=fresh(71);s.day=day;s.oil=40
 return [s,risks(s)[0]]
}
test('Un cycle complet en cinq nuits, prévisions reproductibles après reprise',()=>{
 for(const seed of [0,1,71,999]){
  for(let day=1;day<=60;day+=5){
   const types=new Set()
   for(let d=day;d<day+5;d++){
    const s=fresh(seed,true);s.day=d;s.oil=40
    types.add(night(s))
    const copy=restoreTower(JSON.parse(JSON.stringify(s)))
    const next=outlook(s)
    assert.ok(advance(copy))
    assert.deepEqual(next,copy)
   }
   assert.equal(types.size,5)
  }
 }
})
test('Les Veilleurs distinguent repos, travail et épuisement',()=>{
 const [s,i]=setup(1)
 s.wards[i].job=2
 assert.equal(wave(s)[i].power,12)
 s.wards[i].fatigue=3
 assert.equal(wave(s)[i].power,10)
 s.wards[i].fatigue=0;s.wards[i].job=0
 assert.equal(wave(s)[i].power,10)
})
test('Un relais actif dissipe la brume avant le choc',()=>{
 const [s,i]=setup(2)
 assert.ok(wave(s)[i].hit)
 assert.ok(construct(s,i,'lamp',10*Math.sin(i*Math.PI/3),-10*Math.cos(i*Math.PI/3)))
 assert.equal(wave(s)[i].guard,'lumière')
 assert.equal(outlook(s).wards[i].sites.length,1)
})
test('La Marée ne se propage que d’une rue, un bastion la bloque',()=>{
 const [s,i]=setup(3),j=(i+1)%6
 s.heat=0
 const next=outlook(s)
 assert.equal(next.wards[i].rot,2)
 assert.equal(next.wards[j].rot,1)
 assert.equal(next.wards[(j+1)%6].rot,0)
 assert.ok(construct(s,j,'wall',10*Math.sin(j*Math.PI/3),-10*Math.cos(j*Math.PI/3)))
 assert.equal(outlook(s).wards[j].rot,0)
})
test('Le Silence retarde les éclaireurs, puis l’éclipse coupe la production centrale',()=>{
 const [s]=setup(4)
 s.scouts=1
 const oil=budget(s).oil
 advance(s)
 assert.equal(s.scouts,1)
 assert.equal(s.fear,8)
 assert.equal(budget(s).oil,oil-2)
 assert.ok(wave(s).every(f=>f.cold))
 advance(s)
 assert.equal(s.scouts,0)
})
