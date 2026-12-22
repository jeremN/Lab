import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const script=path=>readFileSync(new URL('../labs/'+path,import.meta.url),'utf8')
const {gridStroke,hullEdit}=runInNewContext(script('shared/grid-stroke.js')+'\n'+script('filon/hull.js')+'\n;({gridStroke,hullEdit})')
test('tracé continu même si deux échantillons sont éloignés',()=>{
 for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
  let a=0,b=0,n=0
  gridStroke([0,0],[x,y],(i,j)=>{
   assert.equal(Math.abs(i-a)+Math.abs(j-b),n++?1:0)
   a=i;b=j
  })
  assert.equal(n,Math.abs(x)+Math.abs(y)+1)
  assert.equal(a,x);assert.equal(b,y)
 }
})
test('miroir, prix, cockpit et connectivité',()=>{
 const original={7:'plate'}
 const pair=hullEdit(original,6,[11,12,13],'jet',false,true)
 assert.equal(pair.cost,6)
 assert.equal(pair.error,'')
 assert.equal(pair.next[12],undefined)
 assert.deepEqual(original,{7:'plate'})
 assert.ok(hullEdit(original,5,[11],'jet',false,true).error)
 assert.ok(hullEdit({7:'plate',2:'solar'},0,[7],'jet',true,false).error)
 const undo=hullEdit(pair.next,0,[11],'plate',true,true)
 assert.equal(undo.cost,-6)
 assert.equal(undo.error,'')
})
