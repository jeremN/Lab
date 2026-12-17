import {test} from 'node:test'
import assert from 'node:assert/strict'
import {restore,exchange,price,resolve,sortie} from '../labs/sillage/frontier.js'
import {equip} from '../labs/sillage/equipment.js'
test('Frontière · stocks, revente, construction unique et reprise',()=>{
 const s=restore(null)
 assert.equal(exchange(s,0,'sell'),false)
 assert.ok(exchange(s,2,'buy'))
 assert.equal(price(s.ports[2]),10)
 assert.ok(exchange(s,0,'sell'))
 assert.equal(s.credits,35)
 assert.ok(exchange(s,0,2))
 assert.equal(exchange(s,0,2),false)
 assert.equal(s.credits,15)
 resolve(s,0,0,true)
 assert.equal(s.ports[0].control,0)
 assert.equal(s.ports[0].stock,8)
 assert.equal(s.rep[0],2)
 assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s)
})
test('Frontière · les deux factions peuvent contrôler le système',()=>{
 for(const side of [0,1]){
  const s=restore()
  for(let i=0;i<3;i++){
   const g=sortie(s,i,side,'destroyer')
   for(let j=0;j<5401&&g.result===null;j++)g.step(1/60,{fire:true,decoy:true})
   assert.equal(g.result,true)
   for(let n=0;n<3;n++)resolve(s,i,side,g.result)
   assert.equal(s.ports[i].control,100*side)
  }
  resolve(s,0,side,false)
  assert.notEqual(s.ports[0].control,100*side)
 }
})
test('Frontière · avaries, dérive et contre-mesures',()=>{
 const g=sortie(restore(),0,0,'cruiser'),p=g.p
 g.step(.1,{y:1})
 const vy=p.vy
 g.step(.1)
 assert.equal(p.vy,vy)
 g.hit(p,-1,1);assert.equal(p.lost,1)
 g.hit(p,0,1);assert.ok(p.leak)
 g.hit(p,1,0);assert.ok(p.jam)
 g.missiles[0].x=p.x+6
 g.step(.01,{decoy:true})
 assert.equal(g.missiles.length,0)
})
test('Inspection · les trois unités ont des effets distincts par coque',()=>{
 const saved=globalThis.localStorage
 try{
  globalThis.localStorage={getItem:k=>k==='sillage-kit-frigate'?'7':null}
  const p={baseDrive:1,hp:5,maxHp:5}
  equip(p,'frigate')
  assert.equal(p.hp,6);assert.equal(p.maxHp,6)
  assert.equal(p.rate,.95*1.25)
  assert.equal(p.baseDrive,1.2*.92)
  const q=sortie(restore(),0,0,'frigate')
  assert.equal(q.p.hp,p.hp)
  assert.equal(sortie(restore(),0,0,'corvette').p.hp,4)
 }finally{if(saved===undefined)delete globalThis.localStorage;else globalThis.localStorage=saved}
})

import {fracture} from '../labs/sillage/fracture.js'
import {ship} from '../labs/sillage/render.js'
import {fleet} from '../labs/sillage/sim.js'
test('La fracture sépare les deux tuyères sans perdre de triangles ni modifier le modèle',()=>{
 for(const kind of Object.keys(fleet)){
  const source=ship([120,180,255],false,false,kind)
  let mesh=source
  for(const side of [-1,1]){
   const {body,debris}=fracture(mesh,{type:'engine',side})
   assert.ok(debris?.faces.length,kind)
   assert.equal(debris.faces.length+body.faces.length,mesh.faces.length)
   assert.ok(debris.points.every(Number.isFinite))
   mesh=body
  }
  assert.ok(mesh.faces.length<source.faces.length)
 }
})
test('Le carburant déplace le centre de masse et la perte d’une tuyère crée un couple',()=>{
 const g=sortie(restore(),0,0,'frigate'),p=g.p
 g.step(.01,{x:1})
 const {mass,center}=p
 g.hit(p,-1,1)
 g.step(.01,{x:1})
 assert.ok(p.mass<mass&&p.center>center&&p.omega>0)
 const engine=g.fx.find(f=>f.type==='engine')
 assert.ok(engine.vx>0)
 p.fuel=0
 const vx=p.vx
 g.step(.01,{x:1})
 assert.equal(vx,p.vx)
})

import {navigate,deliver,evolve,patrol} from '../labs/sillage/system10.js'
test('Carte solaire · livraison unique et éjection au dernier quai après reprise',()=>{
 const s=restore(),credits=s.credits
 s.orbit.contract=s.orbit.goal=1
 assert.equal(deliver(s,1),false)
 for(let i=0;i<200;i++)navigate(s,.05,[0,0])
 assert.ok(deliver(s,1))
 assert.equal(deliver(s,1),false)
 assert.equal(s.credits,credits+18)
 s.orbit.goal=3
 for(let i=0;i<200&&!s.orbit.fall;i++)navigate(s,.05,[0,0])
 assert.ok(s.orbit.fall>0)
 const resumed=restore(JSON.parse(JSON.stringify(s)))
 for(let i=0;i<60;i++)navigate(resumed,.05,[0,0])
 assert.equal(navigate(resumed,.05,[0,0]),1)
})
test('Trafic · défense des stocks pendant le raid',()=>{
 for(const built of [0,2]){
  const s=restore(),port=s.ports[patrol(2,3).to]
  port.built=built;port.stock=10
  evolve(s,2)
  assert.equal(port.stock,built?10:7)
 }
})
test('Salve · trois départs et verrouillage du lanceur',()=>{
 const g=sortie(restore(),0,0,'dread')
 for(let i=0;i<50;i++)g.step(.02,{volley:true})
 assert.equal(g.missiles.filter(m=>m.torpedo).length,3)
 assert.ok(g.rack>7)
})
test('Carte solaire · tous les trajets commerciaux évitent le puits',()=>{
 const s=restore()
 for(const i of [1,2,0,2,1,0]){
  s.orbit.goal=i
  for(let j=0;j<240&&s.orbit.goal>=0;j++){
   navigate(s,.05,[0,0])
   assert.equal(s.orbit.fall,0)
  }
  assert.equal(s.orbit.lastDock,i)
 }
})

test('Halo · rendez-vous mobile, reprise et fret débité une seule fois',async()=>{
 const {rendezvous,supplyHalo,haloOrbit}=await import('../labs/sillage/system10.js')
 const s=restore({cargo:1,orbit:{active:true,goal:4}})
 assert.equal(s.orbit.goal,4)
 assert.equal(supplyHalo(s),false)
 for(let i=0;i<240;i++){evolve(s,.05);navigate(s,.05,[0,0])}
 assert.equal(rendezvous(s.orbit),true)
 const resumed=restore(JSON.parse(JSON.stringify(s)))
 const credits=resumed.credits
 assert.equal(supplyHalo(resumed),true)
 assert.equal(supplyHalo(resumed),false)
 assert.equal(resumed.credits,credits+16)
 assert.equal(resumed.cargo,0)
 const h=haloOrbit(resumed.orbit.time)
 assert.ok(Math.hypot(resumed.orbit.x-h.x,resumed.orbit.y-h.y)>5)
})
