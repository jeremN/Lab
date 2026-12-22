import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shadows,fresh,construct,budget,grid,outlook,advance,wave,restoreTower} from '../labs/veille/vigil.mjs'
import {trace,street} from '../labs/veille/optics.mjs'
function mount(s,i,id){
 const {x,z}=street(i,13)
 assert.ok(construct(s,i,id,x,z))
}
test('Une lampe, un miroir, puis une seule réflexion',()=>{
 const s=fresh(),initial=budget(s).oil
 mount(s,0,'spot');mount(s,1,'mirror');mount(s,2,'mirror')
 assert.deepEqual(wave(s).map(f=>f.light),[0,6,4,0,0,0])
 assert.equal(budget(s).oil,initial-1)
 s.wards[0].direction=-1
 assert.equal(wave(s)[5].light,6)
 s.wards[0].direction=0
 assert.equal(budget(s).oil,initial)
 assert.deepEqual(trace(s,grid(s)).paths,[])
 s.wards[0].direction=1;s.wards[0].on=false
 assert.deepEqual(trace(s,grid(s)).paths,[])
})
test('Une façade intercepte le rayon et coupe le faisceau central',()=>{
 const s=fresh()
 mount(s,0,'spot');mount(s,1,'mirror')
 const p=street(.45,11.3)
 assert.ok(construct(s,0,'home',p.x,p.z))
 assert.equal(trace(s,grid(s)).paths[0].block,'home')
 assert.equal(wave(s)[1].light,0)
 const old=fresh()
 assert.ok(construct(old,0,'mill',0,-9))
 assert.equal(wave(old)[0].reach,9)
 assert.equal(wave(old)[0].shade,'mill')
})
test('La lumière protège sans réchauffer et la vapeur circule dans le noir',()=>{
 const s=fresh();s.day=10;s.oil=25
 mount(s,0,'spot');mount(s,1,'mirror')
 const f=wave(s)[1]
 assert.ok(f.cold&&!f.hit)
 const saved=JSON.parse(JSON.stringify(s)),next=outlook(s)
 assert.ok(advance(saved));assert.deepEqual(saved,next)
 s.wards[1].on=false;s.heat=2
 assert.equal(wave(s)[1].cold,false)
 const old=fresh()
 assert.deepEqual(restoreTower(structuredClone(old)),old)
})
test('La prévisualisation du chantier laisse le bois et la ville intacts',()=>{
 const s=fresh(),copy=structuredClone(s)
 assert.deepEqual(shadows(s,0,'mill',0,-9),['Forges'])
 assert.deepEqual(shadows(s,0,'mill',2,-9),[])
 assert.deepEqual(s,copy)
})
