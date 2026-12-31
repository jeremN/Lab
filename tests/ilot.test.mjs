import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,frontier,fits,progress} from '../labs/ilot/rules.mjs'
test('Une seule sortie au pont, impossible de la recouvrir',()=>{
 const cells=frontier(initial)
 const river=cells.filter(c=>fits(c,0,0))
 assert.equal(river.length,1)
 assert.equal(river[0].q,1)
 for(const i of [3,4,5,7])assert.equal(fits(river[0],i,0),false)
 assert.equal(fits(river[0],0,1),false)
})
test('Double coude, port et trois villages',()=>{
 const b=initial.slice()
 for(const t of [[1,0,1,1],[1,1,0,1],[1,2,1,2],[0,3,2,5],[-1,2,3,0],[2,0,3,0],[0,2,3,0]]){
   const c=frontier(b).find(c=>c.q===t[0]&&c.r===t[1])
   assert.ok(fits(c,t[2],t[3]))
   b.push(t)
 }
 assert.match(progress(b),/achevée/)
 assert.ok(frontier(b).every(c=>!c.edges.some(e=>e[1])))
})
