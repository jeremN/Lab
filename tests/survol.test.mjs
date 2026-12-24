import test from 'node:test'
import assert from 'node:assert/strict'
import {coverage,measures} from '../labs/emergence/survol.js'
test('Les observations franchissent le méridien et respectent les largeurs de balayage',()=>{
 const fleet=[{id:1,phase:2},{id:4,station:true,phase:95}]
 assert.deepEqual(coverage(96,{phase:91,fleet}),['Aurore','Satellite 1','Station 4'])
 assert.deepEqual(coverage(101,{phase:94,fleet}),[])
})
test('Les mesures ignorent les villes absentes et ne dupliquent pas la saison en cours',()=>{
 const city={k:12,pop:9}
 const history=[{turn:0,towns:[[12,6]]},{turn:4,towns:[[13,19]]},{turn:8,towns:[[12,7]]}]
 assert.deepEqual(measures({epoch:{history}},city,8),[[0,6],[8,9]])
 assert.deepEqual(measures({},city,8),[[8,9]])
})
