import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {prepareCapital} from '../labs/sillage/capital.js'
import {articulate} from '../labs/sillage/mechanics.js'
import {ship} from '../labs/sillage/render.js'
import {fittings,operate,flightPose,bayFlight} from '../labs/sillage/flottille.js'
import {fracture} from '../labs/sillage/fracture.js'

async function loadShip(kind){
  const fetch=globalThis.fetch
  try{
   globalThis.fetch=async url=>new Response(await readFile(url))
   await prepareCapital(kind,'high')
  }finally{globalThis.fetch=fetch}
}

for(const [kind,fitting] of Object.entries(fittings)){
 test(fitting.name+' · géométrie, articulations et cartes de surface',async()=>{
  await loadShip(kind)
  const mesh=ship([212,127,81],false,true,kind,true)
  const {rig,points,faces}=mesh,initial=points.slice()
  assert.equal(mesh.authored,kind)
  assert.equal(mesh.uv.length,rig.sections.at(-1).end*2)
  assert.ok(mesh.uv.every(x=>x>=0&&x<=1))
  assert.ok(faces.every(i=>i<points.length/10))
  assert.equal(ship([212,127,81],false,false,kind).authored,undefined)
  assert.deepEqual(new Set(rig.sections.map(q=>q.id)),new Set([-6,-5,-4,-3,-2,-1,1,2,3,4,5,6]))
  assert.ok(operate(mesh,1))
  assert.ok(points.every(Number.isFinite))
  const moved=points.slice(rig.offset,rig.cassetteOffset)
  assert.equal(operate(mesh,1),false)
  for(const {start,end,side,id} of rig.sections){
   const k=start*10
   // A pin centre can stay still even when the arm rotates.
   let motion=0
   for(let i=k;i<end*10&&motion<=.01;i+=10){
    motion=Math.hypot(points[i]-initial[i],points[i+1]-initial[i+1],points[i+2]-initial[i+2])
   }
   assert.ok(motion>.01,kind+' part '+id)
   if(kind==='flagship')assert.ok((points[k+2]-initial[k+2])*(id%2?1:-1)>.14)
   if(kind==='destroyer')assert.ok(Math.abs(points[k]-initial[k]+.163)<1e-6)
   if(kind==='fork')assert.ok(Math.abs(points[k]-initial[k]-(Math.abs(id)<=2?.165:.326))<1e-6)
   if(kind==='tender'){
    const n=Math.abs(id)-1,d=n<3?-1:1,distal=n%3!==0
    const radius=(p,i,x,y)=>Math.hypot(p[i]-d*x,p[i+1]-side*y)
    for(let i=k;i<end*10;i+=10){
     const before=distal?radius(initial,i,.088,.78):radius(initial,i,.53,.52)
     const after=distal?radius(points,i,.79,.962):radius(points,i,.53,.52)
     assert.ok(Math.abs(before-after)<1e-6)
     assert.equal(points[i+2],initial[i+2])
    }
   }
   if(kind==='supply'){
    const travel=.2
    assert.ok(Math.abs((points[k+1]-initial[k+1])*side-travel)<1e-6)
   }
   if(kind==='carrier'){
    const dz=Math.abs(id)%2?.142:-.142
    for(let i=k;i<end*10;i+=10){
     assert.equal(points[i],initial[i])
     assert.equal(points[i+1],initial[i+1])
     assert.ok(Math.abs(points[i+2]-initial[i+2]-dz)<1e-6)
    }
   }
   if(kind==='lab'){
    const radius=a=>Math.hypot(a[k+1],a[k+2])
    assert.ok(Math.abs(radius(points)-radius(initial))<1e-6)
    assert.equal(points[k],initial[k])
   }
   if(kind==='survey'){
    if(id<0){
     const stroke=id<=-5?.16:.32
     assert.ok(Math.abs(points[k]-initial[k]-stroke)<1e-6)
    }else{
     const az=(id-1)*Math.PI/3,u=Math.cos(az),v=Math.sin(az)
     for(let q=start*10;q<end*10;q+=10){
      const radius=p=>Math.hypot(p[q]-.626,u*p[q+1]+v*p[q+2]-.539)
      const tangent=p=>u*p[q+2]-v*p[q+1]
      assert.ok(Math.abs(radius(points)-radius(initial))<1e-6)
      assert.ok(Math.abs(tangent(points)-tangent(initial))<1e-6)
     }
    }
   }
   if(kind==='salvager'){
    assert.equal(points[k],initial[k])
    assert.equal(points[k+2],initial[k+2])
    assert.ok(Math.abs((points[k+1]-initial[k+1])*side-(Math.abs(id)===6?.23:.46))<1e-6)
   }
   if(kind==='hauler'){
    const a=Math.abs(id),c=Math.cos(.32),s=Math.sin(.32)
    const radius=(p,x,y)=>Math.hypot(p[k]-x,p[k+1]-side*y)
    if(a===6){
     const drum=p=>Math.hypot(p[k]+.35,p[k+2]-.376)
     assert.equal(points[k+1],initial[k+1])
     assert.ok(Math.abs(drum(points)-drum(initial))<1e-6)
    }else if(a===1||a===4){
     const pivot=a===1?[.02,.32]:[-.06,.61]
     assert.ok(Math.abs(radius(points,...pivot)-radius(initial,...pivot))<1e-6)
    }else{
     assert.ok(Math.abs(radius(points,.02+.75*c-.38*s,.32+.75*s+.38*c)-radius(initial,.77,.7))<1e-6)
    }
   }
   if(kind==='courier'){
    const a=side*(-.075-.137*(Math.abs(id)-1))
    for(let i=k;i<end*10;i+=10){
     const u=initial[i]+.17,v=initial[i+1]-side*.355
     assert.ok(Math.abs(points[i]+.17-u*Math.cos(a)+v*Math.sin(a))<1e-6)
     assert.ok(Math.abs(points[i+1]-side*.355-u*Math.sin(a)-v*Math.cos(a))<1e-6)
     assert.equal(points[i+2],initial[i+2])
    }
   }
   if(kind==='corvette'||kind==='cistern'||kind==='courier'){
    const [x,y]=fitting.pivot
    const radius=a=>Math.hypot(a[k]-x,a[k+1]-side*y)
    assert.ok(Math.abs(radius(points)-radius(initial))<1e-6)
   }
   if(kind==='tanker')assert.ok((points[k+1]-initial[k+1])*side>0)
   assert.ok(Math.abs(Math.hypot(...points.slice(k+3,k+6))-Math.hypot(...initial.slice(k+3,k+6)))<.00001)
  }
  articulate(mesh,.75);articulate(mesh,0)
  assert.deepEqual(points.slice(rig.offset,rig.cassetteOffset),moved)
  if(kind==='lab'){
   for(const time of [.85,1.7,2.55,3.4]){
    operate(mesh,1,time)
    const a=2*Math.PI*time/3.4
    for(const {start,end} of rig.sections){
     for(let k=start*10;k<end*10;k+=10){
      assert.ok(Math.abs(points[k+1]-Math.cos(a)*initial[k+1]+Math.sin(a)*initial[k+2])<1e-6)
      assert.ok(Math.abs(points[k+2]-Math.sin(a)*initial[k+1]-Math.cos(a)*initial[k+2])<1e-6)
     }
    }
   }
  }
  if(kind==='survey'){
   operate(mesh,.25)
   for(const {start,end,id} of rig.sections){
    if(id<0)assert.deepEqual(points.slice(start*10,end*10),initial.slice(start*10,end*10))
    else assert.notDeepEqual(points.slice(start*10,end*10),initial.slice(start*10,end*10))
   }
  }
  if(kind==='supply'){
   operate(mesh,.25)
   for(const {start,id,side} of rig.sections){
    const shift=[.08,.02,0][Math.floor((Math.abs(id)-1)/2)]
    const k=start*10+1
    assert.ok(Math.abs((points[k]-initial[k])*side-shift)<1e-6)
   }
  }
  if(kind==='fork'){
   assert.ok(!rig.parts.some(p=>p.type==='jaw'||p.type==='nozzle'))
   assert.ok(ship([212,127,81],false,false,kind).rig.parts.some(p=>p.type==='jaw'))
   for(const t of [.25,.5,.75]){
    operate(mesh,t)
    for(const {start,end,id} of rig.sections){
     const x=.165*Math.min(1,t/.68)+(Math.abs(id)>2?.161*Math.max(0,(t-.32)/.68):0)
     for(let k=start*10;k<end*10;k+=10){
      assert.ok(Math.abs(points[k]-initial[k]-x)<1e-6)
      assert.equal(points[k+1],initial[k+1])
      assert.equal(points[k+2],initial[k+2])
     }
    }
   }
  }
  if(kind==='miner'){
   assert.ok(operate(mesh,1,.25))
   for(const {start,side} of rig.sections){
    const k=start*10
    const radius=a=>Math.hypot(a[k+1]-side*fitting.span,a[k+2])
    assert.ok(Math.abs(radius(points)-radius(initial))<1e-6)
    const y=initial[k+1]-side*fitting.span,z=initial[k+2]
    assert.ok(Math.abs(points[k+2]-(z*Math.cos(1.25)+side*y*Math.sin(1.25)))<1e-6)
    assert.ok(Math.abs(points[k]-initial[k]-.193)<1e-6)
   }
  }
  operate(mesh,.29);operate(mesh,0)
  assert.deepEqual(points,initial)
  for(const side of [-1,1])assert.ok(fracture(mesh,{type:'engine',side}).debris.faces.length)
  for(const size of [1024,2048,4096])for(const map of ['','relief-']){
   const file=new URL('../labs/sillage/'+fitting.name+'-'+map+size+'.webp',import.meta.url)
   const data=await readFile(file)
   assert.equal(data.toString('ascii',8,12),'WEBP')
   assert.equal(data.readUInt16LE(26)&16383,size)
   assert.equal(data.readUInt16LE(28)&16383,size)
  }
 })
}
test('Approche, prise de fret, vitesse de transfert et veille optique',()=>{
 const p={x:0,y:0,a:0},r={next:{x:1,y:0,freight:true},hold:0,relative:0}
 assert.equal(flightPose('hauler',p,r,0),1)
 r.hold=.5
 assert.equal(flightPose('hauler',p,r,0),0)
 assert.equal(flightPose('tanker',p,r,0),0)
 r.next.port=true
 assert.equal(flightPose('tanker',p,r,0),1)
 r.relative=6
 assert.equal(flightPose('tanker',p,r,0),0)
 assert.ok(flightPose('frigate',{...p,fireBearing:1},null,0)>.7)
})

