import test from 'node:test'
import assert from 'node:assert/strict'
import {trial,init,step} from '../labs/sillage/rts/orbites.mjs'
import {field,printOracle,tend} from '../labs/sillage/rts/hegemonie/pacte.mjs'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
test('Ligue inchangée et quatre temples pilotables',()=>{
 const g=trial()
 assert.deepEqual(g.ships.filter(q=>!q.team).map(q=>q.length),[.38,1.4,8,8])
 assert.equal(init(true).ships.some(s=>s.temple!=null),false)
 for(let i=0;i<60;i++)step(g)
 assert.ok(g.ships.every(q=>Number.isFinite(q.x)))
})
test('Déviation et récupération du champ',()=>{
 const g=trial(),q=g.ships[1]
 const shot=()=>({team:1,x:q.x+75,y:q.y,z:q.z,vx:-9,vy:1,fuel:100})
 g.shots=[shot(),shot()];field(g);field(g)
 assert.equal(g.shots[0].fuel,0);assert.equal(g.shots[1].fuel,100)
 g.time=37;field(g);assert.equal(g.shots[1].fuel,0)
})
test('Docks mobiles, sauvegarde du chantier, lancement unique',()=>{
 let g=trial()
 assert.ok(printOracle(g,g.ships[2],6))
 assert.equal(g.yard.metal,2000)
 assert.ok(!printOracle(g,g.ships[2],6))
 step(g);g=JSON.parse(JSON.stringify(g))
 for(let i=1;i<=150;i++)step(g)
 assert.equal(g.ships.filter(q=>q.temple===1).length,2)
 const q=g.ships.at(-1);q.hp-=2
 tend(g,1,null,6);assert.ok(q.hp>q.maxHp-2)
})
test('Cathédrale déploie une paire de gardes au contact',()=>{
 const g=trial(),q=g.ships.at(-1)
 Object.assign(g.ships[3],{x:q.x+500,y:q.y,z:q.z})
 step(g);step(g)
 assert.equal(g.ships.filter(s=>s.wing===q.id).length,2)
})
test('Les 8 maillages ont des indices valides et des normales quantifiées',()=>{
 for(let k=0;k<4;k++)for(const suffix of ['','l']){
  const b=gunzipSync(readFileSync(new URL('../labs/sillage/rts/hegemonie/'+k+suffix+'.bin',import.meta.url)))
  const n=b.readUInt32LE(),m=b.readUInt32LE(4)
  assert.equal(8+n*12+m*4,b.length);assert.equal(m%3,0)
  for(let i=8+n*11;i<b.length-n;i+=4)assert.ok(b.readUInt32LE(i)<n)
  for(let j=8;j<8+n*11;j+=11)assert.ok(Math.hypot(...[6,7,8].map(t=>b.readInt8(j+t)))>120)
 }
})
