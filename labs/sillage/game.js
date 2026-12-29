import {operations as portOperations} from './operations.js?v=35'
import {outfit as portOutfit} from './shipyard.mjs'
import {offers,readOrders,align,accept,advanceOrder} from './mandates.js'
import {remember,tape} from './recorder.js'
import {projector} from './projection.js'
import {paintEchoes} from './echoes.js'
import {fragmentMotion,report as pressureReport} from './pressure.js'
import {nefs,vectorAngle} from './nefs.js'
import {fracture as detachArmor} from './fracture.js'
import {engine,wake} from './exhaust.js'
import {drawDefense} from './defense.js'
import {ordnance} from './pulse-effects.js?v=252'
import {compartments} from './compartments.js'
import {armament,batteries} from './weapons.js'
import {visit} from "./pont.js"
import {decor,stones,scrap} from './decors.js'
import {operate,flightPose} from './flottille.js'
import {aimBatteries} from './batteries.js'
import {spinHabitat} from './habitat.js'
import {prepareCapital} from './capital.js'
import {equip} from './equipment.js'
import {articulate,slideBays,openHold} from './mechanics.js'
import {front,haze,ledger,complete,rank,orders,sectors7,skies7} from './front.js'
import {advanceSociety,manifest,siteFor,operations,sites} from './horizons.js'
import {loadDock} from './dock.js?v=port35'
import {throughGate as crossedGate,approach as chaseDistance,metres} from './distances.js'
import {catalog,yards,exhibits} from './architecture.js'
import {atmosphere} from './plasma.js'
import {approach,gateMotion,transferView,flightDust,encounter} from './transit.js'
import {circuits} from './systems.js'
import {career,awards,wreckSite} from './career.js'
import {flightState,resumeSpace,atlasCall,localFacility,campaign,crossing,passages,neighbour,portCall,merchantAt,nextHeading,mine,circuit} from './passage.js'
import {chapters} from './odyssey.js'
import {sectors,orbitBody,flyby} from './voyage.js'
import {cometField,cometY,dustAxis} from './comets.js'
import {navigation} from './navigation.js'
import {discardFrame,recordModels,renderer,model,ship,rock,random} from './render.js'
import {hasDrones,fleet,duel,drift,dragCommand,thumbCommand} from './sim.js'
import {graphicsProfile} from './graphics.js'
import {mist} from './brumes.mjs'
import {skyPainter,skies} from './sky.js'
const $=id=>document.getElementById(id)
const canvas=$('fx'),ctx=canvas.getContext('2d')
let scene=$('scene'),draw,redraw=true
async function fallback(source){
  // The GPU process may still be restarting when device.lost fires.
  if(scene!==source||!source.isConnected)return
  draw=discardFrame
  for(const delay of [0,250,1000,2500]){
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
    if(scene!==source||!source.isConnected)return
    const replacement=source.cloneNode()
    try{
      const renderGL=await renderer(replacement,null,true)
      source.replaceWith(replacement)
      scene=replacement;draw=renderGL;redraw=true
      return renderGL
    }catch(error){
      if(delay===2500){
        $('info').textContent='Affichage 3D indisponible · Recharge la page'
        console.error(error)
      }
    }
  }
  return draw
}
draw=await renderer(scene, fallback).catch(e=>{$('info').textContent=e.message;throw e})
const paintSky=skyPainter($('sky'))
const gravity=$('gravity')
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const hull=$('hull'),swarm=$('swarm')
let droneHull
// Keep the simulated ship and campaign saves on the existing frigate class.
const vigies=['frigate','vigie-a','vigie-c']
let vigie='frigate'
try{
 const saved=localStorage.getItem('sillage-vigie')
 if(vigies.includes(saved))vigie=saved
}catch{}
const playerModel=()=>hull.value==='frigate'?vigie:hull.value
try{
  const saved=localStorage.getItem('sillage-hull')
  if(Object.hasOwn(fleet,saved))hull.value=saved
}catch{}
hull.onchange=()=>{
  try{localStorage.setItem('sillage-hull',hull.value)}catch{}
  paint()
  if(mode==='intro')reset()
  pilotTip()
}
const pilot=$('pilot')
$('pilotOption').hidden=!touch
const autoPulse=$('autoPulse')
try{
  const saved=localStorage.getItem('sillage-pilot')
  if(['direct','stick','thumb'].includes(saved))pilot.value=saved
  autoPulse.checked=localStorage.getItem('sillage-auto')!=='off'
}catch{}
const thumb=()=>touch&&pilot.value==='thumb'
autoPulse.onchange=()=>{
  try{localStorage.setItem('sillage-auto',autoPulse.checked?'on':'off')}catch{}
  pilotTip()
}
let grip=null
const keys=new Set(),input={x:0,y:0},joystick={x:0,y:0}
let w,h,dpr,scale,cx,cy,top,mode='intro',world,mouse,clock=0,parry=0,particles=[],audio
let inspectionAngle=-.56,inspectionTilt=.67,turn=null,displayHull,displayRival,hue,inspectRival=false,zoom=1
const graphics=$('graphics')
try{
  const saved=localStorage.getItem('sillage-graphics')
  if(['auto','eco','balanced','high','film'].includes(saved))graphics.value=saved
}catch{}
let showroom,loadingDock=false,dockFailed=false
let portMenu=false,portView=false,portHull,portData,portBusy=false
function busyPort(active){
 portBusy=active
 document.body.classList.toggle('transit',active)
}
function clearPort(){
 if(!portMenu&&!portView)return
 portMenu=portView=false;busyPort(false)
 document.body.classList.remove('inPort')
 showroom?.unberth()
 if(!viewer)showroom?.hide()
}
function drawPort(){
 if(viewer||mode!=='intro'||!$('settings').hidden||dockFailed||graphics.value==='eco')return false
 if(!showroom){
 if(!loadingDock){
 loadingDock=true
 loadDock().then(d=>{showroom=d;redraw=true}).catch(()=>{dockFailed=true}).finally(()=>loadingDock=false)
 requestModel(hull.value)
 }
 return false
 }
 const kind=playerModel()
 if(!portData||portHull!==kind){
 portHull=kind
 portData=ship(hue,false,true,kind,!touch&&!modest,livery.value,finishes[kind])
 }
 if(!portMenu){
 portMenu=true;document.body.classList.add('inPort')
 showroom.berth(false)
 }
 showroom.show(portData,kind,false)
 $('toolsToggle').hidden=true
 $('portHull').textContent=exhibits[kind][0]+' · '+exhibits[kind][1]+' m'
 return true
}
$('orbitalFilm').onclick=()=>enterPort(true)
function enterPort(film=false){
 if(portBusy)return
 if(!portMenu){$('dockHub').showModal();return}
 portMenu=false;portView=true
 busyPort(true)
 $('settings').hidden=false
 preview(true,playerModel())
 showroom.transfer(film===true?'orbital':'arriving',()=>{
  busyPort(false);showroom.panel()
 })
}
function returnPort(after){
 if(!portView||portBusy)return
 busyPort(true)
 showroom.transfer('leaving',()=>{
  busyPort(false);portView=false;portMenu=true
  preview(false);$('settings').hidden=true;$('setup').textContent='Réglages';sizeScene()
  drawPort();after?.()
 })
}
function departPort(action){
 if(portBusy)return
 if(!portMenu||!showroom||reducedMotion.matches){action();return}
 drawPort()
 busyPort(true)
 showroom.transfer('launch',()=>{clearPort();action()})
}
$('portMore').onclick=()=>$('dockHub').showModal()
$('portArm').onclick=()=>{
 if(portBusy)return
 showroom.armament()
}
$('portDuel').onclick=()=>returnPort(()=>$('battles').click())
$('portTrip').onclick=()=>returnPort(()=>$('explore').click())

let viewer=false,filmMesh,filmZoom=false
const cinematic=()=>viewer||graphics.value==='film'
const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
let profile=graphicsProfile(graphics.value,modest)
let blue,hero,red='#ff835e',quality=profile.value
const light=new Float32Array(3)
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const dustRandom=random(9423)
const stars=Array.from({length:148},()=>({x:dustRandom(),y:dustRandom()}))
let offsetX=0,offsetY=0,entryDirection=0,lastLight=0
function radio(message){
  const r=world.route
  r.message=message;r.until=world.time+3.4
  tone(1040,.11)
}
function dispatch(r,p,dt){
  if(r.cache&&Math.hypot(r.cache.x-p.x,r.cache.y-p.y)<1.9&&Math.hypot(p.vx,p.vy)<2.2){
    const bonus=r.cache.bounty
    trip.horizons.cash=Math.min(1e7,trip.horizons.cash+bonus)
    trip.salvage.push(r.sector);trip.guilds[1]++;r.cache=null
    p.shield=1;p.heat=0;storeSpace();radio('Épave récupérée · Rang '+trip.guilds[1]+(bonus?' · +'+bonus+' crédits':''))
  }
  trip.elapsed+=dt
  r.age=world.time
  const contact=advanceSociety(trip,r,p,dt)
  if(contact){radio(contact);storeSpace()}
  localFacility(trip,r.port,p,dt)
  if(trip.course===r.sector){radio('Arrivée · '+sectors[r.sector]);trip.course=null;storeSpace()}
  if(trip.commerce){
    if(mine(trip,r,p,dt)){storeSpace();radio('Minerai chargé · Rallie le quai avec Guide')}
    for(const [i,s] of r.merchants.entries())Object.assign(s,merchantAt(trip,i))
  }
  const q=r.distress
  if(world.time>=r.showerAt){
    r.showerAt+=39+trip.seed%23
    r.shower=world.time
    radio('Veille · Pluie de météores en haute altitude')
  }
  if(q&&world.time>=q.start){
    if(!q.active){
      q.active=true
      radio('SOS · Capsule à la dérive · Approche sous 2 u/s')
    }
    q.x+=dt*q.vx
    if(Math.hypot(p.x-q.x,p.y-q.y)<2&&Math.hypot(p.vx-q.vx,p.vy)<2){
      trip.rescuedAt=[...(trip.rescuedAt||[]),r.sector]
      trip.guilds[1]++;r.distress=null;p.shield=1;p.hp=Math.min(p.maxHp,p.hp+1)
      storeSpace();radio('Secours · Pilote à bord, bouclier rechargé')
    }else if(Math.abs(q.x)>17){
      r.distress=null;radio('Secours · Contact perdu')
    }
  }
  if(Math.abs(p.x)>14&&Math.abs(p.y)<4&&p.x*p.vx>0){
    const side=Math.sign(p.x)
    if(side!==r.announced){
      r.announced=side
      const next=neighbour(trip,side)
      radio('Transit · Vers '+sectors[next])
    }
  }else if(Math.abs(p.x)<13)r.announced=0
}

