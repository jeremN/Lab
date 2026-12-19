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
export function shipment([a,b,n],h){
 const x=a%96,y=floor(a/96),dx=delta(b%96,x),dy=floor(b/96)-y
 const flight=Math.hypot(dx,dy)>9||n<=3&&Math.hypot(dx,dy)>4
 const points=[]
 for(let j=0;j<=32;j++){
  const t=j/32,u=x+dx*t,v=y+dy*t
  const mode=flight?3:h[index(u,v)]<=0?2:n>=9?1:0
  points.push({lon:u*PI/48,lat:((v+.5)/48-.5)*PI,lift:flight?.065*sin(t*PI):0,mode})
 }
 return {a,b,n,points}
}
export function traffic(ctx,routes,project,time,zoom){
 ctx.save()
 ctx.lineJoin='round';ctx.lineWidth=1.5
 for(const {a,b,points} of routes){
  const u=(time*.093+(a*13+b)%29/29)%1*32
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
     ctx.fillStyle=q.mode===2?'#bceaff':q.mode===3?'white':'#ffd78b'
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
