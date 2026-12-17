import {random} from './render.js'
const {cos,sin,PI,abs,max,min,exp,pow}=Math
export function halo(c,x,y,r,color,strength=1){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(.24,color+'69');g.addColorStop(1,color+'00')
 const alpha=c.globalAlpha;c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=alpha
}
export function line(c,x,y,u,v,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
// Turbulent dust is integrated once at resize. Only the inner filaments scroll.
export function cosmos(canvas,escort){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,rng=random(118)
 const field=Float32Array.from({length:65536},()=>rng())
 function noise(x,y){
  let a=Math.floor(x),b=Math.floor(y)
  x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y)
  const i=a+b*256
  return (1-y)*((1-x)*field[i&65535]+x*field[(i+1)&65535])+y*((1-x)*field[(i+256)&65535]+x*field[(i+257)&65535])
 }
 const scale=Math.min(1,1060/max(w,h)),texture=document.createElement('canvas')
 const W=texture.width=w*scale,H=texture.height=h*scale,ctx=texture.getContext('2d')
 const im=ctx.createImageData(W,H),pix=im.data
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){
  const u=i/W,v=j/H,x=i/H,y=v
  const warp=noise(x*3,y*3)-.5
  let n=0
  for(let f=4,a=.58;f<350;f*=2.09,a*=.61)n+=a*(noise(f*x+warp,f*y+warp)-.5)
  const dust=(.78+n)*exp(-pow((u+.42*v-.96)*2.8,2))
  const grain=rng()*6
  if(escort){
   const z=abs(v-.205),dx=(i-W*.29)/H
   const beam=exp(-pow((dx+.041*n*z)/(.004+.23*z),2))*(.8+n)*exp(-z*2)
   const filaments=beam*(.74+.26*sin(dx*240+58*n+z*33+2*sin(z*45+5*n)))+beam*beam*.72
   pix[k]=6+grain+dust*25+filaments*139
   pix[k+1]=8+grain+dust*26+filaments*93
   pix[k+2]=14+grain+dust*37+filaments*57
  }else{
   const edge=u+.51*v+warp*.028
   const arc=exp(-pow((edge-1.08)*11,2))*(.66+n*.67)
   pix[k]=17+grain+105*dust+133*arc+19*n
   pix[k+1]=5+grain+41*dust+115*arc+10*n
   pix[k+2]=11+grain+45*dust+126*arc+14*n
  }
  pix[k+3]=255
 }
 ctx.putImageData(im,0,0);c.drawImage(texture,0,0,w,h)
 for(let i=0;i<(escort?16500:5900);i++){
  const x=rng()*w,y=rng()*h,s=pow(rng(),6),r=.4+s*min(w,h)*.00094
  c.fillStyle=i%4?'#ffe9d9':'#8eccff';c.globalAlpha=(.07+.78*s)*(escort?1:.6);c.beginPath();c.arc(x,y,r*.54,0,PI*2);c.fill()
  if(i%127===0)halo(c,x,y,r*7,i%3?'#7cc4ff':'#ffb179',.49)
 }
 c.globalAlpha=1
 if(!escort){
  for(let i=0;i<2600;i++){
   const x=rng()*w,y=h*(1.04-x/w*.86+(rng()+rng()-1)*.28),r=.24+rng()**6*1.25
   c.fillStyle=i%4?'#0c050d9e':'#c591805e'
   c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
 }
 if(escort){
  c.translate(w*.29,h*.205);c.scale(h,h)
  c.globalCompositeOperation='lighter'
  for(let i=0;i<175;i++){
   const r=.013+.108*rng()**2
   c.strokeStyle=i%4?'#9ebeff2a':'#ffe1b232';c.lineWidth=.0004+rng()*.002
   c.beginPath();c.ellipse(0,0,r,r*.122,-.036,0,PI*2);c.stroke()
  }
  halo(c,0,0,.24,'#478ee4',.43);halo(c,0,0,.081,'#fff5db')
  c.scale(1,.018);halo(c,0,0,.56,'#9cc9fa',.72)
 }
 c.resetTransform();c.globalCompositeOperation='source-over'
}
export function jets(c,w,h,t,flux){
 c.save();c.translate(w*.29,h*.205);c.scale(h,h)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<112;i++){
  const z=(t*(.09+i%5*.03)+i*.073)% .77
  const x=(sin(40*i)+.19*sin(z*45+i))*(.003+z*.14)
  const a=i%2?-1:1
  c.beginPath();c.moveTo(x*.79,a*z*.83)
  c.quadraticCurveTo(x*.91+z*.019*sin(i+t),a*z*.91,x,a*z)
  c.strokeStyle='#ffdbab3e';c.lineWidth=.00082;c.stroke()
 }
 for(let i=0;i<48;i++){
  const r=.014+.0024*i,a=i*2.7+t*.71/(r+.07)
  c.beginPath();c.ellipse(0,0,r,r*.122,-.036,a,a+.93)
  c.lineWidth=.0017;c.strokeStyle=i%2?'#ffe6b66e':'#c2e8ff72';c.stroke()
 }
 halo(c,0,0,.053+flux*.073,'#fffafa');c.restore()
}