test('Citadelle · les panneaux suivent le départ et le rappel des drones',()=>{
 const pose=ages=>flightPose('flagship',{},null,0,ages.map(age=>({age})))
 assert.equal(pose([]),0)
 assert.equal(pose([0,-.3]),1)
 assert.equal(pose([2,2.4]),0)
 assert.equal(pose([3.8,4.2]),1)
})
test('Foudre · recul bref et retour sans dépassement',()=>{
 const pose=time=>flightPose('destroyer',{firedAt:2},null,time)
 assert.equal(pose(1.9),0)
 assert.ok(pose(2.06)>.99)
 assert.ok(pose(2.08)>pose(2.21))
 assert.equal(pose(2.5),0)
})
test('Épervier · débattement borné au changement de poussée',()=>{
 assert.equal(flightPose('corvette',{},null,0),0)
 assert.equal(flightPose('corvette',{thrust:.5},null,0),.5)
 assert.equal(flightPose('corvette',{main:-1.6},null,0),1)
})

test('Basalte · forage devant la proue, hors fragments et lune',()=>{
 const p={x:0,y:0,a:0},rock={x:3,y:0,r:1}
 const pose=(o,moon)=>flightPose('miner',p,null,0,[],[o],moon)
 assert.equal(pose(rock),1)
 assert.equal(pose(rock,rock),0)
 assert.equal(pose({...rock,x:-2}),0)
 assert.equal(pose({...rock,x:6}),0)
 assert.equal(pose({...rock,fragment:true}),0)
})
test('Remorquage · approche lente et fermeture des mors pendant la prise',()=>{
 const p={x:1,y:0},r={next:{x:0,y:0,freight:true},relative:.1}
 for(const kind of ['salvager','fork','tender','supply','cistern']){
  assert.equal(flightPose(kind,p,{...r,next:{x:0,y:0}},0),0)
  assert.equal(flightPose(kind,p,r,0),1)
  assert.equal(flightPose(kind,p,{...r,relative:5},0),0)
 }
 r.hold=.6
 assert.equal(flightPose('salvager',p,r,0),0)
 assert.equal(flightPose('fork',p,r,0),1)
})
test('Basalte · la progression du forage commande les trépans sur un filon',async()=>{
 const {mine}=await import('../labs/sillage/passage.js')
 const plan={kind:'miner',mined:[],cargo:0},route={ore:{x:1,y:0,progress:0},sector:'ice'}
 const p={x:1,y:0,vx:0,vy:0}
 for(const [vx,dt,expected] of [[0,.5,1],[3,.25,0],[0,2,0]]){
  p.vx=vx
  mine(plan,route,p,dt)
  assert.equal(flightPose('miner',p,route,0),expected)
 }
 assert.equal(plan.cargo,1)
})

