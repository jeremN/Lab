import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {channels,carve,elevation} from '../labs/emergence/relief.js'
import {spillways} from '../labs/emergence/sea.js'
import {forest} from '../labs/emergence/forest.js'
import {index} from '../labs/emergence/freight.js'

const vec=(a,b)=>new T.Vector3(Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b))

test('Fleuve continu à la limite du globe, retenue alignée et delta en mer',()=>{
 const h=new Float32Array(4608).fill(1.25)
 for(let i=0;i<9;i++)h[index(90+i,23)]=1-i*.11
 h[index(99,23)]=-.09
 const dam={k:index(95,23),pop:14,dam:true}
 const rivers=channels(h,[dam])
 const gate=rivers.find(p=>p.k===dam.k)
 assert.ok(gate.pool)
 assert.ok(gate.pool[1][0]>95.5&&gate.pool[1][0]<95.6)
 const valley=carve(rivers),v=23.5/48
 assert.equal(valley(0,v),valley(1,v))
 assert.ok(valley(0,v)>.9)
 assert.ok(elevation(0,v,.34,valley(0,v))<elevation(0,v,.34,0))
 assert.equal(elevation(0,v,.34,1),elevation(1,v,.34,1))
 assert.equal(elevation(.2,v,-.01,0),1)
 let segment=gate
 while(segment.j!==index(99,23)){
  const next=rivers.find(p=>p.k===segment.j)
  assert.ok(next)
  const [x,y]=segment.course.at(-1),[a,b]=next.course[0]
  assert.equal((x+96)%96,a)
  assert.equal(y,b)
  assert.ok(segment.width<=next.width)
  segment=next
 }
 assert.equal(segment.arms.length,2)
 for(const fork of segment.arms){
  assert.ok(segment.course.some(([x,y])=>x===fork[0][0]&&y===fork[0][1]))
  assert.ok(fork.at(-1)[0]>2.5)
 }
 assert.deepEqual(channels(h,[dam]),rivers)
})

test('Déversoir uniquement sur barrage actif, sans accumulation des maillages',()=>{
 const scene=new T.Scene(),falls=spillways(T,scene,vec,()=>1.013,{})
 const c={pop:37,k:2312,dam:true,runoff:45,spillway:Math.PI*.5}
 falls.refresh([c]);falls.draw(6,true)
 const mesh=scene.children[0]
 assert.ok(mesh.visible&&mesh.geometry.index.count>0)
 assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
 c.runoff=0
 falls.refresh([c]);falls.draw(6,true)
 assert.equal(mesh.visible,false)
 assert.equal(scene.children.length,1)
})

test('Coupe, incendie et reprise du couvert forestier à caméra fixe',()=>{
 const scene=new T.Scene(),groves=[{u:.01,v:.51,size:9,tint:.38}]
 const city={k:index(0,24),pop:30,region:{fire:0}}
 const g={cities:[city],waterways:{cover:Array(4608).fill(70)}}
 const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const woods=forest(T,scene,vec,()=>1.02,random,groves,g,true,true)
 function count(){
  woods.refresh();woods.draw(vec(0,0),10,true)
  return scene.children.reduce((sum,m)=>sum+m.count,0)
 }
 const base=count()
 city.region.fire=3
 assert.ok(count()<base)
 city.region.fire=0;city.reclaimed=6
 assert.ok(count()>base)
 g.waterways.cover.fill(0)
 assert.equal(count(),0)
})
