import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const c=runInNewContext(readFileSync(new URL('../labs/faubourgs/convoy.js',import.meta.url),'utf8')+'\nconvoy')
const dry=(a,b)=>[[a.x,a.z],[b.x,b.z]]
const hall={kind:'Halle',x:0,z:0,w:1},store={kind:'Entrepôt',x:3,z:2,w:1,stage:3}
test('Une seule facture, aucun déchargement en double, y compris après interruption',()=>{
 const v={claims:7,coins:7,wood:0,neighbors:[12,12,12]}
 const s={...store,stock:6}
 const link=c.inspect(v,1,[hall,s],dry)
 assert.ok(c.dispatch(v,1,link,[2,5]))
 assert.ok(!c.dispatch(v,1,link,[2,5]))
 assert.equal(v.coins,5)
 assert.equal(v.neighbors[1],7)
 assert.ok(!c.travel(v,1,null))
 assert.equal(v.cargo[1].done,0)
 c.travel(v,1,link)
 const copy={claims:7}
 c.restore(copy,JSON.parse(JSON.stringify(v)))
 assert.equal(copy.cargo[1].done,v.cargo[1].done)
 s.stock=16
 for(let i=0;i<5;i++)assert.ok(!c.travel(copy,1,link))
 assert.equal(copy.cargo[1].done,1)
 s.stock=12
 assert.ok(c.travel(copy,1,link))
 assert.ok(!c.travel(copy,1,link))
 assert.equal(s.stock,17)
})
test('Les maisons sur la route directe sont contournées',()=>{
 const items=[hall,store,{kind:'Maison',x:0,z:-8,w:3,d:3}]
 const {path}=c.inspect({},1,items,dry)
 for(let i=0;i<100;i++){
  const [x,z]=c.position(path,i/100)
  assert.ok(Math.hypot(x,z+8)>2)
 }
 assert.equal(c.inspect({},1,items,()=>null),undefined)
})
test('Prix conservé au départ et anciennes sauvegardes sans cargaison',()=>{
 const v={claims:7,coins:2}
 const link=c.inspect(v,2,[hall,{...store,stock:5}],dry)
 assert.ok(c.dispatch(v,2,link,[3,9]))
 for(let i=0;i<5;i++)c.travel(v,2,link)
 assert.equal(v.coins,11)
 assert.equal(link.stores[0].stock,2)
 const old={}
 c.restore(old,{})
 assert.equal(old.caravans,false)
 c.restore(v,{cargo:[{qty:99,paid:4,done:1,x:0,z:0}]})
 assert.equal(v.cargo[0],null)
})
