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
  route.pressure=transmission*Math.exp(-distance*distance)
  route.exposed=!route.sheltered&&route.pressure>.13
  const area=p.size*(.6+.4*Math.abs(Math.sin(p.a)))
  p.vx-=dt*route.pressure*.72*area
  p.shield=Math.max(0,p.shield-dt*route.pressure*.72)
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
  ctx.globalAlpha=dense?.5:.23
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
  const field=dense?1.2:2.6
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
