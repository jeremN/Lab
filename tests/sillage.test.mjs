import test from 'node:test'
import assert from 'node:assert/strict'
import {duel,dist} from '../labs/sillage/sim.js'
const tick=1/120
const idle={x:0,y:0}
test('A dash returns a pulse and spends charge',()=>{
 const events=[]
 const g=duel(6,0,e=>events.push(e))
 g.pulses.push({x:g.player.x+1.4,y:g.player.y,vx:-18,vy:0,owner:g.bot})
 g.step({...idle,dash:true},tick)
 assert.ok(events.includes('parry'))
 assert.equal(g.player.hp,5)
 assert.equal(g.player.charge,0)
 assert.equal(g.pulses[0].owner,g.player)
})
test('Arena obstacles intercept pulses',()=>{
 const g=duel(7,1,()=>{})
 g.pulses.push({x:-14,y:-5,vx:1,vy:0,owner:g.bot})
 g.step(idle,tick)
 assert.equal(g.pulses.length,0)
})
test('A duel can end and stops updating',()=>{
 const g=duel(17,1,()=>{})
 for(let i=0;i<3600;i++)g.step({...idle,fire:true},tick)
 assert.equal(Math.min(g.player.hp,g.bot.hp),0)
 const end=g.time
 g.step(idle,tick)
 assert.equal(end,g.time)
 assert.ok(dist(g.player,g.bot)>2)
})

import {drift} from '../labs/sillage/sim.js'
test('La dérive conserve la vitesse sans gravité ni poussée',()=>{
 const p={x:1,y:2,vx:4,vy:-2}
 drift(p,{x:0,y:0,r:1,mu:0},.5)
 assert.deepEqual(p,{x:3,y:1,vx:4,vy:-2})
})
test('Une orbite circulaire reste stable pendant une révolution',()=>{
 const m={x:0,y:0,r:2,mu:160},p={x:10,y:0,vx:0,vy:4}
 for(let i=0;i<1885;i++)drift(p,m,1/120)
 assert.ok(dist(p,{x:10,y:0})<.03)
})
test('Freinage actif et prévision de la dérive',()=>{
 const g=duel(6,1,()=>{},'orbit'),q={...g.player}
 drift(q,g.moon,1/120);g.step(idle,1/120)
 assert.ok(dist(q,g.player)<1e-8)
 const speed=()=>Math.hypot(g.player.vx,g.player.vy)
 const before=speed()
 for(let i=0;i<20;i++)g.step({...idle,brake:true},1/120)
 assert.ok(speed()<before)
})

import {ship,rock} from '../labs/sillage/render.js'
test('Les coques et leurs niveaux de détail ont des normales et des indices valides',()=>{
 for(const [heavy,kind] of [[true,'frigate'],[false,'station'],[false,'drone'],...Object.keys(fleet).map(k=>[false,k])]){
  const game=ship([74,151,192],heavy,false,kind)
  const detail=ship([74,151,192],heavy,true,kind)
  assert.ok(detail.faces.length>game.faces.length)
  for(const {points,faces} of [game,detail]){
   assert.ok(points.every(Number.isFinite))
   assert.ok(faces.every(i=>i<points.length/10))
   for(let i=3;i<points.length;i+=10){
    const l=Math.hypot(points[i],points[i+1],points[i+2])
    assert.ok(l>.2&&l<1.001)
   }
  }
 }
})
test('Les fragments, astéroïdes et la lune ont des sommets et indices valides',()=>{
 for(const m of [rock(1),rock(3),rock(4),rock(4,true)]){
  assert.ok(m.points.every(Number.isFinite))
  assert.ok(m.faces.every(i=>i<m.points.length/10))
  assert.ok(m.faces.length%3===0)
 }
})
import {dragCommand,fleet} from '../labs/sillage/sim.js'
test('Le doigt corrige la dérive en assistance et conserve l’inertie en orbite',()=>{
 const grip={x:100,y:100,dx:0,dy:0},p={vx:1,vy:0}
 assert.ok(dragCommand(grip,p,100,100,10,false,false).x<0)
 assert.equal(dragCommand(grip,p,100,100,10,true,false).x,0)
})
test('Escorte de l’amiral et du porte-drones, une seule réparation par retour',()=>{
 for(const kind of Object.keys(fleet)){
  const g=duel(6,0,()=>{},'inertia',kind)
  g.player.hp=3;g.bot.cd=100
  g.step({...idle,launch:true},tick)
  assert.equal(g.drones.length,['flagship','carrier','hangarship','cathedrale'].includes(kind)?8:0)
  for(let i=0;i<720;i++)g.step({...idle,launch:true},tick)
  assert.equal(g.drones.length,0)
  assert.equal(g.player.hp,['flagship','carrier','hangarship','cathedrale'].includes(kind)?4:3)
 }
})
test('Impact, fragmentation et disparition des éclats',()=>{
 const g=duel(1,0,()=>{})
 const rock=g.rocks[0]
 g.bot.cd=100
 for(let i=0;i<8&&g.rocks.includes(rock);i++){
  g.pulses.push({x:rock.x,y:rock.y,vx:8,vy:0,owner:g.player})
  g.step(idle,tick)
 }
 assert.ok(rock.vx>0&&!g.rocks.includes(rock))
 assert.ok(g.rocks.some(o=>o.fragment))
 for(let i=0;i<1800;i++)g.step(idle,tick)
 assert.ok(!g.rocks.some(o=>o.fragment))
})
import {thumbCommand} from '../labs/sillage/sim.js'
test('Pouce libre, zone neutre, vitesse progressive et inversion après un grand geste',()=>{
 const g={startX:10,startY:20}
 assert.deepEqual(thumbCommand(g,13,24),{x:0,y:0})
 const half=thumbCommand(g,32.5,20)
 assert.equal(half.x,.5)
 assert.equal(thumbCommand(g,210,20).x,1)
 assert.equal(g.startX,170)
 assert.ok(thumbCommand(g,160,20).x<0)
 const diagonal=thumbCommand(g,10,250)
 assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-8)
})
test('La vitesse acquise dépend de la durée et de la puissance, puis reste constante',()=>{
 for(const kind of Object.keys(fleet)){
  const g=duel(6,0,()=>{},'inertia',kind),p=g.player
  for(let i=0;i<30;i++)g.step({x:.5,y:0},tick)
  const speed=p.vx
  assert.ok(Math.abs(speed-11*fleet[kind].drive*.125)<1e-10)
  for(let i=0;i<15;i++)g.step({x:0,y:-1},tick)
  assert.ok(Math.abs(p.vy+speed)<1e-10)
  const {x,y,vx,vy}=p
  for(let i=0;i<120;i++)g.step(idle,tick)
  assert.equal(p.vx,vx);assert.equal(p.vy,vy)
  assert.ok(Math.hypot(p.x-x-vx,p.y-y-vy)<1e-9)
  for(let i=0;i<60;i++)g.step({...idle,brake:true},tick)
  assert.equal(p.vx,0);assert.equal(p.vy,0)
 }
})
test('Le vol par défaut conserve la vitesse, le vol assisté ralentit',()=>{
 for(const flight of [undefined,'assist']){
  const g=duel(4,0,()=>{},flight)
  g.player.vx=2
  for(let i=0;i<60;i++)g.step(idle,tick)
  assert.ok(flight?g.player.vx<1:g.player.vx===2)
 }
})

