import assert from 'node:assert/strict'
import {dispatch,service,clearance,validDistricts} from '../labs/emergence/ports.js'
import {relayNetwork} from '../labs/emergence/relais.js'
const cities=Array.from({length:4},(_,k)=>({k,pop:20,grain:60,depot:{oil:2}}))
const g={orbit:{},cities},a=cities[0]
assert.equal(relayNetwork(g).size,0)
assert.ok(dispatch(g,a,0))
assert.equal(a.grain,48)
assert.equal(relayNetwork(g).get(0).solar,5)
assert.equal(dispatch(g,a,0),false)
assert.equal(a.grain,48)
const d=g.orbit.districts[0]
d.mode='water'
assert.equal(relayNetwork(g).get(0).scan,true)
for(let turn=1;turn<=8;turn++){
 service(g,turn);service(g,turn)
 assert.equal(d.supply,8-turn)
}
assert.equal(relayNetwork(g).size,0)
a.power={balance:-1}
assert.ok(clearance(g,a))
a.power.balance=0
assert.ok(dispatch(g,a,9))
assert.equal(a.depot.oil,1)
assert.equal(a.grain,43)
assert.equal(d.supply,8)
assert.equal(d.flights,2)
assert.ok(dispatch(g,cities[1],9))
assert.ok(dispatch(g,cities[2],9))
assert.equal(dispatch(g,cities[3],9),false)
assert.deepEqual(relayNetwork(JSON.parse(JSON.stringify(g))),relayNetwork(g))
console.log('Districts · réserves, missions, sauvegarde et limites OK')
assert.ok(validDistricts(g,9))
assert.ok(validDistricts({orbit:{}},9))
assert.ok(!validDistricts({orbit:{districts:[d,d]},cities},9))
assert.ok(!validDistricts({orbit:{districts:[{...d,supply:500}]},cities},9))
