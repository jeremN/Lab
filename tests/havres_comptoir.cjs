const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const context={...Object.fromEntries(['min','max','hypot'].map(k=>[k,Math[k]])),W:3456,H:1344,coin:0,report(){},block:false}
vm.runInNewContext('const embargo=()=>block;'+fs.readFileSync(__dirname+'/../labs/havres/comptoir.js','utf8'),context)
const log={goods:[5,9],docks:[{x:1,y:3},{x:66,y:48}]}
context.trip={ports:[[0,1],[220,4]],names:['A','B']}
const merchant={name:'Indiennes',path:context.trip.ports}
const company=context.comptoir(log,[merchant],{})
company.arrive(merchant,1)
assert.equal(context.coin,0)
merchant.link.paid=true
company.arrive(merchant,1)
assert.equal(context.coin,4)
context.block=true
company.arrive(merchant,1)
assert.equal(log.goods[0],4)
assert.equal(context.coin,4)
for(let i=0;i<5;i++)context.damagePier(log,2,2,13)
assert.equal(log.docks[0].loss,3)
assert.equal(log.docks[1].loss,0)
console.log('Fret, blocus et impacts localisés OK')