import {chart,linkCode,fromLink,sectors} from '../labs/sillage/voyage.js'
test('Atelier orbital, partage et bornes de la carte',()=>{
 const o=chart({seed:5612,sector:'ice',density:17,traffic:6,marks:5})
 assert.deepEqual(fromLink(linkCode(o)),o)
 for(const hash of ['#carte=ice.0.2.3.4','#carte=moon.1.23.1.1','#carte=yard.1.4.99.2','#carte=x.1.2.3.4','#carte=ice.1.2.3.4.5'])assert.equal(fromLink(hash),undefined)
 const create=()=>duel(o.seed,1,()=>{},'inertia','corvette',o)
 const g=create()
 assert.deepEqual(g.rocks,create().rocks)
 assert.equal(g.rocks.length,17)
 assert.equal(g.route.ships.length,6)
 const x=g.rocks[1].x
 for(let i=0;i<500;i++)g.step({...idle,fire:true},tick)
 assert.equal(g.pulses.length,0)
 assert.notEqual(g.rocks[1].x,x)
 assert.equal(g.player.hp,g.player.maxHp)
})
for(const sector of Object.keys(sectors))test('Amarrage assisté de chaque coque · '+sector,()=>{
 for(const kind of Object.keys(fleet))for(const flight of ['assist','inertia']){
  const g=duel(6,0,()=>{},flight,kind,{sector,contract:true,seed:721})
  for(let i=0;i<6000&&!g.route.done&&!g.route.failed;i++)
   g.step({...idle,guide:true,launch:!g.recharge},tick)
  assert.ok(g.route.done,kind+' '+flight)
  assert.ok(g.route.relative<.95)
  assert.equal(g.route.damage,0)
 }
})
test('Il faut stabiliser la vitesse relative pour accoster',()=>{
 const g=duel(7,0,()=>{},'inertia','tanker',{contract:true})
 const r=g.route
 Object.assign(g.player,{x:r.port.x,y:r.port.y,vx:3,vy:0})
 r.update(1)
 assert.equal(r.hold,0)
 Object.assign(g.player,{vx:0,vy:r.port.vy})
 r.update(.4);assert.ok(!r.done)
 r.update(.3);assert.ok(r.done)
})
test('Fret fragile, expiration du relevé et récupération par les drones',()=>{
 const make=kind=>duel(7,0,()=>{},'inertia',kind,{contract:true})
 const g=make('tanker')
 for(let i=0;i<3;i++){
  Object.assign(g.player,{x:24.99,y:0,vx:7,flash:0})
  g.step(idle,tick)
 }
 assert.equal(g.route.failed,'Cargaison perdue')
 const c=make('corvette')
 c.time=40;c.step(idle,tick)
 assert.ok(c.route.failed)
 const a=make('flagship')
 Object.assign(a.player,{x:a.route.next.x,y:a.route.next.y})
 for(let i=0;i<40;i++)a.step(idle,tick)
 assert.equal(a.route.index,0)
 for(let i=0;i<40;i++)a.step({...idle,launch:i===0},tick)
 assert.equal(a.route.index,1)
})