test('Essaim · drone Blender partagé et fermeture après rappel',async()=>{
 await loadShip('carrier')
 const drone=ship([255,136,54],false,true,'drone')
 assert.equal(drone.authored,'drone')
 assert.ok(drone.faces.length>0&&drone.faces.length<3000)
 assert.ok(drone.faces.every(i=>i<drone.points.length/10))
 assert.ok(drone.points.every(Number.isFinite))
 assert.equal(ship([255,136,54],false,false,'drone').authored,undefined)
 for(const [age,open] of [[.1,1],[2,0],[4.2,1]]){
  assert.equal(flightPose('carrier',{},null,0,[{age}]),open)
 }
})
test('Observation et dissipation thermique',()=>{
 assert.equal(flightPose('survey',{thrust:1},null,0),0)
 assert.equal(flightPose('survey',{thrust:1},{scan:true},0),1)
 assert.equal(flightPose('courier',{thrust:.1,radiator:.74},null,0),.74)
 assert.equal(flightPose('lab',{},null,2),1)
})

test('Essaim · chaque drone quitte son rail et revient avant la fermeture',()=>{
 for(let i=0;i<3;i++){
  const start=bayFlight(i,0)
  assert.equal(start.x,-.488+.57*i)
  assert.ok(bayFlight(i,1.69).y>1.5)
  for(let frame=0;frame<=204;frame++){
   const t=frame/60,p=bayFlight(i,t)
   if(p.flying)assert.ok(t>=.82&&t<=3.4-.85)
   if(p.y<1.10){
    assert.equal(p.x,start.x)
    assert.equal(p.z,start.z)
    assert.equal(p.turn,0)
   }
  }
  assert.ok(Math.abs(bayFlight(i,3.4).y-start.y)<1e-6)
 }
})

