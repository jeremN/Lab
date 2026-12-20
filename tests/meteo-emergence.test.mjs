import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {precipitation} from '../labs/emergence/atmosphere.js'
import {crown,forest} from '../labs/emergence/forest.js'
const random=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
const vec=(a,b)=>new T.Vector3(Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b))

test('Précipitations locales stables et budget adaptatif',()=>{
 const scene=new T.Scene()
 const draw=precipitation(T,scene,{},random(19),false,false)
 const [drops]=scene.children
 const seeds=drops.geometry.attributes.position.array.slice()
 draw(0,0,1.02,1,1,true)
 assert.equal(drops.visible,false)
 draw(0,0,1.02,14,1,true,2)
 const high=drops.geometry.drawRange.count
 assert.equal(high,seeds.length/3)
 assert.equal(drops.visible,true)
 draw(Math.PI*2,.01,1.03,14,.62,true,0)
 assert.ok(drops.geometry.drawRange.count<high)
 assert.deepEqual(drops.geometry.attributes.position.array,seeds)
 draw(0,0,1,14,1,false)
 assert.equal(drops.visible,false)
})

test('Couvert mixte, neige sur les branches puis dégel sans mouvement de caméra',()=>{
 const [oak,pine]=[false,true].map(type=>crown(T,type))
 assert.notEqual(oak.attributes.position.count,pine.attributes.position.count)
 for(const shape of [oak,pine]){
  assert.ok(shape.attributes.position.array.every(Number.isFinite))
  assert.equal(shape.attributes.normal.count,shape.attributes.color.count)
 }
 const scene=new T.Scene(),world={cities:[],waterways:{snow:Array(4608).fill(128)}}
 let temperature=-10
 const trees=forest(T,scene,vec,()=>1.015,random,[{u:0,v:.5,size:9,tint:.1}],world,true,true,()=>0,()=>temperature)
 trees.draw(vec(0,0),18,true)
 const m=scene.children.find(m=>m.count&&m.geometry.attributes.frost)
 assert.ok(m)
 assert.equal(m.geometry.attributes.frost.getX(0),1)
 temperature=11
 trees.refresh()
 trees.draw(vec(0,0),18,true)
 assert.equal(m.geometry.attributes.frost.getX(0),0)
})