import {graphicsProfile} from '../labs/sillage/graphics.js'
test('La résolution automatique baisse rapidement et remonte par paliers',()=>{
 const profile=graphicsProfile('auto',false)
 const feed=(frames,dt)=>{for(let i=0;i<frames;i++)profile.sample(dt)}
 const full=profile.value
 feed(30,.041)
 assert.ok(profile.value<full)
 const reduced=profile.value
 feed(180,1/60)
 assert.equal(profile.value,reduced)
 feed(90,1/60)
 assert.ok(profile.value>reduced)
 feed(500,.045)
 assert.equal(profile.value,.6)
 feed(2000,1/60)
 assert.equal(profile.value,1)
})
test('Les profils fixes ignorent les variations et les suspensions',()=>{
 for(const mode of ['eco','high']){
   const profile=graphicsProfile(mode,false)
   for(let i=0;i<800;i++)assert.equal(profile.sample(i%3===0?2:i%3===1?.06:.01),false)
 }
 const auto=graphicsProfile('auto',true)
 const before=auto.value
 for(let i=0;i<8;i++)auto.sample(4)
 assert.equal(auto.value,before)
})
test('Les maquettes Cinéma gardent des faces et des normales valides',()=>{
 for(const kind of Object.keys(fleet)){
  const {points,faces}=ship([99,206,251],false,true,kind,true)
  assert.ok(points.every(Number.isFinite)&&faces.every(i=>i<points.length/10))
  for(let i=3;i<points.length;i+=10)assert.ok(Math.hypot(points[i],points[i+1],points[i+2])>.19)
 }
})
test('Vesta · les navettes attendues rejoignent le convoi, les retardataires restent perdues',()=>{
 for(const delay of [0,14,34]){
  const g=duel(6,0,()=>{},'inertia','frigate',{sector:'wreck',contract:true})
  const r=g.route
  assert.ok(!g.rocks.length&&r.contacts.length>0)
  for(let i=0;i<8000&&!r.done;i++)g.step({...idle,guide:g.time>=delay},tick)
  assert.ok(r.done)
  assert.equal(r.saved,delay===0?3:delay===14?2:0)
  assert.equal(r.survivors.filter(s=>s.lost).length,3-r.saved)
 }
})
test('La queue d’une comète modifie la vitesse et les relais laissent une accalmie',()=>{
 const g=duel(7,0,()=>{},'inertia','frigate',{sector:'comet'})
 const o=g.route.objects[2]
 g.player.x=o.x-.42;g.player.y=o.y+2
 g.step(idle,tick)
 assert.ok(g.player.vy>0)
 const r=duel(7,0,()=>{},'inertia','frigate',{sector:'relay'})
 r.player.x=-4.5;r.step(idle,tick)
 assert.ok(r.player.vx<0)
 r.player.vx=0;r.time=3;r.step(idle,tick)
 assert.equal(r.player.vx,0)
})

import {cometField,dustAxis} from '../labs/sillage/comets.js'
test('Comet gravity is local, symmetric and finite at the nucleus',()=>{
 const field=[{x:0,phase:32,speed:3,spin:1,mu:.86}]
 function drift(x){
  const p={x,y:0,a:0,vx:0,vy:0,drive:1,size:1}
  cometField(field,p,0,tick)
  return p.vx
 }
 assert.ok(drift(5)<drift(9)&&drift(9)<0)
 assert.equal(drift(-5),-drift(5))
 assert.equal(drift(17),0)
 assert.ok(Number.isFinite(drift(0)))
})
test('Dust drag increases when the ship presents its broadside',()=>{
 const field=[{x:0,phase:32,speed:3,spin:1,mu:.86}]
 function drift(a){
  const p={x:dustAxis(5),y:5,a,vx:5,vy:0,drive:1,size:1}
  assert.ok(cometField(field,p,0,tick)>.17)
  return p.vx
 }
 assert.ok(drift(Math.PI/2)<drift(0))
})
test('Éos pauses sampling at excess speed, resumes and requires docking',()=>{
 const g=duel(6,0,()=>{},'inertia','corvette',{sector:'comet',contract:true,seed:721})
 const r=g.route
 for(let i=0;i<1500&&r.hold<.5;i++)g.step({...idle,guide:true},tick)
 const sampled=r.hold
 assert.ok(sampled>=.5)
 g.player.vx+=3
 g.step(idle,tick)
 assert.equal(r.hold,sampled)
 for(let i=0;i<1500&&!r.index;i++)g.step({...idle,guide:true},tick)
 assert.equal(r.index,1)
 assert.equal(r.done,false)
 for(let i=0;i<3000&&!r.done;i++)g.step({...idle,guide:true},tick)
 assert.ok(r.done)
})
test('Éos expires if the sampling window is missed',()=>{
 const g=duel(6,0,()=>{},'inertia','corvette',{sector:'comet',contract:true,seed:721})
 g.time=17
 g.step(idle,tick)
 assert.equal(g.route.failed,'Comète hors de portée')
})

