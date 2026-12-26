// Feed Blender the very same matrices used in the live animation.
import {bones,solve} from './squelette.mjs'
import {gait} from './appuis.mjs?v=90'
import {launch,sample} from './bond.mjs?v=90'
import {gesture} from './gestes.js'
const clips={}
for(const mode of ['sit','walk','run','rest','jump','stretch','roll','sleep']){
 const g=gait(),M=new Float32Array(12*bones.length)
 const state=({stretch:'walk',roll:'rest',sleep:'rest',jump:'walk'})[mode]||mode
 const mix={sit:0,walk:0,run:0,rest:0,[state]:1}
 const cycle={sit:64,walk:21,run:12,rest:64,jump:20,stretch:72,roll:72,sleep:64}[mode]
 const dt=1/24
 const jump=launch(0,0,0,{x:300,y:0},1,1)
 g.forward=mode==='walk'?80:mode==='run'?250:0
 g.effort=Number(g.forward>0)
 clips[mode]=[]
 for(let i=-cycle;i<cycle;i++){
  g.phase=(i+cycle)%cycle/cycle
  g.x+=g.forward*dt
  if(mode==='jump'&&i>=0)g.jump=sample(jump,dt)
  const height=solve(M,g,mix,0,-2.41,i*dt,dt,gesture(mode,i*dt))
  if(i>=0)clips[mode].push({height,M:Array.from(M)})
 }
}
console.log(JSON.stringify({bones,clips}))
