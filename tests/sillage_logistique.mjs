import assert from 'node:assert/strict'
import {init,order,step,dispatch,forecast,distance,mass} from '../labs/sillage/rts/orbites.mjs'
import {task,build,allies,capacity} from '../labs/sillage/rts/logistique.mjs'

function run(g,seconds,combat=false){
 for(let i=0;i<seconds;i++)step(g,1,combat)
}
{
 const g=init(),q=g.ships[2],initial=mass(q)
 order(q,task(g,q,'mine'))
 const prediction=forecast(g,2,500).at(-1)
 assert.equal(g.yard.stock[0],72000)
 run(g,prediction.t,true)
 assert.equal(distance(q,prediction),0)
 assert.equal(q.order.mode,'dock')
 assert.equal(q.ore,capacity(q))
 assert.ok(mass(q)>initial)
 assert.equal(g.yard.metal,20000)
 run(g,1100-g.time,true)
 assert.equal(q.ore,0)
 assert.equal(g.yard.metal,56000)
 assert.equal(g.yard.stock[0],36000)
 assert.ok(build(g,'cruiser'))
 assert.equal(g.yard.metal,8000)
 assert.ok(!build(g,'corvette'))
 run(g,419)
 assert.equal(g.ships.length,6)
 run(g,1)
 const ship=g.ships[6]
 assert.equal(ship.kind,'cruiser')
 assert.equal(ship.id,6)
 assert.equal(ship.team,0)
 assert.equal(ship.hp,ship.maxHp)
 dispatch(g,[0,1,2,6],{mode:'go',x:-4200,y:500},'wedge')
 assert.equal(new Set(allies(g).map(s=>s.order.y)).size,4)
}
{
 const g=init(),q=g.ships[0],a=g.ships[2]
 q.ammo=0;q.fuel/=2
 order(q,task(g,q,'supply'))
 run(g,90)
 assert.equal(a.cargo,72000)
 run(g,560)
 assert.ok(a.cargo<70000)
 assert.equal(q.ammo,8)
 assert.ok(q.fuel>3990)
 a.hp=0
 assert.equal(task(g,q,'supply'),null)
 q.reactor=74;q.hp=37;q.ammo=0;q.breaches=2
 order(q,task(g,q,'dock'))
 run(g,2500)
 assert.equal(q.reactor,100)
 assert.equal(q.hp,q.maxHp)
 assert.equal(q.breaches,0)
 assert.equal(q.ammo,8)
}
{
 const g=init()
 assert.equal(build(g,'cruiser'),false)
 assert.ok(build(g,'corvette'))
 assert.equal(build(g,'corvette'),false)
 run(g,180)
 assert.equal(allies(g).length,4)
 g.yard.metal=100000
 for(let i=0;i<2;i++){assert.ok(build(g,'corvette'));run(g,180)}
 assert.equal(build(g,'corvette'),false)
 const a=g.ships[2]
 order(a,task(g,a,'mine',5))
 a.hp=0;run(g,500)
 assert.equal(g.yard.stock[1],54000)
}
console.log('Quai 07 · extraction, transferts, chantier et renforts OK')