import {chapters,readLog,resolveLeg,assignment,canSalvage,takeSalvage} from '../labs/sillage/odyssey.js'
import {circuits,strike,systems,rotateHull} from '../labs/sillage/systems.js'
import {crossing,passages} from '../labs/sillage/passage.js'

test('Les échecs changent la route et les trois fins sont accessibles',()=>{
 const first=readLog(null)
 assert.equal(resolveLeg(first,false).node,'sos')
 const rescue=resolveLeg(resolveLeg(first,false),true)
 assert.equal(resolveLeg(rescue,true).node,'refuge')
 assert.equal(resolveLeg(rescue,false).node,'silence')
 const main=resolveLeg(resolveLeg(first,true),true)
 assert.ok(canSalvage(main))
 const paid=resolveLeg(takeSalvage(main),true)
 assert.equal(paid.node,'divert')
 assert.ok(paid.bonus&&!canSalvage(paid))
 assert.deepEqual(readLog(JSON.stringify(paid)),paid)
 assert.equal(resolveLeg(paid,true).node,'accord')
 assert.equal(readLog('{"journal":[{"node":"evac","ok":true}]}').node,'convoy')
})
for(const node of Object.keys(chapters))test('La frégate peut terminer la mission · '+node,()=>{
 const opts=assignment({node,journal:[]})
 for(const power of circuits.keys()){
  const g=duel(opts.seed,0,()=>{},'inertia','frigate',opts)
  while(!g.route.done&&!g.route.failed&&g.time<35)g.step({...idle,guide:true,power},tick)
  assert.ok(g.route.done,node+' · '+power)
  assert.equal(dist(g.player,g.route.port),0)
 }
 const late=duel(opts.seed,0,()=>{},'inertia','frigate',opts)
 late.time=opts.limit
 late.step(idle,tick)
 assert.ok(late.route.failed)
})
test('Budget constant, inertie angulaire, surchauffe, recharge et dégâts localisés',()=>{
 const p=duel(6,0,()=>{}).player
 for(const c of circuits)assert.equal(c.engine+c.shield+c.pulse,3)
 rotateHull(p,1,tick)
 assert.ok(p.omega>0&&p.a<1)
 systems(p,{power:1},tick)
 assert.equal(p.drive,1.5)
 p.thrust=1
 for(let i=0;i<600;i++)systems(p,{},tick,{exposed:true})
 assert.ok(p.hot&&p.drive<1&&p.radiator>.9)
 p.thrust=0
 for(let i=0;i<600;i++)systems(p,{power:2},tick)
 assert.ok(!p.hot&&p.shield>1)
 strike(p,1,0)
 assert.equal(p.hp,5)
 p.lock=0;p.a=0
 strike(p,1,0)
 assert.equal(p.hp,4)
 assert.equal(p.fault,'engine')
})
test('Passages réversibles, vitesse préservée et secteurs dédupliqués',()=>{
 const p=duel(6,0,()=>{}).player
 p.vx=7
 let plan={sector:'yard',visited:['yard']}
 for(const direction of [1,-1])for(let i=0;i<passages.length;i++)plan=crossing(plan,direction,p)
 assert.equal(plan.sector,'yard')
 assert.equal(plan.entry.vx,7)
 assert.equal(plan.visited.length,passages.length)
})
test('La roche abrite du front de plasma et un câble trop tendu rompt',()=>{
 const g=duel(1,0,()=>{},'inertia','frigate',{sector:'flare'})
 g.time=5
 Object.assign(g.player,{x:-2,y:-4})
 g.step(idle,tick)
 assert.ok(g.route.sheltered&&!g.route.exposed)
 g.player.y=0
 g.step(idle,tick)
 assert.ok(g.route.exposed)
 const tow=duel(1,0,()=>{},'inertia','frigate',assignment({node:'salvage',journal:[]}))
 tow.route.tow={x:10,y:0,vx:0,vy:0}
 tow.step(idle,tick)
 assert.equal(tow.route.failed,'Câble rompu')
})

