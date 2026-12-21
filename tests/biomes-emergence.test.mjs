import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {biomeTree,warmTree} from '../labs/emergence/forest.js'

test('Le relief et le climat sélectionnent les essences des bosquets',()=>{
 assert.equal(biomeTree(28,78,1.003,.04,1),'palm')
 assert.equal(biomeTree(28,25,1.003,.04,1),'acacia')
 assert.equal(biomeTree(28,78,1.02,.04,1),'oak')
 assert.equal(biomeTree(17,78,1.003,.04,1),'oak')
 assert.equal(biomeTree(-2,78,1.003,.04,1),'spruce')
 assert.equal(biomeTree(15,78,1.003,.27,1),'spruce')
})

test('Les palmes et les cimes étalées ont des silhouettes distinctes et des normales valides',()=>{
 const [palm,acacia]=[true,false].map(flag=>warmTree(T,flag))
 for(const m of [palm,acacia]){
  m.computeBoundingBox()
  assert.equal(m.attributes.position.count,m.attributes.color.count)
  assert.ok(m.attributes.normal.array.every(Number.isFinite))
  assert.ok(m.boundingBox.min.y<-.9&&m.boundingBox.max.y>.6)
  assert.ok(m.attributes.position.count<600)
 }
 assert.ok(acacia.boundingBox.max.x>palm.boundingBox.max.x)
 assert.ok(acacia.boundingBox.max.y<palm.boundingBox.max.y)
})
