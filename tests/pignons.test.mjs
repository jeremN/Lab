import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const script=name=>readFileSync(new URL('../labs/'+name+'.js',import.meta.url),'utf8')
function build(low=false){
 const pieces=[]
 const draw=(color,...args)=>pieces.push(args)
 const run=new Function('low','box','block','ball',`
 const {hypot,min,max,abs,cos,sin}=Math,clamp=(n,a,b)=>min(b,max(a,n))
 ${script('clairiere/architecture')}
 ${script('clairiere/noues')}
 ${script('clairiere-next/charpente')}
 return {craft,roofY,valleys,add:o=>collect(o,volumes.length,[]),volumes,join(){
  for(const o of volumes)o.near=volumes.filter(q=>q!==o)
  craft.join();uniteRidges()
 }}
 `)
 return {...run(low,draw,draw,draw),pieces}
}
const house={kind:'Maison',x:0,z:0,a:0,floor:0,w:3,d:3,h:2.5}
test('Deux raccords au centre, courbures différentes, sans retoucher le plan',()=>{
 const b=build()
 const items=[-3.1,3.1,0].map((x,i)=>({...house,x,bow:i*.27,sag:.2,twist:.1}))
 const saved=JSON.stringify(items)
 items.forEach(b.add);b.join()
 const mid=b.volumes[2]
 assert.deepEqual(mid.seams,[-1,1])
 for(const v of b.volumes)b.valleys(v,()=>assert.fail('Pas de noue sur un toit continu'))
 for(const q of b.volumes.slice(0,2))for(let v=-1.7;v<=1.7;v+=.1){
  const sign=Math.sign(q.x)
  assert.ok(Math.abs(b.roofY(mid,sign*mid.w/2,v)-b.roofY(q,-sign*q.w/2,v))<1e-6)
 }
 assert.equal(JSON.stringify(items),saved)
})
test('Les trois motifs restent distincts et les pièces ont des dimensions positives',()=>{
 for(const low of [false,true]){
  const variants=new Set()
  for(const truss of [1,2,3]){
   const b=build(low)
   b.add({...house,truss});b.join()
   assert.equal(b.craft.truss(b.volumes[0],1,1,2),true)
   assert.ok(b.pieces.length>8)
   for(const args of b.pieces)assert.ok(args.every(Number.isFinite)&&args.slice(3,6).every(n=>n>0))
   variants.add(JSON.stringify(b.pieces))
  }
  assert.equal(variants.size,3)
 }
})