import {skyPainter} from '../labs/sillage/sky.js'
test('Le fondu repart du ciel visible et écarte les calculs obsolètes',()=>{
 const workers=[]
 class WorkerStub{
  constructor(){workers.push(this)}
  postMessage(){}
  terminate(){}
  send(value,width=320){
   const image={width,height:width,value,close(){this.closed=true}}
   this.onmessage({data:{image,final:width>320}})
   return image
  }
 }
 function surface(){
  const canvas={value:0}
  const ctx={globalAlpha:1,drawImage(image){
   canvas.value+=(image.value-canvas.value)*this.globalAlpha
  }}
  canvas.getContext=()=>ctx
  return canvas
 }
 const stubs={Worker:WorkerStub,OffscreenCanvas:surface,document:{createElement:surface}}
 const saved=Object.getOwnPropertyDescriptors(globalThis)
 try{
  Object.assign(globalThis,stubs)
  const canvas=surface(),paint=skyPainter(canvas)
  paint('yard',1,1,false)
  workers[0].send(0)
  paint('well',1,1,false)
  const preview=workers[1].send(100)
  for(let i=0;i<8;i++)paint.update(i*50)
  const mix=canvas.value
  assert.ok(mix>0&&mix<100)
  paint('orbit',1,1,false)
  assert.ok(preview.closed)
  assert.ok(workers[1].send(100,1500).closed)
  workers[2].send(80)
  paint.update(500)
  assert.equal(canvas.value,mix)
  workers[2].send(85,1500)
  assert.equal(canvas.value,mix)
  for(let i=0;i<21;i++)paint.update(550+i*50)
  assert.equal(canvas.value,85)
  assert.equal(paint.update(1800),false)
 }finally{
  for(const name in stubs){
   if(saved[name])Object.defineProperty(globalThis,name,saved[name])
   else delete globalThis[name]
  }
 }
})

import {civilTraffic,approach,transferView,gateMotion,encounter} from '../labs/sillage/transit.js'
test('Les navettes accostent aux deux postes et le trafic nul supprime le poste ouest',()=>{
 const route={ships:[],port:{x:10,y:2}}
 civilTraffic(route,0)
 assert.equal(route.depot,undefined)
 const s={phase:0,lane:-10}
 route.ships.push(s)
 civilTraffic(route,9)
 assert.ok(s.moored&&s.x===8.2)
 civilTraffic(route,14)
 assert.ok(!s.moored&&s.x<8.2&&s.x>-10)
 civilTraffic(route,20)
 assert.ok(s.moored&&s.x===route.depot.x+1.7)
})
test('Le franchissement garde la coque et les étoiles à leur position écran',()=>{
 const before={x:19,y:3,vx:4},after={x:-12,y:0}
 const camera={x:17,y:2,offsetX:4,offsetY:-2}
 const view=transferView(camera,before,after)
 for(const axis of ['x','y']){
  const offset='offset'+axis.toUpperCase()
  assert.equal(view[axis]-after[axis],camera[axis]-before[axis])
  assert.equal(view[axis]+view[offset],camera[axis]+camera[offset])
 }
 assert.equal(gateMotion(before,9,0),gateMotion(after,0,1))
 assert.equal(gateMotion({...before,vx:-1},9,0),0)
 assert.equal(gateMotion(after,2,1),0)
})
test('Le rapprochement de caméra exige une approche lente du quai',()=>{
 const port={port:true,x:10,y:1},r={port,next:port,relative:5}
 assert.equal(approach(r,port),0)
 r.relative=.5
 assert.equal(approach(r,port),1)
 assert.equal(approach(r,{x:-8,y:4}),0)
 r.next={}
 assert.equal(approach(r,port),0)
})
test('Les secours dérivent vers la zone de vol et varient avec le trajet',()=>{
 const q=encounter(721,'giant',2)
 assert.deepEqual(q,encounter(721,'giant',2))
 assert.notDeepEqual(q,encounter(721,'orbit',3))
 assert.ok(q.x*q.vx<0&&q.start>=5&&q.start<14)
})

import {gyration,solarFront,nebulaFlow} from '../labs/sillage/plasma.js'
test('Le signe de la charge inverse la rotation et le champ resserre la spirale',()=>{
 const a=gyration(.5,1,1,2,0),b=gyration(.5,-1,1,2,0)
 assert.equal(a[0],b[0])
 assert.equal(a[1],-b[1])
 assert.ok(Math.abs(Math.hypot(...gyration(.5,1,2,2,0))-1)<1e-8)
})
test('Le sillage solaire se comble à distance et la coque exposée dérive davantage',()=>{
 const wind=x=>{
  const r={},p={x:0,y:0,a:0,size:1,vx:0,shield:1}
  solarFront(r,p,[{x,y:0,r:1}],4.8,tick)
  return [r.pressure,-p.vx,1-p.shield]
 }
 const near=wind(2),far=wind(8),open=wind(-2)
 for(let i=0;i<3;i++)assert.ok(near[i]<far[i]&&far[i]<open[i])
})

test('Le gaz se déplace, les propulseurs excitent le sillage puis il refroidit',()=>{
 const flow=nebulaFlow(80),idle=nebulaFlow(80),initial=idle.gas.slice()
 const ship={x:0,y:0,tx:1,ty:0,vx:2,vy:0}
 for(let i=0;i<18;i++){
  flow.step(1/30,ship)
  idle.step(1/30)
 }
 assert.notDeepEqual(initial,idle.gas)
 assert.notDeepEqual(flow.grains,idle.grains)
 assert.equal(Math.max(...idle.hot),0)
 const peak=Math.max(...flow.hot)
 assert.ok(peak>.45)
 assert.ok(flow.hot.indexOf(peak)%80<40)
 for(let i=0;i<180;i++)flow.step(1/15)
 assert.ok(Math.max(...flow.hot)<.001)
 assert.ok(flow.gas.every(g=>g>=0&&g<=1))
 assert.ok(flow.grains.every(d=>Math.abs(d.x)<=28&&Math.abs(d.y)<=21))
})

