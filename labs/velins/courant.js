// Les centres sont projetés une fois, après la construction de la caméra.
// Une particule par coup de pinceau, même après le mélange des instances.
class Courant {
  constructor(){
    this.activity=0
    this.points=[]
    this.traces=[]
    this.texture={w:128,h:1,nearest:true,data:new Float32Array(512)}
  }
  register(p){
    this.points.push(p)
    return [this.points.length-1]
  }
  prepare(camera){
    const n=this.points.length
    if(!n)return
    this.texture.h=Math.ceil(n/128)
    this.texture.data=new Float32Array(512*this.texture.h)
    this.body=new Float32Array(8*n)
    this.points.forEach((p,i)=>{
      const [x,y]=camera.project(p)
      this.body.set([x,1-y,0,0,0,0,.74+.24*sin(i*1.72),0],8*i)
    })
    this.inverse=camera.ivp
  }
  push(x,y,start){
    if(!this.body)return
    const a=start||!this.last?[x,y]:this.last
    this.traces.push([a[0],a[1],x,y])
    this.last=[x,y]
  }
  step(dt,down){
    if(!this.body)return
    const fog=id===2||id===11, radius=fog?.109:id===10?.075:.087
    const b=this.body,data=this.texture.data,m=this.inverse
    if(down&&!this.traces.length&&this.last)this.push(...this.last)
    const drag=Math.exp(-dt*(fog?3.7:5)), spring=(down||this.traces.length)?(fog?1.46:1.04):(fog?2.45:2.8)
    let count=0
    for(let i=0,j=0;i<b.length;i+=8,j+=4){
      let dx=b[i+2],dy=b[i+3],vx=b[i+4],vy=b[i+5]
      const mass=b[i+6]
      dx+=vx*dt;dy+=vy*dt
      vx=(vx-dx*dt*spring)*drag;vy=(vy-dy*dt*spring)*drag
      for(const [x,y,u,v] of this.traces){
        const ax=u-x,ay=v-y
        const rx=b[i]+(id===10?0:dx)-x,ry=b[i+1]+(id===10?0:dy)-y
        const t=clamp((rx*ax+ry*ay)/(ax*ax+ay*ay+1e-10))
        let nx=rx-t*ax,ny=ry-t*ay
        const d2=nx*nx+ny*ny
        if(d2>=radius*radius)continue
        const reach=radius*(.75+.23*mass+.105*sin(47*b[i]+24*b[i+1]))
        if(d2>=reach*reach)continue
        const d=Math.sqrt(d2)
        if(id===10){
          b[i+7]=Math.max(b[i+7],1.45*(1-smooth(.64*reach,reach,d)))
          continue
        }
        if(d<.00001){nx=cos(i);ny=sin(i)}else{nx/=d;ny/=d}
        const force=(reach-d)*mass, twist=fog?.36*sin(29*y+17*x):.08
        dx+=(nx-ny*twist)*force;dy+=(ny+nx*twist)*force
        vx+=force*(nx*2.6+clamp(ax*23,-1,1)*1.6)
        vy+=force*(ny*2.6+clamp(ay*23,-1,1)*1.6)
        b[i+7]+=force*(nx*ay-ny*ax)*170
      }
      if(id===10){
        b[i+7]=Math.max(0,b[i+7]-.31*dt)
        data[j+3]=Math.min(1,b[i+7])
        if(b[i+7]>.5)count++
        continue
      }
      b[i+7]*=drag
      b[i+2]=dx;b[i+3]=dy;b[i+4]=vx;b[i+5]=vy
      if(dx*dx+dy*dy<1e-10){data.fill(0,j,j+4);continue}
      if(dx*dx+dy*dy>.0004)count++
      // Inverse de la projection sur le plan horizontal de chaque touche.
      const x=2*(b[i]+dx)-1,y=1-2*(b[i+1]+dy),p=this.points[j/4]
      const z=(p[1]*(m[3]*x+m[7]*y+m[15])-m[1]*x-m[5]*y-m[13])/(m[9]-p[1]*m[11])
      const w=m[3]*x+m[7]*y+m[11]*z+m[15]
      let X=(m[0]*x+m[4]*y+m[8]*z+m[12])/w,Z=(m[2]*x+m[6]*y+m[10]*z+m[14])/w
      if(id===3){
        const rim=Math.max(1,hypot(X/6.32,(Z-.8)/4.22))
        X/=rim;Z=.8+(Z-.8)/rim
      }
      data[j]=X-p[0];data[j+1]=Z-p[2];data[j+2]=b[i+7]+dx*10
      data[j+3]=Math.min(1,10*(Math.abs(dx)+Math.abs(dy)))
    }
    this.traces.length=0
    this.activity=count/(b.length/8)
  }
}
const courant=new Courant()
