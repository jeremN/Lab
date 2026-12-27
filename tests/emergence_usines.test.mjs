import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import test from 'node:test'
for(const id of ['raffinerie','cosmodrome','centrale','arcades','fret','aerogare','jardins']){
 test('Parcelle Blender · '+id,()=>{
  const data=gunzipSync(readFileSync(new URL('../labs/emergence/usines/'+id+'.bin',import.meta.url)))
  assert.equal(data.length%36,0)
  assert.ok(data.length>36000)
  const paints=new Set()
  for(let p=0;p<data.length;p+=12){
   const [x,y,z]=[0,2,4].map(i=>data.readInt16LE(p+i)/20000)
   assert.ok(Math.max(Math.abs(x),Math.abs(z))<=.501&&y>=-.03&&y<1)
   assert.ok(Math.abs(Math.hypot(...[6,7,8].map(i=>data.readInt8(p+i)))-127)<1)
   paints.add(data.readUIntBE(p+9,3))
  }
  assert.ok(paints.size>=5)
 })
}

import {createRequire} from 'node:module'
import {launchSites} from '../labs/emergence/launch.js'
import {dispatch,service,validDistricts} from '../labs/emergence/ports.js'
test('Le chantier et la cabine apparaissent aux deuxième et troisième vols',()=>{
 const T=createRequire(import.meta.url)('../labs/clairiere/three.min.js')
 const scene=new T.Scene()
 const c={k:2304,grain:85,pop:35,depot:{oil:2}}
 const g={cities:[c],orbit:{}}
 const draw=launchSites(T,scene,()=>new T.Vector3(0,0,1),g,()=>1,()=>{},new Map())
 let turn=0
 for(let flights=1;flights<=3;flights++){
  assert.ok(dispatch(g,c,turn))
  assert.ok(validDistricts(JSON.parse(JSON.stringify(g)),turn))
  draw({zoom:4,layer:0,time:turn})
  const [pad,station,lift]=scene.children[0].children
  assert.ok(pad.visible&&station.visible)
  assert.equal(station.children.at(-1).visible,flights>=2)
  assert.equal(lift.visible,flights===3)
  for(let i=0;i<8;i++)service(g,++turn)
 }
 draw.dispose()
})