test('Le bouclier prioritaire limite les pertes dans le plasma et le vent ralentit la recharge',()=>{
 function flight(sector,power){
  const g=duel(1,0,()=>{},'inertia','frigate',{sector,traffic:0})
  g.time=4.8
  Object.assign(g.player,{x:0,y:0,charge:0,shield:1,vx:3,vy:0})
  for(let i=0;i<20;i++){
   if(g.route.cloud)g.route.cloud.gas.fill(.96)
   g.step({...idle,power},tick)
  }
  return g.player
 }
 const free=flight('orbit',0)
 for(const sector of ['nebula','flare']){
  const p=flight(sector,0),guarded=flight(sector,2)
  assert.ok(p.shield<guarded.shield&&p.charge<guarded.charge)
  assert.ok(p.heat>guarded.heat&&p.heat>free.heat)
  assert.ok(p.vx<free.vx&&p.drive<free.drive&&p.charge<free.charge)
 }
})
test('Les trois secours de Myr restent accessibles au guidage dans le gaz',()=>{
 const g=duel(1,0,()=>{},'inertia','frigate',{sector:'nebula',contract:true})
 for(let i=0;i<4400&&!g.route.done;i++)g.step({...idle,guide:true},tick)
 assert.ok(g.route.done)
 assert.equal(g.route.saved,3)
})

import {circuit,neighbour,portCall} from '../labs/sillage/passage.js'
test('La carte par graine est réversible et une livraison ne paie qu’au bon quai',()=>{
 const trip={sector:'belt',seed:327,visited:['belt']}
 assert.notDeepEqual(circuit(327),circuit(899))
 assert.equal(new Set(circuit(327)).size,passages.length)
 portCall(trip)
 const target=trip.delivery
 portCall(trip);assert.equal(trip.guilds[0],0)
 trip.sector=neighbour(trip,1)
 assert.equal(trip.sector,target)
 assert.equal(neighbour(trip,-1),'belt')
 portCall(trip);assert.equal(trip.guilds[0],1)
})
test('Le jet du pulsar chauffe la coque et le module de propulsion augmente la poussée',()=>{
 const run=(y,module)=>{
  const g=duel(6,0,()=>{},'inertia','miner',{sector:'pulsar',module})
  Object.assign(g.player,{x:1,y})
  for(let i=0;i<30;i++)g.step(idle,tick)
  return g.player
 }
 assert.ok(run(0).heat>run(8).heat)
 assert.ok(run(8,'drive').drive>run(8).drive)
})

import {orbitBody,flyby} from '../labs/sillage/voyage.js'
import {merchantAt,mine,nextHeading} from '../labs/sillage/passage.js'
import {gasVolume} from '../labs/sillage/plasma.js'
test('La prévision suit la déviation des satellites en mouvement',()=>{
 const g=duel(33,0,()=>{},'inertia','frigate',{sector:'giant'})
 const p={...g.player}
 for(let i=1;i<=180;i++){
  drift(p,null,tick);flyby(p,'giant',i*tick,tick)
  g.step(idle,tick)
 }
 assert.ok(dist(p,g.player)<1e-6&&Math.hypot(p.vx,p.vy)>.02)
 assert.notEqual(orbitBody('giant',0,1).x,orbitBody('giant',1,1).x)
})
test('Le convoi passe la porte, le cap indique le trajet le plus court',()=>{
 const trip={seed:721,elapsed:0}
 const start=merchantAt(trip,0)
 trip.sector=start.sector;trip.course=neighbour(trip,1)
 assert.equal(nextHeading(trip),1)
 trip.elapsed=26
 assert.equal(merchantAt(trip,0).sector,trip.course)
 trip.course=neighbour(trip,-1)
 assert.equal(nextHeading(trip),-1)
})
test('La foreuse demande un vol lent et le même filon ne paie qu’une fois',()=>{
 const trip={kind:'miner',mined:[],cargo:0},route={sector:'belt',ore:{x:1,y:2,progress:0}}
 const ship={x:1,y:2,vx:3,vy:0}
 mine(trip,route,ship,5);assert.equal(trip.cargo,0)
 ship.vx=0
 mine(trip,route,ship,2);mine(trip,route,ship,5)
 assert.equal(trip.cargo,1);assert.deepEqual(trip.mined,['belt'])
})
test('Le volume des gaz évolue sans modifier la simulation de vol',()=>{
 const gas=new Float32Array(400).fill(.5),hot=new Float32Array(400)
 const project=gasVolume(20,20),a=new Uint8ClampedArray(1600),b=a.slice()
 project(a,gas,hot,0,6);project(b,gas,hot,5,6)
 assert.notDeepEqual(a,b);assert.ok(gas.every(g=>g===.5))
})

