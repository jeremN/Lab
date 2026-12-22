import test from 'node:test'
import assert from 'node:assert/strict'
import {create,valid,pier} from '../labs/flottaison/drift.js'
import {riskReport,strike} from '../labs/flottaison/tempests.js'
import {driftContact} from '../labs/shared/drift-contact.js'

test('un débris touche la première coque sur sa route, même entre deux images',()=>{
 const a={x:0,z:0},b={x:2,z:0},c={x:1,z:0},d={x:.4,z:.45}
 const hit=driftContact(a,1,0,3,[a,b,d,c],.44)
 assert.equal(hit.target,c)
 assert.equal(hit.travel,.56)
 assert.equal(driftContact(a,-1,0,3,[a,b,d,c],.44).target,null)
})
test('la prévision conserve la ville et anticipe le report de charge',()=>{
 const g=create('sandbox')
 pier(g,2).damage=3
 const before=structuredClone(g)
 const r=riskReport(g,18,0)
 assert.deepEqual(g,before)
 assert.equal(r.cascades,1)
 assert.deepEqual(r.lines.map(l=>l.round).sort(),[0,1])
 assert.deepEqual(r.debris.map(q=>q.target),[3,1,0])
 strike(g,18,0,3,true)
 assert.deepEqual(g.storm.wave.debris,r.debris)
 assert.ok(g.links.every(e=>e.broken))
 for(const q of r.risk)assert.equal(pier(g,q.id).damage,Math.min(10,pier(before,q.id).damage+q.loss))
 assert.ok(valid(g))
})
test('l’orientation inverse les impacts et le renfort absorbe le choc',()=>{
 const g=create('sandbox')
 pier(g,2).damage=3
 const contact=b=>riskReport(g,18,b).debris.find(q=>q.id===1)
 assert.equal(contact(4).target,2)
 assert.equal(contact(0).damage,1)
 pier(g,3).reinforced=true
 assert.equal(contact(0).damage,0)
})
test('essai réversible, compatibilité 11.1 et validation des trajectoires',()=>{
 const g=create('sandbox'),before=structuredClone(g)
 strike(g,28,0)
 assert.deepEqual(g.docks,before.docks)
 assert.deepEqual(g.links,before.links)
 assert.ok(valid(JSON.parse(JSON.stringify(g))))
 g.storm.wave.debris[0].travel=Infinity
 assert.ok(!valid(g))
 delete g.storm.wave.debris
 assert.ok(valid(g))
})
