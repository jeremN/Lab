import test from 'node:test'
import assert from 'node:assert/strict'
import {level,attitude,energy,propagate,foam,boundary,waves} from '../labs/shared/swell.js'
import {level as cityLevel} from '../labs/flottaison/sea.js'
import Shore from '../labs/estran/hydro.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} ≠ ${b}`)

test('Le spectre commun suit le vent et les coques tournent avec le champ',()=>{
 assert.equal(globalThis.LabSwell.waves,waves)
 for(const t of [0,1.25,12.3,665]){
  const h=level(2.6,-7.2,t,1.1,.2,0)
  close(h,level(7.2,2.6,t,1.1,.2,Math.PI/2))
  close(h,cityLevel(2.6,-7.2,t,1.1,.2,0))
  const [y,rx,rz]=attitude(2.6,-7.2,t,1.1,.3,.2,0)
  const [other,ax,az]=attitude(7.2,2.6,t,1.1,.3,.2,Math.PI/2)
  close(y,other);close(rx,az);close(rz,-ax)
 }
})

test('Propagation continue, abri et dissipation indépendants du pas',()=>{
 close(propagate(propagate(1,2),3),propagate(1,5))
 assert.equal(propagate(1,0,.2,1),0)
 assert.equal(energy(2,0),0)
 assert.equal(energy(2,1),1)
 close(energy(.5),.25)
 assert.ok(energy(.5,.05)<energy(.5,.75))
 close(foam(.8,0,.2),foam(foam(.8,0,.1),0,.1))
 assert.equal(foam(.2,.8,.2),.8)
 assert.equal(foam(1,0,50),0)
})

test('Estran · le forçage périodique respecte le bord choisi et les murs',()=>{
 for(const t of [0,.2,7,23.99])close(boundary(t,.1,.4),boundary(t+24,.1,.4))
 const n=33, shore=new Shore(n,new Float32Array(n*n).fill(-1))
 shore.reset()
 shore.mode='hold'
 shore.waves=.16
 shore.direction='north'
 shore.blocked[8]=1
 // Read the boundary before redistribution between adjacent grid cells.
 shore.integrate=()=>{}
 shore.step()
 assert.equal(shore.depth[8],0)
 assert.ok(Math.abs(shore.depth[10]-1-shore.level-boundary(shore.waveTime,.16))<1e-6)
 assert.ok(Math.abs(shore.depth[n*n-8]-1-shore.level)<1e-6)
})

test('Cisaillement nul sur palier et décroissant avec la portée',()=>{
 const {shear}=globalThis.LabSwell
 assert.equal(shear(1,1),0)
 assert.equal(shear(.6,0),shear(0,.6))
 assert.equal(shear(9,0),1)
 assert.ok(shear(.6,0)>shear(.6,0,2))
})
