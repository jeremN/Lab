import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {adaptiveQuality} from '../labs/shared/lab.js'
import {gait,walk} from '../labs/shared/gait.js'
import {walkers} from '../labs/emergence/pedestrians.js'

test('Marche · distance parcourue indépendante du nombre d’images et arrêt au poste',()=>{
 const a=gait(1),b=gait(1)
 for(let i=0;i<60;i++)walk(a,1/60,1/60,0,.24)
 for(let i=0;i<12;i++)walk(b,1/12,1/12,0,.24)
 assert.ok(Math.abs(a.swing-b.swing)<1e-10)
 const phase=a.stride
 walk(a,1,0,Math.PI,.24)
 assert.ok(Math.abs(a.swing)<.001)
 assert.equal(a.stride,phase)
 const turn=gait(0,Math.PI-.02)
 walk(turn,.1,.1,-Math.PI+.02,.25)
 assert.ok(turn.yaw>Math.PI&&turn.yaw<Math.PI+.02)
})

test('Émergence · les piétons croisés restent sur le même trottoir',()=>{
 const positions=[]
 const add=(batch,x,y)=>{if(batch==='head')positions.push(y)}
 const frame=walkers({k:1,pop:20},{length:1,sample:x=>({x,y:0})},1,false,add,'body','head')
 frame(0);frame(.4)
 assert.equal(positions.length,6)
 assert.ok(positions.every(y=>y===.000604))
})

test('Max · le chargement à distance et la résolution baissent avec la cadence',()=>{
 const q=adaptiveQuality({getContext:()=>({getExtension:()=>null,getParameter:()=> 'GPU'}),domElement:{}},{mode:'max'})
 assert.equal(q.budgetScale,1.5)
 assert.equal(q.ratio,1.5)
 assert.ok(q.distanceScale>1.24)
 for(let i=0;i<=10;i++)q.frame(i*100,30)
 assert.equal(q.level,2)
 assert.equal(q.budgetScale,1)
 assert.ok(q.ratio<1.5)
})

test('Canvas · appareil modeste, cadence, P95 et ancien profil restauré',()=>{
 const code=readFileSync(new URL('../labs/shared/canvas-budget.js',import.meta.url),'utf8')+';canvasBudget(30)'
 const context={devicePixelRatio:3,navigator:{hardwareConcurrency:4}}
 const q=runInNewContext(code,context)
 assert.equal(q.ratio(),1.5)
 for(let i=0;i<40;i++)q.sample(.05,()=>{})
 assert.equal(Math.round(q.stats().fps),20)
 assert.equal(q.stats().p95,50)
 for(const name of ['auto','max','eco','high','balanced','ultra']){
  const old=runInNewContext(code,{...context,localStorage:{getItem:()=>name}})
  assert.equal(old.mode,name)
  assert.ok(old.detail>=0&&old.detail<=3)
 }
})