test('Nourrice · les quatre anneaux restent dégagés pendant la manœuvre',async()=>{
 await loadShip('tender')
 const mesh=ship([212,127,81],false,true,'tender',true)
 const {points,rig}=mesh
 const home=points.slice()
 // Engine envelope from the authored fixed hull and the runtime nozzles.
 let beam=0
 for(let k=0;k<points.length;k+=10){
  if(points[k]<-.86&&(k<rig.offset||k>=rig.sections.at(-1).end*10))beam=Math.max(beam,Math.abs(points[k+1]))
 }
 assert.ok(beam>.45&&beam<.54)
 for(let step=0;step<=40;step++){
  operate(mesh,step/40)
  for(const {start,end,id,side} of rig.sections){
   if(Math.abs(id)%3)continue
   const d=id*side===3?-1:1
   const a=step/40*Math.PI/2,b=step/40*Math.atan2(.29,.502)
   const x=.53-.442*Math.cos(a)+.26*Math.sin(a)+.502*Math.cos(b)+.29*Math.sin(b)
   const y=.52+.442*Math.sin(a)+.26*Math.cos(a)+.29*Math.cos(b)-.502*Math.sin(b)
   for(let i=start*10;i<end*10;i+=10){
    const u=d*points[i],v=side*points[i+1]
    const r=Math.hypot(u-x,v-y)
    assert.ok(r>.093&&r<.156)
    if(d===-1&&u>.86)assert.ok(v>beam+.05,'marge moteur '+(v-beam))
   }
  }
 }
 operate(mesh,0)
 assert.deepEqual(points,home)
})

