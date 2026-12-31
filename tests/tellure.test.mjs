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
import {oceanGrid,convection} from '../labs/tellure/fluides.mjs'
test('Océan · équilibre au repos, onde au-delà de la zone touchée et conservation du volume',()=>{
 const g=planet(geo,53)
 for(const c of g.cells)c.h=-.07
 const w=oceanGrid(g.cells,0)
 const volume=()=>w.depth.reduce((sum,h,i)=>sum+h*w.area[i],0)
 const v=volume()
 w.step(1/60)
 assert.ok(w.depth.every(h=>h===.07))
 const p=g.cells[0]
 w.strike(p,.2,1.5)
 for(let i=0;i<100;i++)w.step(1/60)
 assert.ok(g.cells.some(c=>c.x*p.x+c.y*p.y+c.z*p.z<.94&&w.depth[c.id]>.071))
 assert.ok(Math.abs(volume()-v)<1e-10)
})
test('Océan · pas de profondeur négative ni de franchissement d’une digue haute',()=>{
 const g=planet(geo,22)
 for(const c of g.cells)c.h=Math.abs(c.x)<.09?.22:-.03
 const w=oceanGrid(g.cells,0)
 w.strike({x:1,y:0,z:0},.2,2)
 for(let i=0;i<360;i++)w.step(1/60)
 assert.ok(w.depth.every(h=>h>=0))
 assert.ok(g.cells.filter(c=>c.x<-.09).every(c=>w.depth[c.id]===.03))
})
test('Manteau · le geste redistribue la chaleur et le noyau reste chaud',()=>{
 const a=convection(),b=convection()
 a.stir(.75,0,9,12)
 for(let i=0;i<90;i++){a.step(1/30);b.step(1/30)}
 assert.ok(a.heat.some((v,i)=>Math.abs(v-b.heat[i])>.08))
 assert.ok(a.heat.every(v=>v>=0&&v<=1.00001))
 assert.ok(a.heat[48*96+48]>.95&&a.heat[0]===0)
})
import {binaryWorld,tides,season,tideAxis} from '../labs/tellure/dynamique.mjs'
import {lavaStep,plates,reservoirs} from '../labs/tellure/geosphere.mjs'
import {splinter} from '../labs/tellure/accretion.mjs'
test('Une poussée inverse le sens de la force et un choc violent fragmente une roche',()=>{
 const s=[body(1,0,0,0,0,0,1)]
 step(s,.01,{x:0,y:0,z:0,repel:true})
 assert.ok(s[0].vx>0)
 const pair=[body(0,0,0,0,0,0,.8),body(1.1,0,0,-3.6,0,0,.2)]
 const before=totals(pair)
 assert.ok(splinter(pair,...pair,8))
 close(totals(pair),before)
 assert.equal(pair.length,3)
})
test('Scission et limite de Roche · conservation du barycentre et de l’impulsion',()=>{
 const b=system()
 const before=totals(b)
 assert.ok(binaryWorld(b));close(totals(b),before)
 assert.equal(b.length,5)
 const s=system()
 assert.ok(!tides(s))
 s[2].x=1.86
 const initial=totals(s)
 assert.ok(tides(s));close(initial,totals(s))
 assert.equal(s.filter(p=>p.kind==='ejecta').length,2)
})
test('Inclinaison, saison opposée et marée variable',()=>{
 const s=system(),g={tilt:45}
 season(g,s)
 const a=g.declination
 s[0].x*=-1;season(g,s)
 assert.ok(a<0&&Math.abs(g.declination+a)<1e-8)
 const t=tideAxis(s,0)
 s[2].x*=2
 assert.ok(t.amp>tideAxis(s,0).amp)
})
test('Glaciation, fonte, érosion atmosphérique et stabilité des archives',()=>{
 const g=planet(mesh(3),42)
 for(const c of g.cells){c.h=-.07;c.temp=-23}
 reservoirs(g)
 for(let i=0;i<20;i++)reservoirs(g)
 assert.ok(g.sea<-.01)
 g.temp=30
 for(const c of g.cells)c.temp=40
 for(let i=0;i<25;i++)reservoirs(g)
 assert.ok(g.pressure<1&&g.sea>-.003)
 g.tilt=42;g.rotation=2;g.ring=[1,0,0]
 g.cells[5].lava=.03
 const raw=snapshot(g,system())
 assert.equal(snapshot(recover(mesh(3),raw).g,system()),raw)
})
test('Convection, frontières et solidification',()=>{
 const g=planet(mesh(3),24),m=convection(),start=g.cells.map(c=>c.h)
 for(let i=0;i<45;i++)m.step(1/30)
 plates(g,m)
 assert.ok(g.cells.some((c,i)=>Math.abs(start[i]-c.h)>.0001))
 const c=g.cells.reduce((a,b)=>a.h>b.h?a:b)
 c.lava=.04
 const h=c.h
 for(let j=0;j<90;j++)lavaStep(g)
 assert.ok(c.h>h&&c.lava===0)
})
import {excavate} from '../labs/tellure/dynamique.mjs'
test('Arracher transfère la matière et le recul sans déplacer le barycentre',()=>{
 const s=system(),start=totals(s)
 const rock=excavate(s,{x:1,y:0,z:0},{x:0,y:0,z:1},1,.15)
 close(totals(s),start)
 assert.ok(rock.vz>s[1].vz&&s[1].m<1)
 assert.equal(forecast(s,240).length,5)
})

