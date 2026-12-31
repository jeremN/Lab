import test from 'node:test'
import assert from 'node:assert/strict'
import {garden,act,grow,recover,wait} from '../labs/florilege/garden.mjs'
test('Première récolte et carnet persistants',()=>{
 const g=garden()
 act(g,0,1,1)
 assert.deepEqual(g.found,[0])
 assert.equal(g.plots[0].crop,-1)
 assert.deepEqual(recover(JSON.stringify(g)),g)
 assert.throws(()=>recover('{"plots":[]}'))
})
test('Deux arrosages espacés, sans cumul pendant la pousse',()=>{
 const g=garden()
 act(g,5,1,1)
 act(g,5,3,2)
 act(g,5,3,900)
 assert.equal(grow(g,wait+1),false)
 assert.ok(grow(g,wait+2))
 assert.equal(g.plots[5].stage,1)
 act(g,5,3,wait+3)
 grow(g,wait*2+3)
 assert.equal(g.plots[5].stage,2)
})
test('Croisement, pousse hors ligne et apparition du compagnon',()=>{
 const g=garden()
 for(const tool of [0,4,3])act(g,2,tool,100)
 const restored=recover(JSON.stringify(g))
 grow(restored,wait*3)
 assert.equal(restored.plots[2].crop,3)
 act(restored,2,0,wait*3)
 assert.deepEqual(restored.found,[3])
})
test('Les extrémités de deux lignes ne sont pas voisines',()=>{
 const g=garden()
 for(const p of g.plots)p.crop=-1
 g.plots[3].crop=0
 for(const tool of [1,4,3])act(g,4,tool,1)
 assert.equal(g.plots[4].crop,1)
})