test('Soute · symétrie des bras et dégagement des cuves',async()=>{
 await loadShip('cistern')
 const mesh=ship([212,127,81],false,true,'cistern',true)
 const {points,rig}=mesh,rest=points.slice()
 for(let step=0;step<=20;step++){
  operate(mesh,step/20)
  for(const {start,end,side} of rig.sections){
   for(let k=start*10;k<end*10;k+=10){
    assert.ok(points[k+1]*side>.38)
    assert.equal(points[k+2],rest[k+2])
   }
  }
 }
 operate(mesh,0)
 assert.deepEqual(points,rest)
})

for(const kind of ['supply','destroyer']){
 test(fittings[kind].name+' · course des ensembles mobiles et retour au repos',async()=>{
  await loadShip(kind)
  const mesh=ship([212,127,81],false,true,kind,true)
  const {rig,points}=mesh,rest=points.slice()
  const freight=kind==='supply'
  for(let step=0;step<=40;step++){
   const t=step/40
   operate(mesh,t)
   const spans=Array.from({length:3},()=>[Infinity,-Infinity])
   for(const {start,end,side,id} of rig.sections){
    const row=Math.floor((Math.abs(id)-1)/2)
    const dy=freight?side*.2*Math.min(1,Math.max(0,1.6*t-.3*row)):0
    for(let i=start*10;i<end*10;i+=10){
     assert.ok(Math.abs(points[i]-rest[i]+(freight?0:.163*t))<1e-6)
     assert.ok(Math.abs(points[i+1]-rest[i+1]-dy)<1e-6)
     assert.equal(points[i+2],rest[i+2])
     if(freight){
      spans[row][0]=Math.min(spans[row][0],points[i])
      spans[row][1]=Math.max(spans[row][1],points[i])
     }else assert.ok(side*points[i+1]>.14,'Passage entre les deux canons')
    }
   }
   if(freight)for(let j=1;j<3;j++)assert.ok(spans[j][0]-spans[j-1][1]>.003,'Jeu entre les portes')
  }
  operate(mesh,0)
  assert.deepEqual(points,rest)
 })
}

test('Citadelle · les six sas rentrent avant de coulisser et libèrent les pistes',async()=>{
 await loadShip('flagship')
 const mesh=ship([212,127,81],false,true,'flagship',true)
 const {points,rig}=mesh,rest=points.slice()
 for(let step=0;step<=40;step++){
  const t=step/40
  operate(mesh,t)
  for(const {start,end,side,id} of rig.sections){
   const pair=Math.floor((Math.abs(id)-1)/2)
   const sign=id%2?1:-1
   const phase=1.4*t-.2*pair
   for(let i=start*10;i<end*10;i+=10){
    assert.equal(points[i],rest[i])
    const shift=side*(rest[i+1]-points[i+1])
    if(phase<=.2+1e-8)assert.equal(points[i+2],rest[i+2])
    else assert.ok(Math.abs(shift-.041)<1e-6)
    if(step===40)assert.ok(sign*points[i+2]>.14)
   }
  }
 }
 operate(mesh,0)
 assert.deepEqual(points,rest)
})

test('Épervier · ailes solidaires du pivot, nacelles dégagées et ouïes mobiles',async()=>{
 await loadShip('corvette')
 const mesh=ship([212,127,81],false,true,'corvette',true)
 const {rig,points}=mesh,rest=points.slice()
 const {pivot:[x,y],span}=rig.fitting
 assert.equal(rig.parts.filter(p=>p.type==='louver').length,14)
 for(let step=0;step<=40;step++){
  const t=step/40
  operate(mesh,t)
  articulate(mesh,t)
  for(const {start,end,side} of rig.sections){
   for(let i=start*10;i<end*10;i+=10){
    const r=p=>Math.hypot(p[i]-x,p[i+1]-side*y)
    assert.ok(Math.abs(r(points)-r(rest))<1e-6)
    assert.equal(points[i+2],rest[i+2])
    // Conservative cylindrical envelope around each nacelle, including trim.
    if(points[i]<-.404)assert.ok(side*points[i+1]-span>.2,'Contact avec une nacelle')
   }
  }
 }
 articulate(mesh,0)
 operate(mesh,0)
 assert.deepEqual(points,rest)
})

