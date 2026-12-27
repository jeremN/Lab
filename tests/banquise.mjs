import assert from 'node:assert/strict'
import {create,advance,valid} from '../labs/flottaison/drift.js'
import {dispatchDiver,breakLine,floe} from '../labs/flottaison/banquise.js'
const g=create('sandbox')
assert.ok(dispatchDiver(g))
assert.ok(!dispatchDiver(g))
assert.ok(valid(JSON.parse(JSON.stringify(g))))
const knowledge=g.knowledge
for(let n=0;n<12&&g.recon;n++)advance(g)
assert.ok(!g.recon&&g.knowledge>=knowledge+2)
assert.ok(valid(g))
const ice={ice:1}
assert.notEqual(floe(g,ice),floe(g,ice,g.miles+1))
const p=g.docks[1]
p.damage=7
for(const e of g.links){e.broken=false;e.welded=true}
assert.ok(!breakLine(g,p,ice,3))
for(const e of g.links)e.welded=false
assert.ok(breakLine(g,p,ice,3))
