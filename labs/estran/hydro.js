'use strict'
if(typeof module!=='undefined'&&module.exports)require('../shared/swell-core.js')
// Each cell stores a depth, never an absolute water level. Only the perimeter
// exchanges water with the ocean. Fluxes live on faces, not on diagonal edges.
class Shore {
 static get swell(){return globalThis.LabSwell}
 static get fields(){return ['bed','depth','moisture','compaction','east','south','ridges']}
 seed(){
  const {n,margin,blocked,sources,pipes,mud}=this
  const state={roots:this.roots,pulse:this.pulse&&{...this.pulse},live:this.live,eastOnly:this.eastOnly,n,margin,blocked,sources,pipes,mud,...this.settings()}
  for(const name of Shore.fields)state[name]=this[name]
  return state
 }
 advance(steps,rain,drying,precise=false,offset=0){
  let changed=false
  for(let i=1;i<=steps;i++){
   this.step(precise)
   if((i+offset)%6===0&&this.shore(rain,drying))changed=true
  }
  return changed
 }
 constructor(n,bed){
  this.pulse=null
  this.waveBase=null
  this.live=false
  this.n=n
  this.blocked=new Uint8Array(n*n)
  this.bed=bed
  const grid=()=>new Float32Array(n*n)
  this.sources=[];this.storm=0;this.pipes=[];this.ridges=grid();this.mud=grid();this.compaction=grid();this.depth=grid();this.moisture=grid()
  this.east=grid();this.south=grid();this.scale=grid()
  this.direction='all';this.drag=.94;this.waves=0;this.waveTime=0;this.bucket=0;this.fragile=false
  this.phase=0;this.mode='auto';this.erosion=true;this.loose=false
  this.setBounds(0)
 }
 setBounds(margin,eastOnly=false){
  this.eastOnly=eastOnly
  const n=this.n,last=n-1-margin
  this.margin=margin
  this.spill=null
  this.rim=[]
  if(eastOnly){
   for(let y=margin;y<=last;y++)this.rim.push(y*n+n-1)
   this.clearWalls();return
  }
  for(let x=0;x<n;x++)this.rim.push(margin*n+x,last*n+x)
  for(let y=margin+1;y<last;y++)this.rim.push(y*n,y*n+n-1)
  this.clearWalls()
 }
 clearWalls(){
  const start=this.n*this.margin
  this.blocked.fill(0)
  if(start){
   this.blocked.fill(1,0,start)
   this.blocked.fill(1,this.blocked.length-start)
  }
 }
 get level(){return (this.mode==="spring"?.54:this.live?.46:.28)*Math.sin(this.phase)}
 // Rebuild the footprint from saved wall transforms, including rotated and
 // overlapping sections. The cell mask stays independent of the erodible bed.
 // Intervals are in the wall's local coordinates, shared by the masons
 // and the cell mask. Only paths crossing both faces open a passage.
 static passages(w,roads,towers){
  const half=(w.len||1.8)/2,c=Math.cos(w.angle),s=Math.sin(w.angle)
  const edge=.235*(w.thick||1),holes=[]
  for(const r of roads){
   const dx=(r.x-w.x)/w.size,dz=(r.z-w.z)/w.size
   const x=dx*c-dz*s,z=dx*s+dz*c
   const angle=r.angle-w.angle,slope=Math.sin(angle)
   if(Math.abs(slope)<.45||Math.abs(z)+edge>Math.abs(slope)*r.len*r.size/(2*w.size))continue
   const at=x+z*Math.cos(angle)/slope
   const width=Math.min(.91,.48*r.size/w.size/Math.abs(slope))
   if(Math.abs(at)+width+.13>half)continue
   if(towers.some(t=>Math.hypot(w.x+at*c*w.size-t.x,w.z-at*s*w.size-t.z)<.7*t.size+width*w.size))continue
   holes.push([at-width,at+width])
  }
  const spans=[]
  for(const h of holes.sort((a,b)=>a[0]-b[0])){
   const last=spans.at(-1)
   if(last&&h[0]<last[1]+.2)last[1]=Math.max(last[1],h[1])
   else spans.push(h)
  }
  return spans
 }
 setWalls(items,spacing){
  this.passages=new Map()
  const roads=items.filter(o=>o.kind==='road'||o.kind==='paving')
  const towers=items.filter(o=>o.kind==='tower')
  const {blocked,n,depth,east,south}=this
  const mid=(n-1)/2
  this.spill=null
  this.clearWalls()
  this.pipes=[];this.sources=[]
  const cell=(x,z)=>{
   const col=Math.round(mid+x/spacing),row=Math.round(mid+z/spacing)
   return col<0||col>=n||row<this.margin||row>=n-this.margin?-1:row*n+col
  }
  for(const wall of items){
   const rate=wall.rate??.035
   if(wall.kind==='spring'){
    const i=cell(wall.x,wall.z)
    if(i>=0&&!wall.off)this.sources.push({i,rate})
    continue
   }
   if(!['wall','lock','weir','canal','pump'].includes(wall.kind))continue
   const c=Math.cos(wall.angle),s=Math.sin(wall.angle)
   const half=(wall.len||1.8)*wall.size/2,thickness=.235*wall.size*(wall.thick||1)
   if(wall.kind==='canal'||wall.kind==='pump'){
    const a=cell(wall.x-half*c,wall.z+half*s),b=cell(wall.x+half*c,wall.z-half*s)
    if(a>=0&&b>=0&&a!==b&&!wall.off)this.pipes.push({a,b,kind:wall.kind,rate})
    continue
   }
   if(wall.kind==='lock'&&wall.open)continue
   if(wall.kind==='weir'){
    // Pair samples across the crest. Each unique pair exchanges only its excess.
    const pairs=new Set(),cross=thickness+spacing
    for(let d=-half+spacing*.5;d<half;d+=spacing){
     const x=wall.x+d*c,z=wall.z-d*s
     const a=cell(x-s*cross,z-c*cross),b=cell(x+s*cross,z+c*cross)
     const key=a*n*n+b
     if(a<0||b<0||pairs.has(key))continue
     pairs.add(key)
     this.pipes.push({a,b,kind:'weir',sill:wall.sill??.12,rate:.035})
    }
   }
   const holes=wall.kind==='wall'?Shore.passages(wall,roads,towers):[]
   if(holes.length)this.passages.set(wall,holes)
   const r=Math.hypot(half,thickness)+spacing
   const lo=v=>Math.max(0,Math.floor(mid+(v-r)/spacing))
   const hi=v=>Math.min(n-1,Math.ceil(mid+(v+r)/spacing))
   for(let z=lo(wall.z);z<=hi(wall.z);z++)for(let x=lo(wall.x);x<=hi(wall.x);x++){
    const dx=(x-mid)*spacing-wall.x,dz=(z-mid)*spacing-wall.z
    if(Math.abs(dx*c-dz*s)>half+1e-6||Math.abs(dx*s+dz*c)>thickness+1e-6)continue
    if(holes.length&&holes.some(([a,b])=>dx*c-dz*s>a*wall.size&&dx*c-dz*s<b*wall.size))continue
    const i=z*n+x
    blocked[i]=1
    depth[i]=east[i]=south[i]=0
    if(x)east[i-1]=0
    if(z)south[i-n]=0
   }
  }
 }
 // Four-connected flood. Visit marks a cell on admission, so each cell
 // can enter the reusable queue only once. Never cross closed walls.
 fromSea(visit){
  const {n,blocked}=this
  const queue=this.floodQueue??=new Uint32Array(n*n)
  let end=0
  function enter(i){if(!blocked[i]&&visit(i))queue[end++]=i}
  for(const i of this.rim)enter(i)
  for(let j=0;j<end;j++){
   const i=queue[j]
   if(i%n)enter(i-1)
   if(i%n<n-1)enter(i+1)
   if(i>=n)enter(i-n)
   if(i<blocked.length-n)enter(i+n)
  }
 }
 oceanMask(mask){
  mask.fill(0)
  const {depth}=this
  this.fromSea(i=>{
   if(mask[i]||depth[i]<=.002)return false
   mask[i]=1
   return true
  })
 }
 // For old saves and new beaches, flood only the connected sea at startup.
 reset(state={}){
  const {bed,depth,moisture,blocked}=this
  this.phase=state.phase??0
  this.mode=state.mode??'auto'
  this.erosion=state.erosion??true
  this.loose=state.loose===true
  this.fragile=state.fragile===true
  this.incidence=[-35,-18,18,35].includes(state.incidence)?state.incidence:0
  this.waves=state.waves??0
  this.direction=this.eastOnly?'east':state.direction??'all'
  this.drag=state.drag??.94
  this.pulse=null
  this.waveBase=null
  this.waveTime=state.waveTime??0
  this.bucket=state.bucket??0
  if(state.mud?.length===depth.length)this.mud.set(state.mud)
  else this.mud.fill(0)
  if(state.ridges?.length===depth.length)this.ridges.set(state.ridges)
  else this.ridges.fill(0)
  if(state.compaction?.length===depth.length)this.compaction.set(state.compaction)
  else this.compaction.fill(0)
  this.east.fill(0);this.south.fill(0)
  if(state.depth?.length===depth.length)depth.set(state.depth)
  else{
   depth.fill(0)
   const sea=this.level
   this.fromSea(i=>{
    if(depth[i]!==0||bed[i]>=sea)return false
    depth[i]=sea-bed[i]
    return true
   })
  }
  for(let i=0;i<depth.length;i++)if(blocked[i])depth[i]=0
  if(state.moisture?.length===depth.length)moisture.set(state.moisture)
  else for(let i=0;i<depth.length;i++)moisture[i]=depth[i]>.001?1:0
 }
 // Filling a wet cell replaces water with sand. Removing sand adds no water.
 sculpt(i,h){
  if(h>this.bed[i])this.depth[i]=Math.max(0,this.depth[i]-(h-this.bed[i]))
  this.spill=null
  this.ridges[i]=0
  this.compaction[i]=0
  this.bed[i]=h
 }
 // Sample only the connected patch under the bucket, never through a wall.
 transfer(center){
  const {n,blocked,depth}=this
  const pouring=this.bucket>0
  if(blocked[center]||(!pouring&&depth[center]<.002))return false
  const patch=new Set([center])
  for(const i of patch){
   for(const j of [i-1,i+1,i-n,i+n]){
    if(j<0||j>=depth.length||blocked[j]||(!pouring&&depth[j]<.002))continue
    if(Math.hypot(j%n-center%n,Math.floor(j/n)-Math.floor(center/n))<=4)patch.add(j)
   }
  }
  if(pouring){
   const amount=this.bucket/patch.size
   for(const i of patch){
    depth[i]+=amount;this.moisture[i]=1
   }
   this.bucket=0
  }else{
   let total=0
   for(const i of patch)total+=depth[i]
   this.bucket=Math.min(total,10)
   for(const i of patch)depth[i]*=1-this.bucket/total
  }
  return true
 }
 mix(i,material,fraction){
  if(material==='local')return
  const amount=Math.min(1,fraction)
  this.mud[i]+=((material==='mud'?1:0)-this.mud[i])*amount
  this.moisture[i]+=((material==='dry'?0:material==='wet'?.78:1)-this.moisture[i])*amount
 }
 tamp(i,weight){
  const wet=this.moisture[i]
  if(wet<.12||this.depth[i]>.025||this.blocked[i])return false
  this.compaction[i]=Math.min(1,this.compaction[i]+weight*wet*1.6)
  return true
 }
 settings(){
  const {phase,mode,erosion,loose,fragile,waves,waveTime,bucket}=this
  return {...(this.incidence?{incidence:this.incidence}:{}),phase,mode,erosion,loose,fragile,waves,waveTime,bucket,direction:this.direction,drag:this.drag}
 }
 snapshot(){
  return {...this.settings(),ridges:this.ridges.slice(),mud:this.mud.slice(),compaction:this.compaction.slice(),depth:this.depth.slice(),moisture:this.moisture.slice()}
 }
 // One pulse of finite duration, independent of the continuous swell.
 launchWave(size,destructive=true){
  if(!Number.isInteger(size)||size<1||size>5)return false
  this.waveBase=destructive&&size>=3?this.depth.slice():null
  this.pulse={size,side:this.direction,tick:0}
  return true
 }
 // Compare against the water already present when the player launched the
 // wave. A deep pool at rest must not damage the structures around it.
 waveHit(o,spacing){
  if(!this.pulse||!this.waveBase||this.pulse.size<3)return 0
  const {n,margin,depth,bed,blocked,east,south,compaction,waveBase}=this
  const mid=(n-1)/2,c=Math.cos(o.angle),s=Math.sin(o.angle)
  const length=o.len||(o.kind==='wall'||o.kind==='lock'||o.kind==='weir'?1.8:0)
  const level=this.level
  let peak=0
  const sample=(x,z)=>{
   const col=Math.round(mid+x/spacing),row=Math.round(mid+z/spacing)
   if(col<0||col>=n||row<margin||row>=n-margin)return
   const i=row*n+col
   if(blocked[i]||depth[i]<.04)return
   const head=Math.min(depth[i]-waveBase[i],bed[i]+depth[i]-level)-(o.lift||0)
   if(head<=.045)return
   const flow=Math.abs(east[i])+Math.abs(south[i])
   peak=Math.max(peak,(head-.045+Math.min(head,flow*2))*(1-.65*compaction[i]))
  }
  if(length){
   // The centre of a closed wall is dry. Probe along both wet faces,
   // including the ends of long and rotated segments.
   const width=.235*o.size*(o.thick||1)+spacing
   const count=Math.ceil(length*o.size/(2*spacing))
   for(let j=0;j<=count;j++){
    const d=(j/count-.5)*length*o.size
    const x=o.x+d*c,z=o.z-d*s
    sample(x+s*width,z+c*width)
    sample(x-s*width,z-c*width)
    if(o.kind!=='wall')sample(x,z)
   }
  }else{
   sample(o.x,o.z)
   const r=(o.kind==='tower'||o.kind==='gate' ? .63 : .26)*o.size
   for(let j=0;j<12;j++)sample(o.x+r*Math.cos(j*Math.PI/6),o.z+r*Math.sin(j*Math.PI/6))
  }
  const strength=[0,0,0,1.3,4,10][this.pulse.size]
  return strength*peak/(Math.sqrt(o.size)*(o.thick||1)*(o.face==='braced'?1.25:1))
 }
 static wavePeak(size){return [0,.14,.31,.57,.91,1.35][size]}
 static waveDuration(size){return 48+size*15}
 // Fixed 1/60 s substep. Cap each donor's total flux before applying it so a
 // shallow puddle cannot send the same water to four neighbours at once.
 step(precise=false){
  const {n,bed,depth}=this
  if(this.mode==='auto'||this.mode==='spring')this.phase=(this.phase+Math.PI/2700)%(2*Math.PI)
  else if(this.mode==='high'||this.mode==='low'){
   const target=this.mode==='high'?Math.PI/2:-Math.PI/2
   this.phase=Math.asin(Math.sin(this.phase))
   this.phase+=Math.max(-.004,Math.min(.004,target-this.phase))
  }
  // An oscillating boundary drives waves through the same flux solver as tides.
  this.waveTime=(this.waveTime+1/60)%24
  let crest=this.waves||this.storm?Shore.swell.boundary(this.waveTime,this.waves,this.storm):0
  if(this.live){
   const t=this.waveTime
   crest+=.17*Math.sin(t*Math.PI*.75)+.085*Math.sin(t*Math.PI*1.5)
   crest+=.62*Math.exp(-((t-2)**2)/.26)
  }
  let surge=0
  if(this.pulse){
   const {size}=this.pulse
   const age=++this.pulse.tick
   const duration=Shore.waveDuration(size)
   if(age<=duration){
    const t=age/duration
    surge=Shore.wavePeak(size)*Math.sin(Math.PI*t)**2
   }else if(age>=duration+300)this.pulse=null
  }
  const level=this.level,first=this.margin*n,end=depth.length-first
  for(const i of this.rim){
   const wave=this.incidence&&this.oblique?this.oblique(i,first,end,crest):(this.onSide(i,this.direction,first,end)?crest:0)+
     (surge&&this.onSide(i,this.pulse.side,first,end)?surge:0)
   depth[i]=this.blocked[i]?0:Math.max(0,level+wave-bed[i])
  }
  // A conduit carries water between its two ends, down the surface gradient.
  for(const {i,rate} of this.sources){
   if(!this.blocked[i]&&depth[i]<.85)depth[i]+=Math.min(.85-depth[i],rate)
  }
  for(const link of this.pipes){
   const {a,b,kind,rate}=link
   link.flow=0
   if(this.blocked[a]||this.blocked[b])continue
   const sill=link.sill??-Infinity
   const left=bed[a]+depth[a],right=bed[b]+depth[b]
   let q
   if(kind==='pump')q=Math.max(0,Math.min(depth[a],rate,2-depth[b]))
   else{
    const diff=Math.max(left,sill)-Math.max(right,sill)
    q=Math.max(-depth[b],-rate,Math.min(depth[a],rate,diff*.12))
   }
   link.flow=q
   depth[a]-=q;depth[b]+=q
  }
  // Fluxes retain units per 60 Hz tick across profile changes. Two half
  // steps reproduce the drag and pressure response for a constant slope.
  if(precise){
   this.integrate(.5)
   this.integrate(.5)
  }else this.integrate(1)
 }
 onSide(i,side,first,end){
  const n=this.n
  return side==='all'||(side==='north'&&i<first+n)||(side==='south'&&i>=end-n)||
   (side==='west'&&i%n===0)||(side==='east'&&i%n===n-1)
 }
 integrate(dt,box){
  const {n,bed,depth,east,south,scale}=this
  // Inclusive cell bounds. Leave the flux on each exterior face intact
  // for the next global step, but never debit it from a local donor.
  const x0=box?.x0??0,x1=box?.x1??n-1,z0=box?.z0??this.margin,z1=box?.z1??n-this.margin-1
  const drag=dt===1?this.drag:Math.sqrt(this.drag)
  const push=dt===1 ? .17:.17/(1+drag)
  for(let y=z0;y<=z1;y++)for(let x=x0;x<=x1;x++){
   const i=y*n+x
   // The dry stencil cannot donate water. Clear any residual momentum.
   if(!depth[i]&&!depth[i+1]&&!depth[i-1]&&!depth[i+n]&&!depth[i-n]){
    if(x<x1)east[i]=0
    if(y<z1)south[i]=0
    scale[i]=1;continue
   }
   const h=bed[i]+depth[i]
   if(x<x1)east[i]=this.flux(i,i+1,h,east[i],drag,push)
   if(y<z1)south[i]=this.flux(i,i+n,h,south[i],drag,push)
   const demand=(x<x1?Math.max(0,east[i]):0)+(y<z1?Math.max(0,south[i]):0)
      +(x>x0?Math.max(0,-east[i-1]):0)+(y>z0?Math.max(0,-south[i-n]):0)
   scale[i]=demand*dt>depth[i]?depth[i]/(demand*dt):1
  }
  for(let y=z0;y<=z1;y++)for(let x=x0;x<=x1;x++){
   const i=y*n+x
   if(x<x1&&east[i]){
    const f=dt*(east[i]*=scale[east[i]>0?i:i+1])
    depth[i]-=f;depth[i+1]+=f
   }
   if(y<z1&&south[i]){
    const f=dt*(south[i]*=scale[south[i]>0?i:i+n])
    depth[i]-=f;depth[i+n]+=f
   }
   if(depth[i]<0)depth[i]=0
  }
 }
 flux(i,j,h,old,drag=this.drag,push=.17){
  const {depth,bed}=this
  if(this.blocked[i]||this.blocked[j]||(!depth[i]&&!depth[j]))return 0
  const other=bed[j]+depth[j]
  // Use only the column above the higher sill. Deep water carries
  // momentum farther. Bound the wave speed for the explicit grid.
  const column=Math.max(0,(h+other)*.5-Math.max(bed[i],bed[j]))
  const deep=Math.min(1,Math.max(0,(column-.32)*2))
  const retention=drag+(1-drag)*.79*deep
  let q=retention*old+push*(1+.9*deep)*(h-other)
  if(this.live&&column>.015&&column<.5){
   // Slow the pressure front in shallows. Every face still exchanges
   // equal mass between its two cells and respects the dry sill below.
   q*=1-.09*Shore.swell.shoal(column)
  }
  if(this.infiltrate&&column>.015){
   const side=j===i+1?this.n:1
   // Spread pressure into the lee of wall ends only through open faces.
   for(const k of [-side,side]){
    if(this.blocked[i+k]&&!this.blocked[j+k]&&depth[j+k]>.005)q+=.016*(h-bed[j+k]-depth[j+k])
    if(this.blocked[j+k]&&!this.blocked[i+k]&&depth[i+k]>.005)q+=.016*(bed[i+k]+depth[i+k]-other)
   }
  }
  // Momentum cannot push a film of water over a higher dry sill.
  if(q>0)return depth[i]>0&&h>bed[j]?q:0
  return depth[j]>0&&other>bed[i]?q:0
 }
 // Priority flood from the ocean. Each point inherits the lowest sill
 // along any route to the boundary. Walls are absent from this graph.
 drainage(){
  const {bed,n,blocked}=this
  const spill=new Float32Array(bed.length).fill(Infinity)
  const heap=[]
  function visit(i,level){
   if(blocked[i]||spill[i]!==Infinity)return
   spill[i]=Math.max(level,bed[i])
   let k=heap.length
   while(k){
    const parent=(k-1)>>1
    if(spill[heap[parent]]<=spill[i])break
    heap[k]=heap[parent];k=parent
   }
   heap[k]=i
  }
  for(const i of this.rim)visit(i,-Infinity)
  while(heap.length){
   const i=heap[0],last=heap.pop()
   if(heap.length){
    let k=0
    while(2*k+1<heap.length){
     let child=2*k+1
     if(child+1<heap.length&&spill[heap[child+1]]<spill[heap[child]])child++
     if(spill[last]<=spill[heap[child]])break
     heap[k]=heap[child];k=child
    }
    heap[k]=last
   }
   if(i%n)visit(i-1,spill[i])
   if(i%n<n-1)visit(i+1,spill[i])
   if(i>=n)visit(i-n,spill[i])
   if(i+n<bed.length)visit(i+n,spill[i])
  }
  return spill
 }
 // Move a small volume along outgoing fluxes. Sand settles at the first
 // slack cell or obstacle. No material is stored outside the bed.
 transport(){
  const {bed,depth,east,south,n,blocked,compaction}=this
  const delta=this.deposit??=new Float32Array(bed.length)
  const start=this.margin*n,end=bed.length-start
  delta.fill(0,start,end)
  let changed=false
  for(let i=(this.margin+1)*n;i<bed.length-(this.margin+1)*n;i++){
   if(depth[i]<.009||depth[i]>.46||blocked[i]||bed[i]<-1.6)continue
   let j=i,amount=0
   for(let k=0;k<6;k++){
    if(j%n===0||j%n===n-1||j<n||j>=bed.length-n)break
    let q=east[j],next=j+1
    if(-east[j-1]>q){q=-east[j-1];next=j-1}
    if(south[j]>q){q=south[j];next=j+n}
    if(-south[j-n]>q){q=-south[j-n];next=j-n}
    if(q<.001||blocked[next]||depth[next]<.004||bed[next]>bed[i]+.09)break
    if(!k)amount=Math.min(.002,q*.085)*(1-.9*compaction[i])
    j=next
   }
   if(j===i)continue
   delta[i]-=amount;delta[j]+=amount;changed=true
  }
  if(changed)for(let i=start;i<end;i++)bed[i]+=delta[i]
  return changed
 }
 // Ten shoreline updates per second. Transfer sediment down the wet bank,
 // with faster abrasion where currents run. Leave still, dry sand alone.
 shore(rain=0,drying=1){
  const {n,bed,depth,east,south,moisture}=this
  if(this.infiltrate)this.infiltrate(rain,drying)
  const raining=!this.infiltrate&&rain>.001
  if(raining&&(!this.spill||(this.eroded&&this.spillAge>=10))){
   this.spill=this.drainage()
   this.eroded=false;this.spillAge=0
  }
  if(this.spill)this.spillAge++
  let changed=false
  for(let i=(this.margin+1)*n+1;i<depth.length-(this.margin+1)*n-1;i++){
   if(raining&&!this.blocked[i]){
    // Sand absorbs rain on slopes. Only hollows retain standing water.
    const limit=this.spill[i]===Infinity?bed[i]+.85:this.spill[i]
    depth[i]+=Math.min(.0018*rain,Math.max(0,limit-bed[i]-depth[i]))
   }
   if(!this.infiltrate)moisture[i]=depth[i]>.003?1:Math.max(0,moisture[i]-.006*drying/(1+this.mud[i]*2),Math.min(.55*rain,moisture[i]+.025))
   if(this.compaction[i]>0){
    const wear=depth[i]>.025?.018:moisture[i]<.12?.002*drying:0
    this.compaction[i]=Math.max(0,this.compaction[i]-wear)
   }
   // The rake adds signed relief. Wash away this layer alone, even on a
   // protected beach with large-scale erosion switched off.
   const ridge=this.ridges[i]
   if(ridge&&!this.blocked[i]&&depth[i]>.005){
    const wash=Math.abs(ridge)<.0001?ridge:ridge*Math.min(.16,.025+depth[i]*.95)
    bed[i]-=wash
    this.ridges[i]-=wash
    changed=true
   }
   if(this.blocked[i]||i%n===0||i%n===n-1||depth[i]>.14)continue
   if(this.loose&&depth[i]<(this.infiltrate ? .085 : .003)){
    // Moist grains support steeper slopes. Transfer to the lowest free
    // neighbour, preserving sand volume and leaving wall foundations intact.
    let low=i
    for(const k of [i-1,i+1,i-n,i+n]){
     if(!this.blocked[k]&&bed[k]<bed[low])low=k
    }
    const cohesion=this.infiltrate?4*moisture[i]*(1-moisture[i]):moisture[i]
    const excess=bed[i]-bed[low]-(.079+.12*cohesion*(1-.86*this.mud[i])+.23*this.compaction[i])
    if(excess>.0001){
     const slide=Math.min(.012,excess*.24)
     bed[i]-=slide;bed[low]+=slide
     changed=true
    }
   }
   if(!this.erosion)continue
   let j=i
   for(const k of [i-1,i+1,i-n,i+n]){
    if(!this.blocked[k]&&depth[k]>.006&&bed[k]<bed[j])j=k
   }
   if(i===j||bed[i]-bed[j]<.023||bed[i]>bed[j]+depth[j]+.074)continue
   const speed=Math.abs(east[j])+Math.abs(south[j])+Math.abs(east[i])+Math.abs(south[i])
   if(speed<.000015)continue
   const shear=Shore.swell.shear(depth[i],depth[j],.25)
   const amount=Math.min(.00065,speed*(1+.65*shear*this.mud[i])*(.11+.045*Shore.swell.shoal(depth[j])),(bed[i]-bed[j]-.023)*.12)*(1-.9*this.compaction[i])*(1-.9*(this.roots?.[i]||0))*(1+this.mud[i])
   bed[i]-=amount;bed[j]+=amount
   changed=true
  }
  if(this.live&&this.erosion&&this.transport())changed=true
  if(this.dunes?.())changed=true
  if(changed)this.eroded=true
  return changed
 }
}
if(typeof module!=='undefined')module.exports=Shore