test('Les équipements restent locaux et les entrées inconnues sont écartées',async()=>{
 const {validateFacilities,localFacility}=await import('../labs/sillage/passage.js')
 const facilities=validateFacilities({belt:'cool',ice:'shield',unknown:'cargo',yard:'bad'})
 assert.deepEqual(facilities,{belt:'cool',ice:'shield'})
 const p={x:2,y:2,heat:1,shield:0},port={x:0,y:0}
 localFacility({sector:'ice',facilities},port,p,1)
 assert.equal(p.shield,.21)
 localFacility({sector:'belt',facilities},port,p,1)
 assert.equal(p.heat,.76)
 p.x=20
 localFacility({sector:'belt',facilities},port,p,1)
 assert.equal(p.heat,.76)
})

test('Les dix-neuf coques ont cinq constructions compatibles avec le moteur de vol',async()=>{
 const {catalog,yards}=await import('../labs/sillage/architecture.js')
 assert.equal(catalog.frigate[1],80)
 assert.deepEqual(Object.keys(catalog).sort(),Object.keys(fleet).sort())
 for(const kind of Object.keys(catalog)){
  const counts=new Set()
  for(const id of Object.keys(yards)){
   const m=ship([102,220,255],false,false,kind,false,'plain',id)
   assert.ok(m.points.every(Number.isFinite))
   assert.ok(m.faces.every(i=>i<m.points.length/10))
   counts.add(m.faces.length)
  }
  assert.equal(counts.size,5)
 }
})

import {atlasCall} from '../labs/sillage/passage.js'
test('Atlas · le guide suit le cargo puis livre une seule fois après la reprise',()=>{
 for(const kind of ['frigate','tanker','courier','flagship','supply','survey','miner','salvager','corvette']){
  const plan={sector:'yard',space:true,marks:0,guilds:[0,0],elapsed:43}
  const start=()=>duel(721,0,()=>{},'inertia',kind,plan)
  const run=g=>{
   for(let i=0;i<2400;i++){
    g.step({...idle,guide:true},tick)
    if(atlasCall(plan,g.route))return
   }
   assert.fail(kind)
  }
  const first=start()
  assert.equal(first.route.next,first.route.freighter)
  run(first)
  assert.equal(plan.atlasStage,1)
  assert.equal(first.route.next,first.route.port)
  const resumed=start()
  assert.equal(resumed.route.next,resumed.route.port)
  run(resumed)
  assert.equal(resumed.route.done,true)
  assert.equal(plan.atlasStage,2)
  assert.equal(atlasCall(plan,resumed.route),undefined)
  assert.deepEqual(plan.guilds,[1,0])
 }
})
test('Atlas · le quai direct reste accessible et les contrats sont préservés',()=>{
 const start=opts=>duel(721,0,()=>{},'inertia','frigate',{sector:'yard',marks:0,...opts}).route
 for(const opts of [{space:true,cargo:1},{space:true,delivery:'yard'},{space:true,atlasStage:2}]){
  const r=start(opts)
  assert.equal(r.next,r.port)
 }
 assert.equal(start({contract:true}).freighter,null)
 assert.equal(start({space:true,sector:'ice'}).freighter,null)
})
test('Atlas · géométrie des deux niveaux de détail et proportions en vol',()=>{
 for(const high of [false,true]){
  const extent=kind=>{
   const {points,faces}=ship([],false,high,kind)
   let radius=0
   for(let i=0;i<points.length;i+=10)radius=Math.max(radius,Math.abs(points[i]))
   assert.ok(faces.every(i=>i<points.length/10))
   return radius
  }
  assert.ok(Math.abs(extent('wheel')/extent('freight')-3)<.05)
 }
})

import {manifest,trade,cargoMass,advanceSociety,siteFor} from '../labs/sillage/horizons.js'
test('Comptoir · capacité, développement et reprise du manifeste',()=>{
 const trip={sector:'yard',seed:123,elapsed:0,horizons:manifest({cash:500})}
 for(let i=0;i<6;i++)assert.equal(trade(trip,0,true),true)
 assert.equal(cargoMass(trip),6)
 assert.equal(trade(trip,1,true),false)
 assert.equal(trade(trip,2,false),false)
 assert.equal(trade(trip,0,false),true)
 assert.equal(trip.horizons.development.yard,1)
 assert.deepEqual(manifest(trip.horizons),trip.horizons)
})
test('Les ergols et la masse sont facultatifs, le freinage reste disponible à sec',()=>{
 const trip={space:true,sector:'orbit',marks:0,horizons:manifest({stock:[3,2,1]})}
 const g=duel(4,0,()=>{},'inertia','frigate',trip)
 g.step({...idle,x:1},tick)
 const standard=g.player.drive
 trip.horizons.real=true
 g.step({...idle,x:1},tick)
 assert.ok(g.player.drive<standard)
 trip.horizons.fuel=0
 g.step({...idle,brake:true},tick)
 assert.ok(g.player.drive>0)
})
test('Le relevé de Vesta fournit un journal et un seul remorquage',()=>{
 const plan={space:true,sector:'wreck',marks:0,horizons:manifest()}
 const g=duel(721,0,()=>{},'inertia','frigate',plan)
 const r=g.route
 Object.assign(r,{site:siteFor(plan),scan:true,liners:[]})
 for(let i=0;i<2400&&!r.done;i++){
  g.step({...idle,guide:true},tick)
  advanceSociety(plan,r,g.player,tick)
 }
 assert.ok(r.done)
 assert.deepEqual(plan.horizons.logs,['wreck'])
 assert.equal(plan.horizons.towing,false)
 assert.equal(plan.horizons.cash,335)
})