import {projectile,outcome,aftermath,cool,tiltAfter,ejecta,spawn} from '../labs/tellure/impacts.mjs'
import {aim,shot} from '../labs/tellure/fronde.mjs'
test('La charge augmente le rayon et la masse, la lune extrême dépasse la liaison',()=>{
 const list=system(),a=list[1],n={x:0,y:1,z:0}
 for(const target of [a,list[2]]){
   const b=projectile(target,n,false,0,1),c=projectile(target,n,false,3,1)
   assert.ok(c.r>b.r&&c.m>b.m&&!outcome(target,b).broken)
 }
 list.push(projectile(a,n,true,3,3))
 let impact
 for(let i=0;i<200&&!impact;i++)orbit(list,.002,(a,b,h)=>impact=h)
 assert.ok(impact.broken)
})
test('Moment angulaire, poussières, retombées et sauvegarde après impact',()=>{
 const g=planet(geo,33),list=system(),a=list[1],n={x:0,y:1,z:0}
 const b=projectile(a,n,false,2,1)
 tiltAfter(g,a.m+b.m,b,outcome(a,b))
 assert.ok(Math.abs(g.tilt-23)<1e-8)
 b.vx+=1
 const h=outcome(a,b)
 tiltAfter(g,a.m+b.m,b,h)
 assert.ok(g.tilt>23)
 aftermath(g,h,false);cool(g,0)
 const peak=g.winter
 cool(g,60);assert.ok(peak>g.winter&&g.winter>0)
 const before=totals(list)
 ejecta(list,a,n,h)
 assert.equal(list.length,10);close(totals(list),before)
 const saved=recover(geo,snapshot(g,list))
 close(saved.g.axis,g.axis);assert.equal(saved.g.dust,g.dust)
})
test('Planète ajoutée sur orbite, refus du chevauchement solaire',()=>{
 const star=system()[0],p={x:5,y:0,z:0}
 assert.equal(spawn(star,star,3),null)
 const b=spawn(star,p,3)
 assert.ok(b.m>spawn(star,p,1).m)
 assert.ok(Math.abs(b.vz**2*17-star.m-b.m)<1e-8)
})
test('Fronde, prévision sans mutation et collision réelle à pas fin',()=>{
 const list=system(),s=list[0],p={...s,z:-9},b=shot(s,p,{...p,z:-14},.24)
 const before=JSON.stringify(list),f=aim(list,b)
 assert.equal(JSON.stringify(list),before)
 assert.equal(f.contact,'sun')
 list.push(b)
 let hit
 for(let i=0;i<1500&&!hit;i++)orbit(list,.004,(o,r)=>{if(r===b)hit=o.kind})
 assert.equal(hit,f.contact)
})
