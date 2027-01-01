import {test} from 'node:test'
import assert from 'node:assert/strict'
import {island,restore,fresh,bed,serve,order,stars,gifts} from '../labs/patchwork/ile.mjs'
test('Semis, arrosage et reprise pendant la pousse',()=>{
 const g=fresh()
 bed(g,0,2,100);bed(g,0,1,100)
 const h=restore(JSON.stringify(g))
 bed(h,0,1,8099);assert.equal(h.bag[2],0)
 bed(h,0,1,8100);assert.equal(h.bag[2],1);assert.equal(h.beds[0],null)
})
test('Les six commandes sont possibles sans import ni achat',()=>{
 const g=fresh()
 assert.equal(serve(g,2),false)
 assert.equal(serve(g,1),true)
 assert.equal(g.bag[3],1)
 assert.equal(serve(g,1),false)
 g.bag[4]+=2
 for(let i=0;i<3;i++){
   bed(g,i,i,0);bed(g,i,i,0);bed(g,i,i,8000)
 }
 for(const i of [2,3,4,5,0]){
   assert.equal(order(g).dish,i)
   assert.ok(serve(g,i))
 }
 assert.equal(stars(g),6)
 assert.equal(g.tasks,6)
 assert.ok(g.bag.every(x=>x>=0))
})
test('Cadeaux compatibles avec la sauvegarde Florilège',()=>{
 assert.equal(gifts('{"total":7}'),2)
 assert.equal(gifts('bad'),0)
 assert.equal(gifts('{"total":-3}'),0)
})
test('Une autre partie ou une sauvegarde invalide ne sont jamais écrasées',()=>{
 let data='{}'
 globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s}}
 assert.equal(island().save(),false)
 assert.equal(data,'{}')
 data=null
 const a=island(),b=island()
 a.g.bag[0]++
 assert.ok(a.save())
 assert.equal(b.save(),false)
 assert.equal(restore(data).bag[0],2)
 delete globalThis.localStorage
})
