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
import {roads} from '../labs/ilot/rules.mjs'
test('La rotation du pont change le passage et les chemins sans issue disparaissent',()=>{
 const b=[[0,0,0,0],[0,1,7,0],[0,-1,3,0]]
 assert.deepEqual(roads(b).map(n=>n.links.length),[2,1,1])
 b[0][3]=1
 assert.deepEqual(roads(b).map(n=>n.links.length),[0,0,0])
 b[0][2]=4
 assert.deepEqual(roads(b).map(n=>n.links.length),[2,1,1])
 b.pop()
 assert.equal(roads(b)[0].links.length,0)
})
test('Marché puis beffroi, évolution réversible et indépendante du sens du hameau',()=>{
 const b=[[0,0,3,5],[1,0,7,3],[0,1,3,1],[-1,0,2,3]]
 assert.equal(roads(b)[0].level,2)
 b.pop()
 assert.equal(roads(b)[0].level,1)
 b.pop()
 assert.equal(roads(b)[0].level,0)
})
