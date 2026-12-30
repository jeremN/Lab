import test from 'node:test'
import assert from 'node:assert/strict'
import {init,command,bot,step,resume} from '../labs/vigiles/arena.mjs'
import {surface,audit} from '../labs/shared/surface.mjs'
test('ownership, targets and modes',()=>{
 const g=init(),copy=structuredClone(g)
 for(const o of [{id:4,target:4,stance:'hold'},{id:1,target:9,stance:'rush'},null,{id:0,target:1,stance:'override'}])assert.equal(command(g,0,o),false)
 assert.deepEqual(g,copy)
 assert.ok(command(g,0,{id:1,target:4,stance:'rush'}))
})
test('repeatable match with reload and terminal state',()=>{
 const play=g=>{for(let i=0;i<5000&&g.winner===-1;i++){
  if(g.tick%20===0)for(const u of g.units)command(g,u.team,bot(g,u))
  step(g)
 }}
 const g=init(),h=init()
 play(g)
 for(let i=0;i<17;i++){if(!i)for(const u of h.units)command(h,u.team,bot(h,u));step(h)}
 const saved=resume(JSON.stringify(h));play(saved);step(saved)
 assert.deepEqual(saved,g);assert.ok(g.winner>=0)
 assert.throws(()=>resume('{"version":42}'))
})
test('tile normals and mesh diagnostic',()=>{
 assert.deepEqual([...surface({data:[44,44,44,255],width:1,height:1},'normal')],[128,128,255,255])
 assert.deepEqual(audit({xyz:[0,0,0,1,0,0,0,1,0],ix:[0,1,2,1,1,2],uv:[0,0,1,0,0,1]}),{flat:1,collapsed:1})
})
import {network,sight,build,automate} from '../labs/vigiles/industry.mjs'
test('logistique, brouillard et production persistante',()=>{
 const g=init()
 assert.equal(sight(g,0).units.length,4)
 assert.ok(!build(g,0,1,'mine'))
 assert.ok(build(g,0,0,'factory'))
 g.teams[0].ore=45
 assert.ok(build(g,0,0,'air'))
 for(let i=0;i<90;i++)step(g)
 assert.equal(resume(JSON.stringify(g)).units[16].kind,'air')
 g.nodes[4].owner=0;assert.equal(network(g,0).size,1)
 g.nodes[1].owner=0;assert.equal(network(g,0).size,3)
})
test('industrial match',()=>{
 const g=init()
 for(let i=0;i<4000&&g.winner<0;i++){
  if(i%20===0){
   for(let j=0;j<4;j++)automate(g,j)
   for(const u of g.units)command(g,u.team,bot(sight(g,u.team),u))
  }
  step(g)
 }
 assert.ok(g.winner>=0&&g.units.length>16&&g.units.length<=40)
})
