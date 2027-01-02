const fabrics=[
 ['Soie',.991,1,.04,.45,.37],['Lin',.977,.68,.18,.72,.81],['Laine',.954,.34,.43,.89,.98],
 ['Satin',.989,.89,.068,.51,.22],['Velours',.957,.39,.3,.76,.76],['Cuir',.948,.26,.56,.93,.49],
 ['Dentelle',.984,.71,.12,.58,.77],['Mousseline',.994,1.22,.025,.36,.95],['Denim',.965,.44,.38,.82,.84]
].map(([name,drag,air,bend,shear,rough])=>({name,drag,air,bend,shear,rough}))
const cuts=['Robe longue','Jupe courte','Robe de bal','Chemise','Pantalon','Veste','Cape']
const patterns=[[216,87],[124,66],[242,129],[73,27],[211,9],[113,49],[241,94]]
const tau=Math.PI*2
class Cloth{
 constructor(state,n,h,leg=0,under=false){
  const {cut,length,flare,panels,joined}=state
  this.n=n;this.h=h;this.leg=leg;this.under=under
  this.cape=cut===6;this.open=this.cape||cut===5||!joined
  this.panel=n/panels;this.pieces=joined?1:panels
  this.top=this.cape?2.055:1.05
  this.nx=n+(this.open?this.pieces:0)
  const nx=this.nx
  this.p=new Float32Array(nx*(h+1)*3)
  const links=[],p=this.p
  this.index=(x,y)=>3*(nx*y+(x+nx)%nx)
  const seam=i=>this.open&&(i+1)%(this.panel+1)===0&&!joined
  this.skip=i=>this.open&&(i===nx-1||seam(i))
  for(let j=0;j<=h;j++)for(let i=0;i<nx;i++){
   const k=this.index(i,j),t=j/h,part=Math.floor(i/(this.panel+1))
   let u=(i-(joined?0:part))/n
   if(!joined)u+=(.5-(i%(this.panel+1))/this.panel)*(.018+.03*t)
   const a=this.cape?1.645+u*(tau-3.29):cut===5?.18+u*(tau-.36):u*tau
   const drape=(flare/100)*t*(1+.11*Math.sin(panels*2*a+.41*t))
   const r=(leg?.207:this.cape?.664:.42)+(under?-.019:.014)+drape*(under?.79:1)
   p[k]=r*Math.sin(a)+leg*.225;p[k+1]=this.top-t*length/100*(under?.927:1);p[k+2]=r*Math.cos(a)*(this.cape?.86:1)
  }
  this.last=p.slice();this.rest=p.slice();this.targets=p.slice()
  const link=(i,j,dx,dy,type)=>{
   if(j+dy>h)return
   for(let q=0;q<dx;q++)if(this.skip(i+q))return
   const a=this.index(i,j),b=this.index(i+dx,j+dy)
   links.push(a,b,Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]),type)
  }
  for(let j=0;j<=h;j++)for(let i=0;i<nx;i++){
   link(i,j,1,0,0);link(i,j,0,1,0);link(i,j,1,1,1)
   if(j<h&&!this.skip(i)){
    const a=this.index(i,j+1),b=this.index(i+1,j)
    links.push(a,b,Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]),1)
   }
   link(i,j,2,0,2);link(i,j,0,2,2)
  }
  this.links=new Float32Array(links)
 }
 prepare(angle,stride){
  const c=Math.cos(angle),s=Math.sin(angle)
  this.c=c;this.s=s;this.stride=stride
  for(let i=0;i<this.p.length;i+=3){
   const x=this.rest[i],z=this.rest[i+2]+this.leg*stride*Math.max(0,.62-this.rest[i+1])
   this.targets[i]=x*c+z*s;this.targets[i+2]=z*c-x*s
  }
 }
 predict(t,wind,m){
  const {p,last,targets:q}=this
  const spring=this.leg?112:this.cape?42:16+26*m.bend
  for(let k=3*this.nx;k<p.length;k+=3){
   const f=wind*m.air*(.81+.24*Math.sin(4*t+p[k+2]*3)+.19*Math.sin(7*t+p[k+1]*5))
   for(let j=0;j<3;j++){
    const i=k+j,v=p[i],force=j===1?-9.81+.16*f*Math.cos(t*4+v):spring*(q[i]-v)+(j===0?f:.33*f*Math.sin(t*2))
    p[i]+=m.drag*(v-last[i])+force/3600;last[i]=v
   }
  }
 }
 solve(m,elastic,grab,inner){
  const {p,targets:q,nx,links,c,s}=this,base=nx*3
  p.set(q.subarray(0,base))
  const weights=[.995-.004*elastic,m.shear,m.bend]
  for(let pass=0;pass<5;pass++){
   const rev=pass%2
   for(let i=rev?links.length-4:0;i>=0&&i<links.length;i+=rev?-4:4){
    const a=links[i],b=links[i+1],x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
    const w=weights[links[i+3]]*(1-links[i+2]/Math.sqrt(x*x+y*y+z*z+1e-12))*(a<base||b<base?1:.5)
    if(a>=base){p[a]+=x*w;p[a+1]+=y*w;p[a+2]+=z*w}
    if(b>=base){p[b]-=x*w;p[b+1]-=y*w;p[b+2]-=z*w}
   }
   if(grab?.cloth===this)for(let k=0;k<3;k++)p[grab.a+k]+=(grab.target[k]-p[grab.a+k])*.34
   for(let i=base;i<p.length;i+=3){
    const y=p[i+1],leg=this.leg
    let x=p[i]*c-p[i+2]*s,z=p[i+2]*c+p[i]*s,hit=false
    const radius=leg?.185+Math.max(0,y-.61)*.1:y>1.16?.64:y>.49?.416+.126*Math.min(1,Math.abs(1.05-y)*2.1):Math.max(.09,.542-(.49-y)*.51)
    const min=inner?Math.max(radius,Math.hypot(inner.p[i],inner.p[i+2])+.044):radius
    const dist=Math.sqrt(x*x+z*z+1e-10)
    if(!leg&&dist<min){x*=min/dist;z*=min/dist;hit=true}
    if(y<.65||leg)for(let sign=-1;sign<=1;sign+=2){
     const u=x-sign*.225,v=z-sign*this.stride*Math.max(0,.62-y),r=leg?radius:Math.max(.115,.194-.04*(.62-y)),d=u*u+v*v
     if(d<r*r){const f=r/Math.sqrt(d+1e-9)-1;x+=u*f;z+=v*f;hit=true}
    }
    if(this.cape&&z>-.045){z=-.045;hit=true}
    if(y< -1.65){p[i+1]=-1.65;hit=true}
    if(hit){
     p[i]=x*c+z*s;p[i+2]=z*c-x*s
     if(pass===4)for(let k=i;k<i+3;k++)this.last[k]+=.24*(p[k]-this.last[k])
    }
   }
  }
 }
}
// Short-range particle contacts in a uniform grid, including other panels.
function contacts(parts){
 const buckets=new Map(),cell=.052
 for(const part of parts){
  const {p,nx}=part
  for(let i=nx*3;i<p.length;i+=3){
   const key=Math.floor(p[i]/cell)+256*Math.floor(p[i+1]/cell)+65536*Math.floor(p[i+2]/cell)
   for(let z=-65536;z<=65536;z+=65536)for(let y=-256;y<=256;y+=256)for(let x=-1;x<=1;x++){
    let b=buckets.get(key+x+y+z)
    while(b){
     const q=b.p,j=b.i
     if(q!==p||Math.abs(i-j)>6&&Math.abs(Math.abs(i-j)/3-nx)>2){
      const dx=p[i]-q[j],dy=p[i+1]-q[j+1],dz=p[i+2]-q[j+2],d=dx*dx+dy*dy+dz*dz
      if(d<.0016&&d>1e-12){
       const f=.5*(.04/Math.sqrt(d)-1)
       p[i]+=dx*f;p[i+1]+=dy*f;p[i+2]+=dz*f;q[j]-=dx*f;q[j+1]-=dy*f;q[j+2]-=dz*f
      }
     }
     b=b.next
    }
   }
   buckets.set(key,{p,i,next:buckets.get(key)})
  }
 }
}
