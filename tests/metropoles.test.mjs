import test from 'node:test'
import assert from 'node:assert/strict'
import {plan} from '../labs/emergence/fabric.js'
import {frontage,vernacular,traditions} from '../labs/emergence/promenades.js'
import {assemble} from '../labs/emergence/blueprints.js'
import {random} from '../labs/emergence/sphere.js'

test('Les six traditions occupent les cœurs historiques avec une variante stable',()=>{
 assert.equal(traditions.length,6)
 const families=new Set()
 for(let nation=0;nation<6;nation++){
  const c={nation,k:1457,pop:84,grain:152},layout=plan(c,random)
  const lots=layout.blocks.filter(p=>p.heritage)
  assert.equal(lots.length,3)
  for(const p of lots){
   const [family,i]=vernacular(c,p)
   families.add(family)
   assert.equal(family,nation+8)
   assert.ok(assemble(family,i)[0].length>150)
   assert.deepEqual(vernacular({...c,pop:56},p),[family,i])
  }
 }
 assert.equal(families.size,6)
})
test('Les voies incurvées partagent leurs extrémités et les parcelles suivent leurs tangentes',()=>{
 for(let k=661;k<3000;k+=139){
  const c={k,pop:80,grain:150,urban:{gx:.22,gy:-.18,axis:.65,route:1.75,size:48,retail:[],renewed:[]}}
  const {blocks,roads,point}=plan(c,random)
  for(const lot of blocks){
   const {angle,width,depth}=frontage(point,lot.x,lot.y)
   assert.ok(Number.isFinite(angle))
   assert.ok(width>=.0055&&width<=.00882)
   assert.ok(depth>=.0046&&depth<=.00768)
  }
  for(const [j,r] of roads.entries()){
   if(!r.part)continue
   const other=roads[j-1]
   const dx=r.x-other.x-.5*(Math.cos(r.angle)*r.length+Math.cos(other.angle)*other.length)
   const dy=r.y-other.y-.5*(Math.sin(r.angle)*r.length+Math.sin(other.angle)*other.length)
   assert.ok(Math.hypot(dx,dy)<1e-10)
  }
 }
})
