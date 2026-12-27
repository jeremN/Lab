import {portPanel} from './ports.js?v=310'
import {relayPanel} from './relais.js?v=240'
import {telemetry} from './survol.js?v=240'
import {approach} from './descent.js'
import {manifest} from './manifest.js'
import {consignment} from './supply.js'
import {planning} from './planning.js'
import {commercialMap,commerce,embassies} from './embassies.js'
import {traditions} from './promenades.js'
import {walker} from './walk.js'
import {works as cityWorks,mobility} from './urbanism.js'
import {streetTour} from './streets.js'
import {bindHistory} from './chronicle.js'
import {portTraffic,prosperity,tier} from './links.js'
import {cameraMode,orbitStep} from './camera.js'
import {sitePanel} from './megas.js'
import {retrofit,airReport} from './air.js'
import {winds} from './currents.js'
import {spaceView} from './beyond.js'
import {nature} from './overlays.js'
import {corridors} from './freight.js'
import {lineId,link,names as supplies,works} from './industry.js'
import {council,regimes,cultures,faiths,discoveries,missions,pact} from './commonwealth.js'
import {drainage} from './watershed.js'
import {rivers,frontier,territories,weatherOverlay,powerOverlay} from './overlays.js'
import {labs,peoples,nation,colors,affinity,policy} from './systems.js'
import {traffic,shipment,modes} from './freight.js'
import {monuments,policies,priority} from './regions.js'
import {plan} from './fabric.js'
import {sphere,longitude,latitude,random} from './sphere.js?v=310'
import {observatory,techniques,phenomena} from './science.js'
const {cos,sin,PI,round,floor,max,min,hypot}=Math
const clamp=(v,l,h)=>min(h,max(l,v))
const $=id=>document.getElementById(id)
function locationAt(x,y,s){
 const z=Math.sqrt(1-x*x-y*y)
 if(!Number.isFinite(z))return -1
 const a=s.lon+Math.atan2(x,z*cos(s.lat)-y*sin(s.lat))
 const b=Math.asin(clamp(y*cos(s.lat)+z*sin(s.lat),-1,1))
 return (round(a*48/PI)%96+96)%96+96*min(47,floor((b/PI+.5)*48))
}
// Low-power fallback when no WebGL context is available.
function flat(canvas,h,g,temp){
 const ctx=canvas.getContext('2d')
 let s
 return {software:true,update(){},dispose(){},lower(){},radius:()=>1,
  pick:(x,y)=>locationAt(x*s.w/(2*s.r),-y*s.height/(2*s.r),s),
  draw(state){
   s=state
   const scale=min(1,580/max(s.w,s.height))
   const w=canvas.width=round(s.w*scale),height=canvas.height=round(s.height*scale)
   const frame=ctx.createImageData(w,height)
   const colors=h.map((z,k)=>s.layer===11?(g.currents?.haze[k]>45?0xd34527:g.currents?.haze[k]>12?0xdaa447:0x26636a):s.layer===10&&z<0?(temp(k)<12?0x2a8de1:0xe18755):s.layer===1?(temp(k)<0?0x95d3ff:temp(k)<20?0xeac564:0xd86043):
    s.layer===2?(g.rain[k]<30?0xeebe79:g.rain[k]<60?0x51aaaa:0x2662a3):
    temp(k)<-9?0xe8f4ff:z<-.22?0x145383:z<0?0x35b9bb:z>.65?0x938776:g.rain[k]<28?0xc1aa63:0x418458)
   for(let j=0;j<height;j++)for(let i=0;i<w;i++){
    const x=(i-w/2)/(s.r*scale),y=(j-height/2)/(s.r*scale),k=locationAt(x,y,s)
    if(k<0)continue
    const light=.5+.6*Math.sqrt(max(0,1-x*x-y*y))-.17*x-.2*y
    const n=(j*w+i)*4
    for(let b=0;b<3;b++)frame.data[n+b]=(colors[k]>>(16-8*b)&255)*light
    frame.data[n+3]=255
   }
   ctx.putImageData(frame,0,0)
  }}
}
export function atlas(w,g,h,temp,save,step){
 const dialog=$('planet'),canvas=$('markers'),ctx=canvas.getContext('2d'),city=$('worldCity')
 const o=observatory(g),field=$('layerWorld'),trade=$('worldTrade')
 let migration=[],chosen=g.site,speed=1,timer,raf,last=0,dirty=true,slow=0
 const s={lon:longitude(chosen),lat:latitude(chosen)*.5,zoom:1,bearing:0,pitch:.76,sun:longitude(g.site)-.64,time:0}
 const orbitalEntry=new URLSearchParams(location.search).has('orbite')
 const primary=g.cities.reduce((a,b)=>a.pop>=b.pop?a:b)
 const district=()=>g.cities.find(c=>c.k===chosen)||primary
 let departAt=-Infinity,cycle=false,solarTime=0
 if(orbitalEntry){
  chosen=o.districts?.at(-1)?.base??primary.k
  Object.assign(s,{lon:longitude(chosen),lat:latitude(chosen),zoom:4.55,pitch:1.04})
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let culturesMap,imports=[],routes=[],owners,launchAt=-Infinity,previousTurn=-1
 s.reduced=reduced
 let engine
 dialog.showModal()
 function fly(k,launch){
  release();stop();details(false);field.selectedIndex=3;s.bearing=0;s.pitch=1.04
  focus(k,4.55)
  if(launch&&engine.spatial){
   s.departure=k;s.ascent=0;departAt=performance.now()+(flight?.duration||0)
  }
  dirty=true
 }
 $('portOpen').onclick=()=>{page(1);details(true);panel()}
 $('regionView').onclick=()=>fly(district().k,false)
 let nextHome=0
 $('habitat').onclick=()=>{
  const base=district().k
  const homes=engine.homesByCity?.get(base)||[]
  const designs=[...new Map(homes.map(site=>[site.id,site])).values()].sort((a,b)=>Number(/passage|verriere|ateliers/.test(a.id))-Number(/passage|verriere|ateliers/.test(b.id)))
  const target=designs.length?designs[nextHome%designs.length]:null
  if(target)nextHome++
  release();stop();details(false);field.selectedIndex=3
  s.pitch=target?1.02:.72;s.bearing=target?-.61-target.angle:.21
  focus(base,target?(innerWidth<600?121:144):48,target)
  dirty=true
 }
 let showPad=false
 $('industry').onclick=()=>{
  const base=district().k,site=engine.sites?.get(base)
  const pad=o.districts?.some(d=>d.base===base)
  const launch=pad&&(showPad||!site)
  const target=launch?engine.pads?.get(base)??{lon:longitude(base)+.020/cos(latitude(base)),lat:latitude(base)}:site
  release();stop();details(false);field.selectedIndex=3;s.pitch=.95;s.bearing=-(target?.angle||0)+(launch ? .54 : -.62)
  focus(base,target?(innerWidth<600?113:139):42,target)
  showPad=!launch
  $('industry').textContent=pad&&showPad?'Base 3D':'Usines'
  dirty=true
 }
 $('solarCycle').onclick=()=>{
  cycle=!cycle
  $('solarCycle').setAttribute('aria-pressed',cycle)
  $('solarCycle').textContent=cycle?'Ⅱ Soleil':'☀ Cycle'
  dirty=true
 }
 const planner=planning(w,h,()=>chosen,save,update,focus,stop,page,details)
 let flight=null
 const pin=telemetry(w,g,(k,zoom)=>{
  release()
  field.selectedIndex=0
  s.bearing=0;s.pitch=.76
  details(false);focus(k,zoom)
  if(flight)flight.duration=2900
 })
 const states=council(g)
 spaceView(w,stop)
 bindHistory(w,()=>chosen,stop)
 $('openArchive').addEventListener('click',stop,{signal:(dialog.controlsAbort=new AbortController()).signal})
 function replace(){
  const el=$('earth'),fresh=el.cloneNode()
  el.replaceWith(fresh)
  return fresh
 }
 try{engine=sphere(replace(),h,g,temp,w.origin,()=>dirty=true)}
 catch(error){console.warn('Globe 3D indisponible',error);engine=flat(replace(),h,g,temp)}
 $('flatNotice').hidden=!!engine.spatial
 $('earth').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  if(dialog.open&&e.target===$('earth')){release();exitFilm();$('cinematic').hidden=true;$('mobility').hidden=true;engine.dispose();s.shift=s.tilt=0;engine=flat(replace(),h,g,temp);$('flatNotice').hidden=false;dirty=true}
 },{once:true})
 $('quality').onchange=()=>{dirty=true}
 const exitFilm=cameraMode(dialog,s,canvas,engine.spatial,()=>dirty=true,stop)
 let walking=null,streetCity=null,stepControl=null,entry=null
 const path=$('approach'),slider=$('altitudeTrack')
 function positionAt(t){
  entry.progress=t
  slider.value=Math.round(t*1000)
  const label=t<.18?'Départ':t<.42?'Approche':t<.62?'Quartier':t<.88?'Toits':'Rue'
  $('approachStage').textContent=label
  slider.setAttribute('aria-valuetext',label)
  switchWalk.hidden=t<1
  dirty=true
 }
 slider.oninput=()=>seek(Number(slider.value)/1000)
 function seek(t){
  if(!entry)return
  if(!s.paused)$('rideStatus').click()
  positionAt(clamp(t,0,1))
 }

 const switchWalk=$('switchWalk'),pad=$('walkPad')
 function free(active){
  if(active&&entry&&entry.progress<1)positionAt(1)
  path.hidden=active||!entry
  if(active&&!walking&&s.street)walking=walker(streetCity,random,s.street(entry.time))
  if(!active){walking=null;stepControl=null}
  switchWalk.textContent=walking?'Circuit':'Libre'
  switchWalk.setAttribute('aria-pressed',String(!!walking))
  pad.hidden=!walking
  dirty=true
 }
 switchWalk.onclick=()=>free(!walking)
 for(const button of pad.querySelectorAll('button')){
  button.onpointerdown=e=>{
   e.preventDefault();button.setPointerCapture(e.pointerId)
   stepControl=button.dataset.step;if(walking)move(stepControl,.043);dirty=true
  }
  button.onlostpointercapture=button.onpointercancel=()=>{stepControl=null}
  button.onclick=e=>{if(!e.detail&&walking){move(button.dataset.step,.13);dirty=true}}
 }
 function move(key,dt){
  const distance=dt*.0045
  if(key==='rise'||key==='sink')walking.rise(distance*(key==='rise'?1:-1)*1.6)
  else walking.move(distance*((key==='ahead')-(key==='back')),distance*((key==='right')-(key==='left')))
 }
 function release(){
  entry=null;s.descent=0;free(false);switchWalk.hidden=true;streetCity=null
  s.tracked=null;s.inPort=false;s.street=null;s.ahead=null;dirty=true;s.paused=false;$('rideStatus').hidden=true
 }
 function transportControl(label){
  const status=$('rideStatus')
  s.paused=reduced
  function describe(){
   status.textContent=(s.paused?'▶︎  ':'Ⅱ  ')+label
   status.setAttribute('aria-label',(s.paused?'Reprendre · ':'Pause · ')+label)
  }
  status.hidden=false;describe()
  status.onclick=()=>{s.paused=!s.paused;describe();dirty=true}
  dirty=true
 }
 function tours(c){
  $('mobility').hidden=!engine.spatial
  if(!engine.spatial)return
  const lines=Object.values(g.roads||{}).filter(l=>l.level===3&&l.kind!=='mer')
  const loads=new Map((g.haul||[]).map(load=>[lineId(load.from,load.to),load.n]))
  const score=l=>Number(c!=null&&[l.a,l.b].includes(c.k))*1e5+(loads.has(lineId(l.a,l.b))?1e4:0)+(l.last||0)
  lines.sort((a,b)=>score(b)-score(a))
  const ride=$('ride'),routes=$('railSelect')
  const labels=new Map(g.cities.map(q=>[q.k,q.name]))
  const previous=routes.dataset.city===String(chosen)?routes.value:''
  routes.dataset.city=String(chosen)
  routes.replaceChildren(...lines.map(l=>new Option(labels.get(l.a)+' ↔ '+labels.get(l.b)+(loads.has(lineId(l.a,l.b))?' · Fret':'') ,lineId(l.a,l.b))))
  if(previous&&lines.some(l=>String(lineId(l.a,l.b))===previous))routes.value=previous
  ride.disabled=routes.hidden=!lines.length
  ride.textContent=lines.length?'Suivre un train':'Rail à construire'
  ride.onclick=()=>{
   if(!routes.value)return
   $('cinematic').click()
   s.tracked=Number(routes.value)
   s.zoom=47;s.pitch=.95;s.bearing=.28
   transportControl(routes.selectedOptions[0].textContent)
  }
  const port=c?.port&&c.pop?c:g.cities.find(q=>q.port&&q.pop&&q.skill>=2)||g.cities.find(q=>q.port&&q.pop)
  const destination=c?.pop?c:g.cities.find(q=>q.pop>=42)||g.cities.find(q=>q.pop)
  const street=$('street')
  street.disabled=!destination
  street.textContent=destination?'Rue · '+destination.name:'Aucune rue'
  street.onclick=()=>{
   const tour=streetTour(destination,random,s.time)
   if(!tour)return
   $('cinematic').click()
   flight=null
   streetCity=destination
   const {lon,lat,zoom,pitch,bearing}=s
   entry={start:{lon,lat,zoom,pitch,bearing},time:s.time,progress:0,last:performance.now()}
   s.street=tour;s.inPort=true;path.hidden=false
   positionAt(reduced?1:0)
   transportControl('Rue · '+destination.name)
  }
  $('wharf').disabled=!port
  $('wharf').textContent=port?'Port · '+port.name:'Aucun port'
  $('wharf').onclick=()=>{
   if(!port)return
   $('cinematic').click()
   const {angle,dist}=port.port
   s.lat=latitude(port.k)+dist*PI/48*sin(angle)
   s.lon=longitude(port.k)+dist*PI/48*cos(angle)/cos(latitude(port.k))
   s.zoom=64;s.pitch=.86;s.bearing=-angle+.22
   s.inPort=true;transportControl('Port · '+port.name)
  }
 }
 $('filmAngle').addEventListener('click',()=>{if(s.street)release()},{signal:dialog.controlsAbort.signal})
 $('spin').addEventListener('click',release,{signal:dialog.controlsAbort.signal})
 canvas.addEventListener('pointerdown',()=>{if(!s.street)release()},{signal:dialog.controlsAbort.signal})
 dialog.addEventListener('cancel',release,{signal:dialog.controlsAbort.signal})
 $('leaveFilm').addEventListener('click',release,{signal:dialog.controlsAbort.signal})
 function project(k){
  return coordinates(longitude(k),latitude(k),0)
 }
 function coordinates(lon,b,lift){
  const a=lon-s.lon,z=cos(a)*cos(b)
  const t=s.tilt||0,yaw=engine.spatial?s.bearing:0
  const radial=z*cos(s.lat)+sin(b)*sin(s.lat)
  const east=sin(a)*cos(b),north=z*sin(s.lat)-sin(b)*cos(s.lat)
  const up=north*cos(yaw)-east*sin(yaw)
  if(radial*cos(t)-up*sin(t)<0)return null
  const r=s.r*(engine.radius(lon/(2*PI),b/PI+.5)+lift)
  return [s.w/2+r*(east*cos(yaw)+north*sin(yaw)),s.height/2-r*(up*cos(t)+radial*sin(t))+s.r*(s.shift||0)]
 }
 function paint(overlayOnly=false){
  s.w=canvas.clientWidth;s.height=canvas.clientHeight
  if(!s.w||!s.height)return
  s.layer=s.lighting?0:field.selectedIndex
  const d=min(devicePixelRatio,2)
  if(canvas.width!==round(s.w*d)||canvas.height!==round(s.height*d)){
   canvas.width=round(s.w*d);canvas.height=round(s.height*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,s.w,s.height)
  if(s.tracked!=null&&engine.spatial){
   const target=engine.follow(s.tracked,s.time)
   if(target)Object.assign(s,target)
   else release()
  }
  s.free=!!walking
  if(entry){
   const view=s.street(entry.time)
   Object.assign(s,approach(entry.start,view,entry.progress))
   if(entry.progress===1)Object.assign(s,walking?walking.view():view)
  }
  s.r=min(s.w,s.height)*.427*s.zoom
  pin.view(s.zoom,s.lighting||s.street||s.inPort||planner.active())
  if(!overlayOnly)engine.draw(s)
  if(s.lighting){dirty=false;return}
  if(s.layer===10)winds(ctx,coordinates,s.time,s.zoom,h)
  if(s.layer===12)traffic(ctx,migration,coordinates,s.time,s.zoom)
  if(s.layer===4)rivers(ctx,g,drainage(h).down,coordinates,s)
  if(s.layer===5)territories(ctx,owners,coordinates)
  if(s.layer===13)territories(ctx,culturesMap,coordinates)
  if(s.layer===14)commerce(ctx,imports,coordinates,s.time)
  if(s.layer===6)powerOverlay(ctx,g,coordinates)
  if([0,2,3,4].includes(s.layer))weatherOverlay(ctx,g,coordinates,s)
  if([0,3,7,8].includes(s.layer))nature(ctx,g,coordinates,s)
  if(s.layer===9)corridors(ctx,g,coordinates,s.zoom,h)
  if(s.layer===3||s.layer===9)traffic(ctx,s.layer===3?routes.filter(r=>!r.resource):routes,coordinates,s.time,s.zoom)
  ctx.font='600 12px system-ui';ctx.textAlign='center'
  for(const c of [...g.cities,{k:g.site,name:'Val',pop:1,grain:2}]){
   const xy=project(c.k)
   if(!xy||!c.pop||![3,5,9,13,14].includes(s.layer)&&c.k!==chosen)continue
   const [x,y]=xy,active=c.k===chosen
   const color=s.layer===13&&culturesMap[c.k]>=0?colors[culturesMap[c.k]]:[5,14].includes(s.layer)&&c.name!=='Val'?colors[nation(c)]:c.grain<c.pop?'#ff8b57':c.scanned?'#81eeff':'#ffe6ad'
   if(s.zoom<=4||c.name==='Val'||!engine.spatial){
    ctx.beginPath();ctx.arc(x,y,active?9:2+Math.sqrt(c.pop)*.32,0,PI*2)
    ctx.lineWidth=active?2:1.2;ctx.strokeStyle=active?color:'#142333'
    if(!active){ctx.fillStyle=color;ctx.fill()}
    ctx.stroke()
   }
   if((active||s.zoom>3)&&!(active&&s.zoom>12&&!$('telemetry').hidden)){
    const py=y-max(17,min(s.height*.42,s.r*.041))
    ctx.lineWidth=4;ctx.strokeStyle='#09101cca';ctx.strokeText(c.name,x,py)
    ctx.fillStyle=s.zoom>4?color:'#fff';ctx.fillText(c.name,x,py)
   }
  }
  if(planner.active()){
   const p=project(chosen)
   if(p){
    ctx.save();ctx.translate(...p)
    ctx.lineWidth=2;ctx.strokeStyle=$('buildNow').disabled?'#ffb378':'#6ae2cb'
    ctx.beginPath();ctx.arc(0,0,15,0,2*PI)
    for(let i=0;i<4;i++){ctx.rotate(PI/2);ctx.moveTo(11,0);ctx.lineTo(22,0)}
    ctx.stroke();ctx.restore()
   }
  }
  if(s.zoom<6&&!planner.active()&&[0,3].includes(s.layer))for(const d of o.districts||[]){
   const base=project(d.base)
   if(!base)continue
   ctx.strokeStyle=d.supply?'#86f5da':'#ffb968'
   ctx.beginPath();ctx.arc(...base,13,-PI/2,-PI/2+PI*2*min(1,d.supply/8));ctx.lineWidth=2;ctx.stroke()
  }
  if(s.zoom<6&&!planner.active())for(const r of o.relays||[]){
   const base=project(r.base)
   if(!base)continue
   ctx.save()
   const signal=r.online?(r.mode==='solar'?'#ffcd70':'#80ecff'):'#91ffe4'
   function route(a,b,color){
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b)
    ctx.lineWidth=3;ctx.strokeStyle='#07172bac';ctx.stroke()
    ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke()
   }
   if(!r.online)for(const [k] of r.deliveries){
    const from=project(k)
    if(from&&k!==r.base)route(from,base,'#ffc460')
   }
   ctx.setLineDash([3,3])
   const top=coordinates(longitude(r.base),latitude(r.base),r.online?.26:.04+r.steel*.017)
   if(top)route(base,top,signal)
   ctx.setLineDash([])
   ctx.strokeStyle=signal;ctx.lineWidth=2
   ctx.beginPath();ctx.arc(...base,10,-PI/2,PI*((r.steel+r.oil)/5-.5));ctx.stroke()
   if(chosen===r.base&&top&&s.zoom>3){
    const label=r.online?(r.mode==='solar'?'Relais solaire':'Observation'):'Assemblage · '+(r.steel+r.oil)+'/10'
    ctx.lineWidth=4;ctx.strokeStyle='#081425';ctx.strokeText(label,top[0],top[1]-38)
    ctx.fillStyle=signal;ctx.fillText(label,top[0],top[1]-38)
   }
   ctx.restore()
  }
  const point=s.zoom>4&&g.cities.some(c=>c.k===chosen)?null:project(chosen)
  if(point){ctx.beginPath();ctx.arc(...point,6,0,2*PI);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
  dirty=false
 }
 function frame(now){
  if(!dialog.open)return
  if(flight){
   if(s.lighting)flight=null
   else{
    const f=flight,t=clamp((now-f.start)/f.duration,0,1),e=t*t*(3-2*t)
    s.lon=f.lon+f.dx*e;s.lat=f.lat+f.dy*e
    s.zoom=Math.exp((1-e)*Math.log(f.zoom)+e*Math.log(f.end)-4*e*(1-e)*f.arc)
    if(t===1)flight=null
    dirty=true
   }
  }
  // Stop continuous WebGL work while the map is hidden or covered.
  s.launch=reduced?1:min(1,(now-launchAt)/4500)
  if(departAt!==-Infinity&&now-last>32){
   if(now>departAt&&!document.hidden&&!$('showroom').open){
    s.ascent=reduced?1:min(1,s.ascent+min(340,now-departAt)/6100)
    departAt=now
   }
   dirty=true
   if(s.ascent===1)departAt=-Infinity
   dialog.dataset.ascent=String(Math.round(100*s.ascent))
  }
  const touring=s.tracked!=null||s.inPort
  if(walking&&stepControl&&!document.hidden&&!$('showroom').open){
   move(stepControl,min(.105,(now-last)/1000))
   dirty=true
  }
  const riding=touring&&!s.paused
  if(entry){
   const dt=clamp((now-entry.last)/1000,0,.2)
   entry.last=now
   if(riding&&!document.hidden&&!$('showroom').open){
    if(entry.progress<1)positionAt(min(1,entry.progress+dt/4))
    else if(!walking)entry.time+=dt
   }
  }
  s.progress=s.transit==null?1:clamp((now-s.transit)/790,0,1)
  if(s.transit!=null&&s.progress===1){s.transit=null;dirty=true}
  const animate=touring?riding:cycle||s.rotating||engine.spatial&&(s.zoom<6&&(s.launch<1||s.progress<1)||!reduced&&!engine.software&&(s.layer===0||s.layer===3))
  const moving=!s.lighting&&!reduced&&(s.layer===14&&imports.length||s.layer===10||s.layer===12&&migration.length||s.layer===4&&g.waterways||s.layer===7||g.tectonics?.events.length&&[0,3,8].includes(s.layer)||[3,9].includes(s.layer)&&routes.length>0||g.waterways?.storms.length&&[0,2,3,4].includes(s.layer))
  if(!document.hidden&&!$('showroom').open&&!$('archiveDialog').open&&!$('cityHistory').open&&!$('spaceDialog').open&&(dirty||(animate||moving)&&now-last>(riding&&engine.software?320:s.rotating||riding?32:80))){
   if(pointers.size&&dirty&&last&&now-last>45&&++slow>=6){engine.lower();slow=0}
   if(s.rotating)s.bearing=orbitStep(s.bearing,(now-last)/1000)
   if((!reduced&&!touring)||riding)s.time+=min(.2,(now-last)/1000)
   if(cycle&&!s.lighting){
    const delta=min(.25,(now-last)/1000)*.24
    solarTime+=delta;s.sun+=delta
   }
   last=now;paint(!dirty&&!animate)
  }
  raf=requestAnimationFrame(frame)
 }
 function society(){
  const id=$('stateList').selectedIndex,state=states[id]
  const towns=g.cities.filter(c=>c.pop&&nation(c)===id)
  embassies(g,id,chosen,save,(layer,k)=>{
   field.selectedIndex=layer
   if(k!=null)focus(k,1.35)
   page(5);panel();dirty=true
  })
  $('stateReport').textContent=[regimes[state.regime]+' · '+cultures[state.culture]+' · '+faiths[state.faith],
   towns.length+' cités · '+towns.reduce((n,c)=>n+c.pop,0)+' habitants',
   'Stabilité '+state.stability+' % · '+(state.movement||'Concorde')+' · '+state.revolts+' révolutions'].join('\n')
  for(const [i,b] of [...$('course').querySelectorAll('button')].entries()){
   const value=['auto','peace','science'][i]
   b.setAttribute('aria-pressed',state.priority===value)
   b.onclick=()=>{state.priority=value;save();society()}
  }
  $('discover').textContent=discoveries.map((name,i)=>name+' · '+(state.tech.includes(i)?'acquis':state.progress[i]+' / 80')).join('\n')
  $('treaties').textContent=peoples.map((name,i)=>i===id?'':name+' · '+(g.treaties[pact(i,id)]||'Neutralité')).filter(Boolean).join('\n')
 }
 $('stateList').replaceChildren(...peoples.map(name=>new Option(name)))
 $('stateList').onchange=society
 const transit=$('transitPolicy')
 transit.replaceChildren(...mobility.map((text,i)=>new Option(text,i)))
 const investment=$('investment')
 investment.replaceChildren(...policies.map((text,i)=>new Option(text,i)))
 const costs=['Développement automatique des grands ports.',
  'Jusqu’à 4 machines · 1 acier au-delà de 2. Les engins polluent.',
  '1 acier par saison · pollution −14 et forêt +6, dans la limite de 100.',
  '5 aciers par module · port, niveau 3, 5 quartiers actifs et mer calme requis.',
  '2 aciers par quartier supplémentaire réparé hors catastrophe.']
 function regionReport(c){
  const r=c?.region,t=g.logistics
  const u=c?.urban
  $('townPlan').hidden=!c?.pop||!u
  if(u&&c.pop){
   const job=u.job
   $('neighbourhoods').textContent=[
    (u.express?'Réseau métropolitain · +'+u.express+' places par saison · ':'')+u.size+' îlots · 3 historiques · '+u.retail.length+' commerciaux',
    job?cityWorks[job.kind]+' · îlot '+(job.index+1)+' · '+(job.step+1)+'/4':'Aucun chantier en cours'
   ].join('\n')
   transit.value=String(u.policy)
   transit.onchange=()=>{u.policy=transit.selectedIndex;save();regionReport(c)}
   $('transitHint').textContent=[
    'Bus dès 18 habitants, métro dans les mégapoles.',
    '1 acier par saison dès 12 habitants.',
    u.tracks===4?'Ligne achevée · une alimentation électrique stable est nécessaire.':'Dès 32 habitants · 2 aciers par tronçon · '+(u.tracks||0)+'/4 construits.',
    'Les livraisons restent prioritaires en cas de bouchons.'
   ][u.policy]
   $('commute').textContent=u.mode+' · '+u.riders+' trajets collectifs · '+u.congestion+' % de congestion'
   $('trafficLoad').value=u.congestion
   const stock=c.storehouse
   $('repairFlow').textContent=stock?[
    (stock.crisis?'Crise de maintenance depuis G'+stock.since:stock.workshop?'Atelier de pièces':'Dépôt de pièces')+' · '+stock.parts+' en stock',
    'Production +'+stock.made+' · Consommation −'+stock.consumed,
    'Cumul · '+stock.sent+' expédiées · '+stock.received+' reçues',
    stock.crises?'Crises '+stock.crises+' · Départs '+stock.departures+' · Arrivées '+stock.arrivals:'',
    stock.hubs?stock.hubs+' terminaux ferroviaires financés':'',
    ...(g.haul||[]).map(consignment).filter(l=>[l.seller,l.via,l.buyer].includes(c.k)).slice(0,3).map(l=>{
     const names=[l.seller,l.via,l.buyer].filter(k=>k!=null).map(k=>g.cities.find(q=>q.k===k).name)
     return names.join(' → ')+' · arrivée G'+(w.turn+l.eta)
    })
   ].filter(Boolean).join('\n'):''
  }
  sitePanel($,g,c,()=>{save();engine.update();dirty=true;panel()},engine.spatial?(q,title)=>{
   $('cinematic').click()
   flight=null
   s.lat=latitude(q.k);s.lon=longitude(q.k)
   s.zoom=68;s.pitch=.77;s.bearing=-plan(q,random).axis+.42
   s.inPort=true;transportControl(title+' · '+q.name)
  }:null)
  airReport($,g,c,()=>{
   if(retrofit(c)){save();panel()}
  },(key,layer)=>{
   field.selectedIndex=layer
   focus(key,2.5);dirty=true
   $('airPanel').scrollIntoView({block:'start'})
  },field.selectedIndex)
  investment.disabled=!c?.pop
  investment.value=String(r?.policy||0)
  investment.onchange=()=>{priority(c,investment.selectedIndex);save();regionReport(c)}
  $('cost').textContent=c?.pop?costs[investment.selectedIndex]:'Choisis une cité habitée.'
  $('localReport').textContent=c?.pop?[
   peoples[nation(c)]+' · '+(r?.metro?'Mégapole':c.name)+' · acier '+(c.depot?.steel||0),
   'Quartier ancien · '+traditions[nation(c)],
   c.pop>=24?monuments[nation(c)]:'',
   r?.event?r.event+' G'+r.since+' · '+(r.fire?'feu actif':r.damage?r.damage+' quartiers touchés':r.works?'reconstruction':'rétabli'):'',
   (r?.machines||0)+' machines · '+(r?.sea||0)+' modules marins',
   'Récolte bonus +'+(r?.yield||0)+' · silo '+(r?.silo||0)+'/24',
   'Transformés '+(r?.milled||0)+' · consommés '+(r?.local||0),
   'Aide reçue '+(r?.received||0)+' · envoyée '+(r?.sent||0),
   'Pollution '+(g.currents?.haze[c.k]||0)+' · forêt '+(g.waterways?.cover[c.k]||0)+' %'
  ].filter(Boolean).join('\n'):'Choisis une cité ou visite un site.'
  $('globalReport').textContent=t?[
   'Monde · G'+w.turn+' · '+t.airports+' aéroports actifs',
   (g.haul?.length||0)+' convois de pièces · '+g.cities.filter(c=>c.pop&&c.storehouse?.crisis).length+' crises',
   (t.riders||0)+' trajets collectifs · '+(t.queues||0)+' villes saturées',
   t.rigs+' machines · '+t.offshore+' modules en mer',
   t.flights.length+' vols et '+t.ships.length+' convois · '+t.aid+' sacs livrés',
   'Production bonus +'+t.harvest+' · pertes '+t.losses
  ].join('\n'):'Lance une saison pour démarrer la logistique.'
  $('visits').hidden=!engine.spatial
  for(const [id,title,match] of [
   ['runway','Aéroport',q=>q.region?.air],
   ['offshore','Colonie',q=>q.port&&q.region?.sea],
   ['capital','Monument',q=>q.pop>=24]]){
   const q=c?.pop&&match(c)?c:g.cities.find(p=>p.pop&&match(p))
   const b=$(id)
   b.disabled=!q
   b.title=q?title+' · '+q.name:'Encore indisponible'
   b.onclick=()=>{
    if(!q||!engine.spatial)return
    const {axis,runway,point,blocks}=plan(q,random)
    const [u,v]=point(blocks[0].x,blocks[0].y)
    const x=id==='runway'?runway:id==='offshore'?q.port.dist*PI/48+.012:u
    const y=id==='offshore'?-.009:v
    $('cinematic').click()
    s.lat=latitude(q.k)+x*sin(axis)+y*cos(axis)
    s.lon=longitude(q.k)+(x*cos(axis)-y*sin(axis))/cos(latitude(q.k))
    s.zoom=64;s.pitch=id==='capital'?.56:.9;s.bearing=-axis+(id==='runway'?1.06:.25)
    s.inPort=true;transportControl((id==='capital'?monuments[nation(q)]:title)+' · '+q.name)
   }
  }
 }
 const drawManifest=manifest($,w,focus,save,panel)
 function panel(){
  pin.update(chosen)
  portPanel(g,district().k,w.turn,save,fly)
  relayPanel(g,chosen,k=>{save();dirty=true;focus(k,1.55)},k=>{details(false);s.pitch=1.06;focus(k,5.3)})
  planner.draw()
  const c=g.cities.find(q=>q.k===chosen)
  tours(c)
  drawManifest(c)
  regionReport(c)
  city.value=String(chosen)
  if(city.selectedIndex<0)city.value=''
  $('conditions').textContent=(chosen===g.site?'Bassin du Val':h[chosen]>0?'Terre':'Océan')+' · '+round(temp(chosen))+' °C · '+g.rain[chosen]+' mm · '+round(h[chosen]*3200)+' m'
  $('production').textContent=c?c.pop+' habitants · '+c.harvest+' sacs récoltés · '+c.grain+' en réserve':'Val · Solde du fret '+(g.balance||0)+' sacs'
  dialog.querySelector('[data-apply]').disabled=chosen===g.site||h[chosen]<=0
  const t=c?.trial||c?.last
  const basin=g.waterways
  const p=c?.power
  const owner=owners[chosen]
  $('keyWorld').textContent=['','Bleu · froid    /    Rouge · chaud','Ocre · sec    /    Bleu · humide','', 'Bleu · eau   /   Blanc · neige   /   Orange · crue',owner<0?'Zone libre':peoples[owner], 'Corail · déficit    /    Vert · équilibre','Herbivores · prédateurs en bleu nuit','Orange · contrainte élevée','Ocre · pétrole    /    Vert · électricité','Courants de surface · bleu froid / corail chaud','Indice de pollution · de 0 à 100','Déplacements de la saison · '+(migration.reduce((n,r)=>n+r.n,0)-(g.transits||0))+' personnes · '+(g.transits||0)+' en correspondance',culturesMap[chosen]<0?'Aucune influence':'Influence · '+peoples[culturesMap[chosen]],'Ocre · route et rail / Cyan · mer / Blanc · air'][field.selectedIndex]
  const e=g.life,d=c?.depot
  const lines=Object.values(g.roads||{}).filter(l=>!c||l.a===c.k||l.b===c.k)
  $('regions').textContent=field.selectedIndex===10?(h[chosen]>0?'Influence marine '+((g.currents?.offset[chosen]||0)/10).toFixed(1)+' °C':'Surface '+((g.currents?.heat[chosen]??temp(chosen)*10)/10).toFixed(1)+' °C'):
   field.selectedIndex===11?'Indice local '+(g.currents?.haze[chosen]||0)+' / 100 · Carbone absorbé '+(g.absorbed||0)+' unités':
   field.selectedIndex===12?'Déplacements cumulés '+g.migrants+' · Cités réoccupées '+g.cities.filter(c=>c.restored).length:
   field.selectedIndex===7&&e?'Biodiversité '+e.diversity[chosen]+' % · Herbivores '+e.herds[chosen]+' · Prédateurs '+e.wolves[chosen]+' · Déserts '+e.desert+' %':
   field.selectedIndex===8?(g.tectonics?.events.map(q=>q.kind+' · G'+q.turn+' · '+q.affected+' cités touchées').join('\n')||'Aucune secousse récente'):''
  const wealth=prosperity(c),freight=c?.port?portTraffic(g,c.k):null
  $('materials').textContent=[
   c?.pop?'Prospérité · '+wealth+' / 100 · '+tier(wealth):'',
   freight?'Échanges de la cité portuaire · +'+freight.inbound+' / −'+freight.outbound:'',
   d?d.blocks+' quartiers · '+d.damage+' endommagés · '+d.housing+' places':'',
   d?'Minerai '+d.ore+' · Pétrole '+d.oil+' · Acier '+d.steel:'',
   lines.length?works.slice(1).map((name,i)=>name+' '+lines.filter(l=>l.level===i+1&&l.kind!=='mer').length).join(' · '):'',
   lines.length?'Ponts '+lines.filter(l=>l.level&&l.kind==='pont').length+' · Conduites '+lines.filter(l=>l.pipe).length+' · Conurbations '+lines.filter(l=>l.metro).length:''
  ].filter(Boolean).join('\n')
  $('spaceLog').textContent=(g.space.elevator!=null?'Ascenseur orbital · '+g.cities.find(c=>c.k===g.space.elevator)?.name+' · ':'' )+g.space.bases.length+' bases lunaires · '+g.space.returns+' minerais rapportés'+(g.space.missions.length?'\n'+g.space.missions.map(m=>peoples[m.id]+' · '+missions[m.kind]).join('\n'):'')
  society()
  $('grids').textContent=[
   c?peoples[nation(c)]+' · '+(c.port?'Port · ':'')+(c.dam?'Barrage':'Bassin naturel'):'',
   p?'Énergie '+p.total+' / '+p.demand+' · Import '+p.imported+' · Solde '+p.balance:'',
   p?'Solaire '+p.solar+' · Hydro '+p.hydro+' · Thermique '+p.fuel:'',
   basin?'Débit '+basin.flow[chosen]+' · Retenue '+basin.lake[chosen]+' · Neige '+basin.snow[chosen]:'',
   c?.flood?'Crue · récoltes menacées':c?.storm?'Orage en cours':'',
   c?.policy==='restore'?'Restauration · 2 sacs et 1 acier par saison · '+(c.reclaimed||0)+' campagnes réalisées':'',
   'Réchauffement industriel +'+((g.carbon||0)/1000).toFixed(2)+' °C'
  ].filter(Boolean).join('\n')
  $('strategy').hidden=!c?.pop
  if(c){
   const flags=['auto','water','reserve','clean','restore']
   for(const [i,b] of [...$('strategy').querySelectorAll('button')].entries()){
    b.setAttribute('aria-pressed',policy(g,c)===flags[i])
    b.onclick=()=>{g.directives??={};g.directives[c.k]=flags[i];save();panel()}
   }
  }
  $('allies').textContent=c?peoples.map((name,i)=>{
   const trust=affinity(g,c,{nation:i})
   return i===nation(c)?'':trust>=12?'Alliance · '+name:trust<=-12?'Rivalité · '+name:''
  }).filter(Boolean).join('\n'):'Choisis une cité pour gérer son réseau.'
  const names=new Map(g.cities.map(q=>[q.k,q.name]))
  $('cargo').textContent=routes.filter(r=>!c||[r.a,r.b].includes(c.k)).slice(0,6).map(r=>
   (names.get(r.a)||'Val')+' → '+(names.get(r.b)||'Val')+' · '+r.n+' '+(r.resource==='parts'?'pièces':supplies[r.resource]||'sacs')+' · '+[...new Set(r.points.map(q=>modes[q.mode]))].join(' / ')
  ).join('\n')||'Aucune livraison cette saison'
  $('follow').hidden=o.launched==null||reduced||!engine.spatial
  $('follow').onclick=()=>{launchAt=performance.now();focus(o.launched,2);details(false)}
  timeline()
  $('research').textContent=!c?'Universités des cités':!c.pop?'Cité abandonnée':t?techniques[t.k]+' · '+(c.trial?t.test.length+'/4 saisons':t.success?'validé':'non concluant'):c.pop<16?'Campus à 16 habitants':'Université'
  if(c?.pop>=16)$('research').textContent=(labs[t?.lab??c.lab]||'Campus')+' · '+$('research').textContent
  $('method').textContent=!c?'Choisis une cité pour suivre ses essais. Glisse pour tourner et pince pour zoomer.':t?'Récolte témoin en bleu et essai en or, en sacs.':'Les essais coûtent quatre sacs. Il faut deux saisons favorables et quatre sacs de gain.'
  $('bars').replaceChildren()
  if(t){
   const scale=100/max(1,...t.test,...t.control)
   t.test.forEach((v,i)=>{
    const row=document.createElement('div')
    row.innerHTML='<span>S'+(i+1)+'</span><span><i></i><i></i></span><span></span>'
    row.lastChild.textContent=t.control[i]+' / '+v
    row.querySelector('i').style.width=t.control[i]*scale+'%'
    row.querySelector('i+i').style.width=v*scale+'%'
    $('bars').append(row)
   })
  }
  $('learning').textContent=c?[c.known?.length?'Acquis · '+c.known.map(k=>techniques[k]).join(', '):'',c.source?'Reçu de '+c.source:'',c.trial&&c.last?techniques[c.last.k]+' · '+(c.last.success?'validé':'non concluant'):''].filter(Boolean).join(' · '):'Les convois transmettent les découvertes.'
  $('sat').textContent='Aurore · '+o.passes+' observations. Les cités en bleu anticipent les besoins en eau (+5). Les réserves faibles apparaissent en orange.'
  $('sat').textContent+=' '+(o.fleet?.length||0)+' engins lancés, dont '+(o.fleet?.filter(s=>s.station).length||0)+' stations.'
  const history=o.history
  $('trend').textContent=history.length?'Population des cités · '+history.at(-1)+' hab.':'Avance une saison pour suivre la population.'
  if(history.length>1){
   const low=min(...history),range=max(1,max(...history)-low)
   const points=history.map((n,i)=>[i*230/(history.length-1),46-42*(n-low)/range].join(',')).join(' ')
   $('trend').insertAdjacentHTML('beforeend','<svg viewBox="0 0 230 52" role="img" aria-label="Population sur les '+history.length+' dernières saisons"><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+points+'"/></svg>')
  }
  $('dispatch').replaceChildren(...o.news.map(n=>{const el=document.createElement('div');el.textContent=n;return el}))
  dirty=true
 }
 function timeline(){
  const data=g.archive||[],r=data[Number($('era').value)]
  $('era').disabled=data.length<2
  $('reading').textContent=r?[
   'G'+r.turn+' · '+r.pop+' habitants · '+r.cities+' cités',
   'Récoltes '+r.grain+' · Fret '+r.cargo+' sacs',
   'Production '+r.energy+' · Demande '+r.demand,
   'Crues '+r.flood+' · +'+(r.carbon/1000).toFixed(2)+' °C',
   'Acier '+(r.steel??'—')+' · Routes '+(r.roads??'—')+' · Déserts '+(r.desert??'—')+' %',
   'Techniques acquises '+r.science+' · Lancements '+r.space
  ].join('\n'):'Avance une saison pour commencer la chronique.'
  $('peoples').replaceChildren(...(r?.nations||[]).map((count,i)=>{
   const item=document.createElement('div')
   item.textContent=peoples[i]+' · '+count
   item.style.setProperty('--extent',100*count/max(1,...r.nations)+'%')
   item.style.setProperty('--hue',colors[i])
   return item
  }))
 }
 $('era').oninput=()=>{stop();timeline()}
 function update(){
  if(w.turn!==previousTurn&&o.launched!=null)launchAt=performance.now()
  if(w.turn!==previousTurn&&previousTurn!==-1&&!reduced)s.transit=performance.now()
  previousTurn=w.turn
  owners=frontier(g,h)
  culturesMap=frontier(g,h,true);imports=commercialMap(g,h)
  $('era').max=max(0,(g.archive?.length||0)-1)
  $('era').value=$('era').max
  migration=(g.displacements||[]).map(r=>shipment(r,h))
  routes=[...(g.routes||[]),...(g.freight||[])].map(r=>shipment(r,h,link(g,r[0],r[1])))
  for(const load of g.haul||[]){
   const {from,to,n}=load
   const route=shipment([from,to,n,'parts'],h,link(g,from,to))
   route.load=load
   routes.unshift(route)
  }
  for(const [key,mode] of [['ships','mer'],['flights','air']]){
   for(const row of g.logistics?.[key]||[])routes.push(shipment([...row,'vivres-'+mode],h))
  }
  engine.update()
  if(engine.software)s.time=w.turn*2
  s.sun=longitude(orbitalEntry?primary.k:g.site)-.64+w.turn*PI/6+solarTime
  if(city.options.length!==g.cities.length+2)city.replaceChildren(new Option('Choisir une cité',''),new Option('Val',g.site),...g.cities.map(c=>new Option(c.name,c.k)))
  const total=g.cities.reduce((n,c)=>n+c.pop,0)+w.towns.reduce((n,c)=>n+c.people,0)
  $('worldCensus').textContent=total+' hab. · '+g.migrants+' migrants · '+g.traded+' sacs échangés'
  $('phenomenon').textContent=[phenomena[o.event],...(g.waterways?.storms||[]).map(d=>d.cyclone?'Cyclone':'Orage')].filter(Boolean).join(' · ')||'Climat stable'
  dialog.querySelector('[data-next]').textContent='Saison suivante · G'+w.turn
  panel()
 }
 function details(show){
  $('inspector').hidden=!show;planner.draw();$('info').setAttribute('aria-expanded',show);dirty=true
 }
 function page(i){
  if(i===5){
   const c=g.cities.find(c=>c.k===chosen)
   if(c)$('stateList').selectedIndex=nation(c)
   society()
  }
  $('inspector').dataset.page=i
  $('inspector').scrollTop=0
  for(const [j,id] of ['labTab','orbitTab','valTab','gridTab','timeTab','stateTab','territoryTab','buildTab'].entries()){
   $(id).hidden=i!==j
   $('pages').children[j].setAttribute('aria-pressed',j===i)
  }
  planner.draw()
 }
 function focus(k,zoom=s.zoom,target){
  const lon=target?.lon??longitude(k),lat=target?.lat??latitude(k)
  chosen=k
  const dx=Math.atan2(sin(lon-s.lon),cos(lon-s.lon)),dy=lat-s.lat
  const distance=hypot(dx*cos(s.lat),dy)
  if(reduced||!engine.spatial||s.lighting){
   flight=null;s.lon=lon;s.lat=lat;s.zoom=zoom
  }else{
   const arc=max(0,Math.log(Math.sqrt(s.zoom*zoom)*min(1,distance)))
   flight={start:performance.now(),duration:380+min(560,330*distance)+min(1420,420*Math.abs(Math.log(zoom/s.zoom))),lon:s.lon,lat:s.lat,zoom:s.zoom,end:zoom,arc,dx,dy}
  }
  panel()
 }
 function zoom(f){flight=null;s.zoom=clamp(s.zoom*f,.72,168);dirty=true}
 const pointers=new Map()
 let tap=null,scrubbing=false
 const distance=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  flight=null
  canvas.setPointerCapture(e.pointerId)
  if(!pointers.size)scrubbing=entry&&entry.progress<1
  pointers.set(e.pointerId,e);tap=pointers.size===1?e:null
 }
 canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  const angle=()=>{const [a,b]=pointers.values();return Math.atan2(b.y-a.y,b.x-a.x)}
  const oldAngle=pointers.size===2?angle():0
  const n=pointers.size,before=n===2?distance():0
  pointers.set(e.pointerId,e)
  if(s.street){
   tap=null
   if(scrubbing){
    const shift=n===2?distance()-before:prev.y-e.y
    if(shift)seek(entry.progress+shift/s.height)
    return
   }
   free(true)
   const dx=(e.x-prev.x)/min(s.w,s.height),dy=(e.y-prev.y)/min(s.w,s.height)
   if(n===2&&before>1){
    walking.move(-dy*.009,-dx*.009)
    walking.rise((distance()-before)*.000013)
   }else walking.look(-dx*3.1,dy*2.7)
   dirty=true
   return
  }
  if(n===2&&before>1){
   zoom(distance()/before)
   if(engine.spatial&&s.zoom>3)s.bearing+=angle()-oldAngle
  }
  if(e.shiftKey&&engine.spatial){s.bearing+=(e.x-prev.x)*.009;tap=null;dirty=true;return}
  if(tap&&hypot(tap.x-e.x,tap.y-e.y)>5)tap=null
  if(tap)return
  const dx=(e.x-prev.x)/(n*s.r),dy=(e.y-prev.y)/(n*s.r*cos(s.tilt||0)),yaw=engine.spatial?s.bearing:0
  s.lon-=(dx*cos(yaw)+dy*sin(yaw))/max(.18,cos(s.lat))
  s.lat=clamp(s.lat+dx*sin(yaw)-dy*cos(yaw),-1.56,1.56)
  dirty=true
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointers.delete(e.pointerId))tap=null}
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||!tap||hypot(e.x-tap.x,e.y-tap.y)>6)return
  tap=null
  if(s.lighting)return
  const box=canvas.getBoundingClientRect(),x=e.x-box.x,y=e.y-box.y
  let k=engine.pick(2*x/s.w-1,1-2*y/s.height),best=17
  if([3,5,6,9,13,14].includes(s.layer))for(const c of g.cities){
   const p=project(c.k)
   if(!p||!c.pop)continue
   const d=hypot(x-p[0],y-p[1])
   if(d<best){best=d;k=c.k}
  }
  if(k<0)return
  if(planner.active()){focus(k);return}
  chosen=k
  if(field.selectedIndex>=13)page(5)
  else if(field.selectedIndex>=4)page(3)
  else if(g.cities.some(c=>c.k===k))page(0)
  else page(2)
  if($('inspector').hidden||innerWidth<=850)focus(k)
  details(true);panel()
 }
 canvas.onwheel=e=>{
  e.preventDefault()
  if(entry&&entry.progress<1)return seek(entry.progress-e.deltaY*.0007)
  if(s.street){free(true);walking.rise(-e.deltaY*.000008);dirty=true}
  else zoom(Math.exp(-e.deltaY*.0016))
 }
 canvas.ondblclick=()=>!s.lighting&&focus(chosen,s.zoom>6?1:18)
 canvas.onkeydown=e=>{
  if(s.street){
   const key={ArrowUp:'ahead',ArrowDown:'back',ArrowRight:'right',ArrowLeft:'left','+':'rise','-':'sink'}[e.key]
   if(key){
    e.preventDefault()
    if(entry.progress<1)return seek(entry.progress+(['ahead','right','rise'].includes(key)?.05:-.05))
    free(true);move(key,.077);dirty=true
   }
   return
  }
  if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.5:1/1.5)
  if(e.key.startsWith('Arrow')){
   e.preventDefault()
   flight=null
   if(planner.active()){
    const x=(chosen%96+96+(e.key==='ArrowRight')-(e.key==='ArrowLeft'))%96
    const y=clamp(floor(chosen/96)+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,47)
    focus(y*96+x);return
   }
   s.lon+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*.12/s.zoom
   s.lat=clamp(s.lat+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*.12/s.zoom,-1.56,1.56)
   dirty=true
  }
 }
 function next(){step();update()}
 function stop(){clearInterval(timer);timer=null;$('auto').textContent='▶︎';$('auto').setAttribute('aria-label','Lecture automatique')}
 function play(){timer=setInterval(next,2400/speed);$('auto').textContent='Ⅱ';$('auto').setAttribute('aria-label','Pause')}
 function hide(){if(document.hidden)stop()}
 $('auto').onclick=()=>timer?stop():play()
 $('speed').textContent='×1'
 $('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').textContent='×'+speed;if(timer){stop();play()}}
 dialog.querySelector('[data-next]').onclick=next
 dialog.querySelector('[data-apply]').onclick=()=>{g.site=chosen;save();dialog.close()}
 $('info').onclick=()=>details($('inspector').hidden)
 $('closer').onclick=()=>zoom(1.7)
 $('farther').onclick=()=>zoom(1/1.7)
 $('pitch').onclick=()=>{s.pitch=s.pitch===.76?1.06:s.pitch===1.06?0:.76;s.zoom=max(s.zoom,12);dirty=true}
 $('homeView').onclick=()=>{s.bearing=0;s.pitch=.76;focus(chosen,1)}
 city.onchange=()=>{if(city.value){focus(Number(city.value),$('inspector').dataset.page==='1'?1.55:18);page($('inspector').dataset.page==='1'?1:planner.active()?7:$('inspector').dataset.page==='6'?6:field.selectedIndex>=13?5:field.selectedIndex>=4?3:0)}}
 for(const [i,b] of [...$('pages').children].entries())b.onclick=()=>page(i)
 trade.checked=!!g.exchange
 trade.onchange=()=>{g.exchange=trade.checked;save()}
 field.selectedIndex=3;field.onchange=()=>{
  if(field.selectedIndex>=4){page(field.selectedIndex>=13?5:3);details(true)}
  panel()
 }
 const resize=new ResizeObserver(()=>dirty=true)
 resize.observe(canvas)
 document.addEventListener('visibilitychange',hide)
 dialog.onclose=()=>{
  release();exitFilm();dialog.controlsAbort.abort();stop();cancelAnimationFrame(raf);resize.disconnect();engine.dispose()
  document.removeEventListener('visibilitychange',hide)
 }
 city.replaceChildren();page(orbitalEntry&&innerWidth>850?1:0);details(!orbitalEntry||innerWidth>850)
 update();frame(performance.now())
}
