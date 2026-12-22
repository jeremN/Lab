import test from 'node:test'
import assert from 'node:assert/strict'
import T from '../labs/clairiere/three.min.js'
import {adaptiveQuality, weatherLight, surface, waterGLSL} from '../labs/shared/lab.js'

function renderer(gpu = 'GPU') {
 const parentElement = {append(node) { this.child = node }}
 return {
  domElement: {width: 512, height: 256, closest: () => null, parentElement},
  getContext: () => ({getExtension: () => null, getParameter: () => gpu}),
  info: {render: {calls: 48}}
 }
}

test('LOD · baisse soutenue puis récupération lente, pauses ignorées', () => {
 const q = adaptiveQuality(renderer(), {small: true, targetFPS: 20})
 assert.equal(q.level, 1)
 assert.equal(q.ratio, 1)
 let now = 0
 q.frame(now)
 assert.equal(q.frame(now += 5000), false)
 for (let i=0; i<10; i++) assert.equal(q.frame(now += 100), i===9)
 assert.equal(q.level, 0)
 assert.equal(q.ratio, .82)
 assert.equal(q.lower(), false)
 for (let i=0; i<120; i++) assert.equal(q.frame(now += 50), i===119)
 assert.equal(q.level, 1)
 for (let i=0; i<50; i++) assert.equal(q.frame(now += 200, 0), false)
 assert.equal(q.level, 1)
 const cpu = adaptiveQuality(renderer('SwiftShader'))
 assert.ok(cpu.software && cpu.small)
 assert.equal(cpu.ratio, .66)
 assert.equal(cpu.level, 0)
})

test('Compteur · activation et retrait sans seconde boucle', () => {
 const render = renderer()
 const doc = globalThis.document
 globalThis.document = {createElement: () => ({
  style: {}, setAttribute() {}, remove() {this.removed=true}
 })}
 try {
  const q = adaptiveQuality(render)
  assert.equal(q.toggle(), true)
  const hud = render.domElement.parentElement.child
  for (let i=0; i<=25; i++) q.frame(i*40)
  assert.match(hud.textContent, /25 FPS · 512×256 · L\d · 48 appels/)
  q.dispose()
  assert.ok(hud.removed)
 } finally { globalThis.document = doc }
})

test('Météo · passage au crépuscule et saturation de la brume', () => {
 assert.deepEqual(weatherLight(), {sun:1, ambient:1, water:1, fog:0})
 const dusk = weatherLight({night:.7})
 const night = weatherLight({night:2, storm:1, fog:1})
 for (const k of ['sun','ambient','water']) assert.ok(0 < night[k] && night[k] < dusk[k] && dusk[k] < 1)
 assert.equal(night.fog, 1)
 assert.ok(weatherLight({storm:1}).fog > 0)
 assert.match(waterGLSL, /float labFresnel/)
 assert.match(waterGLSL, /float labFoam/)
})

test('Three · relief et rugosité partagés, reproductibles et libérés', () => {
 for (const kind of ['steel','wood','stone','copper','paint']) {
  const mat = surface(T, kind, {color:0x151620, seed:9})
  assert.ok(mat.isMeshStandardMaterial)
  assert.equal(mat.color.getHex(), 0x151620)
  assert.equal(mat.roughnessMap, mat.bumpMap)
  const b = surface(T, kind, {seed:9}), c = surface(T, kind, {seed:8})
  assert.deepEqual(mat.bumpMap.image.data, b.bumpMap.image.data)
  assert.notDeepEqual(mat.bumpMap.image.data, c.bumpMap.image.data)
  let released = 0
  mat.bumpMap.addEventListener('dispose', () => released++)
  mat.dispose()
  b.dispose()
  c.dispose()
  assert.equal(released, 1)
 }
})

import {instanceLOD} from '../labs/shared/instances.js'
import {taskWorker} from '../labs/shared/task.js'
import {pack,unpack} from '../labs/shared/storage.js'

test('Profils · plafond, bascule manuelle et reprise automatique', () => {
 const q = adaptiveQuality(renderer('SwiftShader'))
 for (const [mode, max, ratio] of [['ultra',3,1.25],['high',2,1],['mobile',1,1],['eco',0,.8],['auto',0,.66]]) {
  q.setMode(mode)
  assert.equal(q.frame(100),true)
  assert.equal(q.frame(101),false)
  assert.equal(q.maxLevel,max)
  assert.equal(q.ratio,ratio)
  assert.equal(q.lower(),max>0)
  assert.ok(q.ratio<=ratio)
 }
 q.setMode('invalid')
 assert.equal(q.mode,'auto')
})

