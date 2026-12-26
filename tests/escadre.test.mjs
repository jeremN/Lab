import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/havres/escadre.js',import.meta.url),'utf8')
function start(count=6,admiral=-1){
 const ui={},p={x:2828,y:180,a:Math.PI/2}
 const ctx={t:3,p,H:1344,depth:()=>1,$:id=>ui[id]??={selectedIndex:0,value:'ball',style:{setProperty(){},getPropertyValue(){}},classList:{toggle(){}},showModal(){this.open=true}}}
 vm.runInNewContext('const {hypot,min,max,round,cos,sin}=Math;'+code,ctx)
 const g=ctx.squadron(null,count,admiral)
 function step(n){
  for(let i=0;i<n&&!ui.afterLine?.open;i++){
   ctx.t+=1/60;g.step(1/60)
  }
 }
 return {ui,p,g,step}
}
test('Escadres · les boulets ont un temps de vol et le rechargement bloque le tir',()=>{
 const {ui,g,step}=start(),q=g.battle.target
 ui.ammo={value:'ball'}
 ui.salvo.onclick();ui.salvo.onclick()
 assert.equal(g.battle.fx.length,4)
 assert.equal(new Set(g.battle.fx.map(f=>f.start)).size,4)
 assert.equal(g.battle.fx.reduce((sum,f)=>sum+f.damage,0),4)
 step(12);assert.equal(q.hp,q.maxHp)
 step(78);assert.equal(q.hp,q.maxHp-4)
})
test('Escadres · la bataille peut se terminer sans intervention sur les points de vie',()=>{
 const {ui,g,step,p}=start()
 ui.ammo={value:'ball'}
 ui.lineOrder.selectedIndex=1
 for(let i=0;i<120&&!ui.afterLine?.open;i++){
  const q=g.battle.target
  p.a=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2
  ui.salvo.onclick();ui.pump.onclick();ui.evade.onclick()
  step(60)
 }
 assert.match(ui.resultLine.textContent,/Victoire/)
})
test('Campagne · la prise est unique et la retraite préserve les possessions',()=>{
 const ctx={}
 vm.runInNewContext(code,ctx)
 const s={owners:[0,1,1,2],renown:[2,0,0],sortie:3,banner:0,coin:3,wins:4,p:{x:1,y:2}}
 const victory=ctx.campaignResult(s,true)
 assert.equal(victory.coin,21)
 assert.equal(victory.owners[3],0)
 assert.equal(victory.renown[0],7)
 assert.equal(victory.wins,5)
 assert.equal(ctx.campaignResult(victory,true),null)
 const loss=ctx.campaignResult(s,false)
 assert.equal(loss.coin,0)
 assert.equal(loss.owners[3],2)
 assert.deepEqual(loss.p,s.p)
 assert.equal(loss.wins,4)
})
test('Ricochet · même double impact à 60 images par seconde et en une seule image',()=>{
 for(const frames of [1,60]){
  const ctx={t:0}
  vm.runInNewContext('const {hypot,cos,sin}=Math;'+code,ctx)
  const ships=[20,50,73,93].map(x=>({x,y:0,a:Math.PI/2,kind:1,hp:7,ally:x===20}))
  const f={from:[0,0],to:[100,0],start:0,duration:1,struck:[],progress:0}
  for(let i=1;i<=frames&&!f.hit;i++){
   ctx.t=i/frames
   ctx.skipStep(f,ships,()=>true)
  }
  assert.deepEqual(ships.map(o=>o.hp),[7,5,6,7])
  assert.ok(f.hit&&f.x<74)
 }
})
test('Ricochet · un haut-fond arrête le tir avant le deuxième navire',()=>{
 const ctx={t:1}
 vm.runInNewContext('const {hypot,cos,sin}=Math;'+code,ctx)
 const ships=[52,81].map(x=>({x,y:0,a:0,kind:1,hp:7}))
 const f={from:[0,0],to:[100,0],start:0,duration:1,struck:[],progress:0}
 ctx.skipStep(f,ships,x=>x<63||x>66)
 assert.deepEqual(ships.map(o=>o.hp),[5,7])
 assert.ok(f.hit&&f.x>=63&&f.x<=66)
})
test('Les grandes escadres utilisent les effectifs réels pour le bilan',()=>{
 for(const size of [12,18]){
  const {ui,p,g,step}=start(size,2)
  assert.equal(p.maxHp,16)
  assert.equal(g.ships.length,size*2-1)
  for(const o of g.ships)if(!o.ally)o.hp=0
  step(1)
  assert.ok(ui.resultLine.textContent.includes(size+' coulés'))
 }
})
test('Écran circulaire · espacement des escortes et feu autonome',()=>{
 const ctx={}
 vm.runInNewContext('const {cos,sin}=Math;'+code,ctx)
 for(let n=1;n<18;n++){
  const slots=Array.from({length:n},(_,i)=>ctx.screenPoint({x:30,y:0,a:.3},i,n))
  for(const a of slots)for(const b of slots)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>24)
 }
 const {ui,g,step}=start(18)
 ui.lineOrder.selectedIndex=6
 step(180)
 assert.ok(g.ships.some(s=>s.ally&&s.reload>0))
 assert.ok(g.ships.every(s=>Number.isFinite(s.x+s.y)))
})
