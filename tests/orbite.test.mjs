import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {planet} from '../labs/emergence/planet.js'
import {harvest,study,observatory,transmit} from '../labs/emergence/science.js'

test('Une expérience coûte quatre sacs et exige des gains répétés',()=>{
 const w={turn:0,globe:{}}
 observatory(w.globe)
 const c={pop:30,grain:6,water:60,soil:100,skill:0,name:'A'}
 const initial=harvest(c,5)
 for(w.turn=1;w.turn<=4;w.turn++)study(w,c,5)
 assert.equal(c.grain,2)
 assert.deepEqual(c.known,[1])
 assert.ok(harvest(c,5)>initial)
 const b={name:'B'}
 transmit(w,c,b);transmit(w,c,b)
 assert.deepEqual(b.known,[1])
 assert.equal(w.globe.orbit.news.length,2)
 c.grain=10
 for(;w.turn<=8;w.turn++)study(w,c,18)
 assert.equal(c.last.success,false)
 assert.deepEqual(c.known,[1])
 assert.equal(c.retry[2],20)
})
test('Partie 3.4, passage du satellite, événement, reprise et historiques bornés',()=>{
 const w=initialize(create(247)),g=planet(w)
 assert.equal(g.orbit,undefined)
 for(let i=0;i<5;i++)advance(w)
 assert.equal(g.orbit.event,3)
 assert.ok(g.orbit.passes>0)
 const copy=JSON.parse(JSON.stringify(w))
 for(let i=0;i<35;i++){advance(w);advance(copy)}
 assert.equal(g.orbit.event,null)
 assert.equal(g.orbit.history.length,32)
 assert.ok(g.orbit.news.length<=8)
 assert.ok(g.cities.some(c=>c.source))
 assert.deepEqual(g,copy.globe)
})
