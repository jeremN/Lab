import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const script=name=>readFileSync(new URL('../labs/havres/'+name+'.js',import.meta.url),'utf8')
test('les trois éléments Blender emploient des indices et des matériaux valides',()=>{
 const kit=vm.runInNewContext(script('mature')+';spars')
 assert.equal(kit.length,3)
 for(const [vertices,faces] of kit){
  assert.ok(vertices.length>60)
  for(const [a,b,c,m] of faces){
   assert.ok(m>=0&&m<6)
   for(const id of [a,b,c])assert.ok(vertices[id].every(Number.isFinite))
   assert.equal(new Set([a,b,c].map(i=>vertices[i].join())).size,3)
  }
 }
})
test('un tir ne sectionne que les mâts présents, une fois chacun',()=>{
 for(const [rig,slots] of [['sloop',[1]],['brig',[1,2]],['galleon',[1,2,0]]]){
  const p={x:0,y:0,a:0},ctx={rig,p,t:3,cos:Math.cos,sin:Math.sin}
  vm.runInNewContext(script('escadre'),ctx)
  for(const i of slots){
   const before=ctx.rigFactor(p)
   assert.ok(ctx.dismast(p,1,1))
   assert.equal(p.lost[i],ctx.t++)
   assert.ok(ctx.rigFactor(p)<before)
  }
  assert.ok(!ctx.dismast(p,0,0))
  assert.ok(!ctx.dismast({fort:true},0,0))
  assert.ok(Math.abs(ctx.rigFactor(p)-.22)<1e-6)
 }
})
