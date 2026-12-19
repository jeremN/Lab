import {nation,colors} from './systems.js'
import {index} from './freight.js'
const {cos,sin,PI,floor,min,max}=Math
const lon=x=>x*PI/48,lat=y=>((y+.5)/48-.5)*PI
// Population expands the influence radius. Unoccupied land remains neutral.
export function frontier(g,h){
 const scores=new Float32Array(h.length),owners=new Int8Array(h.length).fill(-1)
 for(const c of g.cities){
  if(!c.pop)continue
  const x=c.k%96,y=floor(c.k/96)
  for(let dy=-6;dy<=6;dy++)for(let dx=-8;dx<=8;dx++){
   const k=index(x+dx,y+dy)
   const strength=1.6+Math.sqrt(c.pop)*.43-Math.hypot(dx*cos(lat(y)),dy)
   if(h[k]>0&&strength>scores[k]){scores[k]=strength;owners[k]=nation(c)}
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
   ctx.strokeStyle='#e7f2ff63';ctx.lineWidth=max(1,r*.057)
   for(let i=0;i<4;i++){
    ctx.beginPath()
    for(let n=0;n<36;n++){
     const a=i*PI/2+n*.106+time*.34,d=r*(.09+n*.022)
     ctx.lineTo(x+d*cos(a),y+d*sin(a)*.77)
    }
    ctx.stroke()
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
