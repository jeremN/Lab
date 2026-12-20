import test from 'node:test'
import assert from 'node:assert/strict'
import {cameraMode,orbitStep} from '../labs/emergence/camera.js'

test('Cinéma · la rotation est indépendante de la cadence, sans saut à la reprise',()=>{
 const turn=n=>Array.from({length:n}).reduce(angle=>orbitStep(angle,1/n),0)
 assert.ok(Math.abs(turn(30)-turn(60))<1e-10)
 assert.equal(orbitStep(0,200),orbitStep(0,.1))
 assert.equal(orbitStep(1,-1),1)
})

test('Cinéma · éclairage local, interruption au toucher et restauration par Échap',()=>{
 const elements={}
 const dialog={
  open:true,controlsAbort:new AbortController(),
  classList:{add(){},remove(){}},
  querySelector:id=>elements[id]??={focus(){},setAttribute(){}}
 }
 const canvas=new EventTarget()
 const view={lon:1,lat:.6,zoom:18,pitch:.76,bearing:2,sun:.22}
 let paused=false
 cameraMode(dialog,view,canvas,true,()=>{},()=>paused=true)
 elements['#cinematic'].onclick()
 assert.equal(paused,true)
 assert.equal(view.rotating,false)
 elements['#spin'].onclick()
 assert.equal(view.rotating,true)
 canvas.dispatchEvent(new Event('pointerdown'))
 assert.equal(view.rotating,false)
 elements['#lighting'].value='night'
 elements['#lighting'].onchange()
 assert.equal(view.lighting,'night')
 assert.equal(view.sun,.22)
 view.bearing=4
 view.zoom=5
 elements['#filmAngle'].onclick()
 const event=new Event('cancel',{cancelable:true})
 dialog.oncancel(event)
 assert.ok(event.defaultPrevented)
 assert.equal(view.bearing,2)
 assert.equal(view.zoom,18)
 assert.equal(view.pitch,.76)
 assert.equal(view.lighting,'')
 assert.equal(elements['#filmBar'].hidden,true)
})
