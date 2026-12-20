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
