// Local volumes, in sector units or km. Three depth bands are integrated
// once, then projected independently so camera motion separates the strata.
const {sin,cos,hypot,max,min,floor}=Math
export const clouds=[
 {x:-2700,y:-1540,z:100,r:1320},
 {x:3260,y:1230,z:-250,r:1650},
 {x:470,y:3730,z:320,r:1180}
]
export function ion(p){
 let depth=0
 for(const b of clouds)depth=max(depth,1-hypot(p.x-b.x,p.y-b.y,(p.z||0)-b.z)/b.r)
 return min(1,depth*1.7)
}
const cache=[]
function bake(layer,low){
 const key=layer+(low?3:0)
 if(cache[key])return cache[key]
 const n=low?86:164
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(n,n)
 const table=new Float32Array(4096)
 let seed=217
 for(let i=0;i<table.length;i++)table[i]=(seed=seed*16807%2147483647)/2147483647
 function noise(x,y,z){
  const i=floor(x),j=floor(y),k=floor(z),u=x-i,v=y-j,w=z-k
  const p=(i+37*j+653*k)&4095
  const row=a=>table[a&4095]*(1-u)+table[(a+1)&4095]*u
  return (row(p)*(1-v)+row(p+37)*v)*(1-w)+(row(p+653)*(1-v)+row(p+690)*v)*w
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*2/n-1,v=y*2/n-1
  if(u*u+v*v>=1)continue
  let depth=0
  for(let i=0;i<5;i++){
   const z=(layer-1)*.52+i*.11-.22
   const warp=noise(u*3,v*3,z*3)
   const f=noise(5*u+warp,5*v-warp,z*4)+.48*noise(u*14,v*15,z*13)+.24*noise(u*39,v*36,z*31)+.13*noise(u*81,v*75,z*64)
   depth+=max(0,f-.74)*max(0,1-u*u-v*v-z*z)
  }
  const a=4*(x+y*n),light=1-.46*u-.31*v
  image.data[a]=(layer===1?202:62)*light
  image.data[a+1]=(layer===1?124:152)*light
  image.data[a+2]=(layer===1?85:222)*light
  image.data[a+3]=min(210,depth*145)
 }
 ctx.putImageData(image,0,0)
 return cache[key]=canvas
}
const wrecks=new WeakMap()
export function mist(ctx,game,project,unit,w,h,{tactical=false,low=false,flashes=[],pilots=[],still=false}={}){
 ctx.save();ctx.globalCompositeOperation='screen'
 const t=still?0:game.time*(tactical?.003:.08)
 const ratio=tactical?1:.00265
 for(const [j,b] of clouds.entries()){
  for(const k of low?[1]:[0,1,2]){
   const depth=k-1
   const q={x:(b.x+depth*224+80*cos(t+j))*ratio,y:(b.y+depth*95+65*sin(t+j))*ratio,z:(b.z+depth*b.r*.53)*ratio}
   const p=project(q),r=b.r*ratio*unit(q)*(1.34+.1*depth)
   if(p.out||r<2||p.x+r<0||p.y+r<0||p.x-r>w||p.y-r>h||r>max(w,h)*90)continue
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(j*2.7+depth*.46+.14*sin(t))
   ctx.globalAlpha=(low?.74:.53)*min(1,4*max(w,h)/r)
   ctx.drawImage(bake(k,low),-r,-r,r*2,r*2)
   ctx.restore()
  }
 }
 const now=game.time
 let history=wrecks.get(game)
 if(!history||history.time>now){history={time:now,items:[],seen:new WeakSet()};wrecks.set(game,history)}
 history.time=now
 for(const e of flashes){
  if(history.seen.has(e))continue
  history.seen.add(e)
  if(e.large||/Rupture|réacteur/.test(e.type))history.items.push({...e,born:now})
 }
 const duration=tactical?260:18
 history.items=history.items.filter(e=>now-e.born<duration).slice(-10)
 for(const e of history.items){
  const u=(now-e.born)/duration,p=project(e),r=unit(e)*(tactical?1+220*u:.7+3*u)
  if(p.out||r>3*max(w,h))continue
  ctx.globalAlpha=.73*(1-u)
  ctx.drawImage(bake(1,low),p.x-r,p.y-r,2*r,2*r)
 }
 function light(q,r,alpha,hot){
  const p=project(q)
  if(p.out||!(r>0))return
  r=min(max(w,h),r)
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r)
  g.addColorStop(0,hot?'#ffae63':'#71dfff');g.addColorStop(1,'#00000000')
  ctx.globalAlpha=min(1,max(0,alpha));ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2)
 }
 for(const q of pilots)if(q.hp&&q.thrust>0){
  const density=ion({x:q.x/ratio,y:q.y/ratio,z:(q.z||0)/ratio})
  if(density)light(q,unit(q)*(tactical?240:1.75),density*.32*min(1,q.thrust),false)
 }
 for(const e of flashes.slice(-6))light(e,unit(e)*(tactical?110:e.r),.43*(1-(tactical?(now-e.time)/14:e.age/.85)),true)
 ctx.restore()
}
