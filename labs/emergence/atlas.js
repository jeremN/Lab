import {traffic,shipment,modes} from './freight.js'
import {sphere,longitude,latitude} from './sphere.js'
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
   const colors=h.map((z,k)=>s.layer===1?(temp(k)<0?0x95d3ff:temp(k)<20?0xeac564:0xd86043):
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
 let chosen=g.site,speed=1,timer,raf,last=0,dirty=true,slow=0
 const s={lon:longitude(chosen),lat:latitude(chosen)*.5,zoom:1,sun:longitude(g.site)-.64,time:0}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let routes=[]
 let engine
 dialog.showModal()
 function replace(){
  const el=$('earth'),fresh=el.cloneNode()
  el.replaceWith(fresh)
  return fresh
 }
 try{engine=sphere(replace(),h,g,temp,w.origin)}
 catch{engine=flat(replace(),h,g,temp)}
 $('earth').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  if(dialog.open&&e.target===$('earth')){engine.dispose();s.shift=s.tilt=0;engine=flat(replace(),h,g,temp);dirty=true}
 },{once:true})
 function project(k){
  return coordinates(longitude(k),latitude(k),0)
 }
 function coordinates(lon,b,lift){
  const a=lon-s.lon,z=cos(a)*cos(b)
  const lat=s.lat+(s.tilt||0)
  if(z*cos(lat)+sin(b)*sin(lat)<0)return null
  const r=s.r*(engine.radius(lon/(2*PI),b/PI+.5)+lift)
  return [s.w/2+r*sin(a)*cos(b),s.height/2+r*(sin(b)*cos(lat)-z*sin(lat))+s.r*(s.shift||0)]
 }
 function paint(overlayOnly=false){
  s.w=canvas.clientWidth;s.height=canvas.clientHeight
  if(!s.w||!s.height)return
  s.r=min(s.w,s.height)*.427*s.zoom;s.layer=field.selectedIndex
  const d=min(devicePixelRatio,2)
  if(canvas.width!==round(s.w*d)||canvas.height!==round(s.height*d)){
   canvas.width=round(s.w*d);canvas.height=round(s.height*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,s.w,s.height)
  if(!overlayOnly)engine.draw(s)
  if(s.layer===3)traffic(ctx,routes,coordinates,s.time,s.zoom)
  ctx.font='600 12px system-ui';ctx.textAlign='center'
  for(const c of [...g.cities,{k:g.site,name:'Val',pop:1,grain:2}]){
   const xy=project(c.k)
   if(!xy||!c.pop||s.layer!==3&&c.k!==chosen)continue
   const [x,y]=xy,active=c.k===chosen
   const color=c.grain<c.pop?'#ff8b57':c.scanned?'#81eeff':'#ffe6ad'
   if(s.zoom<=4||c.name==='Val'||!engine.spatial){
    ctx.beginPath();ctx.arc(x,y,active?9:2+Math.sqrt(c.pop)*.32,0,PI*2)
    ctx.lineWidth=active?2:1.2;ctx.strokeStyle=active?color:'#142333'
    if(!active){ctx.fillStyle=color;ctx.fill()}
    ctx.stroke()
   }
   if(active||s.zoom>3){
    const py=y-max(17,min(s.height*.42,s.r*.041))
    ctx.lineWidth=4;ctx.strokeStyle='#09101cca';ctx.strokeText(c.name,x,py)
    ctx.fillStyle=s.zoom>4?color:'#fff';ctx.fillText(c.name,x,py)
   }
  }
  const point=s.zoom>4&&g.cities.some(c=>c.k===chosen)?null:project(chosen)
  if(point){ctx.beginPath();ctx.arc(...point,6,0,2*PI);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
  dirty=false
 }
 function frame(now){
  if(!dialog.open)return
  // Only the orbital cloud layer needs continuous refresh.
  const animate=!reduced&&!engine.software&&s.zoom<6&&(s.layer===0||s.layer===3)
  const moving=!reduced&&s.layer===3&&routes.length>0
  if(!document.hidden&&(dirty||(animate||moving)&&now-last>80)){
   if(pointers.size&&dirty&&last&&now-last>45&&++slow>=6){engine.lower();slow=0}
   if(!reduced)s.time+=min(.2,(now-last)/1000)
   last=now;paint(!dirty&&!animate)
  }
  raf=requestAnimationFrame(frame)
 }
 function panel(){
  const c=g.cities.find(q=>q.k===chosen)
  city.value=String(chosen)
  if(city.selectedIndex<0)city.value=''
  $('conditions').textContent=(chosen===g.site?'Bassin du Val':h[chosen]>0?'Terre':'Océan')+' · '+round(temp(chosen))+' °C · '+g.rain[chosen]+' mm · '+round(h[chosen]*3200)+' m'
  $('production').textContent=c?c.pop+' habitants · '+c.harvest+' sacs récoltés · '+c.grain+' en réserve':'Val · Solde du fret '+(g.balance||0)+' sacs'
  dialog.querySelector('[data-apply]').disabled=chosen===g.site||h[chosen]<=0
  const t=c?.trial||c?.last
  $('research').textContent=!c?'Universités des cités':!c.pop?'Cité abandonnée':t?techniques[t.k]+' · '+(c.trial?t.test.length+'/4 saisons':t.success?'validé':'non concluant'):c.pop<16?'Campus à 16 habitants':'Université'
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
 function update(){
  routes=(g.routes||[]).map(r=>shipment(r,h))
  engine.update()
  if(engine.software)s.time=w.turn*2
  s.sun=longitude(g.site)-.64+w.turn*PI/6
  if(city.options.length!==g.cities.length+2)city.replaceChildren(new Option('Choisir une cité',''),new Option('Val',g.site),...g.cities.map(c=>new Option(c.name,c.k)))
  const total=g.cities.reduce((n,c)=>n+c.pop,0)+w.towns.reduce((n,c)=>n+c.people,0)
  $('worldCensus').textContent=total+' hab. · '+g.migrants+' migrants · '+g.traded+' sacs échangés'
  $('phenomenon').textContent=phenomena[o.event]||'Climat stable'
  dialog.querySelector('[data-next]').textContent='Saison suivante · G'+w.turn
  panel()
 }
 function details(show){
  $('inspector').hidden=!show;$('info').setAttribute('aria-expanded',show);dirty=true
 }
 function page(i){
  for(const [j,id] of ['labTab','orbitTab','valTab'].entries()){
   $(id).hidden=i!==j
   $('pages').children[j].setAttribute('aria-pressed',j===i)
  }
 }
 function focus(k,zoom=s.zoom){
  chosen=k;s.lon=longitude(k);s.lat=latitude(k);s.zoom=zoom;panel()
 }
 function zoom(f){s.zoom=clamp(s.zoom*f,.72,36);dirty=true}
 const pointers=new Map()
 let tap=null
 const distance=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e);tap=pointers.size===1?e:null
 }
 canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  const n=pointers.size,before=n===2?distance():0
  pointers.set(e.pointerId,e)
  if(n===2&&before>1)zoom(distance()/before)
  if(tap&&hypot(tap.x-e.x,tap.y-e.y)>5)tap=null
  if(tap)return
  s.lon-=(e.x-prev.x)/(n*s.r*max(.18,cos(s.lat)))
  s.lat=clamp(s.lat-(e.y-prev.y)/(n*s.r),-1.56,1.56)
  dirty=true
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointers.delete(e.pointerId))tap=null}
 canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||!tap||hypot(e.x-tap.x,e.y-tap.y)>6)return
  tap=null
  const box=canvas.getBoundingClientRect(),x=e.x-box.x,y=e.y-box.y
  let k=engine.pick(2*x/s.w-1,1-2*y/s.height),best=17
  if(s.layer===3)for(const c of g.cities){
   const p=project(c.k)
   if(!p||!c.pop)continue
   const d=hypot(x-p[0],y-p[1])
   if(d<best){best=d;k=c.k}
  }
  if(k<0)return
  chosen=k
  if(g.cities.some(c=>c.k===k))page(0)
  else page(2)
  if($('inspector').hidden||innerWidth<=850)focus(k)
  details(true);panel()
 }
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016))}
 canvas.ondblclick=()=>focus(chosen,s.zoom>6?1:18)
 canvas.onkeydown=e=>{
  if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.5:1/1.5)
  if(e.key.startsWith('Arrow')){
   e.preventDefault()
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
 $('homeView').onclick=()=>focus(chosen,1)
 city.onchange=()=>{if(city.value){focus(Number(city.value),18);page(0)}}
 for(const [i,b] of [...$('pages').children].entries())b.onclick=()=>page(i)
 trade.checked=!!g.exchange
 trade.onchange=()=>{g.exchange=trade.checked;save()}
 field.selectedIndex=3;field.onchange=()=>dirty=true
 const resize=new ResizeObserver(()=>dirty=true)
 resize.observe(canvas)
 document.addEventListener('visibilitychange',hide)
 dialog.onclose=()=>{
  stop();cancelAnimationFrame(raf);resize.disconnect();engine.dispose()
  document.removeEventListener('visibilitychange',hide)
 }
 city.replaceChildren();page(0);details(!location.search.includes('orbite')||innerWidth>850)
 update();frame(performance.now())
}
