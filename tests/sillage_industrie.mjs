import assert from 'node:assert/strict'
import {init,bodies,step} from '../labs/sillage/rts/orbites.mjs'
import {equip,freight,upgrade,industry} from '../labs/sillage/rts/industrie.mjs'
import {build} from '../labs/sillage/rts/logistique.mjs'
const g=init(true),q=g.ships[0],world=bodies(0,true)
const {force,dry}=q
equip(q,{drive:1,armor:1})
assert.equal(q.force,force*1.26)
equip(q,{drive:1,armor:1})
assert.equal(q.dry,dry*1.16)
equip(q,{})
assert.equal(q.force,force)
assert.equal(q.dry,dry)
assert.ok(upgrade(g,0))
assert.ok(!upgrade(g,0))
assert.ok(!upgrade(g,1))
assert.ok(!freight(g,1))
g.front.posts[1].owner=0
assert.ok(freight(g,1))
// Isolate freight from hostile fire.
g.front.next=[0,1e6,1e6]
for(const q of g.ships)if(q.team)q.hp=0
const atlas=g.ships[2]
for(let i=0;i<2200&&atlas.order.target!==-7;i++)step(g)
assert.equal(atlas.order.target,-7)
for(let i=0;i<2200&&atlas.order.target===-7;i++)step(g)
assert.equal(atlas.order.target,-6)
assert.match(g.yard.news,/Livraison/)
for(let i=0;i<3500&&atlas.order.target===-6;i++)step(g)
assert.equal(atlas.order.target,-7)
g.front.posts[1].contested=true
industry(g,world,1)
assert.equal(atlas.order.mode,'dock')
g.yard.fast=true
assert.ok(build(g,'corvette'))
assert.equal(Math.round(g.yard.build.remaining),126)
console.log('Équipement, station, aller-retour Atlas et blocus OK')
