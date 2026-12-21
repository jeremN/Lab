const {abs,round,floor,sin,cos,PI}=Math
export const modes=['Camion','Train','Navire','Avion']
export const delta=(x,y)=>x-y-96*round((x-y)/96)
export function index(x,y){
 return ((round(x)%96)+96)%96+96*Math.max(0,Math.min(47,round(y)))
}
export function coast(k,h){
 const x=k%96,y=floor(k/96)
 let best=null
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  const z=h[index(x+i,y+j)]
  if(z>=0)continue
  const t=h[k]/(h[k]-z),east=i*cos(((y+.5)/48-.5)*PI),dist=Math.hypot(east,j)*t
  if(!best||dist<best.dist)best={dist,angle:Math.atan2(j,east)}
 }
 return best
}
// The globe wraps east to west. A mixed route uses road legs on land.
export function shipment([a,b,n,resource],h,road){
 const x=a%96,y=floor(a/96),dx=delta(b%96,x),dy=floor(b/96)-y
 const flight=resource==='vivres-air'||resource!=='vivres-mer'&&!road?.level&&resource!=='route'&&(Math.hypot(dx,dy)>9||n<=3&&Math.hypot(dx,dy)>4)
 const points=[]
 // Select a smooth lateral diversion around high ground, returning to
 // both endpoints. Rail pays a larger cost for changes of elevation.
 let bend=0,best=Infinity
 if(!flight&&resource!=='vivres-mer'&&Math.hypot(dx,dy)>2){
  for(const offset of [0,-.5,.5,-1,1,-1.5,1.5]){
   let score=Math.abs(offset)*.12,last=h[a]
   for(let j=1;j<=16;j++){
    const t=j/16,f=offset*sin(PI*t)/Math.hypot(dx,dy)
    const z=h[index(x+dx*t-dy*f,y+dy*t+dx*f)]
    score+=Math.abs(z-last)*(road?.level===3?2:1)+(z<0?.3:0)
    last=z
   }
   if(score<best){best=score;bend=offset}
  }
 }
 for(let j=0;j<=32;j++){
  const t=j/32,f=bend*sin(PI*t)/Math.max(1,Math.hypot(dx,dy)),u=x+dx*t-dy*f,v=Math.max(0,Math.min(47,y+dy*t+dx*f))
  const mode=flight?3:h[index(u,v)]<=0&&road?.kind!=='pont'?2:road?.level===3?1:road?.level?0:n>=9?1:0
  points.push({lon:u*PI/48,lat:((v+.5)/48-.5)*PI,lift:flight?.065*sin(t*PI):0,mode})
 }
 return {a,b,n,resource,points}
}
export function traffic(ctx,routes,project,time,zoom){
 ctx.save()
 ctx.lineJoin='round';ctx.lineWidth=1.5
 for(const {a,b,points,load} of routes){
  const phase=(time*.093+(a*13+b)%29/29)%1
  const u=32*(load?(load.elapsed+phase)/load.duration:phase)
  const i=floor(u),t=u-i
  let prev=null
  for(let j=0;j<=32;j++){
   const q=points[j],p=project(q.lon,q.lat,q.lift)
   if(p&&prev){
    ctx.strokeStyle=['#ffd580aa','#ebbaa6cb','#a1f2ffdc','#f3f5ffb3'][q.mode]
    ctx.setLineDash(q.mode>=2?[4,3]:[])
    ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...p);ctx.stroke()
    if(j===i+1){
     const x=prev[0]*(1-t)+p[0]*t,y=prev[1]*(1-t)+p[1]*t
     ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p[1]-prev[1],p[0]-prev[0]))
     const scale=Math.min(1.45,.62+zoom*.105)
     ctx.scale(scale,scale);ctx.setLineDash([])
     ctx.strokeStyle='#102438';ctx.lineWidth=1.4
     ctx.fillStyle=load?'#39edcc':q.mode===2?'#bceaff':q.mode===3?'white':'#ffd78b'
     if(q.mode<2){
      for(let k=0;k<(q.mode?3:1);k++){
       ctx.fillRect(-4-8*k,-2.5,7,5);ctx.strokeRect(-4-8*k,-2.5,7,5)
      }
      ctx.fillStyle='#fffbda';ctx.fillRect(3,-2,3,4)
     }else{
      const path=q.mode===2?[[8,0],[3,-3],[-7,-3],[-7,3],[3,3]]:[[10,0],[1,-2],[-3,-9],[-5,-9],[-4,-2],[-9,-3],[-8,3],[-4,2],[-5,9],[-3,9],[1,2]]
      ctx.beginPath();for(const v of path)ctx.lineTo(...v)
      ctx.closePath();ctx.fill();ctx.stroke()
     }
     ctx.restore()
    }
   }
   prev=p
  }
 }
 ctx.restore()
}
export function corridors(ctx,g,project,zoom,h){
 ctx.save()
 for(const l of Object.values(g.roads||{})){
  if(!l.level&&!l.pipe)continue
  const points=[]
  const route=shipment([l.a,l.b,10,'route'],h,l)
  for(const sample of route.points){
   const p=project(sample.lon,sample.lat,0)
   if(p)points.push(p)
  }
  if(points.length<2)continue
  function path(color,w,dash,offset=0){
   ctx.lineWidth=w;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.beginPath()
   for(const p of points)ctx.lineTo(p[0],p[1]+offset)
   ctx.stroke()
  }
  const w=minWidth(l.level,zoom)
  if(l.metro)path('#ffa64f48',w*4,[])
  path(l.kind==='mer'?'#86dcf9aa':'#dfceada8',w,l.kind==='mer'?[4,6]:[])
  if(l.level===3&&l.kind!=='mer')path('#372d36',w*.75,[2,3])
  if(l.kind==='pont')path('#f2f7ff',1,[2,5],w)
  if(l.pipe)path('#eda258',1.25,[],w+1)
  if(l.grid)path('#78f6df',1,[3,4],-w-1)
 }
 ctx.restore()
}
function minWidth(level,zoom){return Math.min(5,.8+level*.38+zoom*.08)}
