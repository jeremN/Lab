import {test} from 'node:test'
import assert from 'node:assert/strict'
import {W,start,step,route,cell,maps,spawn,order,train,build,energy,strike,visible} from '../labs/braise/vallee.mjs'
function run(s,seconds){
 for(let i=0;i<Math.round(seconds*20);i++)step(s,.05)
}
test('Six reliefs reproductibles et praticables pour les deux factions',()=>{
 for(let id=0;id<maps.length;id++){
  const s=start(id)
  assert.deepEqual(s.tiles,start(id).tiles)
  for(const u of s.units.filter(u=>u.type==='tank')){
   for(const p of [...s.towns,...s.wells,...s.units.filter(v=>v.type==='hq')]){
    assert.ok(route(s,u,p).length,JSON.stringify([id,u.x,p.x,p.y]))
   }
  }
  assert.ok(!visible(s,s.units[9]))
  assert.ok(visible(s,s.units[0]))
 }
})
test('Destruction et déviation des convois',()=>{
 const s=start()
 const u=s.units[5]
 assert.ok(order(s,u,52,22))
 spawn(s,'lab',0,8,24);spawn(s,'power',0,5,21);s.charge[0]=100
 assert.equal(strike(s,0,32,22),undefined)
 run(s,1.3)
 assert.equal(s.tiles[cell(32,22)],'water')
 assert.ok(u.path.some(p=>Math.abs(p.y-22)>8))
 for(let i=0;i<380;i++){
  step(s,.05)
  assert.notEqual(s.tiles[cell(u.x,u.y)],'water')
 }
})
test('Panne, file sauvegardée et remise en service',()=>{
 const s=start()
 assert.equal(energy(s,0),0)
 assert.equal(build(s,'radar',0,4,24),undefined)
 run(s,6)
 assert.equal(energy(s,0),-3)
 assert.equal(train(s,'tank',0),undefined)
 run(s,5)
 const copy=JSON.parse(JSON.stringify(s)),factory=copy.units.find(u=>u.type==='factory')
 assert.equal(factory.queue.length,1)
 spawn(copy,'power',0,8,24)
 run(copy,6)
 assert.equal(factory.queue.length,0)
})
test('Capture et économie du village',()=>{
 const s=start(0,0,12,[],true)
 const u=s.units.find(u=>u.type==='squad')
 Object.assign(u,{x:s.towns[0].x,y:s.towns[0].y})
 run(s,5)
 assert.equal(s.towns[0].owner,0)
 assert.ok(s.score>0)
 run(s,30)
 assert.equal(s.end,'Victoire')
})
test('Parties longues, collecte et IA',()=>{
 for(let i=0;i<6;i++){
  const s=start(i,1)
  run(s,75)
  assert.ok(s.money[1]>500)
  assert.ok(s.units.some(u=>u.team===0&&u.type==='power'))
  for(const u of s.units)assert.ok(Number.isFinite(u.x+u.y)&&u.x>=0&&u.x<W)
 }
})
