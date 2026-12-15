import {random} from './render.js'
export function backdrop(canvas){
  const rand=random(72),w=canvas.width=1440,h=canvas.height=1000
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h)
  const grid=Float32Array.from({length:65536},rand)
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y),n=ix+iy*256
    let a=x-ix,b=y-iy
    a*=a*(3-2*a);b*=b*(3-2*b)
    return (grid[n&65535]*(1-a)+grid[n+1&65535]*a)*(1-b)+(grid[n+256&65535]*(1-a)+grid[n+257&65535]*a)*b
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let u=x/360,v=y/240,n=0
    for(let f=1;f<=128;f*=2)n+=(noise(u*f,v*f)-.5)/f**.62
    const band=Math.exp(-((v+u*.82-3.54+n*.97)**2)*1.6)
    const mist=Math.max(.02,.4+n*.73)*(.28+band*1.35)
    const sun=Math.exp(-((u-3.66)**2+(v-.15)**2)*.62)
    const dust=rand()*4
    const i=4*(y*w+x)
    im.data[i]=3+mist*17+sun*(66+mist*88)+dust
    im.data[i+1]=9+mist*55+sun*(43+mist*50)+dust
    im.data[i+2]=21+mist*78+sun*26+dust
    im.data[i+3]=255
  }
  ctx.putImageData(im,0,0)
  for(let i=0;i<4700;i++){
    const x=rand()*w,y=rand()*h,r=rand()**8
    ctx.fillStyle='rgba(222,242,255,'+(.15+rand()*.7)+')'
    ctx.fillRect(x,y,.5+r*1.6,.5+r*1.6)
    if(r>.94){
      const g=ctx.createRadialGradient(x,y,0,x,y,8)
      g.addColorStop(0,'#aaeaff99');g.addColorStop(1,'#468dff00')
      ctx.fillStyle=g;ctx.fillRect(x-8,y-8,16,16)
    }
  }
}
