import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const script=readFileSync(new URL('../labs/havres/courrier.js',import.meta.url),'utf8')
function setup(courier){
 const ui={},p={x:0,y:0},battle={},log={pin:-1,goods:Array(13).fill(5)},convoy=[{path:[1,2]},{path:[1,2]}]
 const ctx={p,ashore:null,shoalPin:false,coin:0,save(){},report(){},boardingAction(k,panic,cb){ctx.resolve=cb},
  $:id=>ui[id]??={close(){}}}
 vm.runInNewContext('const {hypot,min,round,floor}=Math;'+script,ctx)
 const job=ctx.mailContract({courier},log,convoy,battle)
 return {job,log,ui,p,ctx,battle,convoy}
}
test('Ancienne sauvegarde et progression invalide',()=>{
 assert.equal(setup().log.courier.phase,'idle')
 assert.equal(setup({phase:'lost',freed:true}).log.courier.freed,false)
 assert.equal(setup({phase:'sail',miles:Infinity}).log.courier.miles,0)
})
test('Repli, nouvel abordage, attente et reprise',()=>{
 const {job,ui,log,p,ctx,battle}=setup()
 ui.mailOrder.onclick()
 job.step(1)
 assert.equal(ui.rescue.hidden,true)
 Object.assign(p,job.mark)
 ui.rescue.onclick()
 ctx.resolve(false,true)
 assert.equal(log.courier.phase,'rescue')
 ui.rescue.onclick()
 ctx.resolve(true,true)
 job.step(1)
 assert.equal(log.courier.miles,10)
 battle.target={}
 job.step(2)
 battle.target=null;p.x-=200
 job.step(3)
 assert.equal(log.courier.miles,10)
 assert.deepEqual(setup(log.courier).job.mark,job.mark)
})
for(const freed of [true,false])test('Paiement unique, captifs libérés = '+freed,()=>{
 const {job,p,log,ctx}=setup({phase:'sail',freed})
 for(let i=0;i<500&&job.mark;i++){
  Object.assign(p,job.mark)
  job.step(.1)
 }
 assert.equal(log.courier.phase,'paid')
 assert.equal(log.goods[7],7)
 assert.equal(ctx.coin,freed?32:24)
 const again=setup(log.courier)
 again.job.step(1)
 assert.equal(again.ctx.coin,0)
})
