// Guiding-centre model in game units. The wind convects two test populations.
// The signed gyrofrequency controls rotation, the transverse speed sets radius.
export function gyration(t,qOverM,B,speed,phase){
  const omega=qOverM*B
  const a=phase+omega*t,r=speed/Math.abs(omega)
  return [r*Math.cos(a),r*Math.sin(a)]
}
export function solarFront(route,p,rocks,time,dt){
  route.front=24-time%10*5
  let transmission=1
  for(const rock of rocks){
    const dx=rock.x-p.x
    if(dx<0)continue
    // A widening wake gradually refills downstream.
    const edge=Math.abs(rock.y-p.y)/(rock.r+.06*dx)
    const fill=Math.min(1,dx/(rock.r*13))
    transmission=Math.min(transmission,fill+(1-fill)*Math.max(0,Math.min(1,(edge-.7)*2)))
  }
  route.sheltered=transmission<.5
  const distance=(p.x-route.front)/2
  route.burst=Math.floor(time/10)%3===2
  route.pressure=transmission*Math.exp(-distance*distance)
  if(route.burst)route.pressure=Math.min(1.35,route.pressure*1.4)
  route.exposed=!route.sheltered&&route.pressure>.13
  const area=p.size*(.6+.4*Math.abs(Math.sin(p.a)))
  p.vx-=dt*route.pressure*1.28*area
  route.ionLoad=Math.min(1,route.pressure)
  p.shield=Math.max(0,p.shield-dt*route.pressure*(p.power===2?.51:.72))
}

let fog
function cloudSprite(){
  const c=document.createElement('canvas'),n=c.width=c.height=256
  const ctx=c.getContext('2d'),im=ctx.createImageData(n,n)
  for(let i=0;i<n*n;i++){
    const u=i%n/128-1,v=Math.floor(i/n)/128-1
    let x=u,y=v,value=.5,weight=.26
    for(let k=0;k<6;k++){
      value+=weight*Math.cos(8*x+Math.sin(7*y))*Math.sin(6*y+Math.cos(5*x))
      const q=1.83*x-1.21*y
      y=1.21*x+1.83*y;x=q;weight*=.6
    }
    const a=Math.max(0,1-u*u-v*v)**2
    im.data.set([106+value*85,86+value*48,103+value*56,210*a*value],4*i)
  }
  ctx.putImageData(im,0,0)
  return c
}

export function atmosphere(ctx,r,t,X,Y,scale,quality,film,rocks){
  if(!['nebula','wreck','flare','giant'].includes(r.sector))return
  const dense=r.sector==='nebula'
  ctx.save()
  fog??=cloudSprite()
  if(dense)drawGas(ctx,r,t,X,Y,quality,film)
  ctx.globalAlpha=dense?.32:.23
  for(let i=0;i<(quality<.76?3:7);i++){
    ctx.save()
    ctx.translate(X(12*Math.cos(i*3.7+t*.014)),Y(7*Math.sin(i*2.3+t*.022)))
    ctx.rotate(i*2.23+t*.009)
    const d=scale*(7+3*Math.cos(i))
    ctx.drawImage(fog,-d,-d*.61,d*2,d*1.22)
    ctx.restore()
  }
  if(r.sector!=='flare'&&!dense){ctx.restore();return}
  ctx.globalCompositeOperation='lighter'
  const field=dense?1.2:r.burst?4.7:2.6
  const count=quality<.76?80:film?560:224
  for(let i=0;i<count;i++){
    const ion=i%2===0
    const phase=i*2.39996
    const stream=dense||i%3===0
    const x=stream?26-((i*3.857+t*(dense?1.26:5))%52):r.front+Math.sin(phase*7)*2.65
    const lane=i*12.923%34-17
    const y=lane+Math.sin(.21*x+.09*lane+t*.25)*1.25
    const B=field*(1+.29*Math.sin(lane*.6))
    const [u,v]=gyration(t,ion?1:-3.8,B,.41+.32*Math.cos(phase),phase)
    const px=X(x+u),py=Y(y+v)
    if(px<0||py<0||px>ctx.canvas.width||py>ctx.canvas.height)continue
    let fade=1
    if(!dense)for(const o of rocks){
      if(o.x>x&&Math.abs(o.y-y)<o.r)fade=Math.min(fade,(o.x-x)/14)
    }
    ctx.globalAlpha=(dense?.33:stream?.47:.79)*fade
    ctx.strokeStyle=ion?'#ffa375':'#70dbff'
    ctx.lineWidth=ion?1.45:.9
    ctx.beginPath();ctx.moveTo(px,py)
    ctx.lineTo(px+scale*(dense?.07:.21),py-scale*u*(ion?.31:-1.18));ctx.stroke()
  }
  ctx.restore()
}