import {front,ledger,complete,rank} from '../labs/sillage/front.js'
test('Flotte · une sauvegarde par secteur, sans saut ni perte au rejeu',()=>{
 let value='invalide'
 const db={getItem:()=>value,setItem:(k,v)=>{value=v}}
 assert.equal(ledger(db),0)
 complete(db,1,true)
 complete(db,0,false)
 assert.equal(ledger(db),0)
 for(let i=0;i<5;i++){
  complete(db,i,true)
  complete(db,0,true)
  assert.equal(ledger(db),i+1)
 }
 assert.equal(rank(ledger(db)),'Amiral')
})
test('Flotte · renfort limité, réparation différée et transition entre vagues',()=>{
 const s=duel(50,1,()=>{}),f=front(s,0,()=>{})
 f.call();f.call()
 assert.equal(f.defenders.length,4)
 s.player.fault='bow';s.player.hp=2
 f.mend()
 for(const ship of f.invaders)ship.hp=0
 s.step(idle,tick)
 assert.equal(s.player.hp,2)
 assert.equal(f.invaders.length,0)
 for(let i=0;i<361;i++)s.step(idle,tick)
 assert.equal(s.player.hp,4)
 assert.equal(s.player.fault,null)
 assert.equal(f.wave,2)
 assert.ok(f.invaders.some(o=>o.heavy))
 for(const ship of f.invaders)ship.hp=0
 s.step(idle,tick)
 assert.equal(f.won,true)
})
test('Flotte · la parade retourne une impulsion vers son émetteur',()=>{
 const s=duel(50,1,()=>{}),f=front(s,0,()=>{})
 const owner=f.invaders[1],p=s.player
 p.guard=.25
 const b={x:p.x,y:p.y,vx:-10,vy:0,owner}
 s.pulses.push(b)
 s.step(idle,tick)
 assert.equal(b.owner,p)
 assert.ok(b.vx*(owner.x-b.x)+b.vy*(owner.y-b.y)>0)
})

import {articulate,syncRig} from '../labs/sillage/mechanics.js'
import {turbulence} from '../labs/sillage/front.js'
test('Thermique · les seize cassettes se replient sans dérive, même après inversion',()=>{
 for(const kind of Object.keys(fleet)){
  const data=ship([70,201,255],false,false,kind)
  const {points,rig}=data,base=points.slice()
  articulate(data,.25)
  const partial=points.slice(rig.offset)
  articulate(data,1)
  assert.notDeepEqual(points.subarray(rig.offset),partial)
  assert.deepEqual(points.subarray(0,rig.offset),base.subarray(0,rig.offset))
  for(let i=rig.offset;i<points.length;i+=10){
   const length=a=>Math.hypot(a[i+3],a[i+4],a[i+5])
   assert.ok(Math.abs(length(points)-length(base))<1e-5)
  }
  let writes=0
  const attr=()=>({count:points.length/10,setXYZ(i,x,y,z){assert.ok(Number.isFinite(x+y+z));writes++}})
  const geo={attributes:{position:attr(),normal:attr()},userData:{}}
  syncRig(data,geo);syncRig(data,geo)
  assert.equal(writes,(points.length-rig.offset)/5)
  articulate(data,.25)
  assert.deepEqual(points.subarray(rig.offset),partial)
  articulate(data,0)
  assert.deepEqual(points,base)
 }
})
test('Poussière · champ commun et reproductible sur les deux caméras',()=>{
 const field=turbulence()
 assert.deepEqual(field,turbulence())
 assert.ok(field.some(x=>x>.3)&&field.some(x=>x<-.3))
})

import {rescue} from '../labs/sillage/salvage.js'
test('Relève · six parcours et escorte active requise',()=>{
 for(let stage=0;stage<3;stage++)for(const escort of [false,true]){
  const g=rescue(stage,escort)
  for(let i=0;i<1800&&!g.done;i++)g.step(1/60,{guide:true,pulse:true})
  assert.ok(g.done&&g.attached&&g.hp>0)
  if(escort){
   const idle=rescue(stage,true)
   for(let i=0;i<1800;i++)idle.step(1/60)
   assert.equal(idle.hp,0)
  }
 }
})
test('Relève · dérive libre, freinage et inertie du module',()=>{
 const g=rescue(),p=g.pilot
 g.step(.05,{x:1})
 const speed=p.vx
 g.step(.05)
 assert.equal(p.vx,speed)
 g.step(.05,{brake:true})
 assert.equal(p.vx,0)
 p.x=0;p.y=3.2;g.step(.05)
 assert.ok(g.attached)
 g.step(.05,{x:1})
 assert.ok(p.vx>0&&p.vx<speed)
})
