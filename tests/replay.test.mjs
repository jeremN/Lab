import test from 'node:test'
import assert from 'node:assert/strict'
import {timeline} from '../labs/shared/timeline.js'
import {framing,tape,remember} from '../labs/sillage/recorder.js'
import {duel} from '../labs/sillage/sim.js'

test('Huit secondes bornées à 24 images par seconde, sans double au retour',()=>{
 const t=timeline(8,24)
 let calls=0
 const sample=()=>({id:++calls})
 for(let i=0;i<=12000;i++)t.take(i/120,sample)
 assert.equal(calls,2401)
 assert.equal(t.length,193)
 assert.equal(t.at(-2).time,92)
 assert.equal(t.at(999).time,100)
 t.take(100,sample,true)
 assert.equal(calls,2401)
 t.clear()
 assert.equal(t.at(0),null)
 t.take(0,sample)
 assert.equal(t.length,1)
})
test('Les positions enregistrées et la simulation restent indépendantes',()=>{
 tape.clear()
 const g=duel(7,1,()=>{},'inertia','mante',null,'bastide')
 g.range.arm('swarm')
 for(let i=0;i<240;i++){
  g.step({x:0,y:.3,fire:i===0},1/120)
  remember(g,[],[])
 }
 const position=g.player.y
 const shot=tape.at(8)
 assert.ok(shot.shots.length>0)
 assert.notEqual(shot.p.y,position)
 assert.equal(framing(shot,'missile',1,0).label,'Missile')
 for(const mode of ['missile','deck','orbit','chase']){
  for(let i=tape.length-1;i>=0;i--){
   const f=tape.at(i)
   const {eye,look}=framing(f,mode,.46,1)
   assert.ok([...eye,...look].every(Number.isFinite))
  }
 }
 assert.equal(g.player.y,position)
 assert.ok(Math.abs(g.time-tape.at(tape.length-1).time-4/120)<1e-8)
})
