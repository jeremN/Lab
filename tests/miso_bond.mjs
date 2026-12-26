import assert from 'node:assert/strict'
import {launch,sample} from '../labs/miso/six/bond.mjs'
import {depth} from '../labs/miso/six/appuis.mjs'
for(const fps of [15,30,60,120]){
 for(const goal of [{x:72,y:418},{x:330,y:362},{x:190,y:90},{x:1100,y:500}]){
  let x=195,y=380,angle=-2.41
  const unit=.7
  let count=0
  while(true){
   const jump=launch(x,y,angle,goal,unit,depth)
   assert.ok(jump&&++count<6)
   assert.ok(Math.abs(jump.turn)<=Math.PI)
   let frame,peak=0
   do{
    frame=sample(jump,1/fps)
    peak=Math.max(peak,frame.height)
    assert.ok(frame.height>=0&&jump.elapsed<1.2)
   }while(!frame.done)
   assert.ok(peak>0)
   assert.equal(frame.height,0)
   assert.equal(frame.reach,0)
   angle=frame.angle
   x+=frame.dx*unit;y-=frame.dy*unit*depth
   if(jump.last)break
  }
  assert.ok(Math.abs(Math.hypot((goal.x-x)/unit,(goal.y-y)/unit/depth)-51)<.001)
  assert.equal(launch(x,y,angle,goal,unit,depth),null)
 }
}
console.log('Miso · bonds, courtes distances et réceptions OK')