test('Atlas · les manchons restent emboîtés et les griffes suivent la bride',async()=>{
 await loadShip('tanker')
 const mesh=ship([212,127,81],false,true,'tanker',true)
 const {points,rig}=mesh,rest=points.slice()
 for(let step=0;step<=40;step++){
  const t=step/40
  operate(mesh,t)
  const bounds=new Map()
  for(const {start,end,side,id} of rig.sections){
   const travel=[.09,.16,.205,.205,.205,.205][Math.abs(id)-1]*t
   let lo=Infinity,hi=-Infinity
   for(let i=start*10;i<end*10;i+=10){
    const y=side*points[i+1]
    lo=Math.min(lo,y);hi=Math.max(hi,y)
    assert.ok(Math.abs(y-side*rest[i+1]-travel)<1e-6)
    assert.equal(points[i],rest[i])
    assert.equal(points[i+2],rest[i+2])
   }
   bounds.set(id,{lo,hi})
  }
  for(const s of [-1,1]){
   assert.ok(bounds.get(s).lo<.869)
   for(let i=1;i<=3;i++)assert.ok(bounds.get(i*s).hi>bounds.get((i+1)*s).lo)
  }
 }
 operate(mesh,0)
 assert.deepEqual(points,rest)
})

test('Vigie B · rotation des deux antennes autour de leurs longerons',async()=>{
 await loadShip('frigate')
 const mesh=ship([212,127,81],false,true,'frigate',true)
 const {points,rig}=mesh,rest=points.slice()
 const {pivot:[y,z],sweep}=rig.fitting
 for(let step=0;step<=40;step++){
  const t=step/40
  operate(mesh,t)
  for(const {start,end,side} of rig.sections){
   const c=Math.cos(sweep*t),s=side*Math.sin(sweep*t)
   for(let i=start*10;i<end*10;i+=10){
    const u=rest[i+1]-side*y,v=rest[i+2]-z
    assert.equal(points[i],rest[i])
    assert.ok(Math.abs(points[i+1]-side*y-u*c+v*s)<1e-6)
    assert.ok(Math.abs(points[i+2]-z-u*s-v*c)<1e-6)
   }
  }
 }
 operate(mesh,0)
 assert.deepEqual(points,rest)
})

for(const kind of ['vigie-a','vigie-c'])test(kind+' · course verticale des lames',async()=>{
 await loadShip(kind)
 const mesh=ship([212,127,81],false,true,kind,true)
 const {points,rig}=mesh,rest=points.slice()
 for(const t of [.5,1,.25,0]){
  operate(mesh,t)
  for(const {start,end,side} of rig.sections){
   const dz=t*(kind==='vigie-a'?.046:-side*.077)
   for(let i=start*10;i<end*10;i+=10){
    assert.equal(points[i],rest[i])
    assert.equal(points[i+1],rest[i+1])
    assert.ok(Math.abs(points[i+2]-rest[i+2]-dz)<1e-6)
   }
  }
 }
 assert.deepEqual(points,rest)
})

test('Dard · ouverture arrière en premier et détachement de la plaque frappée',async()=>{
 await loadShip('dard')
 const mesh=ship([212,127,81],false,true,'dard',true)
 const rest=mesh.points.slice()
 operate(mesh,.25)
 for(const {start,id,side} of mesh.armor){
  const k=start*10+1
  if(Math.abs(id)===1)assert.ok(side*(mesh.points[k]-rest[k])>.02)
  if(Math.abs(id)===6)assert.equal(mesh.points[k],rest[k])
 }
 for(const side of [-1,1]){
  const {body,debris}=fracture(mesh,{type:'plate',side,axial:.42})
  assert.equal(body.armor.length,11)
  assert.ok(!body.armor.some(p=>p.id===side*3))
  assert.equal(body.faces.length+debris.faces.length,mesh.faces.length)
 }
 assert.equal(flightPose('dard',{thrust:-.6,radiator:.8}),.8)
})
