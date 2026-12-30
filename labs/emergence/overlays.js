import {dominant} from './diplomacy.js'
import {nation,colors} from './systems.js'
import {index} from './freight.js'
const {cos,sin,PI,floor,min,max}=Math
const lon=x=>x*PI/48,lat=y=>((y+.5)/48-.5)*PI
// Population expands the influence radius. Unoccupied land remains neutral.
export function frontier(g,h,cultural=false){
 const scores=new Float32Array(h.length),owners=new Int8Array(h.length).fill(-1)
 for(const c of g.cities){
  if(!c.pop)continue
  const x=c.k%96,y=floor(c.k/96)
  const owner=cultural?dominant(c):nation(c)
  const reach=cultural?(c.influence?.[owner]||0)*.023:(g.legations?.states[owner].capital===c.k?.48:0)
  for(let dy=-6;dy<=6;dy++)for(let dx=-8;dx<=8;dx++){
   const k=index(x+dx,y+dy)
   const strength=1.6+reach+Math.sqrt(c.pop)*.43-Math.hypot(dx*cos(lat(y)),dy)
   if(h[k]>0&&strength>scores[k]){scores[k]=strength;owners[k]=owner}
  }
 }
 return owners
}
export function territories(ctx,owners,project){
 ctx.save();ctx.lineWidth=1.2
 for(let k=0;k<owners.length;k++){
  const id=owners[k]
  if(id<0)continue
  const x=k%96,y=floor(k/96)
  const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([u,v])=>project(lon(x+u),lat(y+v),0))
  if(corners.includes(null))continue
  ctx.fillStyle=colors[id]+'30'
  ctx.beginPath();for(const p of corners)ctx.lineTo(...p);ctx.fill()
  ctx.strokeStyle=colors[id]
  const edges=[[0,-1],[1,0],[0,1],[-1,0]]
  for(let i=0;i<4;i++){
   const [dx,dy]=edges[i]
   if(owners[index(x+dx,y+dy)]===id)continue
   ctx.beginPath();ctx.moveTo(...corners[i]);ctx.lineTo(...corners[(i+1)%4]);ctx.stroke()
  }
 }
 ctx.restore()
}
export function weatherOverlay(ctx,g,project,s){
 ctx.save()
 const time=s.time
 for(const storm of g.waterways?.storms||[]){
  const p=project(lon(storm.x),lat(storm.y),.012)
  if(!p)continue
  const [x,y]=p,r=s.r*.185
  if(x<-r||y<-r||x>s.w+r||y>s.height+r)continue
  const shade=ctx.createRadialGradient(x,y,0,x,y,r)
  shade.addColorStop(0,'#2c41514a');shade.addColorStop(.4,'#c7daee70');shade.addColorStop(1,'#bed1ec00')
  ctx.fillStyle=shade;ctx.fillRect(x-r,y-r,r*2,r*2)
  if(storm.cyclone){
   // Wind bands follow great-circle arcs and disappear below the horizon.
   const a0=lon(storm.x),b0=lat(storm.y),sense=b0<0?-1:1
   const cb=cos(b0),sb=sin(b0)
   ctx.lineCap='round'
   for(let i=0;i<4;i++){
    ctx.beginPath()
    let fresh=true
    for(let n=0;n<36;n++){
     const a=i*PI/2+sense*(n*.106+time*.34),d=.016+n*.0042
     const sd=sin(d),cd=cos(d)
     const b=Math.asin(max(-1,min(1,sb*cd+cb*sd*cos(a))))
     const q=project(a0+Math.atan2(sin(a)*sd*cb,cd-sb*sin(b)),b,.014+.004*sin(a*3))
     if(!q){fresh=true;continue}
     if(fresh)ctx.moveTo(...q);else ctx.lineTo(...q)
     fresh=false
    }
    for(const [w,c] of [[.094,'#bdcfeb30'],[.049,'#e7f2ff64'],[.016,'#fff9ec99']]){
     ctx.strokeStyle=c;ctx.lineWidth=max(1,min(36,r*w));ctx.stroke()
    }
   }
  }
  ctx.strokeStyle='#c1e9ffad';ctx.lineWidth=1
  ctx.beginPath()
  for(let j=0;j<90;j++){
   const u=sin(573*j)*.72,v=((j*.638+time*.75)%1-.5)*1.5
   if(u*u+v*v>.51)continue
   ctx.moveTo(x+u*r,y+v*r);ctx.lineTo(x+u*r-2,y+v*r+5)
  }
  ctx.stroke()
  if(!s.reduced&&time%5.3<.16){
   ctx.strokeStyle='#fff9da';ctx.lineWidth=2;ctx.beginPath()
   ctx.moveTo(x,y-r*.31);ctx.lineTo(x-r*.1,y);ctx.lineTo(x,y);ctx.lineTo(x-r*.14,y+r*.25);ctx.stroke()
  }
 }
 ctx.restore()
}
export function powerOverlay(ctx,g,project){
 ctx.save()
 for(const c of g.cities){
  if(!c.pop||!c.power)continue
  const p=project(lon(c.k%96),lat(floor(c.k/96)),0)
  if(!p)continue
  const [x,y]=p
  ctx.fillStyle=c.power.balance<0?'#ff785c':'#76ead1'
  ctx.beginPath();ctx.arc(x,y,3+c.power.total*.23,0,PI*2);ctx.fill()
 }
 ctx.restore()
}

