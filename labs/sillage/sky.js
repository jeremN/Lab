import {random} from './render.js'

// Each sector has one baked, deterministic sky. The same palette lights the hulls.
export const skies={
  binary:{light:[.61,.3,.45],rock:[232,146,101],air:[245,161,96]},
  pulsar:{light:[.1,.42,.67],rock:[74,132,215],air:[135,233,251]},
  belt:{light:[.74,.44,.28],rock:[185,103,72],air:[246,180,102]},
  nebula:{light:[.34,.29,.54],rock:[169,84,202],air:[237,148,174]},
  giant:{light:[.61,.39,.19],rock:[207,132,71],air:[255,195,132]},
  orbit:{light:[.08,.44,.55],rock:[46,139,194],air:[106,250,231]},
  flare:{light:[.84,.22,.07],rock:[250,94,29],air:[255,200,83]},
  well:{light:[.52,.23,.47],rock:[104,62,149],air:[237,147,251]},
  wreck:{light:[.47,.31,.16],rock:[142,106,65],air:[250,203,138]},
  comet:{light:[.073,.45,.37],rock:[33,155,148],air:[85,219,196]},
  relay:{light:[.55,.14,.26],rock:[135,70,100],air:[224,91,131]},
  yard:{light:[.61,.215,.072],rock:[190,65,21],air:[255,143,72]},
  ice:{light:[.095,.35,.61],rock:[54,120,165],air:[133,223,255]},
  moon:{light:[.32,.27,.54],rock:[92,78,144],air:[175,166,255]},
  duel:{light:[.39,.162,.065],rock:[170,62,26],air:[255,165,102]}
}
export function backdrop(canvas,sector='duel',seed=72,aspect=1.44,compact=false,preview=false){
  const palette=skies[sector],{rock,air}=palette
  const rand=random(seed),size=preview?320:compact?960:1500
  const w=canvas.width=Math.round(size*Math.min(1,aspect))
  const h=canvas.height=Math.round(size*Math.min(1,1/aspect))
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h)
  const grid=Float32Array.from({length:65536},rand)
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y),n=ix+iy*256
    let u=x-ix,v=y-iy
    u*=u*(3-2*u);v*=v*(3-2*v)
    return (grid[n&65535]*(1-u)+grid[n+1&65535]*u)*(1-v)+(grid[n+256&65535]*(1-u)+grid[n+257&65535]*u)*v
  }
  function clouds(x,y,octaves){
    let sum=0,gain=.58
    for(let i=0;i<octaves;i++){
      sum+=(noise(x,y)-.5)*gain
      const t=x*1.77-y*1.11
      y=x*1.11+y*1.77;x=t;gain*=.54
    }
    return sum
  }
  const radius=sector==='orbit'?Math.max(w,h)*1.62:Math.max(w*.69,h*.73)
  const empty=sector==='binary'||sector==='pulsar'||sector==='nebula'||sector==='well'||sector==='comet'||sector==='relay'
  const cx=sector==='orbit'?w*.34:empty?-radius*2:w*(sector==='duel'?.34:.46)-radius,cy=sector==='orbit'?h*.42+radius:h*.66
  const span=Math.min(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/span,v=y/span,i=(y*w+x)*4
    const a=(x-cx)/radius,b=(y-cy)/radius,d=Math.sqrt(a*a+b*b)
    const n=clouds(u*2.7+4,v*2.7,5)
    const mist=Math.max(.02,.31+n)*(.11+Math.exp(-((v+u*.88-1.2+n*.64)**2)*3))
    const scatter=Math.exp(-Math.abs(d-1)*35)*.13+Math.exp(-Math.abs(d-1)*270)*.58
    const dust=rand()*3
    let r=2+mist*26+dust,g=5+mist*40+dust,l=12+mist*61+dust
    if(empty){
      const gas=mist*2.8+Math.max(0,n)*.65
      r+=gas*rock[0]*.39;g+=gas*rock[1]*.39;l+=gas*rock[2]*.39
    }
    if(sector==='nebula'||sector==='flare'&&d>1){
      const warp=clouds(u*3.1+n,v*3.1-n,4)
      const strand=clouds(u*5+warp*2.7,v*6+n*3,preview?3:6)
      const arc=Math.sin(4*u+2*v+3*n)+warp*3
      const rim=Math.exp(-Math.abs(arc+strand)*3)
      const dustBand=Math.min(.91,Math.max(0,1.3*strand+warp+.17))
      const weight=sector==='flare'?.35:1
      const fuel=weight*Math.max(0,.42+strand+n)*rim
      const gas=weight*Math.max(0,.31-warp)*Math.exp(-Math.abs(arc)*1.6)
      r=(r+fuel*185+gas*23)*(1-dustBand*.84)
      g=(g+fuel*69+gas*156)*(1-dustBand*.91)
      l=(l+fuel*65+gas*173)*(1-dustBand*.97)
    }
    if(d<1){
      // Project turbulent bands onto a sphere. Compress surface detail at the limb.
      const z=Math.sqrt(1-d*d)
      const lon=Math.atan2(a,z),lat=Math.asin(b)
      const t=clouds(lon*4,lat*4,4)
      const banded=sector==='belt'||sector==='giant'||sector==='ice'||sector==='moon'
      const belt=lat*27+lon*4+t*2
      const f=banded?clouds(lon*3,belt,6)+.14*Math.sin(belt*2):
        clouds(lon*7+t*2,lat*8+t,7)+.21*clouds(lon*50,lat*46,4)
      const terrain=.88+f*.79+t*.42+dust*.014
      const sun=Math.max(0,.82*a-.39*b-.37*z)
      const haze=Math.max(0,f-.09)*.75
      const daylight=Math.sqrt(sun)*terrain
      r=6+daylight*(rock[0]+87*haze)
      g=6+daylight*(rock[1]+106*haze)
      l=13+daylight*(rock[2]+115*haze)
      if(sector==='flare'){
        const fire=Math.max(.08,.75+f*.79+t*.51)
        r=255*fire;g=fire*102;l=fire*32
      }
      if(sector==='orbit'){
        const veil=Math.exp(-Math.abs(b+.965+.01*Math.sin(a*33)+.008*t)*120)
        g+=veil*(68+52*Math.sin(135*a));l+=veil*64
        if(f>.14&&t>.08&&dust>2.65){r+=154;g+=93;l+=23}
      }
      if(!banded&&sun<.12&&t>.08&&f>.12&&dust>2.66){
        r+=83;g+=51;l+=12
      }
    }else if(dust>2.996){
      const star=rand()**3*160
      r+=star;g+=star;l+=star
    }
    if(sector==='ice'||sector==='giant'||sector==='orbit'){
      const aurora=Math.exp(-Math.abs(d-.982+.017*Math.sin(23*a+5*n))*96)
        *Math.max(0,.7-b)*(.52+.48*Math.sin(a*323+n*31))
      g+=aurora*88;l+=aurora*62;r+=aurora*19
    }
    const rim=scatter*(sector==='flare'?2:Math.max(0,.99*a-.45*b))
    im.data[i]=r+rim*air[0];im.data[i+1]=g+rim*air[1];im.data[i+2]=l+rim*air[2];im.data[i+3]=255
  }
  if(sector==='flare'){
    // The solar wind enters from the right in simulation coordinates.
    const pixels=new Uint32Array(im.data.buffer)
    for(let y=0;y<h;y++)for(let x=0;x<w/2;x++){
      const i=y*w+x,j=y*w+w-1-x,a=pixels[i]
      pixels[i]=pixels[j];pixels[j]=a
    }
  }
  ctx.putImageData(im,0,0)
  for(let i=0;i<410;i++){
    const x=rand()*w,y=rand()*h
    if(Math.hypot((sector==='flare'?w-x:x)-cx,y-cy)<radius)continue
    const r=rand()**6
    ctx.fillStyle='rgba(222,242,255,'+(.35+r*.65)+')'
    ctx.fillRect(x,y,.6+r*1.6,.6+r*1.6)
    if(r>.63){
      const g=ctx.createRadialGradient(x,y,0,x,y,8)
      g.addColorStop(0,'#aaeaff99');g.addColorStop(1,'#468dff00')
      ctx.fillStyle=g;ctx.fillRect(x-8,y-8,16,16)
    }
  }
  // Distinct distant landmarks. The accretion disc is scenery only.
  if(sector==='relay'){
    const x=w*.29,y=h*.32,r=span*.145
    ctx.save();ctx.translate(x,y);ctx.rotate(-.27)
    const halo=ctx.createRadialGradient(0,0,r*.5,0,0,r*2.9)
    halo.addColorStop(0,'#000000');halo.addColorStop(.21,'#fdac75');halo.addColorStop(.26,'#d44086a8');halo.addColorStop(1,'#42086600')
    ctx.fillStyle=halo;ctx.fillRect(-3*r,-3*r,6*r,6*r)
    for(let i=0;i<200;i++){
      const radius=r*(1.15+rand()*2.9)
      ctx.strokeStyle='rgba(255,'+Math.floor(70+rand()*162)+',141,'+(.033+rand()*.16)+')'
      ctx.lineWidth=r*.02;ctx.beginPath()
      ctx.ellipse(0,0,radius,radius*.14,0,Math.PI,2*Math.PI);ctx.stroke()
    }
    ctx.fillStyle='#020107';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#ffddb7';ctx.stroke()
    for(let i=0;i<200;i++){
      const radius=r*(1.15+rand()*2.9)
      ctx.strokeStyle='rgba(255,'+Math.floor(90+rand()*161)+',161,'+(.04+rand()*.22)+')'
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*.14,0,0,Math.PI);ctx.stroke()
    }
    ctx.restore()
  }
  // Backlight and a restrained horizontal diffraction streak.
  const sx=w*(sector==='flare'?.32:.79),sy=h*.225
  const halo=ctx.createRadialGradient(sx,sy,0,sx,sy,span*.21)
  halo.addColorStop(0,'#ffffff');halo.addColorStop(.025,'#e5f7ff')
  halo.addColorStop(.12,'#b3dcff77');halo.addColorStop(.39,'#649fc632');halo.addColorStop(1,'#619dc700')
  ctx.fillStyle=halo;ctx.fillRect(0,0,w,h)
  if(!compact){
    ctx.save();ctx.globalCompositeOperation='lighter'
    const beam=ctx.createRadialGradient(sx,sy,0,sx,sy,span*.88)
    beam.addColorStop(0,'#ffe8c91c');beam.addColorStop(1,'#abcfff00')
    ctx.fillStyle=beam
    for(let i=0;i<38;i++){
      const angle=2+rand()*.83
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.arc(sx,sy,span*.88,angle,angle+rand()*.053);ctx.fill()
    }
    ctx.restore()
  }
  const flare=ctx.createLinearGradient(sx-span*.29,0,sx+span*.29,0)
  flare.addColorStop(0,'#97ceff00');flare.addColorStop(.5,'#c7e9ffaa');flare.addColorStop(1,'#97ceff00')
  ctx.fillStyle=flare;ctx.fillRect(sx-span*.29,sy-1,span*.58,1.5)
  if(sector==='giant'){
    for(const [a,b,size] of [[.67,.31,.053],[.79,.4,.019]]){
      const x=w*a,y=h*b,r=span*size
      const light=ctx.createRadialGradient(x+r*.68,y-r*.56,0,x+r*.55,y-r*.48,r*1.35)
      light.addColorStop(0,'#ffe5bc');light.addColorStop(.38,'#9b795a')
      light.addColorStop(.58,'#292632');light.addColorStop(1,'#0b1425')
      ctx.fillStyle=light;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
    }
  }
  if(sector==='ice'||sector==='giant'){
    ctx.translate(cx,cy);ctx.rotate(-.29);ctx.scale(radius,radius*.183)
    for(let k=0;k<280;k++){
      const r=1.12+rand()*.63
      if(r>1.39&&r<1.46)continue
      ctx.strokeStyle='rgba(176,216,239,'+(.009+.065*rand())+')'
      ctx.lineWidth=.004+rand()*.008
      ctx.beginPath();ctx.arc(0,0,r,-Math.acos(Math.sqrt((1/(r*r)-.183**2)/(1-.183**2))),Math.PI);ctx.stroke()
    }
  }
}

