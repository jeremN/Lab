import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {start,spawn,step,route,train,cell,order} from '../labs/braise/vallee.mjs'
const read=file=>readFileSync(new URL('../labs/'+file,import.meta.url))
test('Les deux kits Blender ont des pièces indexées à la même échelle',async()=>{
 const context={window:null,console,TextDecoder}
 context.window=context
 runInNewContext(read('clairiere/three.min.js').toString(),context)
 runInNewContext(read('braise/pieces.js').toString(),context)
 const {THREE:T}=context
 for(const file of ['pocket.bin','kit.bin']){
  context.fetch=async()=>({ok:true,arrayBuffer:()=>Uint8Array.from(read('braise/'+file)).buffer})
  const models=await context.loadKit(T)
  for(const key of ['leg','walker','envelope','hangar','twin','trooper','scout','carriage','pulverizer']){
   const g=models[key],v=g.attributes.position
   assert.ok(v.count>80&&v.array.every(Number.isFinite),key)
   assert.ok(g.index.array.every(i=>i<v.count))
   g.computeBoundingBox()
   const size=g.boundingBox.getSize(new T.Vector3())
   assert.ok(size.toArray().every(n=>n>.7&&n<10),key)
   if(key==='envelope')assert.ok(size.x>8&&size.z>3)
  }
 }
})
test('Les trois séries sont disponibles et la production reprend après sauvegarde',()=>{
 const s=start()
 spawn(s,'port',0,4,22)
 spawn(s,'power',0,4,26)
 for(const t of ['twin','walker','zeppelin'])assert.equal(train(s,t,0),undefined)
 const v=JSON.parse(JSON.stringify(s))
 for(let i=0;i<350;i++)step(v,.05)
 for(const t of ['twin','walker','zeppelin'])assert.ok(v.units.some(u=>u.type===t))
})
test('Bison double son tir, le dirigeable ignore la rivière et attire la DCA',()=>{
 const s=start()
 s.units=[]
 const a=spawn(s,'twin',0,10,10)
 spawn(s,'tank',1,15,10)
 const z=spawn(s,'zeppelin',1,12,10)
 const aa=spawn(s,'aa',0,10,11)
 spawn(s,'power',0,6,6)
 step(s,.05)
 const shots=s.shots.filter(p=>p.team===0&&p.x===a.x&&p.y!==aa.y)
 assert.equal(shots.length,2)
 assert.notEqual(shots[0].left,shots[1].left)
 assert.ok(s.shots.some(p=>p.id===z.id&&p.y===aa.y))
 const p={x:32,y:13}
 s.tiles[cell(p.x,p.y)]='water'
 assert.deepEqual(route(s,z,p),[p])
 assert.equal(order(s,a,p.x,p.y),false)
})
test('La marche en forêt conserve la vitesse du marcheur',()=>{
 const s=start()
 s.units=[]
 const a=spawn(s,'walker',0,10,10),b=spawn(s,'walker',0,10,12)
 for(let i=10;i<15;i++){
  s.tiles[cell(i,10)]='wood'
  s.tiles[cell(i,12)]='grass'
 }
 for(const v of [a,b])order(s,v,14,v.y)
 step(s,.08)
 assert.equal(a.x,b.x)
 assert.ok(a.x>10)
})