test('Instances · une seule série de transformations et deux géométries', () => {
 const low = new T.BoxGeometry(), high = new T.SphereGeometry(3)
 const batch = instanceLOD(T,[low,high],new T.MeshStandardMaterial(),15)
 const matrix = new T.Matrix4().makeTranslation(3,4,5)
 batch.mesh.setMatrixAt(3,matrix)
 batch.mesh.computeBoundingSphere()
 const radius = batch.mesh.boundingSphere.radius
 assert.equal(batch.setLevel(3),true)
 assert.equal(batch.setLevel(1),false)
 assert.equal(batch.mesh.geometry,high)
 batch.mesh.computeBoundingSphere()
 assert.ok(batch.mesh.boundingSphere.radius>radius)
 const actual = new T.Matrix4()
 batch.mesh.getMatrixAt(3,actual)
 assert.deepEqual(actual,matrix)
 batch.dispose()
})

test('Sauvegardes · JSON court, gzip et détection de données illisibles',async()=>{
 const payload={city:'Été',details:'coquillages'.repeat(1000)}
 const raw=JSON.stringify(payload)
 const compressed=await pack(raw)
 assert.equal(compressed.type,'application/gzip')
 assert.ok(compressed.size<raw.length)
 assert.deepEqual(await unpack(compressed),payload)
 const tiny=await pack('null')
 assert.equal(tiny.type,'application/json')
 assert.equal(await unpack(tiny),null)
 assert.equal(await unpack(undefined),undefined)
 await assert.rejects(unpack(new Blob(['bad'])))
})

test('Calcul de secours · mutation isolée et fermeture',async()=>{
 const worker=taskWorker('unavailable.js',p=>++p.step)
 const state={step:1}
 assert.equal(await worker.run(state),2)
 assert.equal(state.step,1)
 worker.dispose()
 await assert.rejects(worker.run(state),{name:'AbortError'})
})

import {weathered,wearMaterial} from '../labs/shared/light.js'

test('Équilibré · ajustement de résolution sans changer la géométrie',()=>{
 const r=renderer()
 r.info.render.triangles=12000
 const q=adaptiveQuality(r,{mode:'balanced',targetFPS:24})
 assert.equal(q.level,2)
 assert.equal(q.budgetScale,.75)
 assert.equal(q.distanceScale,.9)
 let t=0
 q.frame(t)
 for(let i=1;i<=20;i++) assert.equal(q.frame(t+=50),i===20)
 assert.equal(q.level,2)
 assert.equal(q.ratio,.94)
 const {mean,p95,calls,triangles,fps}=q.stats()
 assert.deepEqual({mean,p95,calls,triangles,fps},{mean:50,p95:50,calls:48,triangles:12000,fps:20})
 for(let i=1;i<=150;i++) assert.equal(q.frame(t+=40),i===150)
 assert.equal(q.ratio,1)
 q.setMode('mobile')
 assert.equal(q.level,1)
 assert.equal(q.ratio,1)
 assert.ok(q.budgetScale<.75)
 assert.ok(q.distanceScale<.9)
 q.dispose()
})

test('Vieillissement · cinq finitions, contrôle des bornes sans recompiler',()=>{
 const colors=new Set()
 for(const variant of ['steel','copper','stone','wood','paint']){
  const material=weathered(T,{variant,age:.4,salt:.2})
  const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
  material.onBeforeCompile(shader)
  const climate=shader.uniforms.labClimate.value
  assert.deepEqual(climate.toArray(),[.4,0,.2])
  const version=material.version
  assert.ok(wearMaterial(material,{wet:2,salt:-1}))
  assert.deepEqual(climate.toArray(),[.4,1,0])
  assert.equal(material.version,version)
  colors.add(shader.uniforms.labTint.value.getHex())
  material.dispose()
 }
 assert.equal(colors.size,5)
 assert.equal(wearMaterial(new T.MeshBasicMaterial(),{age:1}),false)
})

test('Ultra · conserve la densité du téléphone et borne les grandes surfaces',()=>{
 const keys=['devicePixelRatio','innerWidth','innerHeight']
 const previous=keys.map(key=>Object.getOwnPropertyDescriptor(globalThis,key))
 try {
  Object.assign(globalThis,{devicePixelRatio:2.75,innerWidth:390,innerHeight:844})
  const q=adaptiveQuality(renderer(),{small:true,mode:'ultra'})
  assert.equal(q.ratio,2.75)
  Object.assign(globalThis,{innerWidth:2560,innerHeight:1440})
  assert.ok(q.ratio**2*2560*1440<=5200001)
  q.lower()
  assert.ok(q.ratio**2*2560*1440<5200000)
 } finally {
  keys.forEach((key,i)=>{
   if(previous[i])Object.defineProperty(globalThis,key,previous[i])
   else delete globalThis[key]
  })
 }
})
