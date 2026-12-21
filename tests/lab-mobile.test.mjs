import test from 'node:test'
import assert from 'node:assert/strict'
import {create,pier,valid} from '../labs/flottaison/drift.js'
import {runoff} from '../labs/flottaison/secours.js'
import {plan} from '../labs/emergence/fabric.js'
import {shipment} from '../labs/emergence/freight.js'

test('Une porte fermée isole le ponton, une pompe le vide',()=>{
 const g=create('sandbox'),p=pier(g,1)
 g.storm.closed=true;p.defense=3;p.wash=6
 runoff(g,[])
 assert.equal(p.wash,5)
 assert.ok(g.docks.every(q=>q===p||!q.wash))
 p.defense=5
 runoff(g,[])
 assert.equal(p.wash,0)
 assert.ok(valid(g))
})
test('Le ruissellement traverse une liaison ouverte',()=>{
 const g=create('sandbox'),p=pier(g,1)
 p.wash=9
 runoff(g,[])
 assert.ok(p.wash<8)
 assert.ok(g.links.some(e=>[e.a,e.b].includes(p.id)))
})
test('L’emplacement choisi reste stable en grandissant',()=>{
 const c={pop:30,k:120,grain:100}
 const key=plan(c).blocks[2].key
 c.sites={0:key};c.projects=[0,1];c.pop=60
 const blocks=plan(c).blocks
 assert.equal(blocks.find(q=>q.publicWork===0).key,key)
 assert.equal(blocks.filter(q=>q.publicWork!=null).length,2)
})
test('Le rail contourne la crête et conserve ses extrémités',()=>{
 const h=new Float32Array(4608).fill(.1)
 h[101]=1
 const {points}=shipment([97,105,12,'acier'],h,{level:3})
 assert.equal(points.length,33)
 assert.notEqual(points[16].lat,points[0].lat)
 assert.equal(points[32].lat,points[0].lat)
})
