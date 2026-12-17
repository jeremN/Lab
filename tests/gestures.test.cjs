const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
function setup(){
 const canvas={after(){},setPointerCapture(){}}
 const document={createElementNS:()=>({append(){},setAttribute(){},removeAttribute(){},remove(){}})}
 const events=new EventTarget()
 const gestures=vm.runInNewContext(fs.readFileSync(__dirname+'/../labs/gestures.js','utf8')+'\nmapGestures',{document,addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events)})
 const camera={x:0,z:0,turn:0,scale:1}
 const project=(x,y)=>{
  const {turn,scale}=camera,c=Math.cos(turn)*scale,s=Math.sin(turn)*scale
  return {x:camera.x+c*x+s*y,z:camera.z+c*y-s*x}
 }
 const commits=[]
 const close=gestures(canvas,project,(x,z)=>{camera.x+=x;camera.z+=z},
  (turn,tilt,ratio)=>{camera.turn+=turn;camera.scale*=ratio},()=>true,
  (event,path)=>commits.push(path),()=>{})
 const fire=(type,id,x,y)=>canvas['onpointer'+type]({pointerId:id,clientX:x,clientY:y,button:0})
 return {fire,commits,canvas,close,project,camera,events}
}
test('Le point sous le centre du pincement reste ancré pendant la rotation',()=>{
 const {fire,commits,camera,project}=setup()
 fire('down',1,20,30)
 fire('move',1,40,30)
 fire('down',2,80,30)
 const before=project(60,30)
 fire('move',2,40,110)
 const after=project(40,70)
 assert(Math.hypot(before.x-after.x,before.z-after.z)<1e-8)
 assert.equal(camera.scale,.5)
 assert.equal(camera.turn,Math.PI/2)
 fire('up',2,40,110)
 fire('up',1,40,30)
 assert.equal(commits.length,0)
})
test('Zoom autour de la souris, annulation et fin de session',()=>{
 const {canvas,fire,commits,project,close}=setup()
 canvas.onwheel({clientX:87,clientY:45,deltaY:-90,preventDefault(){}})
 assert.deepEqual(project(87,45),{x:87,z:45})
 fire('down',1,18,19)
 fire('cancel',1,18,19)
 fire('up',1,18,19)
 assert.equal(commits.length,0)
 fire('down',2,18,19)
 fire('up',2,28,30)
 assert.equal(commits[0].length,2)
 close()
 assert.equal(canvas.onpointerdown,null)
})
test('Après un pincement, le doigt restant déplace la scène sans valider le trait',()=>{
 const {fire,commits,project,events}=setup()
 fire('down',1,20,20)
 fire('down',2,80,40)
 fire('move',2,100,60)
 fire('up',2,100,60)
 const before=project(20,20)
 fire('move',1,30,40)
 const after=project(30,40)
 assert(Math.hypot(before.x-after.x,before.z-after.z)<1e-8)
 fire('up',1,30,40)
 fire('down',3,20,20)
 events.dispatchEvent(new Event('blur'))
 fire('up',3,20,20)
 assert.equal(commits.length,0)
 fire('down',4,50,40);fire('up',4,50,40)
 assert.equal(commits.length,1)
})