// The basin layer follows the actual downstream graph, independent of the
// finer decorative streams on the terrain.
export function rivers(ctx,g,down,project,s){
 const b=g.waterways
 if(!b)return
 ctx.save();ctx.lineCap='round'
 for(let i=0;i<down.length;i++){
  const flow=b.flow[i],lake=b.lake[i]
  if(flow<15&&!lake)continue
  const p=project(lon(i%96),lat(floor(i/96)),0)
  if(!p||p[0]<-s.r*.1||p[0]>s.w+s.r*.1||p[1]<-s.r*.1||p[1]>s.height+s.r*.1)continue
  if(lake){
   ctx.fillStyle=lake>=215?'#fe905a9c':'#60d7ff98'
   ctx.beginPath();ctx.arc(...p,max(2,s.r*.001* Math.sqrt(lake)),0,PI*2);ctx.fill()
  }
  const j=down[i]
  if(flow<15||j<0)continue
  const q=project(lon(j%96),lat(floor(j/96)),0)
  if(!q)continue
  ctx.lineWidth=min(5,.6+flow*.02)
  ctx.strokeStyle=flow>145?'#ff8b55e3':'#71ceffb5'
  ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke()
  const t=(s.time*.48+i*.13)%1
  ctx.fillStyle='#edfbff'
  ctx.beginPath();ctx.arc(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,1.3,0,PI*2);ctx.fill()
 }
 ctx.restore()
}

export function nature(ctx,g,project,s){
 ctx.save()
 if(s.layer===7&&g.life){
  for(let k=0;k<g.life.herds.length;k++){
   if(g.life.herds[k]<12||k%(s.zoom>5?1:13))continue
   const x=k%96,y=floor(k/96)
   const p=project(lon(x+.22*sin(s.time*.32+k)),lat(y+.16*cos(s.time*.22+k)),0)
   if(!p||p[0]<0||p[1]<0||p[0]>s.w||p[1]>s.height)continue
   const r=min(5,1+g.life.herds[k]/22)
   ctx.fillStyle='#ffe9ad';ctx.beginPath();ctx.arc(...p,r,0,PI*2);ctx.fill()
   if(g.life.wolves[k]>12){
    ctx.fillStyle='#243445';ctx.beginPath();ctx.arc(p[0]+r,p[1]-r,2.4,0,PI*2);ctx.fill()
   }
  }
 }
 if(s.layer===8){
  for(const f of g.tectonics?.faults||[]){
   const p=project(lon(f.k%96),lat(floor(f.k/96)),0)
   if(!p)continue
   ctx.fillStyle=f.stress>80?'#ff855f':'#eec18c'
   ctx.beginPath();ctx.arc(...p,min(6,1+f.stress/30),0,2*PI);ctx.fill()
  }
 }
 for(const e of g.tectonics?.events||[]){
  const p=project(lon(e.k%96),lat(floor(e.k/96)),0)
  if(!p)continue
  ctx.strokeStyle=e.kind==='tsunami'?'#abecff':'#ff9859'
  ctx.lineWidth=2;ctx.beginPath();ctx.arc(...p,7+min(90,s.r*.12)*((s.time*.48)%1),0,2*PI);ctx.stroke()
  ctx.font='bold 12px system-ui';ctx.textAlign='center'
  ctx.strokeStyle='#071525';ctx.strokeText(e.kind,p[0],p[1]-12)
  ctx.fillStyle='#fff4c9';ctx.fillText(e.kind,p[0],p[1]-12)
 }
 ctx.restore()
}
