import test from 'node:test'
import assert from 'node:assert/strict'
import {seaLane,foreignSeason,legations,dominant} from '../labs/emergence/diplomacy.js'
import {frontier} from '../labs/emergence/overlays.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {council} from '../labs/emergence/commonwealth.js'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'

test('Navigation · contournement du relief et passage du méridien',()=>{
 const h=Array(4608).fill(.5)
 h[96]=h[97]=h[191]=-.5
 const path=seaLane(h,190,98)
 assert.deepEqual(path,[190,191,96,97,98])
 assert.ok(path.slice(1,-1).every(k=>h[k]<0))
 assert.deepEqual(seaLane(h,250,98),[])
})
test('Accords · embargo, rapprochement, influence et souveraineté',()=>{
 const g={routes:[],displacements:[],relations:{1:3},roads:{1:{a:200,b:206,level:2}},
  cities:[{k:200,pop:20,nation:0},{k:206,pop:22,nation:1}]}
 council(g)
 const d=legations(g),h=Array(4608).fill(.4)
 d.orders[1]=3
 foreignSeason({globe:g,turn:1},h)
 assert.equal(d.lines.length,0)
 assert.equal(g.relations[1],-12)
 d.orders[1]=2
 for(let turn=2;turn<=10;turn++)foreignSeason({globe:g,turn},h)
 assert.ok(g.relations[1]>0)
 assert.equal(d.lines[0].mode,0)
 assert.equal(dominant(g.cities[0]),1)
 assert.equal(frontier(g,h)[200],0)
 assert.equal(frontier(g,h,true)[200],1)
})
test('Marchés internationaux · équilibre des lots, quatre modes, copie et validation',async()=>{
 const w=initialize(create(247)),modes=new Set()
 for(let n=0;n<100;n++){
  advance(w)
  const {states,lines}=w.globe.legations
  for(const l of lines)modes.add(l.mode)
  for(const [id,s] of states.entries()){
   assert.equal(s.exports,states.reduce((total,t)=>total+t.imports[id],0))
   assert.ok(s.stock>=0&&s.treasury>=0)
  }
 }
 assert.equal(modes.size,4)
 const copy=await readArchive(await archive(w),v=>v.recovery)
 advance(copy);advance(w)
 assert.deepEqual(copy.globe.legations,w.globe.legations)
 copy.globe.legations.orders[1]=10
 await assert.rejects(readArchive(await archive(copy),()=>true),/incompatible/)
})
