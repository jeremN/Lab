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
