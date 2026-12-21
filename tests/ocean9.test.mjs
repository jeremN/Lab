import test from 'node:test'
import assert from 'node:assert/strict'
import {create,connected,valid} from '../labs/flottaison/drift.js'
import {castaways,tow} from '../labs/flottaison/secours.js'
import {climateMoves} from '../labs/emergence/currents.js'
test('La navette rejoint un quartier isolé puis le remorque',()=>{
 const g=create(),p=g.docks[2]
 g.links[1].broken=true
 g.sea.fuel=4
 for(let i=0;i<3;i++)castaways(g,[])
 assert.ok(g.society.shelters.includes(p.id))
 assert.ok(tow(g,p))
 assert.ok(connected(g).includes(p))
 assert.equal(g.sea.fuel,2)
 assert.equal(tow(g,p),false)
 assert.ok(valid(g))
})
test('Deux routes et une cité relais, sans duplication des migrants',()=>{
 const cities=[0,1,2].map(k=>({k,pop:9,grain:60,water:k?55:0,stress:3,depot:{housing:k===2?12:9}}))
 const g={cities,migrants:0,roads:[{a:0,b:1,level:1},{a:1,b:2,level:1}]}
 climateMoves(g,[[cities[1]],[cities[2]],[]],3)
 assert.deepEqual(cities.map(c=>c.pop),[7,9,11])
 assert.equal(g.migrants,2);assert.equal(g.transits,2)
})
test('Loi de remorquage · une seule intervention par relève',()=>{
 const g=create()
 for(const edge of g.links)edge.broken=true
 g.society.response=2;g.sea.fuel=6
 castaways(g,[]);castaways(g,[])
 assert.equal(connected(g).length,2)
 assert.equal(g.sea.fuel,4)
 assert.ok(valid(g))
})
