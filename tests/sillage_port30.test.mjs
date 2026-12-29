import test from 'node:test'
import assert from 'node:assert/strict'
import {readPort,order,settle,reinforce,outfit,progress} from '../labs/sillage/shipyard.mjs'
test('Port Nacre · délais, cumul hors ligne et rechargement',()=>{
 const p=readPort(null,0)
 assert.ok(order(p,0,0,16000))
 assert.equal(order(p,0,1,17000),false)
 assert.equal(progress(p.berths[0],25000),.5)
 const q=readPort(JSON.stringify(p))
 settle(q,60000)
 assert.equal(q.metal,96-36+6+12)
 settle(q,60000);assert.equal(q.metal,78)
 settle(q,1e12);assert.equal(q.metal,200)
 assert.throws(()=>readPort('{"berths":[]}'))
})
test('Escorte · renfort après lancement et station sous contrôle',()=>{
 const p=readPort(null,0),post={station:true,owner:0,contested:false}
 order(p,1,2,0)
 const game={yard:{build:{remaining:5}},front:{posts:[post]}}
 reinforce(game,p,23000);assert.equal(game.yard.build.remaining,5)
 reinforce(game,p,24000);assert.equal(game.yard.build.remaining,4.88)
 post.contested=true;reinforce(game,p,25000);assert.equal(game.yard.build.remaining,4.88)
 post.contested=false;post.owner=1;reinforce(game,p,26000);assert.equal(game.yard.build.remaining,4.88)
})
test('Armement · usure, blindage et propulsion',()=>{
 const ship={baseDrive:10,hp:10,maxHp:10,shield:0}
 outfit({drive:1,armor:1,shield:1,damage:100},ship)
 assert.deepEqual(ship,{baseDrive:11.5,hp:9,maxHp:12,shield:1})
})
