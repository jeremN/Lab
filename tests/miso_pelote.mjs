import assert from 'node:assert/strict'
import {kitten,choose,tick,toe} from '../labs/miso/dix/motion.mjs'
import {touches,grip} from '../labs/miso/dix/pelote.mjs'
for(const hz of [30,60,120]){
 const s=kitten()
 s.yaw=0
 const [x,y]=toe(s,0)
 assert.ok(touches(s,x,y,23))
 assert.ok(!touches(s,x+100,y,23))
 s.height=70
 assert.ok(!touches(s,x,y,23))
 choose(s,'catch')
 for(let i=0;i<hz;i++)tick(s,1/hz,145)
 const [a,b]=grip(s,1)
 assert.ok(a>0&&b>0)
 assert.ok(toe(s,0)[1]<-18&&toe(s,1)[1]>18)
}
console.log('Pelote · contact, hauteur et fermeture des pattes OK')
