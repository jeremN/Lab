import test from 'node:test'
import assert from 'node:assert/strict'
import {dispatch} from '../labs/flottaison/secours.mjs'
import {create,connected} from '../labs/flottaison/drift.js'
import {fresh,advance} from '../labs/veille/vigil.mjs'
import {night} from '../labs/veille/nights.mjs'
import {escort} from '../labs/veille/chronicle.mjs'
import {intercept} from '../labs/braise/vallee.mjs'
test('Flottaison · estimation sans débit puis réouverture des logements',()=>{
 const g=create()
 for(const e of g.links)e.broken=true
 g.jobs[1]=0
 const prev=structuredClone(g)
 assert.deepEqual(dispatch(g),{sites:1,cost:1})
 assert.deepEqual(g,prev)
 dispatch(g,true)
 assert.deepEqual(connected(g).map(p=>p.type),['beacon','home'])
})
test('Veille · un automate ne traverse qu’un Silence',()=>{
 const s=fresh(33)
 while(night(s)!==3)s.day++
 s.scouts=3;s.route=0
 const stalled=structuredClone(s)
 advance(stalled)
 assert.equal(stalled.scouts,3)
 assert.ok(escort(s));assert.ok(!escort(s))
 advance(s)
 assert.equal(s.scouts,2);assert.ok(!s.escort)
})
test('Braise · le premier mur ennemi intercepte le tir tendu',()=>{
 const wall={type:'wall',team:1,hp:3,x:3,y:0}
 const s={units:[{...wall,x:6},{...wall,x:1,team:0},wall]}
 const p={team:0,x:0,y:0,tx:8,ty:0}
 assert.equal(intercept(s,p),wall)
 for(const extra of [{r:2},{airborne:true},{tx:2},{ty:6}])assert.equal(intercept(s,{...p,...extra}),null)
})
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('Filon · la seconde passe ne dépasse pas le seuil de réserve',()=>{
 const script=readFileSync(new URL('../labs/filon/industry.js',import.meta.url),'utf8')
 const g={blocks:{'0,0':'mill','0,1':'belt','0,2':'base'},rules:{'0,0':{reserve:1}}}
 const context={g,net:{keys:Object.keys(g.blocks),bins:[[4,2,0,0]],mills:['0,0'],drills:[]},near:()=>0,routesToBin:()=>new Map([['0,0','0,1']])}
 const plan=runInNewContext(script+';schedule(net)',context)
 assert.deepEqual([...plan.bin],[2,1,0,1])
 assert.equal(plan.spent,3)
 assert.equal(plan.status.get('0,0').reason,'Réserve protégée')
 delete g.rules['0,0']
 assert.deepEqual([...runInNewContext('schedule(net)',context).bin],[0,0,0,2])
})
