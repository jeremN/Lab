import {populate,develop} from './peuples.js'
const {sin,cos,PI,round,floor,max,min}=Math
const W=96,H=48,N=W*H
const clip=x=>max(0,min(1,x))
const cache=new WeakMap()
function relief(w){
 if(cache.has(w))return cache.get(w)
 const phase=w.origin*.713,heights=new Float32Array(N)
 for(let i=0;i<N;i++){
  const a=2*PI*(i%W)/W,b=PI*((floor(i/W)+.5)/H-.5)
  const x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b)
  heights[i]=.46*sin(4*x+phase+sin(5*z))+.33*cos(5*z-3*y+phase)+.22*sin(8*y+5*x+phase)+.13*cos(13*z-11*x)+.07*sin(29*y+21*x)-.1
 }
 cache.set(w,heights)
 return heights
}
export function planet(w){
 const h=relief(w)
 if(!w.globe||w.globe.vapor?.length!==N||w.globe.rain?.length!==N||!Number.isInteger(w.globe.site)||!(h[w.globe.site]>0)){
  const site=h.findIndex((v,i)=>v>0&&v<.35&&floor(i/W)>11&&floor(i/W)<17)
  w.globe={site:site<0?h.findIndex(v=>v>0):site,vapor:Array(N).fill(55),rain:Array.from(h,(v,i)=>round(43-21*v+14*sin(PI*floor(i/W)/H)*cos((i%W)*8*PI/W+sin(i/W*.54))))}
 }
 populate(w.globe,h)
 return w.globe
}
function temperature(w,i){
 const lat=(floor(i/W)+.5)/H-.5
 return 30-58*Math.abs(sin(lat*PI))**2-16*max(0,relief(w)[i])+12*sin(lat*PI)*sin(w.turn*PI/2)+(w.warming||0)
}
export function circulate(w){
 const h=relief(w),g=planet(w),next=Array(N)
 for(let y=0;y<H;y++){
  const east=Math.abs(y-H/2)>9&&Math.abs(y-H/2)<20
  for(let x=0;x<W;x++){
   const i=y*W+x,up=y*W+(x+(east?-1:1)+W)%W
   const air=.61*g.vapor[up]+.25*g.vapor[i]+.14*g.vapor[x+W*max(0,min(H-1,y+(w.turn%2?1:-1)))]
   const temp=temperature(w,i)
   const supply=h[i]<0?max(3,14+.46*temp):4
   const wet=min(100,air+supply)
   const lift=max(0,h[i]-max(0,h[up]))
   const rain=wet*min(.86,.14+.65*lift+.15*max(0,sin(x*10*PI/W+y*.46-w.turn*.57)*sin(PI*(y+.5)/H))+.18*clip(-temp/15))
   g.rain[i]=min(100,round(rain*3))
   next[i]=round(wet-rain)
  }
 }
 g.vapor=next
 const k=g.site
 return (g.rain[k]-45)*.004+(14-temperature(w,k))*.003
}
export function globalSeason(w){develop(w,relief(w),temperature)}
export function openPlanet(w,save,step){
 const g=planet(w),h=relief(w),dialog=document.querySelector('#planet')
 const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d')
 const field=dialog.querySelector('select'),apply=dialog.querySelector('[data-apply]')
 let chosen=g.site,lon=(chosen%W)*2*PI/W,lat=((floor(chosen/W)+.5)/H-.5)*PI
 const size=canvas.width,r=size/2-5,frame=ctx.createImageData(size,size),ids=new Int16Array(size*size)
 const city=dialog.querySelector('#worldCity'),trade=dialog.querySelector('#worldTrade')
 trade.checked=!!g.exchange
 trade.onchange=()=>{g.exchange=trade.checked;save()}
 function focus(k){
  chosen=k;lon=(k%W)*2*PI/W;lat=((floor(k/W)+.5)/H-.5)*PI
  draw()
 }
 city.onchange=()=>focus(Number(city.value))
 function project(k){
  const a=lonOf(k)-lon,b=((floor(k/W)+.5)/H-.5)*PI
  if(cos(a)*cos(b)*cos(lat)+sin(b)*sin(lat)<0)return null
  return [size/2+r*sin(a)*cos(b),size/2+r*(sin(b)*cos(lat)-cos(b)*cos(a)*sin(lat))]
 }
 function lonOf(k){return (k%W)*2*PI/W}
 const colors=[0x123c61,0x297596,0x5ca7ac,0xe3d39a,0x96b875,0x367758,0x867969,0xeaf6ee]
 function draw(){
  const data=frame.data
  data.fill(0);ids.fill(-1)
  const tint=h.map((v,i)=>{
   const temp=temperature(w,i)
   if(field.selectedIndex===1)return temp<0?0x92d8ff:temp<12?0x62baa1:temp<24?0xf9cd73:0xe3754a
   if(field.selectedIndex===2)return [0xb59061,0xd7d495,0x81bda7,0x3684ae,0x184678][min(4,floor(g.rain[i]/20))]
   return colors[temp< -10?7:v<-.45?0:v<-.15?1:v<0?2:v>.68?6:g.rain[i]<24?3:g.rain[i]<48?4:5]
  })
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const x=(i-size/2)/r,y=(j-size/2)/r,v=1-x*x-y*y
   if(v<=0)continue
   const z=Math.sqrt(v),a=lon+Math.atan2(x,z*cos(lat)-y*sin(lat)),b=Math.asin(max(-1,min(1,y*cos(lat)+z*sin(lat))))
   const u=(round(a*W/(2*PI))%W+W)%W,k=u+W*min(H-1,floor((b/PI+.5)*H))
   const n=j*size+i;ids[n]=k
   // Blend adjacent cells across the date line, keeping the hit map discrete.
   const tx=(a*W/(2*PI)%W+W)%W,ty=max(0,min(H-1,(b/PI+.5)*H-.5))
   const left=floor(tx),north=floor(ty)*W,south=min(north+W,N-W)
   const right=(left+1)%W,fx=tx-left,fy=ty-floor(ty)
   const tl=tint[north+left],tr=tint[north+right],bl=tint[south+left],br=tint[south+right]
   const slope=!field.selectedIndex&&h[k]>0?(h[north+left]-h[south+right])*.28:0
   const light=.56+.54*z-.23*x-.21*y+slope
   for(let c=0;c<3;c++){
    const shift=16-c*8
    const top=((tl>>shift)&255)*(1-fx)+((tr>>shift)&255)*fx
    const bottom=((bl>>shift)&255)*(1-fx)+((br>>shift)&255)*fx
    data[4*n+c]=(top*(1-fy)+bottom*fy)*light+((c+1)*25)*(1-z)**3
   }
   data[4*n+3]=255
  }
  ctx.putImageData(frame,0,0)
  if(field.selectedIndex===3){
   ctx.lineWidth=1.6;ctx.strokeStyle='#ffe2a3'
   for(const [a,b] of g.routes||[]){
    const u=project(a),v=project(b)
    if(u&&v){ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.stroke()}
   }
   for(const c of g.cities){
    const xy=project(c.k)
    if(!xy)continue
    ctx.beginPath();ctx.arc(...xy,3+Math.sqrt(c.pop)*.74,0,PI*2)
    ctx.fillStyle=!c.pop?'#766957':c.grain<c.pop?'#ef7349':'#fff3c7';ctx.fill()
    ctx.strokeStyle='#393022';ctx.stroke()
   }
  }
  for(const k of new Set([g.site,chosen])){
   const a=(k%W)*2*PI/W-lon,b=((floor(k/W)+.5)/H-.5)*PI
   if(cos(a)*cos(b)*cos(lat)+sin(b)*sin(lat)<0)continue
   ctx.beginPath();ctx.arc(size/2+r*sin(a)*cos(b),size/2+r*(sin(b)*cos(lat)-cos(b)*cos(a)*sin(lat)),8,0,PI*2)
   ctx.strokeStyle=k===chosen?'#ffcd55':'white';ctx.lineWidth=4;ctx.stroke()
  }
  dialog.querySelector('p').textContent=(chosen===g.site?'Bassin actif':h[chosen]>0?'Continent':'Océan')+' · '+round(temperature(w,chosen))+' °C · Pluie '+g.rain[chosen]+' mm · '+round(h[chosen]*3200)+' m'
  dialog.querySelector('[data-next]').textContent='Saison suivante · G'+w.turn
  if(city.options.length!==g.cities.length+1){
   city.replaceChildren(new Option('Bassin du Val',g.site),...g.cities.map(c=>new Option(c.name,c.k)))
  }
  const town=g.cities.find(c=>c.k===chosen)
  city.value=town?chosen:chosen===g.site?g.site:''
  const total=g.cities.reduce((n,c)=>n+c.pop,0)+w.towns.reduce((n,c)=>n+c.people,0)
  dialog.querySelector('#worldCensus').textContent=total+' habitants · '+g.migrants+' migrants · '+g.traded+' sacs échangés'
  dialog.querySelector('#production').textContent=town?town.name+' · '+town.pop+' habitants · '+town.harvest+' récoltés · '+town.grain+' en réserve · Technique '+town.skill+'/5':'Val · Solde du fret '+(g.balance||0)+' sacs'
  apply.disabled=chosen===g.site||h[chosen]<=0
 }
 let drag=null,scheduled=false
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:lon,b:lat}
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  lon=drag.a-(e.clientX-drag.x)*4/canvas.clientWidth
  lat=max(-1.5,min(1.5,drag.b-(e.clientY-drag.y)*4/canvas.clientHeight))
  if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw()})}
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  if(!drag)return
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
   const b=canvas.getBoundingClientRect(),k=ids[floor((e.clientX-b.x)*size/b.width)+size*floor((e.clientY-b.y)*size/b.height)]
   if(k>=0){
    chosen=k
    if(field.selectedIndex===3){
     const x=(e.clientX-b.x)*size/b.width,y=(e.clientY-b.y)*size/b.height
     let best=16
     for(const c of g.cities){
      const xy=project(c.k)
      if(!xy)continue
      const d=Math.hypot(x-xy[0],y-xy[1])
      if(d<best){best=d;chosen=c.k}
     }
    }
   }
  }
  drag=null;draw()
 }
 dialog.querySelector('[data-next]').onclick=()=>{step();draw()}
 field.onchange=draw
 apply.onclick=()=>{g.site=chosen;save();dialog.close()}
 field.selectedIndex=3
 city.replaceChildren()
 dialog.showModal();draw()
}