function illumination(){
  const sector=world?.route?.sector||skies7[world.front?.stage]||'duel'
  const color=skies[sector].light
  const p=world.player,port=world.route?.port
  const stationLight=port?Math.max(0,1-Math.hypot(p.x-port.x,p.y-port.y+3.6)/9):0
  let shade=0
  for(const o of world.rocks){
   if(o.x<=p.x||o===world.moon)continue
   const gap=Math.abs(o.y-p.y+(o.x-p.x)*.5)-o.r
   shade=Math.max(shade,Math.min(1,.5-gap/Math.max(.24,(o.x-p.x)*.16)))
  }
  const eclipse=Math.max(shade*.79,world.moon&&p.x>world.moon.x?Math.max(0,1-Math.abs(p.y-world.moon.y-10*Math.sin(world.time*.22))/3):0)
  const now=performance.now()
  const blend=lastLight?1-Math.exp(-Math.min(100,now-lastLight)/340):1
  lastLight=now
  const sun=(sector==='pulsar'?1+.32*(world.route.ionLoad||0):1)*.93+.15*Math.tanh((p.x-p.y)/10)
  for(let i=0;i<3;i++){
    const target=color[i]*sun*(1-.82*eclipse)+stationLight*(.17+.083*i)
    light[i]+=(target-light[i])*blend
  }
  light.flares=flashes.map(b=>({x:X(b.x)*2/w-1,y:1-Y(b.y)*2/h,rx:scale*b.r*4/w,ry:scale*b.r*4/h,power:2*(1-b.age/.85)**3}))
  return light
}
graphics.onchange=()=>{
  try{localStorage.setItem('sillage-graphics',graphics.value)}catch{}
  atlasHalo=null;filmMesh=displayHull=displayRival=null
  requestModel(viewer?$('previewKind').value:hull.value)
  profile=graphicsProfile(graphics.value,modest)
  quality=profile.value;resize()
}
const rival=ship([255,95,34],true),rocks=Array.from({length:22},(_,i)=>rock(i<4?4:3))
const lunarSurface=rock(4,true)
const rand=random(723)
const fragments=Array.from({length:12},()=>rock(1))
const debris=Array.from({length:160},(_,i)=>({x:rand()*60-30,y:rand()*46-23,r:.04+.24*rand()**3,mesh:fragments[i%12]}))
const tau=Math.PI*2
const X=x=>w/2+(x-cx)*scale,Y=y=>top+(y-cy)*scale*.84
function resize(){
  if(w!==innerWidth||h!==innerHeight)grip=null
  w=innerWidth;h=innerHeight;redraw=true
  dpr=Math.min(devicePixelRatio,graphics.value==='eco'?1.25:graphics.value==='film'?3.5:2,Math.sqrt((graphics.value==='film'?3200000:2200000)/(w*h)))
  if(world)sectorSky()
  canvas.width=w*dpr;canvas.height=h*dpr
  sizeScene()
  ctx.setTransform(dpr,0,0,dpr,0,0)
}
function sizeScene(){
  // Supersample static inspection views without raising the duel's pixel budget.
  const budget=graphics.value==='eco'?580000:(cinematic()||graphics.value==='high')?3200000:touch?1300000:2200000
  const ratio=$('settings').hidden?Math.min(Math.max(1,dpr*quality),Math.sqrt(budget/(w*h))):
    Math.min(graphics.value==='film'?Math.max(2,dpr):2,2600/Math.max(w,h),Math.sqrt(3200000/(w*h)))
  scene.width=w*ratio;scene.height=h*ratio
}
resize();addEventListener('resize',resize)
const finishes={}
try{
 const prefs=JSON.parse(localStorage.getItem('sillage-yards'))
 for(const id in catalog)if(Object.hasOwn(yards,prefs?.[id]))finishes[id]=prefs[id]
}catch{}
const livery=$('livery')
try{
 const style=JSON.parse(localStorage.getItem('sillage-livery'))
 if(style&&[...livery.options].some(o=>o.value===style.pattern))livery.value=style.pattern
 if(style&&[...$('paint').options].some(o=>o.value===style.color))$('paint').value=style.color
}catch{}
function requestModel(kind){
  if(!viewer&&kind==='frigate')kind=vigie
  prepareCapital(kind,graphics.value,()=>{
    if(kind===playerModel()){
      displayHull=null;portData=null
      if(kind==='carrier')droneHull=ship(hue,false,graphics.value!=='eco','drone')
    }
    if(viewer&&kind===$('previewKind').value)filmMesh=null
    redraw=true
  })
}
function paint(event){
  portData=null
  if(event!==false)requestModel(viewer?$('previewKind').value:hull.value)
  redraw=true;blue=$('paint').value
  try{localStorage.setItem("sillage-livery",JSON.stringify({color:blue,pattern:livery.value}))}catch{}
  hue=blue.slice(1).match(/../g).map(v=>parseInt(v,16))
  hero=ship(hue,false,false,hull.value,false,livery.value,finishes[hull.value])
  droneHull=hasDrones(hull.value)?ship(hue,false,hull.value==='carrier'&&graphics.value!=='eco','drone'):null
  filmMesh=displayHull=null;inspectRival=false
}
paint(false);$('paint').onchange=livery.onchange=paint
$('swap').onclick=()=>{inspectRival=!inspectRival;redraw=true}
$('magnify').onclick=()=>{zoom=zoom===1?1.42:1;redraw=true}
function tone(freq,duration){
  if(!audio||audio.state!=='running')return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.24,t+duration)
  g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(audio.destination);o.start();o.stop(t+duration)
}
const shots=ordnance(ctx,X,Y,glow,line,ring)
const splinters=[],flashes=[],vapor=fragmentPool(touch?48:112)
let wingBlue,wingRed,shard,drawHaze
function combatHull(o,base){
  o.baseMesh=base
  return o.torn||base
}
function burstHull(o,hit){
 for(let n=0;n<(o.rupture?3:1);n++){
   const source=o.torn||o.baseMesh
   if(!source||trip||splinters.length>=40)break
   if(!o.rupture&&(o.cuts||0)>=(world.range&&source.armor?.length?12:3))break
   const c=Math.cos(o.a),s=Math.sin(o.a),dx=(hit.x-o.x)/o.size,dy=(hit.y-o.y)/o.size
   const zone={side:c*dy-s*dx<0?-1:1,axial:c*dx+s*dy}
   if(n===1)zone.type='engine'
   if(n===2){zone.side*=-1;zone.axial=-.86}
   const part=detachArmor(source,{...zone,born:world.time})
   if(part.debris){
     if(!n&&world.range&&o===world.bot)world.range.last=(zone.side<0?'Bâbord':'Tribord')+' · '+(part.x<-.55?'poupe':part.x>.42?'proue':'centre')
     o.torn={...source,...part.body}
     o.cuts=(o.cuts||0)+1
     splinters.push({x:o.x+o.size*(c*part.x-s*part.y),y:o.y+o.size*(s*part.x+c*part.y),
       ...fragmentMotion(o,o.size*(c*part.x-s*part.y),o.size*(s*part.x+c*part.y),hit),a:o.a,life:4,r:o.size,mesh:part.debris})
   }
 }
 const large=!o.hp||o.rupture
 if(quality>.75&&!reducedMotion.matches)vapor.burst(hit.x,0,hit.y,large?32:6,large?5:1.75,large?3:1.2,large?2.4:1.2,rand)
 flashes.push({x:hit.x,y:hit.y,large,age:0,r:o.rupture?10:large?6:2.4})
 if(flashes.length>12)flashes.shift()
 for(let i=0;i<(large?14:3)&&splinters.length<(quality<.8?22:64);i++){
  const a=rand()*tau,v=1+rand()*5
  splinters.push({x:hit.x,y:hit.y,vx:o.vx+v*Math.cos(a),vy:o.vy+v*Math.sin(a),a,spin:rand()*8-4,life:1+rand()*2,r:.1+rand()*.32})
 }
}
function driftShards(dt){
 for(let i=flashes.length-1;i>=0;i--)if((flashes[i].age+=dt)>.85)flashes.splice(i,1)
 for(let i=splinters.length-1;i>=0;i--){
  const s=splinters[i]
  if((s.life-=dt)<=0){splinters.splice(i,1);continue}
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.spin*dt
  for(const rock of world.rocks){
   const dx=s.x-rock.x,dy=s.y-rock.y,d=Math.hypot(dx,dy)||.001
   if(d>rock.r)continue
   const impact=(dx*s.vx+dy*s.vy)/d
   if(impact<0){s.vx-=1.55*impact*dx/d;s.vy-=1.55*impact*dy/d}
  }
 }
}
function battleFX(){
 for(const s of splinters)model(s.mesh??(shard??=ship([200,150,90],true,false,'shard')),X(s.x),Y(s.y),s.a,scale*s.r*Math.min(1,s.life*2),w,h,.57+.5*Math.sin(s.a))
 ctx.save()
 vapor.step(0,0,null,q=>{
   const fade=q.life/(q.age+q.life)
   const x=X(q.x),y=Y(q.z)-q.y*scale*.41,r=scale*(.24+q.age*.65)
   ctx.globalAlpha=fade*.5
   const smoke=ctx.createRadialGradient(x,y,0,x,y,r)
   smoke.addColorStop(0,fade>.74?'#ffcfa1':'#546378')
   smoke.addColorStop(.52,fade>.62?'#ff7b3288':'#35435298')
   smoke.addColorStop(1,'#21344800')
   ctx.fillStyle=smoke;ctx.fillRect(x-r,y-r,2*r,2*r)
 })
 for(const b of flashes){
  const k=b.age/.85,x=X(b.x),y=Y(b.y),r=b.r*scale*(.25+Math.sqrt(k))
  ctx.globalAlpha=(1-k)**2
  glow(x,y,r,'#ff912e');glow(x,y,r*.54,'#fff2bb')
  ring(x,y,r,0,tau,'#ffcf88',1.2)
  if(b.large){
    const t=Math.max(0,(k-.16)/.84)
    ctx.globalAlpha=Math.sin(Math.PI*t)*(1-t)
    ring(x,y,r*1.7*Math.sqrt(t),0,tau,'#ffb344',scale*.28)
    ring(x,y,r*1.7*Math.sqrt(t),0,tau,'#fff2bd',2)
  }
  if(quality>.75)line(x-r*1.6,y,x+r*1.6,y,'#fff3cd',1)
 }
 ctx.restore()
}
function squadron(f){
 wingBlue??=ship([68,214,255],false,false,'corvette')
 wingRed??=ship([255,123,55],true,false,'corvette')
 for(const o of [...f.defenders,...f.invaders]){
  if(!o.hp)continue
  const x=X(o.x),y=Y(o.y),r=scale*o.size,c=o.side===1?'#70eeff':'#ff8059'
  model(combatHull(o,o.heavy?rival:o.side===1?wingBlue:wingRed),x,y,o.a,r,w,h,.57,false,1-o.hp/o.maxHp)
  ring(x,y,r*1.96,.28,2.86,c+'44',1)
  ring(x,y,r*1.96,.28,.28+2.58*o.hp/o.maxHp,c,2)
  if(o===world.bot)ring(x,y,r*2.15,3.8,5.6,c,1)
    ventFuel(o)
  if(o.burns?.length)glow(x,y,r*.79,'#65ffde')
  if(o.flash)glow(x,y,r*1.6,'#ff893c')
  glow(x-1.6*r*Math.cos(o.a),y-1.35*r*Math.sin(o.a),r*.5,c)
 }
 const p=world.player
 if(p.fault||f.repair){
  const x=X(p.x),y=Y(p.y),r=scale*p.size
  const a=p.a+({engine:Math.PI,bow:0,radiator:1.57}[p.fault]||0)
  const text=f.repair?'Réparation · '+Math.ceil(f.repair)+' s':p.leak?'Fuite moteur':{engine:'Moteur',bow:'Proue',radiator:'Radiateur'}[p.fault]
  const u=Math.max(68,Math.min(w-68,x)),v=y-2.5*r-12
  line(x+r*Math.cos(a),y+r*.84*Math.sin(a),u,v,'#ffd092',1)
  ctx.save();ctx.fillStyle='#061320ed';ctx.fillRect(u-66,v-17,132,19)
  ctx.fillStyle='#ffd092';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(text,u,v-4);ctx.restore()
 }
 for(const [id,label,disabled] of [['formation',orders[f.order],false],['reinforce','Renforts · '+f.reserve,!f.reserve],['mend',f.repair?'Atelier · '+Math.ceil(f.repair)+' s':'Réparer · '+f.kits,!f.kits||!!f.repair||(!p.fault&&p.hp===p.maxHp)]]){
  if($(id).textContent!==label)$(id).textContent=label
  $(id).disabled=disabled
 }
}
function effect(type,p,shot){
  if(type==='rattle'){tone(330,.07);return}
  if(type==='booster'){
    shots.separate(p)
    for(const side of [-1,1])particles.push({x:p.x,y:p.y,vx:p.vx*.24-side*p.vy*.14,vy:p.vy*.24+side*p.vx*.14,life:.45,color:'#ffa751'})
    return
  }
  if(type==='prime'){tone(1240,.28);tone(175,.86);return}
  if(shot||['parry','spark','deflect'].includes(type))shots.add(type,p,shot)
  if(type==='graze')return
  if(shot?.type==='gun'&&(type==='pulse'||type==='shield')){
    if(type==='pulse')tone(shot.tracer?340:265,.055)
    else if(shot.tracer)tone(1070,.07)
    return
  }
  if(type==='deflect')return
  if(type==='shield'){tone(1120,.22);return}
  if(type==='pulse'){
    const rail=shot.type==='rail'
    tone(rail?230:shot.type==='ion'?960:690,rail?.32:.11)
    return
  }
  if(type==='exit'){
    shots.add(type,p)
    for(let i=0;i<8;i++)particles.push({x:p.x,y:p.y,vx:p.vx*.32+rand()*7-3.5,vy:p.vy*.32+rand()*7-3.5,life:.32,color:'#ffca79'})
    return
  }
  if(type==='hit'){burstHull(p,shot);if(p.rupture)tone(82,1.15)}
  tone({launch:630,dock:990,hit:120,dash:350,pulse:780,parry:1420,spark:210}[type],type==='pulse'?.13:.36)
  if(type==='parry'){
    parry=.8
    p.reflected=true
    p.bounce={x:p.x,y:p.y}
  }
  for(let i=0;i<32;i++){
    const a=rand()*tau,v=rand()*10
    particles.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.2+rand()*.45,color:type==='dash'||type==='parry'?blue:'#ffba64'})
  }
}
const flight=$('flight')
try{
  const saved=localStorage.getItem('sillage-flight')
  if(['inertia','assist','orbit'].includes(saved))flight.value=saved
}catch{}
let trip=null,station,civilian,tug,wreckHull,hangar=false,historyFrames=[],replayEnd,replayStart,finalWorld,photo=false
function launch(options){
 if(mode==='intro'&&portMenu){hull.value=options.kind;paint();return departPort(()=>startTrip(options))}
 startTrip(options)
}
function startTrip(options){
  trip=options
  if(trip.sector==='wreck')wreckHull??=ship([241,178,87],false,false,'wreck')
  station??=ship([120,235,255],false,false,'station')
  tug??=ship([255,176,81],false,false,'drone')
  hull.value=trip.kind;paint();reset();screen('run')
  if(trip.titanPreview&&!viewMode){
   $('cameraMode').onclick().then(()=>{if(viewMode===1)titanTour=true})
  }
}
const logbook={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
const record=career(logbook)
if(ledger(logbook))record.unlock('fleet')
record.survey(resumeSpace()?.visited||[])
const report=campaign($,launch,home,record)
function recordLabel(){
  $('pilotLog').textContent='Carnet de vol · '+record.earned.size+' / '+Object.keys(awards).length+'  ›'
}
$('pilotLog').disabled=false
$('pilotLog').onclick=()=>{
  const saved=resumeSpace()
  $('continueFlight').hidden=!saved
  if(saved){
    $('continueFlight').querySelector('span').textContent=sectors[saved.sector]+' · '+saved.visited.length+(saved.visited.length===1?' secteur visité':' secteurs visités')
    $('continueFlight').onclick=()=>{$('career').close();launch(saved)}
  }
  $('medals').replaceChildren(...Object.entries(awards).map(([id,[goal,reward]])=>{
    const row=document.createElement('li'),detail=document.createElement('span')
    const done=record.earned.has(id)
    row.classList.toggle('earned',done)
    row.textContent=(done?'✓ ':'○ ')+goal
    detail.textContent=reward
    row.append(detail)
    return row
  }))
  $('careerNote').textContent=record.temporary?'Stockage indisponible · bonus temporaires':'Les bonus acquis restent actifs sur ce navigateur.'
  $('career').showModal()
}
const arrival=navigation($,launch,home,done=>{
  finalWorld=world;replayEnd=done;replayStart=performance.now()
  mode='review'
})
$('hangar').onclick=()=>{
  $('map').close();hangar=true
  screen('pause')
  $('title').textContent='Hangar orbital'
  $('info').textContent='Glisse pour faire tourner la coque.'
  $('settings').classList.add('browse')
  $('menu').hidden=$('pause').hidden=$('score').hidden=true
  $('start').textContent='Retour au quai'
  preview(true)
}
function exitHangar(){
  hangar=false
  $('settings').classList.remove('browse')
  screen('arrival');$('panel').hidden=true
  $('map').showModal()
}
function home(){
  trip=null;historyFrames=[]
  reset();screen('intro')
}
$('menu').onclick=home
$('reachOption').hidden=$('leftOption').hidden=!touch
function ergonomics(){
  document.body.classList.toggle('left',$('left').checked)
  try{localStorage.setItem('sillage-hand',JSON.stringify([$('left').checked,$('reach').value]))}catch{}
}
try{
  const [left,radius]=JSON.parse(localStorage.getItem('sillage-hand')||'[false,"40"]')
  $('left').checked=!!left
  if(['28','40','56'].includes(radius))$('reach').value=radius
}catch{}
$('left').onchange=$('reach').onchange=ergonomics
ergonomics()
function snapshotFlight(){
  const r=world.route
  const targets=r.targets.map(o=>({...o}))
  historyFrames.push({...world,player:{...world.player},rocks:world.rocks.map(o=>o===world.moon?o:{...o}),
    drones:world.drones.map(d=>({...d})),route:{...r,depot:r.depot&&{...r.depot},objects:r.objects.map(o=>({...o})),survivors:r.survivors.map(o=>({...o})),targets,port:targets.at(-1),ships:r.ships.map(s=>({...s})),convoy:r.convoy&&{...r.convoy}}})
  if(historyFrames.length>60)historyFrames.shift()
}
$('photo').onclick=()=>{
  if(mode!=='run')return
  closePower();clear();photo=true
  $('lens').showModal()
  compose()
}
let originalScale,viewMode=0,titanTour=false
$('titanTour').onclick=()=>{
 titanTour=!titanTour;redraw=true
}
const openRush=projector(async()=>{
 showroom??=await loadDock()
 return (f,camera,zoom)=>{
  const p=f.p,mesh=p.mesh||hero,calls=[[mesh,0,0,p.a,p.length||p.size,0,!!p.length]]
  for(const o of f.others)calls.push([o.mesh||rival,o.x-p.x,o.y-p.y,o.a,o.length||o.size,0,!!o.length])
  for(const o of f.rocks)calls.push([o.mesh||rocks[o.id]||rocks[0],o.x-p.x,o.y-p.y,o.a,o.r])
  for(const o of f.plates)calls.push([o.mesh,o.x-p.x,o.y-p.y,o.a,o.r])
  return showroom.flight({calls,player:mesh,angle:{a:p.a,span:p.span,thrust:p.thrust||0},
   position:p,time:f.time,light:illumination(),sector:'duel',follow:true,near:0,
   wear:1-p.hp/p.maxHp,exposure:1,quality,zoom,depth:0,recording:f,framing:camera})
 }
})
$('rushOpen').onclick=()=>{
 if(trip||!['run','end'].includes(mode))return
 clear();closePower()
 remember(world,flashes,splinters,true)
 openRush()
}
const orbitTouches=new Map()
const cameraOrbit={yaw:-.75,pitch:.6,distance:7,x:0,y:0,z:0}
function panOrbit(dx,dy){
 const o=cameraOrbit,k=o.distance/Math.max(1,h)
 const limit=n=>Math.max(-24,Math.min(24,n))
 o.x=limit(o.x-k*(dx*Math.cos(o.yaw)+dy*Math.sin(o.yaw)*Math.sin(o.pitch)))
 o.y=limit(o.y+k*dy*Math.cos(o.pitch))
 o.z=limit(o.z+k*(dx*Math.sin(o.yaw)-dy*Math.cos(o.yaw)*Math.sin(o.pitch)))
}
$('cameraMode').onclick=async()=>{
 if(!showroom){
  try{showroom=await loadDock()}catch{radio('Vue 3D indisponible');return}
 }
 titanTour=false
 viewMode=(viewMode+1)%3
 if(viewMode===2)Object.assign(cameraOrbit,{x:0,y:0,z:0,distance:chaseDistance(catalog[world.kind][1])*1.5})
 $('cameraMode').textContent=['Vue 3D','Vue libre','Vue tactique'][viewMode]
 clear();redraw=true
}
canvas.addEventListener('wheel',e=>{
 if(viewMode===2)cameraOrbit.distance=Math.max(4,Math.min(96,cameraOrbit.distance*Math.exp(e.deltaY*.001)))
})
// Ambient traffic crosses above/below the navigable plane. Absolute positions
// keep the formation in place when the pilot turns or moves the orbit camera.
const flybyModels=new Map()
function cinemaFrame(calls,p,hullMesh,dock){
 const [name,length]=catalog[world.kind]
 if(trip.sector!=='yard'||p.thrust>.05||viewMode!==1)titanTour=false
 $('titanTour').textContent=titanTour?'Retour au vol':'Titan · Survol'
 for(const call of calls){
  const m=call[0]
  if(m===hullMesh)call[4]=length
  else if(m===atlasHalo){call[4]=812;call[5]=-11}
  else if(m===carrier||m===atlasFreight){call[4]=400;call[5]=-3.2}
  else if(m===civilian||m.decor==='convoi'){call[4]=400;call[5]=-6-.24*call[2]}
  else if(m===habitat||m.decor==='anneau'){call[4]=1200;call[5]=-10}
  else if(m===tug||m===droneHull)call[4]=m===tug?18:8
  else continue
  call[6]=true
 }
 const t=trip.elapsed,phase=t*.041
 for(const [kind,x,z,alt] of [['dread',0,0,-4],['corvette',-3,3,-2.7],['courier',2,-3,-3.1]]){
  if(!flybyModels.has(kind))flybyModels.set(kind,ship([226,149,67],false,false,kind))
  calls.push([flybyModels.get(kind),6+x+17*Math.sin(phase)-p.x,4+z-13*Math.cos(phase)-p.y,
    Math.atan2(13*Math.sin(phase),17*Math.cos(phase)),catalog[kind][1],alt,true])
 }
 // High and low strata leave the flight plane clear.
 for(let i=0;i<(quality<.76?22:48);i++){
  const a=i*2.4+trip.seed*.01,d=24+i*1.67,r=1.3+(i*13%17)**2*.021
  calls.push([decor(stones[i%3],r*280/d,quality)||rocks[4+i%14],d*Math.cos(a)-p.x,d*Math.sin(a)-p.y,a+t*.006,r,
    (i%3?-1:1)*(r+7+i%9)])
 }
 const result=showroom.flight({calls,length,tug,tour:titanTour,player:hullMesh,angle:{...cameraOrbit,a:p.a,span:p.span,thrust:p.thrust||0},
  time:world.time,sector:trip.sector,position:p,light:illumination(),near:dock,wear:1-p.hp/p.maxHp,follow:viewMode===1,
  exposure:1,quality,zoom:photo?+$('zoom').value/100:1,depth:photo?+$('depth').value:0})
 ctx.clearRect(0,0,w,h)
 ctx.drawImage(result,0,0,w,h)
 if(!photo){
  const target=world.route.next
  const distance=metres*Math.hypot(target.x-p.x,target.y-p.y)
  const label=titanTour?'TITAN   /   Isthme · 624 m':name+' · '+length+' m   /   Objectif '+(distance>=1000?(distance/1000).toFixed(2).replace('.',',')+' km':Math.round(distance)+' m')
  ctx.save();ctx.font='12px system-ui';ctx.textAlign='center'
  ctx.fillStyle='#061022b0';const width=ctx.measureText(label).width+24
  ctx.fillRect((w-width)/2,h*.72-16,width,23)
  ctx.fillStyle='#d3efff';ctx.fillText(label,w/2,h*.72);ctx.restore()
 }
}

function compose(){
  originalScale??=scale
  scale=originalScale*$('zoom').value/100
  for(const layer of [$('sky'),gravity,scene,canvas])layer.style.filter=filterFor(layer)
  render(0)
}
function filterFor(layer){
  return 'brightness('+$('exposure').value+'%)'+(layer===$('sky')?' blur('+$('depth').value+'px)':'')
}
$('lens').oninput=compose
$('cancelLens').onclick=()=>$('lens').close()
$('lens').onclose=()=>{
  scale=originalScale;originalScale=null;photo=false
  for(const layer of [$('sky'),gravity,scene,canvas])layer.style.filter=''
  clear()
}
$('keepPhoto').onclick=$('capture').onclick=e=>{
  render(0)
  const out=document.createElement('canvas')
  out.width=canvas.width;out.height=canvas.height
  const c=out.getContext('2d')
  c.fillStyle='#040d1a';c.fillRect(0,0,out.width,out.height)
  for(const layer of viewMode?[$('sky'),canvas]:[$('sky'),gravity,scene,canvas]){
    if(layer.hidden)continue
    const f=Math.max(out.width/layer.width,out.height/layer.height)
    c.filter=filterFor(layer)
    c.drawImage(layer,(out.width-layer.width*f)/2,(out.height-layer.height*f)/2,layer.width*f,layer.height*f)
  }
  if(e.currentTarget.id==='keepPhoto')return labAlbum(e.currentTarget,out,'Sillage')
  $('lens').close()
  const a=document.createElement('a')
  a.href=out.toDataURL();a.download='Sillage-'+trip.seed+'.png';a.click()
}
function sectorSky(){
  gravity.hidden=world.route?.sector!=='well'
  if(gravity.hidden){
    if(gravity.width!==1)gravity.width=gravity.height=1
  }else{
    const ratio=Math.min(dpr,Math.sqrt(1000000/(w*h)))
    gravity.width=Math.round(w*ratio);gravity.height=Math.round(h*ratio)
  }
  paintSky(trip?.horizons?.refuge?'binary':world.route?.sector||skies7[world.front?.stage]||'duel',trip?.seed||72,w/h,graphics.value==='eco'||(touch&&graphics.value==='auto'))
}
function storeSpace(){
  if(!trip?.space||trip.titanPreview||world.route.failed||!world.player.hp)return
  record.survey(trip.visited)
  LabSession.write('sillage-space',JSON.stringify({...trip,entry:flightState(world.player),docked:!!world.route.docked}))
}
let dummyMesh
const naval=portOperations()
function reset(throughGate=false,targetKind=null){
  dummyMesh=null
  tape.clear()
  if(!throughGate)offsetX=offsetY=entryDirection=0
  historyFrames=[]
  if(trip)world=duel(trip.seed,0,effect,trip.flight,trip.kind,trip)
  else world=duel(Date.now(),Number($('level').value),effect,targetKind?'inertia':flight.value,hull.value,null,targetKind)
  if(!trip&&$('battery').value)world.weapon=$('battery').value
  shots.clear()
  equip(world.player,world.kind)
  record.outfit(world,trip)
  if(!trip&&!targetKind)portOutfit(naval.state,world.player)
  if(trip?.space){
    trip.horizons=manifest(trip.horizons)
    if(!trip.horizons.owned.includes(trip.kind))trip.horizons.owned.push(trip.kind)
    world.route.site=siteFor(trip)
    if(trip.horizons.refuge){
     world.rocks.length=0
     Object.assign(world.route.port,{x:4,y:3})
    }
    world.route.liners=['Noria','Orée','Roc'].map(name=>({name,x:-19,y:0}))
    trip.facilities??={}
    trip.guilds??=[0,0];trip.salvage??=[]
    trip.orders??=readOrders(null,passages)
    trip.elapsed??=0;trip.mined??=[];trip.cargo??=0;trip.industry??=0
    const r=world.route
    r.merchants=[]
    if(trip.commerce){
      r.merchants=Array.from({length:12},(_,i)=>merchantAt(trip,i))
      if(['ice','belt','yard'].includes(trip.sector)&&!trip.mined.includes(trip.sector))
        r.ore={x:-3,y:-5,progress:0}
    }
    if(trip.entry){
      Object.assign(world.player,trip.entry)
      world.player.hp=Math.min(world.player.hp,world.player.maxHp)
      r.docked=!!trip.docked
    }
    align(trip,world.route,nextHeading)
    if(trip.orders.active)wreckHull??=ship([241,178,87],false,false,'wreck')
    world.route.cache=wreckSite(trip,record.earned)
    if(world.route.cache){
      wreckHull??=ship([241,178,87],false,false,'wreck')
    }
    if(!trip.entry||throughGate)world.player.shield=Math.max(world.player.shield,Math.min(1,trip.guilds[1]*.16))
    world.route.showerAt=20+(trip.seed+trip.visited.length*7)%17
    if(!trip.rescuedAt?.includes(trip.sector))world.route.distress=encounter(trip.seed,trip.sector,trip.visited.length)
    storeSpace()
  }
  input.power=world.player.power
  sectorSky()
  vapor.clear();splinters.length=flashes.length=0;particles=[];parry=0;cx=cy=0;scale=0
}
reset()
function clear(){
  orbitTouches.clear();grip=turn=null;keys.clear();input.guide=input.launch=input.dash=input.fire=input.braking=false;mouse=null
  joystick.x=joystick.y=0;$('stick').firstElementChild.style.transform=''
}
function screen(next){
  if(next!=='intro')clearPort()
  if(next==='pause'&&mode==='run')storeSpace()
  if(next==='intro')recordLabel()
  mode=next;clear();redraw=true
  $('panel').classList.toggle('lobby',mode==='intro')
  const run=mode==='run',paused=mode==='pause'
  if(run)requestModel(hull.value)
  document.body.classList.toggle('travelling',!!trip)
  $('radio').hidden=true
  $('rangeBar').hidden=!run||!world.range
  $('wingOrders').hidden=!run||!world.front
  $('reactor').hidden=!run
  closePower()
  $('photo').hidden=!run||!trip
  $('rushOpen').hidden=!!trip||(!run&&mode!=='end')
  $('cameraMode').hidden=!run||!trip?.space
  $('titanTour').hidden=true
  if(!run&&mode!=='pause')titanTour=false
  if(!trip){viewMode=0;$('cameraMode').textContent='Vue 3D'}
  scene.style.visibility=''
  if(trip?.space&&run){
    $('score').setAttribute('role','button');$('score').tabIndex=0;$('score').title='Carte stellaire'
  }else{
    $('score').removeAttribute('role');$('score').removeAttribute('tabindex');$('score').title=''
  }
  $('menu').hidden=!paused&&mode!=='end'
  $('fire').textContent=trip?'Guide':world.weapon==='gun'?'Tir auto':batteries[world.weapon].name
  $('level').parentElement.hidden=$('flight').parentElement.hidden=!!trip
  $('swap').hidden=!!trip
  if(trip)inspectRival=false
  $('pilotOption').hidden=!touch
  $('panel').hidden=run;$('score').hidden=mode==='intro'
  $('stick').hidden=pilot.value!=='stick'
  $('controls').hidden=!run||!touch;$('tips').hidden=run||touch
  $('pause').hidden=mode==='intro'||mode==='end'
  $('settings').hidden=!paused;sizeScene()
  $('setup').hidden=paused
  $('setup').textContent='Réglages'
  $('title').textContent=paused?'En pause':mode==='end'?(world.player.hp?'Victoire':'Défaite'):'Duel orbital'
  if(mode==='end'&&(world.player.rupture||world.bot.rupture))$('title').textContent=world.player.rupture?'Réacteur perdu':'Réacteur adverse détruit'
  if(paused&&trip)$('title').textContent='Escale en pause'
  $('start').textContent=paused?'Reprendre':mode==='end'?'Rejouer':'Lancer le duel'
  pilotTip()
  swarm.hidden=!run||!hasDrones(world.kind)
  hull.disabled=$('level').disabled=$('flight').disabled=paused
  $('brake').hidden=$('telemetry').hidden=!run||!world.inertial
  canvas.style.cursor=run?'crosshair':'default'
}
function closePower(){
  $('circuit').hidden=true
  $('power').setAttribute('aria-expanded','false')
}
function allocate(i){
  input.power=i
  closePower()
}
$('power').onclick=()=>{
  const open=$('circuit').hidden
  $('circuit').hidden=!open
  $('power').setAttribute('aria-expanded',String(open))
  Array.from($('circuit').children).forEach((el,i)=>{
    el.setAttribute('aria-pressed',String(input.power===i))
    if(i===2)el.textContent=world.player.fault||world.player.leak||world.player.cells?'3 · Réparer au repos (4 s)':'3 · Bouclier et brouillage'
    if(i===3)el.textContent=trip?'4 · Capteurs':'4 · Impulsions'
    el.onclick=()=>allocate(i)
  })
}
function pilotTip(){
  $('autoOption').hidden=!thumb()
  const steer=thumb()?'Pose le pouce où tu veux et glisse pour piloter. ':
    pilot.value==='direct'?'Glisse depuis ton vaisseau ou juste en dessous. ':'Pilote avec le manche à gauche. '
  const pulse=thumb()&&autoPulse.checked?'Tir automatique au toucher. ':'Maintiens le bouton de tir. '
  const coast=flight.value==='orbit'?'La lune dévie ta trajectoire.':'Relâche pour garder ta vitesse.'
  if(touch)$('info').textContent=steer+pulse+(flight.value==='assist'?'Relâche pour ralentir.':coast+' Maintiens Freiner pour ralentir.')
  else $('info').textContent=flight.value!=='assist'?coast+' Maintiens Maj pour freiner.':'Vise à la souris. Esquive juste avant le contact pour renvoyer une impulsion.'
  if(trip){
    $('autoOption').hidden=true
    $('info').textContent=touch?'Maintiens Guide pour rejoindre la cible. Relâche pour reprendre la main.':'Maintiens G pour rejoindre la cible. Maj pour freiner.'
  }
  if(hasDrones(hull.value))$('info').textContent+=' Drones '+(touch?'':'(E) ')+'· +1 PV au retour.'
}
pilot.onchange=()=>{
  try{localStorage.setItem('sillage-pilot',pilot.value)}catch{}
  pilotTip()
}
flight.onchange=()=>{
  try{localStorage.setItem('sillage-flight',flight.value)}catch{}
  if(mode==='intro')reset()
  pilotTip()
}
screen('intro')
for(const button of $("expedition").children)button.disabled=false
const tactics={
  gun:'Maintiens le tir. Une traçante tous les trois coups, un dégât tous les huit impacts. Relâche pour refroidir les canons.',
  burst:'Trois tirs alternés. Tourne pendant la salve pour balayer une zone.',
  vector:'En vol, ouvre Cible ∞ pour choisir un arc et ajouter un astéroïde écran. En correction libre, vise à côté de la cible.',
  rail:'Perce une coque et peut atteindre une seconde cible. Le bouclier arrête le tir.',
  ion:'Brouille le tir ennemi dans un rayon de 4,5 unités autour de l’impact.',
  swarm:'Six missiles à deux étages. Dans Cible ∞, teste les leurres ou le brouillage. En duel, esquive dès le lancement pour éjecter des leurres.',
  beam:'Après la charge, maintiens la cible dans l’axe. Les rochers coupent le faisceau.',
  plasma:'Brûle la coque après l’impact. Plusieurs brûlures peuvent se cumuler.'
}
$('battleHull').innerHTML=hull.innerHTML
function loadout(){
  const kind=$('battleHull').value,type=$('battery').value||armament(kind)
  $('loadout').querySelector('strong').textContent=catalog[kind][0]+' · '+catalog[kind][1]+' m · '+batteries[type].name
  $('loadout').querySelector('p').textContent=tactics[type]
}
$('battleHull').onchange=()=>{
  hull.value=$('battleHull').value;hull.onchange();loadout()
}
$('battery').onchange=loadout
$('battles').onclick=()=>{
  $('battleHull').value=hull.value;loadout()
  $('combatHub').showModal()
}
for(const id of ['rangeHull','targetHull'])$(id).innerHTML=hull.innerHTML
$('targetHull').value='cruiser'
$('rangeWeapon').innerHTML=$('battery').innerHTML
for(const [id,b] of Object.entries(batteries))$('liveWeapon').add(new Option(b.name,id))
function rangeTip(){
  $('rangeTip').textContent=tactics[$('rangeWeapon').value||armament($('rangeHull').value)]
}
$('rangeWeapon').onchange=$('rangeHull').onchange=rangeTip
function setupRange(){
  $('rangeHull').value=hull.value
  $('rangeWeapon').value=world.range?world.weapon:$('battery').value
  rangeTip()
  $('rangeMenu').showModal()
}
$('tryRange').onclick=()=>{$('combatHub').close();setupRange()}
$('launchRange').onclick=()=>{
  $('rangeMenu').close()
  hull.value=$('rangeHull').value
  paint()
  const id=$('targetHull').value
  reset(false,id)
  const session=world.range
  session.counter=$('counter').value
  session.curve=Number($('curve').value)
  session.cover($('screenRock').checked)
  session.part=Number($('aimPart').value)
  session.incoming=$('incoming').checked
  session.defense=$('pointDefense').checked
  session.heading=$('heading').value
  session.shield=$('forceField').checked
  session.arm($('rangeWeapon').value||armament(world.kind))
  $('liveWeapon').value=world.weapon
  prepareCapital(id,graphics.value,()=>{if(world.range===session)dummyMesh=null})
  screen('run');audio?.resume()
}
$('liveWeapon').onchange=()=>{
  world.range.arm($('liveWeapon').value)
  $('fire').textContent=world.weapon==='gun'?'Tir auto':batteries[world.weapon].name
  $('liveWeapon').blur()
}
$('targetOptions').onclick=()=>{clear();$('rangeOptions').showModal()}
$('counter').onchange=()=>world.range.counter=$('counter').value
$('curve').onchange=()=>world.range.curve=Number($('curve').value)
$('screenRock').onchange=()=>world.range.cover($('screenRock').checked)
$('aimPart').onchange=()=>world.range.part=Number($('aimPart').value)
$('incoming').onchange=()=>{
  world.range.incoming=$('incoming').checked
  world.nextWave=world.time+.65
  world.pulses=world.pulses.filter(m=>m.target!==world.player)
}
$('pointDefense').onchange=()=>world.range.defense=$('pointDefense').checked
$('heading').onchange=()=>world.range.heading=$('heading').value
$('forceField').onchange=()=>world.range.shield=$('forceField').checked
$('repairTarget').onclick=()=>{
  world.range.reset();tape.clear();shots.clear();particles=[];vapor.clear();splinters.length=flashes.length=0
  $('rangeOptions').close()
}
$('changeHull').onclick=()=>{$('rangeOptions').close();setupRange()}
if(location.hash==='#demo')setupRange()
if(location.hash==='#combat')$('battles').click()
$('hangars').onclick=enterPort
$('quickDuel').onclick=()=>{$('combatHub').close();$('start').click()}
$('setup').onclick=()=>{
  redraw=true;$('settings').hidden=!$('settings').hidden
  if(!$('settings').hidden)requestModel(hull.value)
  sizeScene()
  $('setup').textContent=$('settings').hidden?'Réglages':'Fermer'
}
const remaining=new Map([...hull.options].map(option=>[option.value,option]))
function galleryGroup(label,ids){
 const group=document.createElement('optgroup')
 group.label=label
 for(const id of ids){
  group.append(remaining.get(id).cloneNode(true))
  remaining.delete(id)
 }
 $('previewKind').append(group)
 return group
}
galleryGroup('Nefs traversantes',['bastide','mante','cathedrale'])
galleryGroup('Frégate et transport',['vesper','palan'])
galleryGroup('Coursiers',['dard','orque'])
galleryGroup('Patrouilleurs',['kite'])
galleryGroup('Série 13.7 et 13.6',['carrier','lab','survey','courier'])
galleryGroup('Série 13.5',['cistern','tender','supply'])
galleryGroup('Série 13.4',['miner','salvager','fork'])
galleryGroup('Série 13.3',['flagship','destroyer','corvette'])
const scouts=galleryGroup('Vigie · 80 m',['frigate'])
scouts.firstChild.textContent=exhibits.frigate[0]
for(const id of vigies.slice(1))scouts.append(new Option(exhibits[id][0],id))
const other=galleryGroup('Autres coques',[...remaining.keys()])
other.append(new Option('Halo · Porte-habitat','halo'))
other.append(new Option('Chrysalide · Vaisseau-ruche','hive'))
$('finish7').innerHTML=livery.innerHTML
$('finish7').onchange=()=>{livery.value=$('finish7').value;paint()}
const builder=$('yard')

for(const [id,[name]] of Object.entries(yards))builder.add(new Option(name,id))
builder.onchange=()=>{
 const id=$('previewKind').value
 finishes[id]=builder.value
 try{localStorage.setItem('sillage-yards',JSON.stringify(finishes))}catch{}
 paint()
}
$('previewKind').onchange=()=>{
 requestModel($('previewKind').value)
 builder.value=finishes[$('previewKind').value]||exhibits[$('previewKind').value][2]
 filmMesh=null;redraw=true
}
$('closeup').onclick=()=>{
  filmZoom=!filmZoom;redraw=true
  $('closeup').textContent=filmZoom?'Zoom −':'Zoom +'
}
function preview(show,id=playerModel()){
  if(show&&portMenu||!show&&portView)clearPort()
  viewer=show;redraw=true;turn=null
  $('viewer').hidden=!show;$('panel').hidden=show
  $('pause').hidden=show||mode==='intro'||mode==='end'||hangar
  $('score').hidden=show||mode==='intro'||hangar
  $('tips').hidden=show||touch
  if(show){
    $('finish7').value=livery.value
    $('previewKind').value=id
    $('previewKind').onchange()
  }else if(mode==='intro'&&vigies.includes($('previewKind').value)){
    vigie=$('previewKind').value
    try{localStorage.setItem('sillage-vigie',vigie)}catch{}
    hull.value='frigate'
    hull.onchange()
  }else if(mode==='intro'&&catalog[$('previewKind').value]&&hull.value!==$('previewKind').value){
    hull.value=$('previewKind').value
    hull.onchange()
  }
  if(!show){showroom?.hide();$('spec').hidden=$('dockTools').hidden=true}
  else if(!showroom&&!loadingDock&&!dockFailed){
    loadingDock=true
    loadDock().then(d=>{showroom=d;redraw=true}).catch(e=>{dockFailed=true;console.warn(e)}).finally(()=>{loadingDock=false})
  }
  if(!show&&fromFleet){
    fromFleet=false;$('settings').hidden=true;sizeScene();briefing(selected)
  }
  filmMesh=null
  document.body.classList.toggle('viewing',show)
}
$('cinema').onclick=()=>preview(true)
$('back').onclick=()=>portView?returnPort():preview(false)
function gallery(id){
  if($('settings').hidden){$('settings').hidden=false;$('setup').textContent='Fermer';sizeScene()}
  preview(true,id)
  loadDock().then(d=>{if(viewer)d.tour()}).catch(()=>{}) // preview handles the fallback
}
$('gallery').onclick=()=>{$('dockHub').close();gallery('cruiser')}
const galleryLinks={'#vesper':'vesper','#palan':'palan','#bastide':'bastide','#mante':'mante','#cathedrale':'cathedrale','#dard':'dard','#orque':'orque','#milan':'kite','#essaim':'carrier','#spectre':'lab','#prisme':'survey','#fleche':'courier','#soute':'cistern','#nourrice':'tender','#noria':'supply','#basalte':'miner','#etau':'salvager','#elingue':'fork','#rempart':'cruiser','#zenith':'dread','#ruche':'hive','#halo':'halo','#alveole':'hangarship','#citadelle':'flagship','#foudre':'destroyer','#epervier':'corvette','#cabestan':'hauler','#vigie':'frigate','#vigie-b':'frigate','#vigie-a':'vigie-a','#vigie-c':'vigie-c','#tanker':'tanker'}
window.addEventListener('hashchange',()=>{
  const id=galleryLinks[location.hash]
  if(id&&mode==='intro')gallery(id)
})
const exhibit=galleryLinks[location.hash]
if(exhibit)gallery(exhibit)
else if(['#hangar','#cinema','#chantier','#inspection'].includes(location.hash)){
  $('setup').click()
  preview(true)
}
let selected=0,fromFleet=false
$('leadHull').innerHTML=hull.innerHTML
function briefing(stage=Math.min(4,ledger(logbook))){
 const n=ledger(logbook)
 selected=stage
 $('grade').textContent=rank(n)+'  /  '+n+' sur 5'
 $('stages').replaceChildren(...sectors7.map((name,i)=>{
  const el=document.createElement('button')
  el.textContent=(i<n?'✓ ':'')+'0'+(i+1)
  el.title=name;el.disabled=i>n;el.setAttribute('aria-pressed',String(stage===i))
  el.onclick=()=>briefing(i)
  return el
 }))
 $('briefing').textContent=sectors7[stage]+' · '+(2+Math.floor(stage/2))+' vagues. Survis avec tes ailiers. Change leur formation, appelle des renforts ou répare ta coque en vol. '+(stage>=3?'Deux renforts disponibles.':stage>=1?'Deux réparations disponibles.':'La première victoire débloque une réparation supplémentaire.')
 $('leadHull').value=hull.value
 if(!$('theatre').open)$('theatre').showModal()
}
$('leadHull').onchange=()=>{hull.value=$('leadHull').value;hull.onchange()}
$('standDown').onclick=()=>$('theatre').close()
$('fleetStart').onclick=()=>{$('combatHub').close();home();briefing()}
$('fit').onclick=()=>{
 $('theatre').close();fromFleet=true
 $('settings').hidden=false;sizeScene();preview(true)
}
$('sortie').onclick=()=>{
 $('theatre').close()
 departPort(()=>{
 reset()
 front(world,selected,effect)
 record.outfit(world)
 sectorSky();screen('run');audio?.resume()})
}
$('formation').onclick=()=>{const f=world.front;f.order=(f.order+1)%orders.length}
$('reinforce').onclick=()=>world.front.call()
$('mend').onclick=()=>world.front.mend()
if(location.hash==='#flotte')briefing()
$('start').onclick=()=>{
  if(mode==='end'&&world.front){const f=world.front;home();briefing(f.won?undefined:f.stage);return}
  if(hangar)return exitHangar()
  if(mode==='intro'&&portMenu)return departPort(()=>{reset();audio?.resume();screen('run')})
  if(mode!=='pause')reset();audio?.resume()
  screen('run');$('start').blur()
}
function pause(){
  if(portBusy){$('skipPort').click();return}
  if(viewer)return portView?returnPort():preview(false)
  if(hangar)return exitHangar()
  if(mode==='run')screen('pause')
  else if(mode==='pause')screen('run')
}
$('pause').onclick=pause
// Ventilation and periodic pneumatic exhaust, routed through the existing
// muted-by-default context and disconnected on leaving the port.
let machinery
function dockNoise(){
 const on=audio&&document.body.classList.contains('inPort')
 if(machinery&&(!on||machinery.context!==audio)){
  machinery.stop();machinery.disconnect();machinery=null
 }
 if(!on||machinery)return
 const b=audio.createBuffer(1,audio.sampleRate*8,audio.sampleRate)
 const a=b.getChannelData(0)
 let slow=0
 for(let i=0;i<a.length;i++){
  const t=i/audio.sampleRate,r=2*Math.random()-1
  slow+=.014*(r-slow)
  const jet=Math.max(0,1-Math.abs(t-4.1)*2)**2
  a[i]=Math.min(1,t*20,(8-t)*20)*(slow*.23+r*jet*.024)
 }
 machinery=audio.createBufferSource();machinery.buffer=b
 machinery.loop=true;machinery.connect(audio.destination);machinery.start()
}
new MutationObserver(dockNoise).observe(document.body,{attributes:true,attributeFilter:['class']})
$('sound').onclick=()=>{
  if(audio){audio.close();audio=null}
  else {audio=new AudioContext();tone(520,.27)}
  dockNoise()
  $('sound').setAttribute('aria-pressed',String(!!audio))
  $('mute').style.display=audio?'none':''
}
function leave(){
  if(mode==='run'&&!photo&&!$('rush').open)screen('pause')
  else if(trip?.space)storeSpace()
  audio?.suspend()
}
addEventListener('blur',leave)
addEventListener('pagehide',leave)
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
addEventListener('focus',()=>audio?.resume())
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(portBusy){if(e.code==='Escape')$('skipPort').click();return}
  if(e.code==='Escape'&&!$('circuit').hidden){closePower();return}
  if(mode==='run'&&/^Digit[1-4]$/.test(e.code))allocate(+e.code.at(-1)-1)
  if(e.code==='Escape'&&!e.repeat)pause()
  if(mode!=='run')return
  keys.add(e.code)
  if(e.code==='KeyE'&&!e.repeat)input.launch=true
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)input.dash=true}
})
addEventListener('keyup',e=>keys.delete(e.code))
canvas.onpointermove=e=>{
  const lastTouch=orbitTouches.get(e.pointerId)
  if(viewMode===2&&lastTouch){
    const dx=e.clientX-lastTouch.clientX,dy=e.clientY-lastTouch.clientY
    if(orbitTouches.size===2){
      const other=[...orbitTouches.values()].find(q=>q.pointerId!==e.pointerId)
      const gap=p=>Math.max(12,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
      cameraOrbit.distance=Math.max(2,Math.min(96,cameraOrbit.distance*gap(lastTouch)/gap(e)))
      panOrbit(dx*.5,dy*.5)
    }else if(e.shiftKey)panOrbit(dx,dy)
    else{
      cameraOrbit.yaw-=dx*5/w
      cameraOrbit.pitch=Math.max(-1.35,Math.min(1.35,cameraOrbit.pitch+dy*4/h))
    }
    orbitTouches.set(e.pointerId,e);return
  }
  if(grip?.id===e.pointerId){
    grip.x=e.clientX;grip.y=e.clientY
    if(grip.command)grip.command=thumbCommand(grip,grip.x,grip.y,+$("reach").value)
    else if(Math.hypot(grip.x-grip.startX,grip.y-grip.startY)>5)grip.moving=true
  }else if(turn?.id===e.pointerId){
    inspectionTilt=Math.max(-1.1,Math.min(1.37,turn.tilt+(e.clientY-turn.y)*4/h))
    inspectionAngle=turn.angle+(e.clientX-turn.x)*tau/w
    redraw=true
  }else if(e.pointerType==='mouse')mouse=e
}
function hold(el,start,stop){
  el.onpointerdown=e=>{if(mode==='run'){el.setPointerCapture(e.pointerId);start(e)}}
  el.onlostpointercapture=stop
}
// Capture only the steering finger. Pulse, dodge and braking remain independent.
hold(canvas,e=>{
  if(viewMode===2){if(orbitTouches.size<2)orbitTouches.set(e.pointerId,e);return}
  if(e.pointerType==='mouse'){mouse=e;input.fire=true;return}
  if(!touch||pilot.value==='stick'||grip)return
  if(thumb()){
    const x=e.clientX,y=e.clientY
    mouse=null
    grip={id:e.pointerId,x,y,startX:x,startY:y,command:{x:0,y:0}}
    return
  }
  if(!scale)return
  const p=world.player,x=e.clientX,y=e.clientY
  const dx=X(p.x)-x,dy=Y(p.y)-y
  const radius=Math.max(42,scale*2.15*world.player.size)
  if(Math.hypot(dx,dy)>radius&&Math.hypot(dx,dy+48)>radius)return
  mouse=null
  grip={id:e.pointerId,x,y,startX:x,startY:y,dx,dy,moving:false}
  if(world.inertial)grip.command={x:0,y:0}
},e=>{
  orbitTouches.delete(e.pointerId)
  if(e.pointerType==='mouse')input.fire=false
  if(e.pointerId===grip?.id)grip=null
})
hold($('brake'),()=>input.braking=true,()=>input.braking=false)
canvas.addEventListener('pointerdown',e=>{
  if($('settings').hidden)return
  turn={id:e.pointerId,x:e.clientX,y:e.clientY,tilt:inspectionTilt,angle:inspectionAngle}
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('lostpointercapture',()=>turn=null)
hold($('fire'),()=>{mouse=null;input.fire=true},()=>input.fire=false)
swarm.onclick=()=>input.launch=true
$('dash').onpointerdown=()=>input.dash=true
function steer(e){
  const b=$('stick').getBoundingClientRect()
  const x=e.clientX-b.left-50,y=e.clientY-b.top-50,l=Math.max(+$("reach").value,Math.hypot(x,y))
  joystick.x=x/l;joystick.y=y/l
  $('stick').firstElementChild.style.transform='translate('+x/l*32+'px,'+y/l*32+'px)'
}
hold($('stick'),steer,()=>{joystick.x=joystick.y=0;$('stick').firstElementChild.style.transform=''})
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))steer(e)}
function advanceImpacts(dt){
  vapor.step(dt,0,null,()=>{})
  shots.tick(dt)
  driftShards(dt)
  for(const a of particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt}
  particles=particles.filter(a=>a.life>0)
}
function step(dt){
  const key=(...codes)=>Number(codes.some(c=>keys.has(c)))
  input.x=joystick.x+key('KeyD','ArrowRight')-key('KeyA','KeyQ','ArrowLeft')
  input.y=joystick.y+key('KeyS','ArrowDown')-key('KeyW','KeyZ','ArrowUp')
  const p=world.player
  if(grip?.command){
    input.x=grip.command.x;input.y=grip.command.y
  }else if(grip?.moving&&scale){
    const command=dragCommand(grip,p,X(p.x),Y(p.y),scale,!!world.moon,input.dash)
    input.x=command.x;input.y=command.y
  }
  input.guide=!!trip&&(keys.has('KeyG')||input.fire)
  input.angle=mouse&&!trip&&!world.range?.part?Math.atan2((mouse.clientY-Y(p.y))/.84,mouse.clientX-X(p.x)):null
  input.brake=input.braking||keys.has('ShiftLeft')||keys.has('ShiftRight')
  const beforeX=p.x,beforeY=p.y
  world.step({...input,fire:input.fire||keys.has('KeyF')||(thumb()&&!!grip&&autoPulse.checked)},dt)
  input.dash=input.launch=false
  advanceImpacts(dt)
  if(!trip)remember(world,flashes,splinters)
  if(trip){
    const r=world.route
    if(p.thrust>.1&&Math.floor(world.time*5)!==Math.floor((world.time-dt)*5))tone(65+p.thrust*28,.32)
    if(trip.record&&!trip.space&&Math.round(world.time*120)%8===0)snapshotFlight()
    if(r.exposed&&!r.warning){
      r.warning=true;radio(r.burst?'Éruption · Front magnétique renforcé':'Veille · Plasma, abrite-toi derrière une roche')
    }else if(!r.exposed)r.warning=false
    if(r.ships.length&&world.time>=2&&!r.hailed&&!r.docked&&!(r.until>world.time)){
      r.hailed=true;radio('Navette · Liaison ouverte avec le poste ouest')
    }
    if(trip.space&&!r.failed){
      dispatch(r,p,dt)
      const message=advanceOrder(trip,r,p,dt,nextHeading)
      if(message&&!r.done){radio(message);storeSpace()}
      const reportAtlas=atlasCall(trip,r)
      if(reportAtlas){radio(reportAtlas);storeSpace()}
      if(crossedGate(beforeX,beforeY,p)){
        trip.horizons.refuge=false
        trip=crossing(trip,Math.sign(p.x),p)
        if(trip.sector==='wreck')wreckHull??=ship([241,178,87],false,false,'wreck')
        const view=transferView({x:cx,y:cy,offsetX,offsetY},p,trip.entry)
        const zoomBefore=scale
        reset(true)
        cx=view.x;cy=view.y;offsetX=view.offsetX;offsetY=view.offsetY
        scale=zoomBefore;entryDirection=Math.sign(p.x)
        radio('Contrôle · Bienvenue · '+sectors[trip.sector])
      }else if(r.done){
        Object.assign(p,{hp:p.maxHp,fault:null,heat:0})
        if(!r.docked){
          const deliveredOre=trip.cargo>0
          trip.horizons.cash+=trip.cargo*25+(trip.delivery===trip.sector?90:0)+(reportAtlas?50:0)
          trip.facilities[trip.sector]=$('facility').value
          if(trip.cargo){
            trip.industry=Math.min(3,trip.industry+trip.cargo);trip.cargo=0
            radio('Minerai livré · Extension de station '+trip.industry)
          }
          if(trip.delivery===trip.sector||(!message&&!reportAtlas&&!trip.orders.active&&!deliveredOre))radio(portCall(trip))
          if(message)radio(message)
          r.docked=true
          storeSpace()
        }
        r.done=false;r.docked=true
      }else if(Math.hypot(p.x-r.port.x,p.y-r.port.y)>2)r.docked=false
      return
    }
    if(r.done||r.failed){
      tone(r.done?750:170,.65)
      screen('arrival')
      $('panel').hidden=true
      if(r.chapter)report(r)
      else if(trip.space)home()
      else arrival(r,historyFrames.length>2)
    }
    return
  }
  if(world.range)return
  const f=world.front
  if(f){
    if(!p.hp||f.won){
      if(f.won)record.unlock('fleet')
      const saved=complete(logbook,f.stage,f.won)
      naval.damage(p)
      screen('end')
      $('info').textContent=sectors7[f.stage]+' · '+(saved?(f.won?(f.stage===4?'Ligne sécurisée':'Secteur sécurisé'):'Repliez la flotte'):'Sauvegarde indisponible')
      $('start').textContent='Retour à la flotte'
    }
  }else if(!p.hp||!world.bot.hp){
    naval.damage(p)
    if(p.hp)record.unlock('duel')
    screen('end')
  }
}
function glow(x,y,r,c){
  if(x<-r||y<-r||x>w+r||y>h+r)return
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffffff');g.addColorStop(.13,c);g.addColorStop(.38,c+'62');g.addColorStop(1,c+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function line(x,y,a,b,c,width){
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
}
function ring(x,y,r,start,end,c,width){
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(x,y,r,r*.84,0,start,end);ctx.stroke()
}
function drawSystems(p){
  const c=Math.cos(p.a),s=Math.sin(p.a),r=scale*p.size
  const x=(u,v)=>X(p.x)+r*(u*c-v*s),y=(u,v)=>Y(p.y)+r*.84*(u*s+v*c)
  if(!photo&&p.shield>.01)ring(X(p.x),Y(p.y),r*2.23,-Math.PI/2,tau*p.shield/1.5-Math.PI/2,p.shield>=1?'#77ffc7':'#86bcff88',2)
  for(const sign of [-1,1]){
    if(Math.abs(p.torque)>3){
      const v=-sign*Math.sign(p.torque)
      line(x(sign,.45*v),y(sign,.45*v),x(sign,.95*v),y(sign,.95*v),'#aeebff',r*.055)
    }
  }
  if(p.fault)for(let i=0;i<10;i++){
    const t=(world.time+i*.1)%1,u=(p.fault==='bow'?1:-1)-t*1.6,v=Math.sin(i)*t
    glow(x(u,v),y(u,v),r*.11,'#ff9761')
  }
}
function ventFuel(p){
  if(p.cells){
    const c=Math.cos(p.a),s=Math.sin(p.a)
    for(const h of p.cells){
      if(!h?.air)continue
      const x=p.x+p.size*(c*h.u-s*h.side*p.span),y=p.y+p.size*(s*h.u+c*h.side*p.span)
      const radius=scale*p.size
      ctx.save()
      ctx.globalCompositeOperation='lighter'
      for(let i=0;i<(quality>.75?13:6);i++){
        const t=(i*.382+(reducedMotion.matches?0:world.time*1.1))%1
        const reach=t*(1.1+h.hole)*h.side,spread=.32*t*Math.sin(i*17)
        ctx.globalAlpha=Math.sqrt(h.air)*(1-t)*.72
        glow(X(x)+radius*(c*spread-s*reach),Y(y)+.84*radius*(s*spread+c*reach),
          radius*(.15+.34*t),h.fire?(t<.22?'#fff5b4':'#ff601c'):'#9eeaff')
      }
      glow(X(x),Y(y),radius*.29,h.fire?'#ff6432':'#cdffff')
      ctx.restore()
    }
  }
  if(!p.leak)return
  const c=Math.cos(p.a),s=Math.sin(p.a)
  for(const side of [-1,1]){
    if(!(p.leak&(side<0?1:2)))continue
    for(let i=0;i<9;i++){
      const t=(i/9+(reducedMotion.matches?0:world.time*1.35))%1
      const u=-1.24-1.42*t,v=side*(p.span+t*(.56+.21*Math.sin(i*3)))
      ctx.globalAlpha=.74*(1-t)
      glow(X(p.x+p.size*(u*c-v*s)),Y(p.y+p.size*(u*s+v*c)),scale*(.18+t*.38),i%3?'#ffc068':'#e9faff')
    }
    ctx.globalAlpha=1
  }
}
function hud(p,c,span){
  const x=X(p.x),y=Y(p.y),r=scale*p.size,co=Math.cos(p.a),si=Math.sin(p.a)
  ctx.shadowColor=c;ctx.shadowBlur=quality>.75?9:0
  for(let i=0;i<p.maxHp;i++){
    const a=.31+i*2.5/p.maxHp
    ring(x,y,r*2.08,a,a+2.2/p.maxHp,i<p.hp?c:c+'33',Math.max(2,r*.07))
  }
  ring(x,y,r*2.08,3.43,6,c+'44',1)
  ring(x,y,r*2.08,3.43,3.43+p.charge*2.57,c,1.6)
  ventFuel(p)
  if(p.burns?.length)glow(x,y,r*.79,'#65ffde')
  if(world.range?.shield&&p===world.bot)ring(x,y,r*1.83,0,tau,'#88ddff99',1.5)
  if(p.guard||p.flash)ring(x,y,r*2.35,0,tau,p.guard?'#ffffff':red,4)
  ctx.shadowBlur=0
  const kind=p===world.player?world.kind:'frigate',profile=engine(kind)
  const dash=p.guard?p.dashVector:null
  const dx=dash?.x??p.tx??0,dy=dash?.y??p.ty??0
  const lateral=-dx*si+dy*co,forward=dx*co+dy*si
  const gain=Math.max(0,forward)*(dash?1.4:1)
  const jet=(u,v,du,dv)=>{
    const a=x+r*(u*co-v*si),b=y+r*.84*(u*si+v*co)
    const boost=dash?1.24:.58
    const endX=a+r*(du*co-dv*si)*boost,endY=b+r*.84*(du*si+dv*co)*boost
    line(a,b,endX,endY,'#66caff77',Math.max(2,r*(dash?.21:.09)))
    line(a,b,(a+endX)/2,(b+endY)/2,'#eeffff',Math.max(1,r*.057))
    glow(a,b,r*(dash?.65:.27),'#65caff')
  }
  if(Math.abs(lateral)>.1){
    const sign=-Math.sign(lateral)
    if(kind==='kite'){
      jet(-.964,sign*1.22,0,-lateral);jet(-.73,sign*1.16,0,-lateral);jet(.39,sign*.91,0,-lateral)
    }else for(const u of [-.9,.61])jet(u,sign*(u<0?.65:.31),0,-lateral)
  }
  if(forward<-.15)for(const v of [-.15,.15])jet(1.48,v,-forward,v)
  if(mode==='run'&&!reducedMotion.matches&&quality>.75&&!viewMode)wake(ctx,p,span,profile,world.time,X,Y,scale,gain)
  if(mode==='run'&&gain<=.01)return
  for(const s of span===0?[1]:[-1,1]){
    const turn=nefs[kind]?vectorAngle(p):0
    const u=-1.19-.47*Math.cos(turn),v=s*span-.47*Math.sin(turn)
    const a=x+r*(u*co-v*si),b=y+r*(u*si+v*co)*.84
    if(p.leak&(s<0?1:2))continue
    const len=r*(.24+profile.reach*gain)*(1+.038*Math.sin(clock*31+s))
    const color=p===world.player?profile.color:c
    // Expanding exhaust envelope, with a shorter hot core at the nozzle.
    ctx.save()
    ctx.translate(a,b);ctx.scale(1,.84);ctx.rotate(p.a+turn)
    ctx.globalCompositeOperation='lighter'
    const plume=ctx.createLinearGradient(0,0,-len,0)
    plume.addColorStop(0,'#eaffff');plume.addColorStop(.21,color+'ab');plume.addColorStop(1,color+'00')
    if(quality>.75){
      const throat=r*.077,spread=throat+len*profile.spread
      ctx.fillStyle=plume
      ctx.beginPath();ctx.moveTo(0,-throat);ctx.lineTo(-len,-spread)
      ctx.lineTo(-len,spread);ctx.lineTo(0,throat);ctx.fill()
    }
    line(0,0,-len,0,plume,r*(quality>.75?.063:.135))
    ctx.restore()
    glow(a,b,r*.42,color)
    if(quality>.75&&gain>.1)glow(a-len*.38*co,b-len*.32*si,r*(.27+profile.spread*2),color)
  }
}
function drawMoon(m,ctx){
  const x=X(m.x),y=Y(m.y),r=m.r*scale
  const halo=ctx.createRadialGradient(x,y,r*.85,x,y,r*1.5)
  halo.addColorStop(0,'#62bfff1f');halo.addColorStop(1,'#52b9ff00')
  ctx.fillStyle=halo;ctx.fillRect(x-2*r,y-2*r,r*4,r*4)
  if(trip?.sector==='well'){
    // Project the sky into annuli with decreasing radial displacement.
    const sky=$('sky'),fit=Math.max(w/sky.width,h/sky.height)
    if(quality>.75&&sky.width&&sky.height)for(let i=10;i>0;i--){
      const k=1+.64/(1+i*.36)**2
      ctx.save();ctx.beginPath();ctx.arc(x,y,r*(1+i*.14),0,tau);ctx.clip()
      ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y)
      ctx.drawImage(sky,(w-sky.width*fit)/2,(h-sky.height*fit)/2,sky.width*fit,sky.height*fit)
      ctx.restore()
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(-.27)
    for(let i=0;i<42;i++){
      const radius=r*(1.08+i*.065)
      ctx.strokeStyle='#ff99550d';ctx.lineWidth=r*.09
      const rim=r*(1.01+i*.009)
      ctx.beginPath();ctx.ellipse(0,0,rim,rim*.84,0,0,tau);ctx.stroke()
      ctx.strokeStyle=i%4?'#ff8b493b':'#ffdfaf7d';ctx.lineWidth=r*.04
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*.14,0,0,tau);ctx.stroke()
    }
    ctx.fillStyle='#010106';ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill()
    ctx.strokeStyle='#ffdeae';ctx.stroke()
    ctx.restore()
  }else model(lunarSurface,x,y,.3+clock*.01,r,w,h)
}
function forecast(m,p){
  const q={...p},comets=world.route?.sector==='comet'?world.route.objects:null
  ctx.fillStyle=blue
  const horizon=Math.round(180*(trip?p.pulse:1))
  for(let i=9;i<=horizon&&(q.vx||q.vy||m||comets);i+=9){
    if(m)for(let j=0;j<9;j++)drift(q,m,1/120)
    else drift(q,null,9/120)
    const t=world.time+i/120
    flyby(q,world.route?.sector,t,9/120)
    if(comets)cometField(comets,q,t,9/120)
    const hit=o=>Math.hypot(o.x-q.x,(comets?cometY(o,t):o.y)-q.y)<o.r+1.08*p.size
    if(Math.hypot(q.x,q.y)>world.boundary||world.rocks.some(hit)||world.route?.contacts.some(hit))break
    ctx.globalAlpha=1-i/(horizon+20)
    ctx.beginPath();ctx.arc(X(q.x),Y(q.y),1.65,0,tau);ctx.fill()
  }
  ctx.globalAlpha=1
  const speed=Math.hypot(p.vx,p.vy).toFixed(1)
  const force=Math.round((p.thrust||0)*100)
  const load=world.route?.ionLoad||0
  const message=load>.1?speed+' u/s · '+(world.route.sector==='flare'?'Vent':world.route.sector==='pulsar'?'Jet':'Gaz')+' '+Math.round(load*100)+' %':speed+' u/s   ·   Poussée '+force+' %'+(!touch?'   ·   Maj pour freiner':'')
  if($('telemetry').textContent!==message)$('telemetry').textContent=message
}
let cometTail
const nuclei=[]
function makeTail(){
  const sprite=document.createElement('canvas')
  sprite.width=512;sprite.height=512
  const c=sprite.getContext('2d'),noise=random(73)
  c.globalCompositeOperation='lighter'
  // Integrate translucent dust and ion layers once for the distant plume.
  for(const ions of [false,true])for(let i=0;i<320;i++){
    const t=i/320,d=t*11
    const x=400+32*(ions?-d:dustAxis(d))+(noise()-.5)*(ions?4:24)*t
    const y=48+32*d,r=ions?6+t*12:24+t*54
    const haze=c.createRadialGradient(x,y,0,x,y,r)
    haze.addColorStop(0,ions?'#65caff':'#ffe6c1')
    haze.addColorStop(.38,ions?'#408bfe99':'#d7c4a188')
    haze.addColorStop(1,'#426fde00')
    c.globalAlpha=(ions?.18:.048)*(1-t)**1.4
    c.fillStyle=haze;c.fillRect(x-r,y-r,2*r,2*r)
  }
  return sprite
}
function drawComets(route){
  const p=world.player,detail=cinematic()?180:quality<.76?24:72
  const thrustX=p.tx??0,thrustY=p.ty??0
  cometTail??=makeTail()
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(const o of route.objects){
    const x=X(o.x),y=Y(o.y),radius=scale*o.r
    if(x<-4*scale||x>w+13*scale||y>h+4*scale||y<-scale*13)continue
    ctx.drawImage(cometTail,x-12.5*scale,y-1.5*scale*.84,16*scale,16*scale*.84)
    const lod=cinematic()?4:quality<.76?2:3
    nuclei[lod]??=rock(lod,false,true)
    model(nuclei[lod],x,y,o.a,radius,w,h)
    // A soft outer corona leaves the nucleus itself in shadow.
    const halo=ctx.createRadialGradient(x,y,0,x,y,scale*4.2)
    halo.addColorStop(0,'#5deaff00');halo.addColorStop(o.r/4.2,'#94ecff68')
    halo.addColorStop(.45,'#78bbff23');halo.addColorStop(1,'#548aed00')
    ctx.fillStyle=halo;ctx.fillRect(x-4.2*scale,y-4.2*scale,8.4*scale,8.4*scale)
    const jx=Math.cos(o.a),jy=Math.sin(o.a)
    const jet=ctx.createLinearGradient(x,y,x+3*scale*jx,y+3*scale*.84*jy)
    jet.addColorStop(0,'#d3fdffbb');jet.addColorStop(1,'#5bbfff00')
    for(let i=-3;i<=3;i++){
      const a=o.a+i*.046
      line(x+radius*jx*.88,y+radius*jy*.74,x+scale*3*Math.cos(a),y+scale*2.52*Math.sin(a),jet,Math.max(1,scale*.048))
    }
    for(let i=0;i<detail;i++){
      const f=(i*.618034+world.time*(.17+.022*(i%6)))%1
      const depth=Math.sin(i*37+o.index),d=f*10.8
      let u=o.x+dustAxis(d)+depth*(.8+.115*d),v=o.y+d
      if(i%3===0){
        const a=o.a-f*2.4+depth*.23,l=o.r+f*4
        u=o.x+Math.cos(a)*l;v=o.y+Math.sin(a)*l
      }
      const dx=u-p.x,dy=v-p.y
      const blast=Math.max(0,-dx*thrustX-dy*thrustY)*Math.exp(-.4*(dx*dx+dy*dy))
      u-=blast*thrustX*1.6;v-=blast*thrustY*1.6
      const size=Math.max(.65,scale*(.026+.015*depth))
      ctx.globalAlpha=(1-f)*.77
      ctx.fillStyle=i%3?'#ffe9c3':'#abecff'
      ctx.fillRect(X(u),Y(v),size,size)
    }
    ctx.globalAlpha=1
  }
  ctx.restore()
}
// The Atlas sector uses 300 m per model unit. Outside the yard the
// civilian hull is drawn at the local traffic scale.
let atlasFreight
function drawDecor(key,base,x,y,a,r,w,h){
 const cargo=key==='freight'
 const size=cargo?r*400/(300*3.256):r
 if(!viewMode&&(x< -3*r||y< -3*r||x>w+3*r||y>h+3*r))return
 const data=decor(cargo?'convoi':key,size,quality)
 if(cargo&&data)atlasFreight??={...data,layer:.76}
 model(data?(cargo?atlasFreight:data):base,x,y,a,data?size:r,w,h)
}
function drawFrontier(r){
  const time=world.time
  if(r.cache){
    const x=X(r.cache.x),y=Y(r.cache.y)
    drawDecor('epave',wreckHull,x,y,time*.08,scale*.79,w,h)
    if(!photo){
      ring(x,y,scale*1.9,0,tau,'#f3c991',1)
      ctx.save();ctx.fillStyle='#ffdf95';ctx.font='bold 12px monospace'
      ctx.fillText(r.cache.bounty?'Épave · 75 cr · < 2,2 u/s':'Épave · < 2,2 u/s',x-50,y-scale*2);ctx.restore()
    }
  }
  if(r.sector==='giant')for(let j=0;j<3;j++){
    const body=orbitBody(r.sector,world.time,j)
    const x=X(body.x),y=Y(body.y),size=scale*(.48+j*.31)
    const color=ctx.createRadialGradient(x+size*.38,y-size*.34,0,x,y,size)
    color.addColorStop(0,'#ffdea6');color.addColorStop(.42,'#976953');color.addColorStop(.77,'#261e27');color.addColorStop(1,'#0e111ccc')
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,tau);ctx.fill()
  }
  if(r.sector==='binary')for(const s of [-1,1]){
    const x=X(s*9*Math.cos(time*.17)),y=Y(s*9*Math.sin(time*.17))
    glow(x,y,scale*6,s<0?'#84cfff':'#ff9645')
    ring(x,y,scale*.89,0,tau,'#ffefcc99',1)
  }
  if(r.sector==='pulsar'){
    const a=time*.65
    for(const side of [-26,26]){
      const x=X(side*Math.cos(a)),y=Y(side*Math.sin(a))
      for(const size of [2.4,1.3,.42])line(X(0),Y(0),x,y,'#85dbff32',scale*size)
    }
    glow(X(0),Y(0),scale*3.1,'#58ceff')
  }
  for(const s of r.survivors)if(!s.lost){
    model(tug,X(s.x),Y(s.y),s.a,scale*.71,w,h)
    glow(X(s.x),Y(s.y),scale*.39,s.safe?'#80ffad':'#ffb865')
  }
  if(r.sector==='wreck'){
    for(const o of r.objects){
      drawDecor('epave',wreckHull,X(o.x),Y(o.y),o.a,scale*o.r,w,h)
      if(quality>.75)for(let k=0;k<6;k++){
        const a=k*1.7+o.x
        drawDecor(scrap[k%3],fragments[k],X(o.x+Math.cos(a)*3.1),Y(o.y+Math.sin(a)*1.6),a,scale*.14,w,h)
      }
    }
  }else if(r.sector==='comet'){
    drawComets(r)
  }else if(r.sector==='relay'){
    for(const o of r.objects){
      const x=X(o.x),c=o.active?'#ff785f':'#65ffbc'
      for(const y of [-3.6,8.5]){
        drawDecor('relais',station,x,Y(y),Math.PI*.5,scale*.58,w,h)
        glow(x,Y(y),scale,c)
      }
      if(o.active){
        const flare=ctx.createLinearGradient(x-scale*1.6,0,x+scale*1.6,0)
        flare.addColorStop(0,c+'00');flare.addColorStop(.5,c+'88');flare.addColorStop(1,c+'00')
        ctx.fillStyle=flare;ctx.fillRect(x-scale*1.6,Y(-3.6),scale*3.2,Y(8.5)-Y(-3.6))
      }
      ctx.save()
      if(!o.active)ctx.setLineDash([3,14])
      line(x,Y(-3.6),x,Y(8.5),c,o.active?2:1);ctx.restore()
    }
  }
}
let carrier,habitat,ringDetail,atlasHalo
function drawAtlas(r){
  const high=quality>.75&&!modest
  if(!habitat||ringDetail!==high){
    ringDetail=high;habitat=ship([],false,high,'wheel')
  }
  carrier??=ship([],false,false,'freight')
  const q=r.freighter,t=trip.elapsed
  if(!atlasHalo){
    atlasHalo=ship([205,91,36],false,false,'halo',false,'plain','orbis')
    if(high&&!touch&&graphics.value!=='eco'){
      const upgrade=()=>{if(graphics.value==='eco')return;atlasHalo=ship([205,91,36],false,true,'halo',false,'plain','orbis')}
      if(!prepareCapital('halo',graphics.value,upgrade))upgrade()
    }
  }
  const hx=X(-12.15+1.12*Math.sin(t*.086)),hy=Y(.43-1.6*Math.sin(t*.086))
  if(viewMode||hx>-scale*4&&hx<w+scale*4&&hy>-scale*4){
    spinHabitat(atlasHalo,Math.floor(t*24)*.008)
    model(atlasHalo,hx,hy,-.83,scale*1.21,w,h,.62)
    if(!photo){
      ctx.save();ctx.fillStyle='#ffe0ab';ctx.font='bold 11px system-ui';ctx.textAlign='center'
      ctx.fillText('HALO · 812 m',hx,hy-scale*1.79);ctx.restore()
    }
  }
  // At this orbital depth one flight unit represents 50 metres.
  const x=X(q.x),y=Y(q.y-3.75)
  drawDecor('anneau',habitat,X(r.port.x),Y(r.port.y-14.25),t*.013,scale*6,w,h,.57)
  drawDecor('freight',carrier,x,y,0,scale*6,w,h)
  glow(x-scale*4,y,scale*.56,'#86ddff')
  if(!photo){
    ctx.save()
    ctx.textAlign='center';ctx.font='bold 11px system-ui'
    ctx.shadowColor='#030916';ctx.shadowBlur=5;ctx.fillStyle='#ffe0ab'
    ctx.fillText('CARGO · 400 m',x,y-scale*1.14)
    ctx.fillText('ATLAS · 1,2 km',X(r.port.x),Y(r.port.y-14.25)-scale*1.34)
    if(r.collect){
      line(x,y+.9*scale,x,Y(q.y)-scale*1.45,'#ffc58688',1)
      ring(x,Y(q.y),scale*1.45,0,tau,'#ffd18c',2)
    }
    ctx.restore()
  }
}
const installations=new Map()
function structure(kind){
 if(!installations.has(kind))installations.set(kind,ship([],false,false,kind))
 return installations.get(kind)
}
function drawSociety(r,p){
 const hzn=trip.horizons,t=trip.elapsed,site=r.site
 civilian??=ship([243,162,73],false,false,'supply')
 for(const [i,s] of r.liners.entries()){
  drawDecor('convoi',civilian,X(s.x),Y(s.y),0,.54*scale,w,h)
  const a=t*.46+i*2
  model(tug,X(s.x+1.6*Math.cos(a)),Y(s.y+1.24*Math.sin(a)),a+1.57,.22*scale,w,h)
 }
 // The patrol flies a circuit outside the inbound queue.
 const patrol=t*.21
 model(tug,X(r.port.x+5*Math.cos(patrol)),Y(r.port.y-2+4*Math.sin(patrol)),patrol+1.57,.41*scale,w,h)
 if(hzn.towing){
  const x=X(p.x-Math.cos(p.a)*3.1),y=Y(p.y-Math.sin(p.a)*3.1)
  line(X(p.x),Y(p.y),x,y,'#b3c9df',1)
  model(structure('wreck'),x,y,p.a,.68*scale,w,h)
 }
 const dev=hzn.development[r.sector]
 for(let i=0;i<dev;i++){
  drawDecor('relais',station,X(r.port.x-4+i*1.6),Y(r.port.y-5),Math.PI/2,scale*.37,w,h)
 }
 if(hzn.refuge){
  drawDecor('anneau',structure('wheel'),X(0),Y(-4),t*.06,scale*4,w,h)
  for(let j=0;j<4;j++){
   const a=t*.071+j*1.57
   model(structure('habitat'),X(7*Math.cos(a)),Y(-4+7*Math.sin(a)),a,scale*.89,w,h)
  }
 }
 if(!site)return
 const x=X(site.x),y=Y(site.y-4)
 switch(r.sector){
  case 'orbit':
   model(structure('lift'),x,y,.18,scale*4,w,h)
   model(tug,x-1.42*scale*Math.sin(t*.12),y+6.6*scale*Math.sin(t*.12),1.75,scale*.66,w,h)
   break
  case 'belt':
   drawDecor('fer',rocks[0],x,y,t*.028,2.4*scale,w,h)
   drawDecor('relais',station,x,y+1.7*scale,0,scale,w,h)
   break
  case 'giant':
   model(structure('habitat'),x,y,t*.05,scale*3,w,h,.98)
   break
  case 'ice':
   drawDecor('freight',structure('freight'),x,y,0,scale*13,w,h)
   break
  case 'yard':{
   const phase=dev/8+t%60/60
   model(structure('slip'),x,y,0,3*scale,w,h)
   drawDecor('convoi',civilian,x,y,0,scale*(.44+Math.min(1,phase)*.7),w,h)
   model(structure('crane'),x+1.95*scale*Math.sin(t*.6),y,0,3*scale,w,h)
   break
  }
  case 'well':
   for(let i=0;i<5;i++)ring(x,Y(site.y),scale*(1+.2*i),t+i,t+i+4,'#90aeff88',1)
   break
 }
 if(r.sector==='wreck'&&!hzn.towing&&!hzn.logs.includes('wreck')){
  model(structure('wreck'),x,Y(site.y),-.32,scale*1.1,w,h)
 }
 if(!photo&&!hzn.logs.includes(r.sector)){
  ring(x,Y(site.y),scale*1.9,0,tau,'#74f6e2aa',1)
  ctx.save();ctx.textAlign='center';ctx.fillStyle='#b9ffff';ctx.font='11px monospace'
  ctx.fillText(r.scan?'RELEVÉ':sites[r.sector][0],x,Y(site.y)+scale*2.35)
  ctx.restore()
 }
}
function drawRoute(r,p){
  if(trip.space)drawSociety(r,p)
  drawFrontier(r)
  if(r.ore&&!r.ore.depleted){
    const x=X(r.ore.x),y=Y(r.ore.y)
    for(let i=0;i<5;i++){
      const a=i*1.257+world.time*.19
      model(fragments[i],x+scale*.61*Math.cos(a),y+scale*.44*Math.sin(a),a,scale*.46,w,h)
    }
    glow(x,y,scale*.5,'#ffb347')
    if(!photo){
      ring(x,y,scale*2.6,0,tau,'#ffe59577',1)
      if(r.ore.progress)ring(x,y,scale*2.6,0,tau*r.ore.progress/4,'#ffdd78',3)
      ctx.save();ctx.fillStyle='#ffde95';ctx.font='bold 12px monospace';ctx.fillText('Minerai · < 1,65 u/s',x-56,y-scale*2.45);ctx.restore()
    }
  }
  for(const s of r.merchants||[])if(s.sector===r.sector){
    if(quality>.75&&scale>19)civilian??=ship([243,162,73],false,false,'supply')
    drawDecor('convoi',quality>.75&&scale>19?civilian:tug,X(s.x),Y(s.y),s.a,scale*.84,w,h)
    glow(X(s.x-Math.cos(s.a)),Y(s.y),scale*.39,'#84ffe4')
  }
  if(r.density>.04&&!reducedMotion.matches){
    const n=quality<.76?32:cinematic()?192:96
    for(let i=0;i<n;i++){
      const drift=world.time*(.11+i%5*.017)+i*2.4
      const x=((i*173.7+drift*85-p.x*9)%w+w)%w
      const y=((i*63.1+Math.sin(drift)*29-p.y*8)%h+h)%h
      line(x,y,x+2+4*r.density,y+Math.cos(drift)*2,'#b3dfff66',.8)
    }
  }
  if(world.time-r.shower<6&&!reducedMotion.matches){
    for(let i=0;i<(quality<.76?9:24);i++){
      const t=(world.time-r.shower-stars[i].x*4.4)/1.5
      if(t<0||t>1)continue
      const x=w*(stars[i].y+.45-t*.88),y=h*t
      line(x,y,x+42*w/h,y-48,'#bbecff77',1)
      glow(x,y,5,'#ffdea3')
    }
  }
  if(r.distress?.active){
    const x=X(r.distress.x),y=Y(r.distress.y)
    model(tug,x,y,world.time*.38,scale*.54,w,h)
    glow(x,y,scale*(.78+.26*Math.cos(world.time*5)),'#ff9944')
    if(!photo){
      ctx.save();ctx.fillStyle='#ffcb85';ctx.font='bold 12px monospace'
      ctx.fillText('SOS < 2 u/s',Math.max(8,Math.min(w-86,x-30)),Math.max(140,Math.min(h-148,y-scale)))
      ctx.restore()
    }
  }
  if(trip.space)for(const side of [-1,1]){
    const x=X(side*19)
    if(!photo&&x>0&&x<w){
      const dest=neighbour(trip,side)
      ctx.save();ctx.fillStyle='#b9f4ff';ctx.font='bold 12px monospace'
      ctx.textAlign=side===1?'right':'left'
      ctx.fillText(sectors[dest],x-side*8,Y(r.freighter&&side===1?3:-3))
      ctx.restore()
    }
    line(x,Y(-4),x,Y(4),'#9ffcff88',3)
    for(const y of [-4,4])glow(x,Y(y),scale,'#68eaff')
  }
  if(r.tow){
    const o=r.tow
    line(X(o.x),Y(o.y),X(p.x),Y(p.y),'#f4da92',1.5)
    model(tug,X(o.x),Y(o.y),Math.atan2(p.y-o.y,p.x-o.x),scale*.84,w,h)
  }
  if(r.sector==='giant'&&quality>.75){
    const phase=world.time%5
    if(phase<.21){
      const x=w*.16,y=h*.42
      glow(x,y,scale*2.7,'#bfc9ff')
      for(let j=0;j<7;j++)line(x+Math.sin(j*5)*7,y+j*5,x+Math.sin(j*5+5)*7,y+j*5+5,'#fff2e8',1)
    }
  }
  if(r.sheltered&&!photo)ring(X(p.x),Y(p.y),scale*2.7,0,tau,'#68ffd7',1)
  const t=r.next,port=r.port
  if(trip?.orders?.active?.stage===2&&trip.orders.active.type==='salvage'){
    const a=p.a+.08*Math.sin(world.time*2),d=p.size*2.35
    const x=X(p.x-d*Math.cos(a)),y=Y(p.y-d*Math.sin(a))
    line(X(p.x),Y(p.y),x,y,'#ffc079',1.5)
    model(tug,x,y,a,scale*.37,w,h)
    glow(x,y,scale*.35,'#ffb148')
  }
  if(t.contact){
    const x=X(t.x),y=Y(t.y),stage=trip.orders.active.stage
    if(!stage)drawDecor('epave',wreckHull,x,y,world.time*.08,scale*.92,w,h)
    else model(tug,x,y,world.time*.35,scale*.56,w,h)
    glow(x,y,scale*.68,stage?'#44ffda':'#ff9222')
    if(!photo)ring(x,y,scale*(stage?1.38:1.9),0,tau,stage?'#8affdd':'#ffbe77',1.5)
  }
  const sx=X(port.x),sy=Y(port.y)-scale*3.1
  if(r.freighter)drawAtlas(r)
  else drawDecor('relais',station,sx,sy,0,scale*1.6,w,h)
  const facility=trip?.facilities?.[r.sector]
  if(facility){
    for(const side of [-1,1]){
      const x=sx+side*2.35*scale
      line(sx,sy,x,sy,'#7289a3',3)
      model(facility==='cargo'?tug:station,x,sy,facility==='cool'?Math.PI/2:clock*.18,scale*.54,w,h)
      if(facility==='shield')ring(x,sy,scale*.88,0,tau,'#73e0ff99',2)
      if(facility==='cargo'){
        const f=clock*.34+side*1.6
        model(tug,x+scale*2.1*Math.cos(f),sy+scale*1.6*Math.sin(f),f+Math.PI/2,scale*.4,w,h)
      }
    }
  }
  const lock=approach(r,p)
  if(lock>0){
    for(const side of [-1,1]){
      const x=sx+side*scale*(2.5-lock*.86)
      drawDecor('relais',station,x,Y(port.y),Math.PI/2,scale*(r.freighter?.49:.86),w,h)
      for(let j=-3;j<=3;j++)glow(x,Y(port.y)+j*scale*.41,scale*.16,r.docked?'#87ffbf':'#f8b96a')
    }
  }
  if(trip?.industry)for(let i=0;i<trip.industry;i++){
    const a=world.time*.16+i*tau/trip.industry,x=sx+scale*2.85*Math.cos(a),y=sy+scale*1.44*Math.sin(a)
    line(sx,sy,x,y,'#b3cde9',2)
    drawDecor('relais',station,x,y,a,scale*.57,w,h)
    glow(x,y,scale*.29,'#80e5ff')
  }
  for(const side of [-1,1]){
    if(!r.freighter&&(r.sector==='yard'||r.chapter==='evac')){
      drawDecor('relais',station,sx+scale*side*2.9,sy,.5*Math.PI,scale*.93,w,h)
      line(sx,sy,sx+scale*side*2.9,sy,'#7896aa',3)
    }
    const x=sx+side*1.44*scale
    line(x,sy+scale*.65,x,Y(port.y)+scale*.45,'#9bdeff77',1.3)
    glow(x,Y(port.y),scale*.25,'#ffc980')
  }
  if(r.depot){
    const x=X(r.depot.x),y=Y(r.depot.y)
    drawDecor('relais',station,x,y,Math.PI,scale*.95,w,h)
    glow(x+scale,y,scale*.26,'#67ffcd')
  }
  for(const s of r.ships){
    model(tug,X(s.x),Y(s.y),s.a,scale*.54,w,h)
    if(!s.moored)glow(X(s.x-.85*Math.cos(s.a)),Y(s.y-.85*Math.sin(s.a)),scale*.27,'#88dfff')
  }
  if(r.convoy)model(tug,X(r.convoy.x),Y(r.convoy.y),r.convoy.a,scale,w,h)
  for(const [i,o] of r.targets.entries()){
    if(i<r.index||r.docked&&o.port)continue
    const x=X(o.x),y=Y(o.y),active=t===o
    if(!o.port&&!o.sample){
      model(tug,x,y,Math.PI/2,scale*.27,w,h)
      glow(x,y,scale*.55,active?'#ffbf6a':blue)
    }
    if(!photo)ring(x,y,scale*(o.port?1.55:o.sample?1.07:2),0,tau,active?'#ffd18c':'#a3ebff77',active?2:1)
  }
  if(photo||r.docked)return
  const x=X(t.x),y=Y(t.y)
  if(r.hold)ring(x,y,scale*(t.sample?1.25:1.76),0,tau*Math.min(1,r.hold/(t.contact?1:t.site?1.2:t.freight?1.5:t.sample?3:.65)),'#7fffd5',4)
  if(r.freighter&&(t.port||t.freight)&&Math.hypot(p.x-t.x,p.y-t.y)<6){
    const ok=r.relative<.95
    const vx=(p.vx-t.vx),vy=(p.vy-t.vy)
    ctx.save()
    ctx.textAlign='center';ctx.font='bold 12px monospace'
    ctx.fillStyle=ok?'#92ffd2':'#ffb37c'
    ctx.fillText((ok?(r.hold?'CAPTURE':'APPROCHE'):'FREINER')+' · Δv '+Math.round(r.relative*50)+' m/s',w/2,top+58)
    line(X(p.x),Y(p.y),X(p.x+vx*.65),Y(p.y+vy*.65),ctx.fillStyle,2)
    ctx.restore()
  }
  if(t.port&&Math.hypot(p.x-t.x,p.y-t.y)<1.55)return
  const tx=Math.max(26,Math.min(w-26,x)),ty=Math.max(h<550?82:130,Math.min(h-100,y))
  ctx.save()
  ctx.setLineDash([3,8]);line(X(p.x),Y(p.y),tx,ty,'#ffe0a25e',1)
  ctx.setLineDash([]);ctx.fillStyle='#ffdc97';ctx.font='bold 13px system-ui';ctx.textAlign='center'
  if(x!==tx||y!==ty){
    ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(y-ty,x-tx))
    ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-5,-6);ctx.lineTo(-5,6);ctx.fill();ctx.restore()
  }
  if(t.sample&&Math.hypot(X(p.x)-tx,Y(p.y)-ty)<1.6*scale){
    ctx.shadowColor="#00151e";ctx.shadowBlur=4
    ctx.fillText("ÉOS",Math.min(w-26,tx+1.6*scale),ty-10)
  }else ctx.fillText(t.gate?'PORTE':t.contact?(trip.orders.active.stage?'CAPTURE':'SOS'):t.site?'SIGNAL':t.freight?'CARGO':t.port?(r.freighter?'ATLAS':'QUAI'):t.sample?'ÉOS':String(r.index+1),tx,ty-10)
  ctx.restore()
}
function routeStatus(r){
  if(trip.space){
    if(r.scan)return 'Relevé · '+(r.hold?Math.floor(r.hold/1.2*100)+' %':touch?'Guide':'Maintiens G')
    if(r.order){
      const a=trip.orders.active
      const title=r.order.gate?'Porte '+(r.order.x>0?'droite':'gauche'):a.stage===2?'Retour à Atlas':a.stage?offers[a.type].object:'Signal SOS'
      return title+' · '+(r.hold?Math.floor(r.hold*100)+' %':touch?'Guide':'Maintiens G')
    }
    if(trip.horizons.towing)return 'Remorquage · rejoins le quai'
    if(trip.horizons.refuge)return 'Refuge · système secret'
    const i=passages.indexOf(r.sector),n=passages.length
    const turn=nextHeading(trip)
    if(turn&&(trip.course||!r.freighter||!r.collect&&trip.atlasStage!==1))return (turn<0?'‹ ':'› ')+sectors[trip.course||trip.delivery]+' · '+(turn<0?'Gauche':'Droite')
    if(r.collect&&!r.docked)return 'Cargo · '+(r.hold?Math.floor(r.hold/1.5*100)+' %':touch?'Guide':'Maintiens G')
    if(r.freighter&&trip.atlasStage===1)return 'Livrer à Atlas · '+(touch?'Guide':'Maintiens G')
    if(trip.cargo)return 'Minerai × '+trip.cargo+' · Guide'
    if(r.docked)return 'Ligue '+trip.guilds[0]+' · Collectif '+trip.guilds[1]+' · '+trip.visited.length+'/'+n
    if(trip.delivery)return 'Fret · '+sectors[trip.delivery]+(trip.delivery===r.sector?' · Guide':'')
    return 'Carte · '+sectors[r.sector]+' · '+trip.visited.length+'/'+n+' ›'
  }
  if(r.chapter){
    if(r.hold&&!r.next.port)return chapters[r.chapter][2]+' · '+Math.floor(r.hold/.85*100)+' % · '+Math.ceil(r.limit-world.time)+' s'
    const label=r.next.port?'Quai':chapters[r.chapter][2]+' '+(r.index+1)+'/'+(r.targets.length-1)
    return label+' · '+Math.ceil(r.limit-world.time)+' s · Δv '+r.relative.toFixed(1)+'/'+(r.next.port?'0,95':'1,25')
  }
  const n=r.targets.length-1
  if(r.next.sample)return 'Éos · '+Math.floor(r.hold*100/3)+' % · Δv '+r.relative.toFixed(2)+' / 1,15'
  if(r.survivors.length&&!r.next.port)return (r.sector==='nebula'?'Myr':'Vesta')+' · '+r.saved+'/3 sauvés · '+Math.max(0,Math.ceil(r.next.deadline-world.time))+' s'
  if(r.next.port)return 'Quai · Δv '+r.relative.toFixed(1)+' / 0,95'+(r.job==='tanker'?' · Fret '+(3-r.damage)+'/3':'')
  if(r.job==='corvette')return 'Scan '+(r.index+1)+'/3 · '+Math.ceil(40-world.time)+' s'
  if(r.job==='flagship')return 'Capsule '+(r.index+1)+'/3 · Lance les drones'
  if(r.job==='frigate')return 'Convoi '+(r.index+1)+'/3 · Ralentis sous 2,8'
  return 'Balise '+(r.index+1)+'/'+n+' · '+(touch?'Maintiens Guide':'Maintiens G')
}
function render(dt){
  const {player:p,bot:b}=world,menu=mode==='intro'
  const f=scale?1-Math.exp(-dt*5):1
  const focus=world.route?.next||b
  const motion=trip&&!reducedMotion.matches&&!photo
  const dock=motion?approach(world.route,p):0
  const atlasView=motion&&world.route.freighter&&!world.route.collect?Math.max(0,1-Math.hypot(p.x-10,p.y-1)/15):0
  const burst=motion&&trip.space?gateMotion(p,world.time,entryDirection):0
  const lead=trip?Math.min(.34,2/Math.max(1,Math.hypot(p.vx,p.vy))):0
  const weight=world.front ? (b.hp?.22:0) : trip?(1-Math.abs(burst))*Math.min(.26,3/Math.max(1,Math.hypot(focus.x-p.x,focus.y-p.y))):.5
  cx+=(p.x+p.vx*lead+(focus.x-p.x)*weight-cx)*f;cy+=(p.y+p.vy*lead+(focus.y-p.y)*weight-cy)*f
  if(trip){
    cx=p.x+Math.max(-3,Math.min(3,cx-p.x))
    cy-=(dock*1.25+atlasView*5.65)*f
    cy=p.y+Math.max(world.route.freighter?-7:-3,Math.min(3,cy-p.y))
  }
  top=h*(menu?(h<550?.32:.37):touch?.45:.5)
  const target=world.route?.next.sample&&cinematic()?Math.min(w/10,h/10):trip?Math.min(w/17,h/15)*(cinematic()?1.28:1):menu?Math.min(w/24,h/21):Math.min(w/(Math.abs(p.x-b.x)+9),h/(Math.abs(p.y-b.y)*.84+13),w/22,h/16)
  const flightScale=(world.range?Math.min(w/(Math.abs(p.x-b.x)+7),h/(Math.abs(p.y-b.y)*.84+10),w/14,h/12):world.front?Math.min(target,w/30,h/27):target)*(1+(h<550?.20:.48)*dock-.14*Math.abs(burst))
  const wide=Math.min(w/27,h/(w>h?46:39))
  scale+=(flightScale+(wide-flightScale)*atlasView-scale)*f
  ctx.clearRect(0,0,w,h)
  if(menu&&drawPort())return
  if(portMenu&&!portBusy)clearPort()
  if(!$('settings').hidden){
    if(viewer){
      const kind=$('previewKind').value
      $('portTrip').hidden=$('portArm').hidden=$('portDuel').hidden=kind==='hive'||kind==='halo'
      const tier=graphics.value==='eco'?0:graphics.value==='balanced'||graphics.value==='auto'&&(touch||modest)?1:2
      filmMesh??=ship(hue,false,tier>0,kind,tier===2,livery.value,builder.value)
      if(showroom){
        $('spec').hidden=$('dockTools').hidden=false
        const [name,length,original]=exhibits[kind]
        $('maker').textContent=kind==='hive'?'Couvée de Nacre':yards[builder.value][0]
        $('callsign').textContent=(kind==='cruiser'&&filmMesh.authored?'Rempart Mk III':name)+(original===builder.value?'':' / '+yards[builder.value][1])
        $('dimensions').textContent=length+' m  ·  '+(filmMesh.faces.length/3).toLocaleString('fr-FR')+' triangles'
        $('dock').dataset.hull=kind
        $('dock').dataset.model=filmMesh.authored?'blender':'procedural'
        showroom.show(filmMesh,kind,filmZoom)
        return
      }
      const r=Math.min(w*.246,h*.285)*(filmZoom?1.41:1),x=w*.5,y=h*.48
      model(filmMesh,x,y,inspectionAngle,r,w,h,inspectionTilt)
      draw(illumination(),2)
      for(const side of [-1,1]){
        if(!fleet[kind])break
        const a=inspectionAngle,sy=side*(filmMesh.rig?.fitting?.span??fleet[kind].span)
        const u=x+r*(-1.676*Math.cos(a)-sy*Math.sin(a))
        const v=y+Math.cos(inspectionTilt)*r*(-1.676*Math.sin(a)+sy*Math.cos(a))
        const bright=Math.max(0,-Math.sin(a)*Math.sin(inspectionTilt))
        if(bright>.01){
          const plume=r*.58*bright
          const x2=u-plume*Math.cos(a),y2=v-plume*Math.cos(inspectionTilt)*Math.sin(a)
          const light=ctx.createLinearGradient(u,v,x2,y2)
          light.addColorStop(0,'#c7e9ffbb');light.addColorStop(1,'#477bff00')
          line(u,v,x2,y2,light,r*.044)
          glow(u,v,r*(.115+bright*.42),'#6fb9ff')
        }
      }
      return
    }
    const radius=Math.min(w/3.96,zoom*Math.min(w/5.15,h*.156))
    $('swap').textContent=inspectRival?'Voir ma coque':'Voir le rival'
    $('magnify').textContent=zoom===1?'Zoom +':'Zoom −'
    const a=inspectionAngle,x=w*.5,y=h*(h<540?.22:w<h?.32:.29)
    displayHull??=ship(hue,false,true,playerModel(),cinematic(),livery.value,finishes[playerModel()])
    if(inspectRival)displayRival??=ship([255,95,34],true,true,"frigate",cinematic())
    model(inspectRival?displayRival:displayHull,x,y,a,radius,w,h,inspectionTilt)
    const span=inspectRival?.51:(displayHull.rig?.fitting?.span??fleet[hull.value].span)
    for(const side of span===0?[0]:[-span,0,span]){
      const dx=side?-1.66:-1.6
      glow(x+radius*(dx*Math.cos(a)-side*Math.sin(a)),y+radius*Math.cos(inspectionTilt)*(dx*Math.sin(a)+side*Math.cos(a)),radius*(side?.29:.14),inspectRival?red:blue)
    }
    draw(illumination(),cinematic()?2:graphics.value==='eco'?.65:1)
    return
  }
  const calls=viewMode&&trip?.space&&mode==='run'?[]:null
  let cameraHull
  scene.style.visibility=calls?'hidden':''
  $('titanTour').hidden=!(calls&&viewMode===1&&trip.sector==='yard'&&!photo)
  if(calls)recordModels((m,x,y,a,r)=>calls.push([m,(x-X(p.x))/scale,(y-Y(p.y))/(scale*.84),a,r/scale]))
  if(mode==='run'&&!calls)mist(ctx,world,q=>({x:X(q.x),y:Y(q.y)-(q.z||0)*scale*.26}),()=>scale,w,h,{
    low:quality<.8||graphics.value==='eco',flashes,pilots:[p,b],still:reducedMotion.matches})
  if(!trip&&mode==='run')(drawHaze??=haze())(ctx,world,X,Y,scale,reducedMotion.matches,quality,flashes)
  if(trip)atmosphere(ctx,world.route,world.time,X,Y,scale,quality,cinematic(),world.rocks)
  if(trip)flightDust(ctx,stars,w,h,reducedMotion.matches?0:cx+offsetX,reducedMotion.matches?0:cy+offsetY,burst,quality)
  if(world.moon){
    if(gravity.hidden)drawMoon(world.moon,ctx)
    else{
      const lens=gravity.getContext('2d')
      lens.setTransform(gravity.width/w,0,0,gravity.height/h,0,0)
      lens.clearRect(0,0,w,h)
      drawMoon(world.moon,lens)
    }
  }
  if(trip?.sector==='ice'||trip?.sector==='giant'){
    for(let i=0;i<Math.floor(85*quality);i++){
      const a=i*2.4+world.time*.026,r=15+2.5*Math.sin(i*12.3)
      const x=X(Math.cos(a)*r),y=Y(Math.sin(a)*r)
      if(x>0&&x<w&&y>0&&y<h)model(fragments[i%12],x,y,a,scale*.16,w,h,.57,true)
    }
  }
  if(trip)drawRoute(world.route,p)
  if(p.panel)drawDecor('panneau',fragments[0],X(p.panel.x),Y(p.panel.y),p.panel.life*4,scale*.27,w,h)
  if(p.hp)drawSystems(p)
  if(!photo&&world.inertial&&mode==='run')forecast(world.moon,p)
  if(!photo)ring(X(0),Y(0),(world.boundary+1)*scale,0,tau,'#b3edff66',2)
  for(const [i,o] of [...world.rocks,...debris].entries()){
    if(o===world.moon)continue
    const x=X(o.x),y=Y(o.y),r=o.r*scale
    if(o.mesh&&(calls||r<1/quality))continue
    if(!calls&&(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r))continue
    if(!o.mesh&&r>8&&quality>.7){
      const reach=world.front?7:3.7
      const shade=ctx.createLinearGradient(x,y,x-reach*r,y+reach*r)
      shade.addColorStop(0,'#01071624');shade.addColorStop(1,'#01071600')
      ctx.fillStyle=shade
      for(let k=0;k<6;k++){
        const d=r*(.44+k*.064)
        ctx.beginPath()
        ctx.moveTo(x-d,y-d);ctx.lineTo(x+d,y+d)
        ctx.lineTo(x-reach*r+d,y+reach*r+d);ctx.lineTo(x-reach*r-d,y+reach*r-d);ctx.fill()
      }
    }
    const id=o.meshId
    const mesh=o.mesh||(o.fragment?fragments[id%12]:rocks[(quality<.8||r<30)&&id<4?id+4:id])
    const detailed=mode==='run'&&!o.mesh&&!o.fragment&&Number.isInteger(id)
      ?decor(stones[id%3],r,quality):null
    model(detailed||mesh,x,y,o.spin??(clock*.19+i*2.31),r,w,h,.57,trip?.sector==='ice')
    if(o.flash)glow(x,y,r*1.4,'#ffb36b')
    if(o.split!=null&&r>8){
      const a=o.spin+o.split
      let u=x,v=y
      for(let j=1;j<=5;j++){
        const d=a+.13*Math.sin(j*4),tx=x+r*.18*j*Math.cos(d),ty=y+r*.15*j*Math.sin(d)
        line(u,v,tx,ty,'#100e19cb',Math.max(1,r*.057))
        if(o.flash)line(u,v,tx,ty,'#ffb979',1)
        u=tx;v=ty
      }
    }
    if(!o.mesh&&!o.fragment&&r>18){
      for(let j=0;j<(quality<.8?6:14);j++){
        const a=i*53+j*2.4+clock*.014
        const reach=r*(1.07+.032*j*j/6),size=r*(.012+.053*Math.cos(i+j)**6)
        if(size<.75)continue
        model(fragments[j%12],x+reach*Math.sin(a),y+reach*.86*Math.cos(a),a+clock*.16,size,w,h)
      }
    }
  }
  for(const d of world.drones){
    if(!droneHull||d.age<0)continue
    const r=Math.max(scale*.26,5)
    model(droneHull,X(d.x),Y(d.y),d.angle,r,w,h)
    glow(X(d.x)-r*Math.cos(d.angle),Y(d.y)-r*.84*Math.sin(d.angle),r*.63,blue)
  }
  battleFX()
  if(world.front)squadron(world.front)
  for(const [o,m,c] of [[p,hero,blue],[b,rival,red]]){
    if(!o.hp||(trip||world.front)&&o===b)continue
    const baseMesh=o===b&&world.range?(dummyMesh??=ship([255,120,56],false,graphics.value!=='eco',world.range.kind,cinematic(),'race')):o===p&&(calls||(nefs[world.kind]||['kite','dard','orque','vesper','palan'].includes(world.kind))&&graphics.value!=='eco'||cinematic()||quality>=.95&&scale*p.size>32)?(displayHull??=ship(hue,false,true,playerModel(),cinematic(),livery.value,finishes[playerModel()])):m
    const hullMesh=trip?baseMesh:combatHull(o,baseMesh)
    if(o===p){
      cameraHull=hullMesh
      const demand=Math.max(p.radiator,Math.min(.4,(p.thrust||0)*.4))
      const prev=p.coolantPose||0
      if(!photo&&mode==='run')p.coolantPose=reducedMotion.matches?Number(demand>.5):prev+Math.max(-dt*.64,Math.min(dt*.84,demand-prev))
      articulate(hullMesh,p.coolantPose||0,undefined,nefs[world.kind]?vectorAngle(p)/.22:0)
      if(hullMesh.rig?.fitting){
        const target=flightPose(hullMesh.authored,p,world.route,world.time,world.drones,world.rocks,world.moon)
        const from=p.fittingPose||0
        if(!photo&&mode==='run'){
          const rate=hullMesh.authored==='flagship'?4:1.6
          const pose=hullMesh.authored==='destroyer'?target:from+Math.sign(target-from)*Math.min(dt*rate,Math.abs(target-from))
          p.fittingPose=reducedMotion.matches?0:pose
        }
        operate(hullMesh,p.fittingPose||0,world.time)
      }
      if(hullMesh.rig?.doors){
        const desired=world.route?.docked?1:0
        p.holdPose=(p.holdPose||0)+Math.max(-dt,Math.min(dt,desired-(p.holdPose||0)))
        openHold(hullMesh,p.holdPose)
      }
      if(hullMesh.rig?.bays){
        const open=world.drones.some(d=>d.age<1.2||d.age>3.9)
        const from=p.bayPose||0
        if(!photo&&mode==='run')p.bayPose=from+Math.sign(Number(open)-from)*Math.min(dt*3,Math.abs(Number(open)-from))
        slideBays(hullMesh,p.bayPose||0)
      }
      aimBatteries(hullMesh,()=>({bearing:(p.fireBearing??p.a)-p.a,age:world.time-(p.firedAt??-1)}))
    }
    model(hullMesh,X(o.x),Y(o.y),o.a,scale*o.size,w,h,.57,false,Math.max(0,1-o.hp/o.maxHp),o.fault)
    if(!photo&&mode!=='review')hud(o,c,hullMesh.rig?.fitting?.span??o.span)
    if(trip&&Math.sin(world.time*5)>.35)glow(X(o.x),Y(o.y)-scale*.32,scale*.28,'#ff9b67')
  }
  if(calls){recordModels(null);cinemaFrame(calls,p,cameraHull,dock)}
  else draw(illumination(),cinematic()?2:quality)
  if(world.route?.density>.01){
    ctx.save()
    ctx.globalAlpha=world.route.density*.23
    ctx.fillStyle='#bad6dd';ctx.fillRect(0,0,w,h)
    ctx.restore()
  }
  if(trip&&world.moon){
    const m=world.moon
    const shadowY=m.y+10*Math.sin(world.time*.22)
    const shade=ctx.createLinearGradient(0,Y(shadowY-3),0,Y(shadowY+3))
    shade.addColorStop(0,'#00061900');shade.addColorStop(.5,'#000619bb');shade.addColorStop(1,'#00061900')
    ctx.fillStyle=shade;ctx.fillRect(X(m.x)+m.r*scale,Y(shadowY-3),w,scale*5.04)
  }
  if(photo||mode==='review')return
  if(grip?.command){
    const {startX:x,startY:y,command:u}=grip
    ctx.save()
    ctx.beginPath();ctx.arc(x,y,+$("reach").value,0,tau)
    ctx.fillStyle='#06142588';ctx.fill()
    ctx.lineWidth=1.5;ctx.strokeStyle=blue+'aa';ctx.stroke()
    line(x,y,grip.x,grip.y,blue,3)
    ctx.beginPath();ctx.arc(grip.x,grip.y,19,0,tau)
    ctx.fillStyle=blue+'70';ctx.fill();ctx.stroke()
    if(u.x||u.y){
      const a=Math.atan2(u.y,u.x),r=Math.max(32,scale*p.size*2.7)
      ctx.beginPath();ctx.arc(X(p.x),Y(p.y),r,a-.27,a+.27)
      ctx.lineWidth=4;ctx.strokeStyle=blue;ctx.stroke()
    }
    ctx.restore()
  }else if(grip){
    const x=X(p.x),y=Y(p.y)
    const tx=grip.moving?grip.x+grip.dx:x,ty=grip.moving?grip.y+grip.dy:y
    ctx.save()
    ctx.setLineDash([4,5])
    line(x,y,tx,ty,blue+'b0',1.6)
    ctx.setLineDash([])
    ring(tx,ty,12,0,tau,blue,1.8)
    ring(grip.x,grip.y,28,0,tau,blue+'aa',1.5)
    ctx.restore()
  }
  ctx.globalCompositeOperation='lighter'
  if(mode==='run'||mode==='pause')drawDefense(world.pdc,ctx,X,Y,scale,line,glow)
  if(world.range){
    if(world.range.defense)drawDefense(world.range.bank,ctx,X,Y,scale,line,glow)
    if(world.range.part){
      const m=world.range.aim()
      ring(X(m.x),Y(m.y),6,0,tau,'#ffec9d',1.4)
    }
  }
  if(mode==='run'||mode==='pause')shots.beam(world,scale,quality>.75&&!reducedMotion.matches)
  for(const a of world.pulses){
    const c=a.owner===p||a.owner.side===1?blue:'#ff994a',x=X(a.x),y=Y(a.y)
    if(a.reflected){
      const u=X(a.bounce.x),v=Y(a.bounce.y)
      line(u,v,x,y,'#61ddff55',4);line(u,v,x,y,'#efffffaa',1)
      glow(u,v,scale*.9,'#51bfff')
    }
    if(!a.inside)shots.trace(a,c,scale,quality>.75&&!reducedMotion.matches)
  }
  paintEchoes(world.pdc,p,world.time,ctx,X,Y,scale,glow,line,ring)
  if(world.range)paintEchoes(world.range.bank,b,world.time,ctx,X,Y,scale,glow,line,ring)
  if(world.range&&!photo&&!world.range.incoming)compartments(ctx,X(b.x),Y(b.y),scale*b.size,b,world.range.shield)
  shots.draw(scale,quality>.75&&!reducedMotion.matches)
  for(const a of particles){
    ctx.globalAlpha=Math.min(1,a.life*3)
    line(X(a.x),Y(a.y),X(a.x-a.vx*.034),Y(a.y-a.vy*.034),a.color,1.6)
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  if(parry>0){
    ctx.fillStyle='white';ctx.font='bold 17px monospace';ctx.textAlign='center'
    ctx.fillText('P A R A D E',w/2,h*.25);parry-=dt
  }
  if(!swarm.hidden){
    const recall=trip&&world.drones.some(d=>d.age>1&&d.age<4)
    swarm.disabled=world.recharge>0&&!recall
    const label=recall?'Rappel':world.recharge?'Drones · '+Math.ceil(world.recharge)+' s':touch?'Drones':'E · Drones'
    if(swarm.textContent!==label)swarm.textContent=label
  }
  const status=p.power===3&&trip?'Capteurs':circuits[p.power].name
  const warning=p.service?'Isolation '+Math.floor(p.service*25)+'%':p.leak?'Fuite moteur':pressureReport(p)?pressureReport(p):p.hot?'Surchauffe':({engine:'Moteur',radiator:'Fuite',bow:'Proue'})[p.fault]
  const label='ϟ '+status+' · '+Math.round(p.heat*100)+'%'+(trip?.horizons?.real?' · Ergols '+Math.ceil(trip.horizons.fuel)+'%':'')+(warning?' · '+warning:'')
  if($('power').textContent!==label)$('power').textContent=label
  const radioPanel=$('radio'),route=world.route
  radioPanel.hidden=!(mode==='run'&&route?.until>world.time)
  if(!radioPanel.hidden&&radioPanel.textContent!==route.message)radioPanel.textContent=route.message
  const fleetHUD=world.front
  const condition=world.range?(world.range.bank.fooled?world.range.bank.fooled+(world.range.bank.fooled===1?' dévié':' déviés'):world.range.bank.jamming?'Brouillage':pressureReport(b)||world.range.last):''
  const score=world.range?.incoming?'Tourelles · '+world.pdc.stops+' arrêtés · '+world.range.through+' passés':world.range?('∞ · '+world.range.hits+' impacts · '+world.range.damage+' dégâts'+(condition?' · '+condition:'')+(world.range.defense?' · '+world.range.stops+' interceptés':'')):fleetHUD?(fleetHUD.timer?'Renforts adverses · '+Math.ceil(fleetHUD.timer):'Vague '+fleetHUD.wave+'/'+fleetHUD.total+' · '+(1+fleetHUD.defenders.length)+' vs '+fleetHUD.invaders.length):trip?routeStatus(world.route):p.hp+'  /  '+b.hp
  if($('score').textContent!==score)$('score').textContent=score
  $('dash').style.opacity=p.charge<1?.45:1
}
let last=performance.now(),acc=0
function frame(now){
  requestAnimationFrame(frame)
  if(document.hidden||photo||$('rush').open||$('rangeOptions').open||$('rangeMenu').open){last=now;return}
  if(paintSky.update(now)&&!gravity.hidden)redraw=true
  if(mode==='review'){
    const snap=historyFrames[Math.floor((now-replayStart)*.015)]
    if(snap){world=snap;render(.067)}
    else{world=finalWorld;mode='arrival';replayEnd()}
    last=now;return
  }
  if(mode==='arrival'){last=now;return}
  if(mode==='end'&&splinters.length&&!reducedMotion.matches){
    const dt=Math.min(.08,(now-last)/1000)
    advanceImpacts(dt)
    redraw=true
  }
  if(!redraw&&(mode==='pause'||mode==='end')){last=now;return}
  if(!redraw&&(mode==='intro'||!$('settings').hidden)){last=now;return}
  if(mode==='run'&&now-last<(graphics.value==='eco'?31:15))return
  const previous=last,dt=Math.min(.1,(now-last)/1000);last=now
  if(mode==='run'){
    if(profile.sample((now-previous)/1000)){quality=profile.value;sizeScene()}
    acc+=dt*(world.slow>0||!$('circuit').hidden||world.range&&$('slowRange').checked?.25:1)
    world.slow=Math.max(0,world.slow-dt)
    while(acc>=1/120&&mode==='run'){step(1/120);acc-=1/120}
  }else acc=0
  if(mode==='run'||mode==='intro')clock+=dt
  render(dt);redraw=false
}
requestAnimationFrame(frame)

// Route plotting is available in flight without restarting the current leg.
function openGalaxy(){
  if(!trip?.space||mode!=='run'||photo)return
  screen('pause')
  const r=world.route,selector=$('atlasTarget')
  $('services').open=false
  const refreshStation=operations($,trip,r,storeSpace,id=>{
    trip.kind=id;hull.value=id;paint()
    trip.entry={x:r.port.x,y:r.port.y,vx:0,vy:0}
    reset();$('galaxy').close()
  },()=>{
    trip.horizons.refuge=!trip.horizons.refuge
    if(trip.horizons.refuge){trip.horizons.returnSector=trip.sector;trip.sector='orbit';trip.course=null}
    else trip.sector=trip.horizons.returnSector||'yard'
    trip.entry=null;reset();$('galaxy').close()
  })
  $('visitDeck').hidden=!r.docked
  $('visitDeck').onclick=()=>visit(trip,world.player,storeSpace,refreshStation)
  const inspect=$('inspectAtlas')
  inspect.hidden=!r.freighter
  if(r.freighter){
    const player=world.player
    const cargo=Math.hypot(player.x-r.freighter.x,player.y-r.freighter.y)<4
    inspect.disabled=!r.docked&&!cargo
    inspect.textContent=r.docked?'Inspecter la station Atlas':cargo?'Inspecter le cargo':'Inspection · approche le cargo ou accoste'
    inspect.onclick=()=>{
      const frame=document.createElement('iframe')
      frame.title=inspect.textContent
      frame.src='decors.html?local#'+(r.docked?'anneau':'convoi')
      $('closeView').append(frame)
      $('closeView').showModal()
    }
  }
  selector.hidden=!!r.order||!r.freighter||!!trip.atlasStage
  selector.textContent=r.collect?'Viser directement le quai Atlas':'Récupérer le conteneur du cargo'
  selector.onclick=()=>{
    r.scan=false;r.collect=!r.collect;trip.atlasSkip=!r.collect;r.hold=0;r.docked=false
    trip.course=null;storeSpace();$('galaxy').close()
  }
  const book=trip.orders,active=book.active,paid=book.done[trip.sector]
  const board=$('orderBoard')
  board.hidden=trip.horizons.refuge
  $('orderTitle').textContent=active?offers[active.type].name+' · '+sectors[active.origin]:paid?'Contrat honoré · '+sectors[trip.sector]:'Contrats Atlas · '+sectors[trip.sector]
  $('orderBrief').textContent=active?[
    'Rejoins le SOS et stabilise-toi une seconde sous 1,6 u/s.',
    active.type==='rescue'?'Intercepte la capsule sous 1,05 u/s de vitesse relative.':'Arrime la boîte noire sous 0,7 u/s de vitesse relative.',
    'Retourne au chantier Atlas pour toucher '+offers[active.type].pay+' crédits.'
  ][active.stage]+' Maintiens Guide ou G.':paid?'Prime versée · '+offers[paid].pay+' crédits. Rejoins un autre secteur pour un nouveau contrat.':'Un appel de détresse et une balise de fret sur la même fréquence. Choisis une mission pour ce secteur.'
  if(active&&book.paused)$('orderBrief').textContent='Guidage suspendu. La progression du contrat est conservée.'
  $('orderSteps').hidden=!active
  ;[...$('orderSteps').children].forEach((el,i)=>el.className=i===active?.stage?'current':i<active?.stage?'past':'')
  $('orderFunds').textContent=Object.keys(book.done).length+'/'+passages.length+' · '+trip.horizons.cash+' cr'
  for(const [type,offer] of Object.entries(offers)){
   const btn=$('order'+type)
   btn.hidden=!!active||!!paid
   btn.textContent=offer.name+' · '+offer.pay+' cr'
   btn.onclick=()=>{
    if(!accept(trip,type))return
    r.scan=r.docked=false;r.hold=0
    wreckHull??=ship([241,178,87],false,false,'wreck')
    align(trip,r,nextHeading);storeSpace();$('galaxy').close()
    radio('Atlas · Signal localisé · Maintiens Guide ou G')
   }
  }
  $('orderToggle').hidden=!active
  $('orderToggle').textContent=r.order?'Suspendre le guidage':'Reprendre le contrat'
  $('orderToggle').onclick=()=>{
    if(r.order){r.order=null;trip.course=null;trip.orders.paused=true}
    else{trip.orders.paused=false;r.scan=r.docked=false;align(trip,r,nextHeading)}
    r.hold=0;storeSpace();$('galaxy').close()
  }
  const current=trip.facilities[trip.sector]
  if(current)$('facility').value=current
  $('installed').textContent=(current?'En service · '+$('facility').selectedOptions[0].text:'Aucune installation locale')+' · '+Object.keys(trip.facilities).length+' stations équipées'
  const map=$('systemsMap'),list=circuit(trip.seed)
  map.replaceChildren()
  $('manifest').textContent=trip.visited.length+(trip.visited.length===1?' secteur visité':' secteurs visités')+' · Ligue '+trip.guilds[0]+' · Collectif '+trip.guilds[1]+
    (trip.commerce?' · Modules '+trip.industry+'/3 · ◆ gisement · ▸ cargo':'')
  if(trip.atlasStage)$('manifest').textContent+=trip.atlasStage===1?' · Conteneur pour Atlas':' · Atlas livré ✓'
  const galaxy=$('orbitMap'),nodes=list.map((id,i)=>{
    const a=tau*i/list.length-1.57,f=1+.09*Math.sin(i*17+trip.seed)
    return [180+144*f*Math.cos(a),88+66*f*Math.sin(a)]
  })
  function shape(type,attrs){
    const node=document.createElementNS('http://www.w3.org/2000/svg',type)
    for(const k in attrs)node.setAttribute(k,attrs[k])
    galaxy.append(node);return node
  }
  function refresh(){
    galaxy.replaceChildren()
    const heading=r.order&&!r.order.gate?0:nextHeading(trip)
    const target=r.order&&!r.order.gate?trip.sector:trip.course||trip.delivery
    const path=[nodes[list.indexOf(trip.sector)]]
    if(heading)for(let i=list.indexOf(trip.sector);list[i]!==target;){
      i=(i+heading+list.length)%list.length;path.push(nodes[i])
    }
    shape('polygon',{points:nodes.join(' '),fill:'none',stroke:'#507896','stroke-dasharray':'3 3'})
    shape('polyline',{points:path.join(' '),fill:'none',stroke:'#ffc576','stroke-width':2})
    for(const [i,[cx,cy]] of nodes.entries()){
      const id=list[i],color=id===trip.sector?'#6dffff':id===target?'#ffcd72':trip.visited.includes(id)?'#9cedba':'#adc6fc'
      shape('circle',{cx,cy,r:8,fill:color,opacity:.2})
      shape('circle',{cx,cy,r:3.8,fill:color})
      for(let j=0;j<1+(trip.seed+i)%3;j++){
        const a=i*13+j*2.9
        shape('circle',{cx:cx+10*Math.cos(a),cy:cy+8*Math.sin(a),r:1.55,fill:color})
      }
      shape('text',{x:cx+10,y:cy+4,fill:color,'font-size':11}).textContent=i+1
      shape('circle',{cx,cy,r:16,fill:'transparent',cursor:'pointer'}).onclick=()=>map.children[i].click()
    }
    shape('text',{x:180,y:86,'text-anchor':'middle',fill:'#f8d498','font-size':13}).textContent=sectors[target||trip.sector]
    shape('text',{x:180,y:104,'text-anchor':'middle',fill:'#b1e2ee','font-size':10}).textContent=heading?(path.length-1)+(path.length===2?' transit · ':' transits · ')+(heading>0?'droite':'gauche'):'Position actuelle'
    for(const b of map.children)b.classList.toggle('active',b.dataset.sector===trip.course)
    const dir=heading
    $('courseNote').textContent=dir?'Cap sur '+sectors[trip.course||trip.delivery]+' · Porte '+(dir<0?'gauche':'droite'):'Choisis un système pour tracer un itinéraire.'
    storeSpace()
  }
  for(const [i,id] of list.entries()){
    const b=document.createElement('button')
    b.dataset.sector=id;b.classList.toggle('here',id===trip.sector)
    const ore=trip.commerce&&['belt','ice','yard'].includes(id)&&!trip.mined.includes(id)
    const traffic=world.route.merchants.some(s=>s.sector===id)
    b.textContent=(i+1)+' · '+sectors[id]+(ore?' ◆':'')+(traffic?' ▸':'')+(trip.visited.includes(id)?' ✓':'')
    b.onclick=()=>{if(r.order){r.order=null;r.hold=0;book.paused=true;$('orderToggle').textContent='Reprendre le contrat'}trip.course=id===trip.sector?null:id;refresh()}
    map.append(b)
  }
  refresh();$('galaxy').showModal()
}
$('score').onclick=openGalaxy
$('score').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();openGalaxy()}}
$('cancelCourse').onclick=()=>{if(world.route.order){world.route.order=null;world.route.hold=0;trip.orders.paused=true}trip.course=null;storeSpace();$('galaxy').close()}
$('leaveView').onclick=()=>$('closeView').close()
$('closeView').onclose=()=>$('closeView').querySelector('iframe')?.remove()
$('returnFlight').onclick=()=>$('galaxy').close()
$('galaxy').onclose=()=>{if(mode==='pause'&&!document.hidden)screen('run')}
