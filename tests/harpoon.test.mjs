import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const source=readFileSync(new URL('../labs/havres/battle.js',import.meta.url),'utf8')
function setup(rig='brig',kind=1){
 const ui={},p={x:10,y:15,a:0,v:0,load:0},target={x:65,y:15,kind}
 const log={wrecks:[]}
 const ctx={t:4,rig,p,goal:null,$:id=>ui[id]??={},report(){},depth:()=>1,addEventListener(){}}
 vm.runInNewContext('const {hypot,min,max,round,cos,sin}=Math;'+source,ctx)
 const battle=ctx.seaBattle([],()=>false,log)
 const tick=()=>battle.haul(.05,(o,x,y)=>{o.x+=x;o.y+=y})
 return {battle,tick,p,target,ui,log}
}
test('Harpon · le galion déplace davantage le sloop que l’inverse',()=>{
 function pull(rig,kind){
  const {battle,tick,p,target,ui}=setup(rig,kind)
  battle.assault(target);ui.harpoon.onclick()
  for(let i=0;i<12;i++)tick()
  assert.equal(battle.link,target)
  return [p.x,65-target.x]
 }
 const light=pull('sloop',2),heavy=pull('galleon',0)
 assert.ok(light[0]>heavy[0]&&heavy[1]>light[1])
})
test('Harpon · rupture et fin de rencontre',()=>{
 const {battle,tick,target,ui}=setup()
 battle.assault(target);ui.harpoon.onclick()
 target.x+=25;tick();assert.equal(battle.link,null)
 target.x-=25;ui.harpoon.onclick();battle.end();assert.equal(battle.link,null)
})
test('Épave · treuil puis disparition du butin',()=>{
 const {battle,tick,ui,log}=setup()
 const wreck={x:60,y:15,born:0}
 log.wrecks.push(wreck);tick();ui.tow.onclick();tick()
 assert.ok(wreck.x<60)
 log.wrecks.pop();tick();assert.equal(battle.link,null)
})
