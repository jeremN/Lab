import {test} from 'node:test'
import assert from 'node:assert/strict'
import {init} from '../labs/sillage/rts/orbites.mjs'
import {galaxy,advance,progress,send,convoy,treaty} from '../labs/sillage/rts/galaxie.mjs'
test('Le convoi croise une seule fois les unités en contre-sens',()=>{
 const a=galaxy(),g=a.worlds[0]=init(true)
 send(a,0,1,[0])
 const f=a.flights[0]
 f.left=Math.ceil(f.duration/2)
 const other=a.worlds[1]
 a.flights.push({...f,i:1,j:0,ships:[structuredClone(other.ships[3])]})
 const q=f.ships[0],ammo=q.ammo
 assert.ok(progress(f)<.5)
 advance(a,g)
 assert.ok(q.hp<q.maxHp&&q.ammo===ammo-2)
 advance(a,g)
 assert.equal(q.ammo,ammo-2)
 assert.equal(convoy(a,0,1),false)
})
test('Pacte payé une fois, transfert de fret sans création de métal',()=>{
 const a=galaxy(),g=a.worlds[0]=init(true),other=a.worlds[1]=init(true,1)
 assert.ok(treaty(a,g,1))
 assert.ok(!treaty(a,g,1))
 assert.ok(convoy(a,0,1))
 assert.equal(g.yard.metal,7000)
 a.freight[0].left=1
 advance(a,other)
 assert.equal(other.yard.metal,25000)
 assert.equal(a.freight.length,0)
})