// A single visible sky also supplies the lens and the photo exporter.
// Keep one snapshot only while fading. A superseding request starts from
// the actual mix on screen, even during rotation or a rapid return trip.
export function skyPainter(canvas){
  const c=canvas.getContext('2d')
  let worker,revision=0,last='',ready=false,from,target,start,elapsed,targetDuration
  function cover(image){
    const w=canvas.width,h=canvas.height,k=Math.max(w/image.width,h/image.height)
    c.drawImage(image,(w-image.width*k)/2,(h-image.height*k)/2,image.width*k,image.height*k)
  }
  function stage(image,ms){
    target=image
    from=document.createElement('canvas')
    from.width=canvas.width;from.height=canvas.height
    from.getContext('2d').drawImage(canvas,0,0)
    const ratio=Math.max(1,Math.max(from.width,from.height)/Math.max(image.width,image.height))
    canvas.width=Math.round(image.width*ratio)
    canvas.height=Math.round(image.height*ratio)
    cover(from)
    start=null;elapsed=0
    targetDuration=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?180:ms
  }
  function update(now){
    if(!target)return false
    if(start!==null)elapsed+=Math.min(64,Math.max(0,now-start))
    start=now
    const t=Math.min(1,elapsed/targetDuration)
    if(t<1){
      cover(from)
      c.globalAlpha=t*t*(3-2*t)
      cover(target)
      c.globalAlpha=1
    }else{
      canvas.width=target.width;canvas.height=target.height
      c.drawImage(target,0,0)
      target.close?.();target=from=null
    }
    return true
  }
  function paint(sector,seed,aspect,compact){
    const key=[sector,seed,Math.round(aspect*10),compact].join('/')
    if(last===key)return
    last=key
    const id=++revision,args=[sector,seed,aspect,compact]
    worker?.terminate()
    target?.close?.()
    target=from=null
    function accept(image){
      if(id!==revision){image.close?.();return}
      if(!ready){
        canvas.width=image.width;canvas.height=image.height
        c.drawImage(image,0,0);image.close?.();ready=true
      }else{
        const remaining=target?targetDuration-elapsed:0
        target?.close?.()
        stage(image,Math.max(image.width<=320&&image.height<=320?850:460,remaining))
      }
    }
    const direct=()=>{
      const buffer=document.createElement('canvas')
      backdrop(buffer,...args);accept(buffer)
    }
    if(!globalThis.OffscreenCanvas||!import.meta.url.endsWith('/sky.js'))return direct()
    try{
      worker=new Worker(import.meta.url,{type:'module'})
      worker.onmessage=({data})=>{
        accept(data.image)
        if(id===revision&&data.final)worker.terminate()
      }
      worker.onerror=()=>{if(id===revision){worker.terminate();direct()}}
      worker.postMessage(args)
    }catch{direct()}
  }
  paint.update=update
  return paint
}
if(typeof document==='undefined'&&typeof self!=='undefined'){
  self.onmessage=({data})=>{
    const canvas=new OffscreenCanvas(1,1)
    for(const preview of [true,false]){
      backdrop(canvas,...data,preview)
      const image=canvas.transferToImageBitmap()
      self.postMessage({image,final:!preview},[image])
    }
  }
}
