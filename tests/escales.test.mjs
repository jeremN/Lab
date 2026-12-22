import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'

const {initial,valid,act}=runInNewContext(readFileSync(new URL('../labs/iles-ambre/archipel.js',import.meta.url),'utf8')+'\nArchipel')
test('Une action impossible ne consomme aucune marée',()=>{
 const v=initial()
 for(const a of ['mail','search',0,-1,1.1,3,'unknown'])assert.ok(!act(v,a))
 assert.equal(v.turn,0)
 act(v,'plant')
 assert.ok(!act(v,'plant'))
 assert.equal(v.turn,1)
})
test('Les graines suivent le bateau et ne sont livrées qu’une fois',()=>{
 const v=initial()
 for(const a of ['wait','mail',2,1,0])assert.ok(act(v,a))
 assert.equal(v.received,2)
 assert.equal(v.mail,0)
 assert.ok(!act(v,'mail'))
 act(v,1)
 assert.equal(v.coast[1],2)
})
test('Rallumer le phare avec reprise à chaque étape',()=>{
 let v=initial()
 for(const a of ['plant','mail',1,'wait','plant','mail','search',2,'plant','mail','search',0,'search']){
  assert.ok(act(v,a))
  v=JSON.parse(JSON.stringify(v))
  assert.ok(valid(v))
 }
 assert.equal(v.relics,7)
 act(v,'wait')
 assert.ok(!act(v,'search'))
})
test('Écarter les sauvegardes incohérentes',()=>{
 for(const patch of [{turn:-1},{port:3},{mail:1,received:1},{coast:[1,3]},{coast:[1,5,3]},{relics:8}])assert.ok(!valid({...initial(),...patch}))
 assert.ok(!valid(null))
})
