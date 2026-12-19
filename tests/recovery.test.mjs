import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize,ready,mobilize} from '../labs/emergence/recovery.js'
test('Les réparations changent la desserte et consomment du bois',()=>{
 const a=initialize(create()),b=structuredClone(a)
 mobilize(b.towns[0],2)
 advance(a);advance(b)
 assert.ok(a.towns[0].grid.health[0]>b.towns[0].grid.health[0])
 assert.ok(b.towns[0].grid.health[2]>a.towns[0].grid.health[2])
 assert.ok(a.wood<12)
 assert.ok(new Set(a.cells.map(c=>c.rain)).size>10)
})
test('Les résultats, y compris les échecs, survivent à la reprise',()=>{
 const w=initialize(create())
 for(let i=0;i<25;i++)advance(w)
 const v=JSON.parse(JSON.stringify(w))
 assert.ok(ready(v))
 assert.ok(v.towns.some(t=>t.grid.tests.some(r=>r.valid)))
 assert.ok(v.towns.some(t=>t.grid.tests.some(r=>!r.valid)))
 for(let i=0;i<30;i++){advance(v);advance(w)}
 assert.deepEqual(JSON.parse(JSON.stringify(w)),JSON.parse(JSON.stringify(v)))
})
test('La 3.0 reste indépendante, sans réseaux',()=>{
 const w=create();advance(w)
 assert.equal(w.towns[0].grid,undefined)
})
import {commission,freight,runoff} from '../labs/emergence/recovery.js'
test('Les grands travaux mobilisent les ruines, la filtration réduit la contamination',()=>{
 const w=initialize(create()),v=w.towns[0]
 assert.ok(commission(v,0))
 assert.ok(!commission(v,2))
 for(let i=0;i<4;i++)advance(w)
 assert.deepEqual(v.grid.built,[0])
 assert.equal(v.grid.spares,5)
 assert.ok(v.grid.pollution<=15)
 const q=w.towns[1]
 q.grid.remaining=1
 assert.ok(freight(v,q,64)<=1)
})
test('La pollution descend la pente sans traverser deux cases en une saison',()=>{
 const w={turn:3,origin:0,cells:[3,2,1].map(h=>({h,wet:1,dirt:h===3?1:0}))}
 runoff(w,3)
 assert.ok(w.cells[1].dirt>0)
 assert.equal(w.cells[2].dirt,0)
})
import {planet,circulate} from '../labs/emergence/planet.js'
test('Climat planétaire · la circulation conserve la plage de valeurs et dépend du bassin',()=>{
 const w=initialize(create(321))
 const g=planet(w)
 assert.equal(g.rain.length,4608)
 const other=structuredClone(w)
 other.globe.site=g.site+1
 const a=circulate(w),b=circulate(other)
 assert.notEqual(a,b)
 assert.ok(g.vapor.every(v=>Number.isFinite(v)&&v>=0&&v<=100))
 assert.ok(g.rain.every(v=>v>=0&&v<=100))
 assert.ok(new Set(g.rain).size>30)
})
import {globalSeason} from '../labs/emergence/planet.js'
test('Peuples · agriculture, migrations et échanges persistent après reprise',()=>{
 const w=initialize(create())
 for(let i=0;i<32;i++)advance(w)
 const g=w.globe
 assert.ok(g.cities.length>20&&g.traded>0&&g.migrants>0)
 const resumed=JSON.parse(JSON.stringify(w))
 for(let i=0;i<8;i++){advance(resumed);advance(w)}
 assert.deepEqual(resumed.globe,w.globe)
})
test('Fret du Val · transfert limité par la route et activé sur demande',()=>{
 const w=initialize(create())
 advance(w)
 const g=w.globe,v=w.towns[0]
 g.site=g.cities[0].k
 for(const c of g.cities)c.grain=300
 v.food=w.food=0;v.grid.remaining=2
 globalSeason(w)
 assert.equal(v.food,0)
 g.exchange=true
 globalSeason(w)
 assert.equal(v.food,2)
 assert.equal(w.food,2)
 assert.equal(v.grid.remaining,0)
})
