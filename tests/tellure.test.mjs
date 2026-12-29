import test from 'node:test'
import assert from 'node:assert/strict'
import {mesh,planet,brush,climate,system,orbit,snapshot,recover,forecast,tectonics} from '../labs/tellure/monde.mjs'
const geo=mesh()
test('Sphère sans bord et voisinage réciproque',()=>{
 assert.equal(geo.vertices.length,10242)
 assert.equal(geo.faces.length,61440)
 assert.equal(geo.vertices.filter(c=>c.links.length===5).length,12)
 for(const [i,c] of geo.vertices.entries())for(const j of c.links)assert.ok(geo.vertices[j].links.includes(i))
})
test('Relief, cratère, température, pluie et érosion',()=>{
 const g=planet(geo,53),c=g.cells[15],h=c.h
 brush(g,c,'mountain',.16);assert.ok(c.h>h)
 brush(g,c,'sea',.16);assert.ok(c.h<h)
 brush(g,c,'rain',.16);assert.equal(c.wet,1)
 brush(g,c,'impact',.16);assert.ok(c.heat>.9)
 tectonics(g)
 for(let i=0;i<8;i++)climate(g)
 assert.equal(g.years,200000)
 const river=g.cells.find(t=>t.flow>1&&t.to>=0&&t.h>0)
 assert.ok(river&&river.h>=g.cells[river.to].h)
 assert.ok(g.cells.every(t=>Number.isFinite(t.temp)&&t.h>=-.19&&t.h<=.235))
})
test('Rechargement et rejet de données incohérentes',()=>{
 const g=planet(geo,162),b=system()
 climate(g)
 const raw=snapshot(g,b),saved=recover(geo,raw)
 assert.equal(snapshot(saved.g,saved.bodies),raw)
 assert.throws(()=>recover(geo,'{"v":4}'))
})
test('Gravité, prévision sans mutation et accrétion',()=>{
 const b=system(),before=JSON.stringify(b)
 assert.equal(forecast(b).length,4);assert.equal(JSON.stringify(b),before)
 const mass=b.reduce((s,t)=>s+t.m,0)
 let hits=0
 b[2].x=1.19;b[2].vx=-2
 for(let i=0;i<500;i++)orbit(b,.004,()=>hits++)
 assert.equal(hits,1);assert.equal(b.length,3)
 assert.ok(Math.abs(mass-b.reduce((s,t)=>s+t.m,0))<1e-8)
 assert.ok(b[1].vx<0)
})
