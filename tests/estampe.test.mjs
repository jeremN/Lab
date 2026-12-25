import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hit} from '../labs/estampe/traits.mjs'
test('Le tracé seul frappe, seule une boucle fermée capture le centre',()=>{
 const path=[[0,0],[4,0],[4,4],[0,4]].map(([x,z])=>({x,z}))
 const center={x:2,z:2}
 assert.ok(hit(path,{x:2,z:.3},.65))
 assert.ok(!hit(path,center,.65))
 path.push(path[0])
 assert.ok(hit(path,center,.65))
 assert.ok(hit(path.reverse(),center,.65))
 assert.ok(!hit(path,{x:-2,z:3},.65))
})
