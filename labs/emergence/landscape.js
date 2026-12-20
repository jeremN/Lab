import {channels,carve} from './relief.js'
// Keep canopy, river and road layers in separate channels of the same texture.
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
 let valley,hydrology=''
 function rivers(cities,revision){
  const id=[revision,...cities.filter(c=>c.pop&&c.dam).map(c=>c.k)].join(',')
  if(id===hydrology)return false
  hydrology=id
  const streams=channels(h,cities)
  valley=carve(streams)
  ctx.globalCompositeOperation='multiply'
  ctx.fillStyle='#00ffff';ctx.fillRect(0,0,w,d)
  ctx.globalCompositeOperation='lighter'
  function path(points,width,color){
   ctx.strokeStyle=color;ctx.lineWidth=width*scale
   const x0=points[0][0]
   for(const shift of x0<2?[0,96]:x0>94?[0,-96]:[0]){
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo((x+shift)*w/96,y*d/48)
    ctx.stroke()
   }
  }
  for(const {course,source,width,arms,pool} of streams){
   path(course,width+2.6,'#220000')
   path(course,width,'#ff0000')
   if(source.length)for(let i=0;i<9;i+=3)path(source.slice(i,i+4),width*(.81-i*.084),'#dd0000')
   for(const arm of arms)path(arm,width*.61,'#f30000')
   if(pool)path(pool,3,'#ff0000')
  }
  return true
 }
 const map=new T.CanvasTexture(c)
 map.flipY=false;map.wrapS=T.RepeatWrapping
 // Try nearby settlements in order. Never paint a road across an inlet.
 let count=-1
 function connect(cities,revision){
  const changed=rivers(cities,revision)
  if(count===cities.length&&!changed)return false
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
  return changed
 }
 return {map,forests,connect,valley:(x,y)=>valley(x,y)}
}