// A thin slice through the cloud. Velocities and lengths are in game units.
// Advect gas, excitation and residual velocity together. Only the background
// flow is divergence-free: exhaust deliberately creates local expansion.
export function nebulaFlow(resolution=112){
  const n=resolution,h=n*3/4,dx=56/n
  const grid=()=>new Float32Array(n*h)
  let gas=grid(),hot=grid(),u=grid(),v=grid(),next=[grid(),grid(),grid(),grid()]
  const source=grid(),windX=grid(),windY=grid()
  const {sin,cos,min,max}=Math
  for(let j=0,i=0;j<h;j++)for(let k=0;k<n;k++,i++){
    const x=(k+.5)*dx-28,y=(j+.5)*dx-21
    const a=x*.42+sin(y*.45),b=y*.53+cos(x*.31)
    const filament=b+1.6*sin(a+.45*sin(b))+sin(2.4*a+b)*.38
    gas[i]=source[i]=.07+.74*(.5+.5*cos(filament*2))**4+.16*(.5+.5*sin(5*a+3*b))
    windX[i]=-.51+.42*sin(x*.37)*cos(y*.37)+.15*cos(y*1.22)
    windY[i]=-.42*cos(x*.37)*sin(y*.37)+.17*sin(x*.86)
  }
  u.set(windX);v.set(windY)
  function sample(field,x,y){
    x=max(0,min(n-1.001,x));y=max(0,min(h-1.001,y))
    const i=(x|0)+n*(y|0),a=x%1,b=y%1
    return (field[i]*(1-a)+field[i+1]*a)*(1-b)+(field[i+n]*(1-a)+field[i+n+1]*a)*b
  }
  function inject(p,dt){
    if(!p||!Number.isFinite(p.x+p.y)||p.moored)return
    const tx=p.tx??Math.cos(p.a||0)*.35,ty=p.ty??Math.sin(p.a||0)*.35
    const vx=p.vx??tx*4,vy=p.vy??ty*4
    const speed=min(1,Math.hypot(vx,vy)/7),burn=min(1,Math.hypot(tx,ty))
    if(!speed&&!burn)return
    const shock=Math.hypot(vx,vy)>6
    const offset=1.96*(p.size||.64)/max(burn,.01)
    const cx=(p.x+28)/dx-.5,cy=(p.y+21)/dx-.5,r=4/dx
    for(let j=max(0,Math.floor(cy-r));j<=min(h-1,cy+r);j++)
    for(let k=max(0,Math.floor(cx-r));k<=min(n-1,cx+r);k++){
      const i=k+j*n,x=(k-cx)*dx,y=(j-cy)*dx
      const nose=Math.exp(-(x*x+y*y)*1.55)*speed
      const jet=Math.exp(-((x+tx*offset)**2+(y+ty*offset)**2)*1.35)*burn
      if(shock){
        const along=(x*vx+y*vy)/Math.hypot(vx,vy)
        if(along>0){
          const wave=Math.exp(-((Math.hypot(x,y)-1.9)**2)*6)*Math.min(1,along)
          gas[i]=min(1,gas[i]+dt*wave*.8)
          hot[i]=min(1,hot[i]+dt*wave*1.2)
          u[i]+=x*wave*dt*3;v[i]+=y*wave*dt*3
        }
      }
      const a=dt*(nose+jet)
      u[i]+=dt*(nose*(vx*.45+x*9)-jet*tx*12)
      v[i]+=dt*(nose*(vy*.45+y*9)-jet*ty*12)
      hot[i]=min(1,hot[i]+a*(1+gas[i])*2.65)
      gas[i]*=max(0,1-a*.93)
    }
  }
  // Dust has a finite response time and slips through tight eddies.
  const grains=Array.from({length:n*5},(_,i)=>({
    x:(i*.618034%1-.5)*56,y:(i*.328171%1-.5)*42,vx:-.4,vy:0,lag:.4+(i%7)*.32
  }))
  function step(dt,player,route){
    inject(player,dt)
    if(route){
      inject(route.convoy,dt)
      for(const s of route.ships)inject(s,dt)
    }
    const [g,e,a,b]=next,decay=Math.exp(-dt*.86),cool=Math.exp(-dt*.74)
    for(let j=0,i=0;j<h;j++)for(let k=0;k<n;k++,i++){
      const x=k-u[i]*dt/dx,y=j-v[i]*dt/dx
      g[i]=sample(gas,x,y)*(1-dt*.24)+source[i]*dt*.24
      e[i]=sample(hot,x,y)*cool
      a[i]=windX[i]+(sample(u,x,y)-windX[i])*decay
      b[i]=windY[i]+(sample(v,x,y)-windY[i])*decay
    }
    next=[gas,hot,u,v];gas=g;hot=e;u=a;v=b
    for(const d of grains){
      const x=(d.x+28)/dx-.5,y=(d.y+21)/dx-.5
      d.vx+=(sample(u,x,y)-d.vx)*dt/d.lag
      d.vy+=(sample(v,x,y)-d.vy)*dt/d.lag
      d.x=(d.x+d.vx*dt+84)%56-28;d.y=(d.y+d.vy*dt+63)%42-21
    }
  }
  function expose(route,p,dt){
    const x=(p.x+28)/dx-.5,y=(p.y+21)/dx-.5
    const load=route.ionLoad=min(1,max(0,(sample(gas,x,y)-.25)*1.8)+sample(hot,x,y)*.48)
    if(!load)return
    p.shield=max(0,p.shield-dt*load*(p.power===2?.42:.63))
    // A weak impulse relative to the flow, never a global damping term.
    const coupling=dt*load*.081/p.size
    p.vx+=(sample(u,x,y)-p.vx)*coupling
    p.vy+=(sample(v,x,y)-p.vy)*coupling
  }
  return {step,expose,n,h,grains,get gas(){return gas},get hot(){return hot}}
}

