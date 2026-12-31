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
import {cluster,irradiance,drift,graze} from '../labs/tellure/evolution.mjs'
test('Atmosphère, migration, dérive et archives v1',()=>{
 const g=planet(geo,53)
 for(let i=0;i<9;i++)climate(g)
 assert.ok(g.cells.some(c=>c.rain>.013)&&g.herds.length)
 const old=g.cells.map(c=>c.h)
 drift(g)
 assert.ok(g.cells.some(c=>Math.abs(old[c.id]-c.h)>.0001))
 g.sea=.3
 for(let i=0;i<14;i++)graze(g)
 assert.equal(g.herds.length,0)
 g.sea=0
 const a=JSON.parse(snapshot(g,system()))
 delete a.herds
 for(const c of a.cells)c.pop()
 const legacy=recover(geo,JSON.stringify(a)).g
 climate(legacy)
 assert.ok(legacy.cells.every(c=>Number.isFinite(c.air)))
})
test('Double étoile reproductible et évolution de la luminosité',()=>{
 const b=cluster(system(),56)
 assert.deepEqual(b,cluster(system(),56))
 assert.ok(irradiance(b,b[1],1e9)>irradiance(b,b[1],0))
 for(let i=0;i<120;i++)orbit(b,.01)
 assert.equal(b.length,8)
})
import {partition} from '../labs/tellure/fracture.mjs'
test('Fracture · surfaces conservées et bords réciproques',()=>{
 const parts=partition(geo,53),edges=new Set()
 assert.equal(parts.length,22)
 assert.equal(parts.reduce((n,p)=>n+p.faces.length,0),geo.faces.length)
 for(const p of parts){
  assert.ok(p.faces.length&&p.edges.size)
  for(const [a,b] of p.edges.values())edges.add(a+','+b)
 }
 for(const p of parts)for(const [a,b] of p.edges.values())assert.ok(edges.has(b+','+a))
})
import {body,cloud,step,transfer} from '../labs/tellure/accretion.mjs'
import {random as rng} from '../labs/tellure/monde.mjs'
const totals=b=>['m','x','y','z','vx','vy','vz'].map(k=>b.reduce((s,t)=>s+t[k]*(k==='m'?1:t.m),0))
function close(a,b){a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-8))}
test('Accrétion sans main · masse, barycentre et impulsion en 3D',()=>{
 const b=cloud(rng(53)),start=totals(b)
 for(let i=0;i<720;i++)step(b,1/90)
 close(totals(b),start)
 assert.ok(b.length<40&&b.every(a=>Number.isFinite(a.heat)))
})
test('Un contact lent fusionne, un choc rapide rebondit et chauffe',()=>{
 const pair=v=>[body(-.49,0,0,v,0,0,.125),body(.49,0,0,-v,0,0,.125)]
 const slow=pair(.02),fast=pair(1.5)
 step(slow,.001);step(fast,.001)
 assert.equal(slow.length,1);assert.equal(fast.length,2)
 assert.ok(fast[0].vx<0&&fast[0].heat>0)
})
test('La main dévie le nuage, le passage aux orbites conserve la masse et la quantité de mouvement',()=>{
 const c=cloud(rng(53))
 for(let i=0;i<90;i++)step(c,1/90,{x:1,y:.3,z:.2})
 assert.ok(totals(c)[1]>0)
 const s=system(),before=totals(s),big=body(0,0,0,0,0,0,.9)
 assert.equal(transfer(s,[big,body(2,0,0,0,.5,0,.1)],big),1)
 close(totals(s),before)
})
