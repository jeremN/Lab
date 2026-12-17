import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance,N} from '../labs/emergence/basin.js?continent'
import {battle} from '../labs/sillage/tactics.js'

test('Continent · eau, échanges, embargo et reprise déterministe',()=>{
 const w=create(247)
 assert.equal(N,2688)
 assert.equal(w.towns.length,4)
 w.links[0].policy=-4
 for(let i=0;i<100;i++)advance(w)
 assert.equal(w.links[0].trust,0)
 assert.ok(w.trades>0)
 assert.ok(w.cells.every(a=>a.table>=0&&a.table<=1))
 assert.ok(w.cells.some(a=>a.ocean&&a.fish>0))
 const copy=JSON.parse(JSON.stringify(w))
 advance(w);advance(copy)
 assert.equal(JSON.stringify(w)===JSON.stringify(copy),true)
})

test('Orbite · les chasseurs peuvent rentrer et ressortir sans doublons',()=>{
 const g=battle('orbite'),f=g.wing,n=g.ships.length
 f.launch()
 assert.equal(g.ships.length,n+4)
 f.launch()
 for(let i=0;i<240;i++)g.step(1/60)
 assert.equal(g.ships.length,n)
 assert.equal(f.carrier.stock,4)
 f.launch()
 assert.equal(g.ships.length,n+4)
})
test('Orbite · capture unique, changement de camp, épave et chantier',()=>{
 const g=battle('orbite'),f=g.wing,[a,b]=f.chosen(),enemy=g.ships[1]
 enemy.hp=10;enemy.x=a.x;enemy.y=a.y;g.focus=enemy
 f.command(enemy)
 f.steer(a,enemy,.01)
 assert.ok(enemy.id<0)
 assert.equal(g.focus,null)
 assert.equal(f.target(b,null),null)
 const wreck=g.ships[2]
 wreck.hp=0;wreck.x=a.x;wreck.y=a.y
 f.command(wreck)
 f.steer(a,null,.01);f.steer(a,null,.01)
 assert.equal(f.scrap,10)
 f.build('battery');g.time=5;f.update()
 assert.equal(f.base.guns.length,1)
 f.build('battery')
 assert.equal(f.scrap,7)
})
test('Orbite · trois vagues et station à défendre',()=>{
 const g=battle('orbite')
 g.wing.launch();g.wing.build('battery')
 g.power=2
 for(let i=0;i<7200&&!g.result;i++){
  if(g.p.hp<75)g.patch()
  g.step(1/60,{salvo:true})
 }
 assert.equal(g.wing.waves,0)
 assert.equal(g.result,'Secteur sécurisé')
 const lost=battle('orbite')
 lost.wing.base.hp=0;lost.step(1/60)
 assert.equal(lost.result,'Station perdue')
})

test('Nacre · déplacement et portée du relais de boucliers Halo',()=>{
 const g=battle('orbite'),f=g.wing,h=f.halo
 assert.equal(h.guns.length,0)
 f.group(h)
 f.command({x:48,y:43})
 assert.equal(h.order,'move')
 f.steer(h,null,.1)
 assert.ok(h.vx<0)
 g.p.shield=0
 h.x=g.p.x+h.radius+1;h.y=g.p.y
 f.update(1)
 assert.equal(g.p.shield,0)
 h.x-=2;f.update(1)
 assert.equal(g.p.shield,1.25)
 h.hp=0;f.update(1)
 assert.equal(g.p.shield,1.25)
})
