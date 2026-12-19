import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../labs/havres/escadre.js',import.meta.url),'utf8')
function start(){
 const ui={},p={x:2828,y:180,a:Math.PI/2}
 const ctx={t:3,p,H:1344,depth:()=>1,$:id=>ui[id]??={selectedIndex:0,showModal(){this.open=true}}}
 vm.runInNewContext('const {hypot,min,max,round,cos,sin}=Math;'+code,ctx)
 const g=ctx.squadron()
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
 assert.equal(g.battle.fx.length,1)
 step(12);assert.equal(q.hp,q.maxHp)
 step(66);assert.equal(q.hp,q.maxHp-4)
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
