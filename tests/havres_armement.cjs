const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const ports=Array(10).fill(null).concat([[2400,220],[3140,220],[3140,1030]])
const [a,b,c]=ports.slice(10)
const ctx={trip:{ports,names:[]},protectedFlag:()=>false,p:{x:0,y:0},cruising:{battle:{}},
 t:0,report(){},save(){},embargo:()=>false,coin:0}
for(const k of ['min','max','hypot','sin','cos'])ctx[k]=Math[k]
vm.runInNewContext(fs.readFileSync('labs/havres/armement.js','utf8'),ctx)
function load(prior){
 const ships=[[a,[2400,268],[3140,268],b],[b,[3260,250],[3260,1030],c]].map(path=>({path,name:'Indiennes'}))
 const log={raids:true,goods:Array(13).fill(5),banner:0}
 const firm=ctx.armement(ships,log,prior)
 return {ships,log,firm}
}
assert.ok(load({}).ships[2].hidden)
const {ships,log,firm}=load({armada:[{a:10,b:12,x:a[0],y:a[1],leg:1,captain:1}]})
const ship=ships[2],r=ship.record
assert.ok(ship.path.includes(b))
r.next=11
firm.unload(ship)
assert.deepEqual([ctx.coin,r.a,r.b,r.leg,log.goods[12]],[12,12,11,1,6])
const pirate={base:a,x:ship.x,y:ship.y}
ships.push(pirate)
firm.sail(ship)
assert.ok(r.raided)
firm.unload(ship)
assert.equal(ctx.coin,12)
r.escort=true
firm.sail(ship)
assert.equal(pirate.away,20)
assert.equal(ship.guard.hidden,false)
assert.deepEqual(load(JSON.parse(JSON.stringify(log))).log.armada[0].profit,12)
assert.ok(load({armada:[{...r,leg:99}]}).ships[2].hidden)
