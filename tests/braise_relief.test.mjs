import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,cell,step,energy,spawn} from '../labs/braise/vallee.mjs'
import {altitude,blast,burn,douse,convoy,dam} from '../labs/braise/relief.mjs'

test('Le relief laisse les ponts au niveau de la rivière et augmente la portée',()=>{
 for(let id=0;id<6;id++){
  const s=start(id)
  s.tiles.forEach((v,i)=>{
   if(v==='water'||v==='bridge')assert.equal(altitude(s,i%64+.5,(i>>6)+.5),0)
  })
 }
 const s=start()
 s.units=[]
 const u=spawn(s,'tank',0,21,18)
 spawn(s,'tank',1,27,18)
 step(s,.05)
 assert.equal(s.shots.length,1)
 assert.equal(s.shots[0].x,u.x)
})

test('Un barrage détruit coupe le courant et laisse les autres ponts intacts',()=>{
 const s=start(),p=dam(s)
 s.towns[0].owner=1
 assert.equal(energy(s,1),6)
 s.shots.push({...p,special:true,team:0,damage:240,r:3,left:0})
 step(s,.05)
 assert.equal(dam(s),undefined)
 assert.equal(energy(s,1),0)
 assert.equal(s.tiles[cell(32,22)],'bridge')
})

test('Une seule livraison au franchissement de la gare, même après rechargement',()=>{
 const s=start()
 s.towns[0].owner=1
 s.time=s.towns[0].y/1.35+.02
 convoy(s,.05)
 assert.deepEqual(s.money,[360,420])
 const v=structuredClone(s)
 v.time+=.05
 convoy(v,.05)
 assert.deepEqual(v.money,s.money)
})

test('Le feu franchit deux bosquets, épargne le ciel et s’arrête à la route',()=>{
 const s=start(),i=cell(10,10)
 s.tiles.fill('grass')
 for(const d of [0,1,3])s.tiles[i+d]='wood'
 s.tiles[i+2]='road'
 const tank=spawn(s,'tank',0,10.5,10.5),plane=spawn(s,'air',0,10.5,10.5)
 blast(s,10.5,10.5,1)
 for(let n=0;n<45;n++)burn(s,.05)
 assert.equal(s.fires.length,2)
 assert.ok(tank.hp<tank.max)
 assert.equal(plane.hp,plane.max)
 const loaded=JSON.parse(JSON.stringify(s))
 assert.equal(douse(loaded,10,10),undefined)
 assert.equal(loaded.money[0],335)
 assert.equal(loaded.fires.length,0)
 assert.ok(douse(loaded,10,10))
 assert.equal(loaded.money[0],335)
 for(let n=0;n<160;n++)burn(s,.05)
 assert.deepEqual(s.ash,[i,i+1])
 assert.equal(s.tiles[i+3],'wood')
 assert.equal(s.fires.length,0)
 assert.equal(s.craters.length,1)
})
