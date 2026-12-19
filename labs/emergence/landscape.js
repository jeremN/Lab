// Trace tributaries down a refined copy of the simulation relief. The atlas
// is static for a seed. Red stores water, green stores canopy coverage, blue stores overland roads.
export function landscape(T,sample,h,rng,small){
 const c=document.createElement('canvas'),w=c.width=small?1536:3072,d=c.height=w/2
 const ctx=c.getContext('2d')
 ctx.fillStyle='black';ctx.fillRect(0,0,w,d)
 const scale=w/1536
 const forests=[]
 for(let i=0;i<3800;i++){
  const u=rng(),v=.12+.76*rng(),z=sample(h,u,v)
  if(z<.065||z>.67)continue
  const size=4+rng()*12
  const tint=rng()
  forests.push({u,v,size,tint})
  for(let j=0;j<10;j++){
   const x=u*w+(rng()-.5)*size*scale*1.8,y=v*d+(rng()-.5)*size*scale
   const r=(.18+.36*rng())*size*scale
   const brush=ctx.createRadialGradient(x,y,0,x,y,r)
   brush.addColorStop(0,'#00ff00be');brush.addColorStop(1,'#00ff0000')
   ctx.fillStyle=brush
   for(const offset of [0,x<w/2?w:-w]){
    if(offset&&x>r&&x<w-r)continue
    ctx.save();ctx.translate(offset,0);ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()
   }
  }
 }
 ctx.lineCap=ctx.lineJoin='round'
 const used=new Set()
 const key=(x,y)=>Math.round(y*384)*768+(Math.round(x*768)%768+768)%768
 for(let i=0;i<950;i++){
  let u=rng(),v=.14+.72*rng(),z=sample(h,u,v)
  if(z<.42||z>.92)continue
  const line=[[u,v]]
  for(let step=0;step<110&&z>0;step++){
   let x=u,y=v,best=z
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,tx=u+Math.cos(a)/512,ty=v+Math.sin(a)/256
    if(ty<.02||ty>.98)continue
    const t=sample(h,tx,ty)+.012*rng()
    if(t<best){best=t;x=tx;y=ty}
   }
   if(x===u&&y===v)break
   u=x;v=y;z=sample(h,u,v)
   line.push([u,v])
   if(used.has(key(u,v)))break
  }
  if(line.length<6||z>0&&!used.has(key(u,v)))continue
  ctx.strokeStyle='#ff0000'
  for(let j=1;j<line.length;j++){
   const [x,y]=line[j],[px,py]=line[j-1]
   used.add(key(x,y))
   ctx.lineWidth=scale*(.78+Math.min(1.7,j*.055))
   const bend=(rng()-.5)*.003
   for(const shift of [0,x<.5?1:-1]){
    if(shift&&x>.01&&x<.99)continue
    ctx.beginPath();ctx.moveTo((px+shift)*w,py*d)
    ctx.quadraticCurveTo(((x+px)*.5+shift+bend)*w,((y+py)*.5-bend)*d,(x+shift)*w,y*d)
    ctx.stroke()
   }
  }
 }
 const map=new T.CanvasTexture(c)
 map.flipY=false;map.wrapS=T.RepeatWrapping
 // Try nearby settlements in order. Never paint a road across an inlet.
 let count=-1
 function connect(cities){
  if(count===cities.length)return
  if(count>=0){
   ctx.globalCompositeOperation='multiply'
   ctx.fillStyle='#ffff00';ctx.fillRect(0,0,w,d)
  }
  count=cities.length
  const sites=cities.map(c=>[c.k%96/96,(Math.floor(c.k/96)+.5)/48])
  ctx.globalCompositeOperation='lighter'
  ctx.strokeStyle='#0000ff';ctx.lineWidth=1.05*scale
  const seen=new Set()
  for(const [i,[u,v]] of sites.entries()){
   const candidates=[]
   for(const [j,[x,y]] of sites.entries()){
    if(i===j)continue
    const dx=x-u-Math.round(x-u),dy=y-v,dist=Math.hypot(dx*2,dy)
    if(dist<.195)candidates.push({j,dx,dy,dist})
   }
   candidates.sort((a,b)=>a.dist-b.dist)
   for(const {j,dx,dy} of candidates){
    const pair=Math.min(i,j)*128+Math.max(i,j)
    if(seen.has(pair))break
    const path=[]
    for(let n=0;n<=36;n++){
     const t=n/36,bend=Math.sin(t*Math.PI)*Math.cos(t*7+i)*.044
     const x=u+dx*t+dy*bend*.5,y=v+dy*t-dx*bend*2
     if(sample(h,x,y)<.018)break
     path.push([x,y])
    }
    if(path.length!==37)continue
    seen.add(pair)
    for(const offset of [0,u<.5?1:-1]){
     ctx.beginPath()
     for(const [x,y] of path)ctx.lineTo((x+offset)*w,y*d)
     ctx.stroke()
    }
    break
   }
  }
  map.needsUpdate=true
 }
 return {map,forests,connect}
}
