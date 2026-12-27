import assert from 'node:assert/strict'
import {finish,coatShader} from '../labs/emergence/industrie.js'

const glass=finish(0x386580,true),brick=finish(0xb86444,true)
assert.ok(glass[0]<brick[0] && glass[2]>brick[2])
assert.ok(finish(0x717f88,false)[1]>finish(0xf3efe0,true)[1])
for(const id of [0xffd792,0x90ecff,0x386580,0xb86444,0x717f88,0x4b8064,0]){
 assert.ok(finish(id,false).every(v=>v>=0&&v<=1))
}
const night={value:0}
const shader={uniforms:{},vertexShader:'#include <begin_vertex>',
 fragmentShader:['roughness','metalness','emissive'].map(k=>'#include <'+k+'map_fragment>').join('\n')}
coatShader(shader,night)
assert.ok(shader.vertexShader.includes('vLabFinish=labFinish'))
for(const token of ['roughnessFactor=','metalnessFactor=','labGlint','totalEmissiveRadiance+=']){
 assert.ok(shader.fragmentShader.includes(token))
}
night.value=1
assert.equal(shader.uniforms.labNight.value,1)
const fallback={uniforms:{},vertexShader:'',fragmentShader:''}
coatShader(fallback,night)
assert.equal(fallback.fragmentShader,'')
