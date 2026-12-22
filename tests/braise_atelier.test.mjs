import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const read=name=>readFileSync(new URL('../labs/'+name,import.meta.url))
test('Braise · montage des sept modèles Blender sur les deux axes',async()=>{
 const context={console,TextDecoder,Image:class {},window:null,canvas:{width:640,height:440},
  fetch:async()=>({ok:true,arrayBuffer:()=>Uint8Array.from(read('braise/kit.bin')).buffer}),
  budget:{detail:2},perspective:0,portrait:false}
 context.window=context
 runInNewContext(read('clairiere/three.min.js').toString(),context)
 const models=new Set()
 context.THREE.WebGLRenderer=class {
  domElement={addEventListener(){}}
  setSize(){}
  render(scene){
   for(const piece of scene.children){
    const g=piece.geometry
    assert.ok(piece.position.toArray().every(Number.isFinite))
    if(models.has(g))continue
    models.add(g)
    const p=g.attributes.position
    assert.ok(p.count>100&&p.array.every(Number.isFinite))
    assert.ok(g.index.array.every(v=>v>=0&&v<p.count))
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    assert.equal(g.attributes.pigment.count,p.count)
   }
  }
 }
 const draw=await runInNewContext(read('braise/war.js')+'\n'+read('braise/pieces.js')+'\n'+read('braise/atelier.js')+'\n;assemble()',context)
 const game=runInNewContext("const s=start();spawn(s,'air',0,330,120);s",context)
 for(const vertical of [false,true]){
  context.portrait=vertical
  assert.ok(draw(game,{drawImage(){}}))
 }
 assert.equal(models.size,7)
})