// Build a small turbulent volume once per visit. Slice advection is visual
// only, so changing the ray sample count cannot change flight physics.
export function gasVolume(n,h){
  const layers=10,volume=new Uint8Array(n*h*layers)
  const {sin,cos}=Math
  for(let z=0;z<layers;z++)for(let y=0;y<h;y++)for(let x=0;x<n;x++){
    let u=x*.23,v=y*.24,w=z*.57,value=.5,weight=.26
    for(let i=0;i<3;i++){
      value+=weight*sin(u+cos(v-w))*cos(v+sin(w+u))
      const q=1.53*u-1.42*v
      v=1.42*u+1.53*v;u=q;w=w*1.77+u*.14;weight*=.54
    }
    volume[(z*h+y)*n+x]=value*255
  }
  return function project(out,gas,hot,time,samples){
    const shift=[]
    for(let k=0;k<samples;k++){
      const z=Math.floor((k+.5)*layers/samples)
      shift.push([z*n*h,Math.round(time*(1+.51*z)+4*sin(z+time*.45))%n,Math.round(4*cos(z+time*.32))])
    }
    for(let i=0;i<gas.length;i++){
      const g=gas[i],e=hot[i],x=i%n,y=Math.floor(i/n)
      let trans=1,light=0
      for(let j=0;j<samples;j++){
        const s=shift[j],at=s[0]+((y+s[2]+h)%h)*n+(x+s[1]+n)%n
        const d=volume[at]/255
        const opacity=Math.min(.92,(g*1.65+e)*d*d*3/samples)
        light+=trans*opacity*(1.22-j/samples*.67)
        trans*=1-opacity
      }
      out[i*4]=92+g*121+light*69
      out[i*4+1]=39+e*186+light*76
      out[i*4+2]=110+e*158+light*99
      out[i*4+3]=Math.min(186,(1-trans)*(39+g*92)+e*143)
    }
  }
}

let cloud
function drawGas(ctx,route,t,X,Y,quality,film){
  const flow=route.cloud
  if(!flow)return
  const n=flow.n
  if(!cloud||cloud.flow!==flow){
    const c=document.createElement('canvas')
    c.width=n;c.height=flow.h
    const ink=c.getContext('2d')
    cloud={flow,c,ink,project:gasVolume(n,flow.h),pixels:ink.createImageData(n,flow.h),time:-1}
  }
  const {c,ink,pixels}=cloud
  if(cloud.time!==route.cloudTick){
    cloud.time=route.cloudTick
    const {hot,gas}=flow,data=pixels.data
    cloud.project(data,gas,hot,t,quality<.76?3:film?10:6)
    ink.putImageData(pixels,0,0)
  }
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  ctx.drawImage(c,X(-28),Y(-21),X(28)-X(-28),Y(21)-Y(-21))
  ctx.globalCompositeOperation='source-over'
  ctx.fillStyle='#ffddac'
  const {gas}=flow
  for(const d of flow.grains){
    if(quality<.76&&d.lag<1.6||!film&&d.lag<.7)continue
    const i=Math.floor((d.x+28)*flow.n/56)+flow.n*Math.floor((d.y+21)*flow.h/42)
    ctx.globalAlpha=.11+gas[i]*.66
    ctx.fillRect(X(d.x),Y(d.y),d.lag,d.lag)
  }
  ctx.restore()
}
