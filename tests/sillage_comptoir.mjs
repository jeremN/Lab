import assert from 'node:assert/strict'
import {init,step} from '../labs/sillage/rts/orbites.mjs'
import {book,plan,orbit,position,settle} from '../labs/sillage/rts/comptoir.mjs'
import {galaxy,advance,detected} from '../labs/sillage/rts/galaxie.mjs'
import {clouds,ion} from '../labs/sillage/brumes.mjs'
for(let i=0;i<10;i++)for(let j=0;j<3;j++){
 const g=init(true,i)
 for(const t of [0,34,10342]){
  const f=plan(g,j,t)
  assert.ok(f.start>=t&&f.end>f.start&&f.dv>0)
  for(const [p,when] of [[-1,f.start],[j,f.end]]){
   const [x,y]=position(f,when),[u,v]=orbit(i,p,when)
   assert.ok(Math.hypot(x-u,y-v)<1e-8)
  }
 }
}
for(const [guard,black,peace,ratio] of [[false,false,false,.42],[true,false,false,1],[true,true,false,0],[false,true,true,1]]){
 let g=init(true),a=galaxy()
 assert.ok(book(g,1,0,black,guard))
 assert.ok(!book(g,1,0,black,guard))
 g=JSON.parse(JSON.stringify(g))
 a.worlds[0]=g
 const f=g.front.shipment,before=g.yard.metal
 a.clock=Math.floor(f.end)
 if(peace)a.peace={1:600,2:600}
 assert.equal(settle(g,a),undefined)
 advance(a,g)
 assert.equal(g.yard.metal,before+Math.round(f.payment*ratio))
 assert.equal(g.front.shipment,undefined)
 assert.equal(settle(g,a),undefined)
}
const g=init(true)
g.yard.metal=0
assert.equal(book(g,0,0,false,false),false)
assert.equal(ion(clouds[0]),1)
const q={...clouds[0],team:0,hp:3}
const enemy={...q,x:q.x+690,team:1}
const test={front:{},ships:[q,enemy]}
assert.ok(!detected(test,enemy))
q.crew='radar'
assert.ok(detected(test,enemy))
const a=init(),b=init()
a.ships[0].heat=b.ships[0].heat=.6
b.ships[0].crew='cool'
step(a);step(b)
assert.ok(a.ships[0].heat>b.ships[0].heat)
console.log('Transferts, contrats, piraterie, pactes et spécialistes OK')
