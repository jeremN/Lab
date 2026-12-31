import {outcome} from './impacts.mjs'
import {weather,drift,graze} from './evolution.mjs?v=15'
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
export const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function noise(x,y,z){
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z)
 const f=t=>t*t*(3-2*t)
 const u=f(x-a),v=f(y-b),w=f(z-c)
 let n=0
 for(let i=0;i<8;i++){
  let h=Math.imul(a+(i&1),1597334677)^Math.imul(b+(i>>1&1),3812015801)^Math.imul(c+(i>>2),2798796415)
  h=Math.imul(h^h>>>16,2246822507)
  n+=((h^h>>>13)>>>0)/4294967296*(i&1?u:1-u)*(i&2?v:1-v)*(i&4?w:1-w)
 }
 return n
}
// Shared vertices keep drainage and brushes continuous across all twenty faces.
export function mesh(detail=5){
 const t=(1+Math.sqrt(5))/2
 const vertices=[],faces=[]
 function add(x,y,z){
  const l=Math.hypot(x,y,z)
  return vertices.push({x:x/l,y:y/l,z:z/l,links:[]})-1
 }
 for(const i of [-1,1])for(const j of [-t,t]){add(i,j,0);add(0,i,j);add(j,0,i)}
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){
  const a=vertices[i],b=vertices[j],c=vertices[k]
  if(Math.min(dot(a,b),dot(b,c),dot(c,a))<.4)continue
  const orient=a.x*(b.y*c.z-b.z*c.y)+a.y*(b.z*c.x-b.x*c.z)+a.z*(b.x*c.y-b.y*c.x)
  faces.push(...(orient>0?[i,j,k]:[i,k,j]))
 }
 for(let d=0;d<detail;d++){
  const old=faces.splice(0),cache=new Map()
  function midpoint(i,j){
   const key=Math.min(i,j)*100000+Math.max(i,j)
   if(!cache.has(key)){
    const a=vertices[i],b=vertices[j]
    cache.set(key,add(a.x+b.x,a.y+b.y,a.z+b.z))
   }
   return cache.get(key)
  }
  for(let i=0;i<old.length;i+=3){
   const [a,b,c]=old.slice(i,i+3),x=midpoint(a,b),y=midpoint(b,c),z=midpoint(c,a)
   faces.push(a,x,z,x,b,y,z,y,c,x,y,z)
  }
 }
 for(let i=0;i<faces.length;i++)vertices[faces[i]].links.push(faces[i%3===2?i-2:i+1])
 return {vertices,faces}
}
export function planet(geo,seed){
 const rand=random(seed),offset=rand()*200
 const cells=geo.vertices.map(({x,y,z,links},id)=>{
  let h=-.006
  for(let f=2.2,a=.32;f<80;f*=2.13,a*=.54)h+=a*(noise(x*f+offset,y*f,z*f)-.5)
  return {id,x,y,z,links,h:clamp(h,-.16,.145),wet:rand(),green:rand()*.65,heat:0,flow:0,temp:0,to:-1}
 })
 return {cells,seed,years:0,temp:0,sea:0}
}
export function brush(g,p,tool,radius,strength=1){
 for(const c of g.cells){
  const d=Math.sqrt(Math.max(0,2-2*dot(c,p)))/radius
  if(d>=1)continue
  const power=(1-d*d)**2*strength
  if(tool==='rain')c.wet=clamp(c.wet+power)
  if(tool==='forest'){c.green=clamp(c.green+power);c.wet=clamp(c.wet+power*.6)}
  if(tool==='mountain')c.h+=power*.029
  if(tool==='sea')c.h-=power*.035
  if(tool==='lava'){c.lava=Math.min(.06,(c.lava||0)+power*.041);c.h+=power*.025;c.heat=clamp(c.heat+power*2);c.green=0}
  if(tool==='impact'){
   c.h+=strength*(.041*Math.exp(-((d-.7)**2)*120)-.15*(1-d)**2)
   c.heat=clamp(c.heat+power*2);c.green=0
  }
  c.h=clamp(c.h,-.19,.235)
 }
}
export function climate(g,erosion=true){
 const cells=g.cells
 if(erosion&&g.years%500000===0&&g.years)drift(g)
 weather(g)
 const wet=new Float32Array(cells.length),grass=new Float32Array(cells.length)
 for(const c of cells){
  let water=0,plants=0,low=c
  for(const id of c.links){
   const b=cells[id]
   if(b.h<low.h)low=b
   water+=b.wet;plants+=b.green
  }
  c.temp=31+g.temp-(g.winter||0)+80*(g.fire||0)+24*c.y*(g.declination||0)-16*(1-(g.pressure??1))-180*(c.ice||0)+(g.forcing||0)-49*Math.abs(c.y)**1.65-191*Math.max(0,c.h-g.sea)+c.heat*50
  const frost=c.temp<0,land=c.h>g.sea
  const rain=.009+c.rain*.95-c.evap*.23
  wet[c.id]=land?clamp(.65*c.wet+.32*water/c.links.length+rain-.00091*Math.max(0,c.temp)):1
  const fertile=land&&c.temp>1&&c.temp<39&&c.heat<.12
  grass[c.id]=fertile?clamp(c.green*.91+.035*plants/c.links.length+.07*wet[c.id]):c.green*.61
  c.flow=land&&!frost?Math.max(0,wet[c.id]-.38):0;c.to=low===c?-1:low.id
 }
 const order=cells.slice().sort((a,b)=>b.h-a.h)
 for(const c of order){
  if(c.to!==-1&&c.h>g.sea){
   const b=cells[c.to]
   b.flow+=c.flow*.94
   if(erosion&&c.flow>1){
    const dh=Math.min(.00018,(c.h-b.h)*.025,c.flow*.000012)
    if(dh>0){c.h-=dh;b.h+=dh*.55}
   }
  }
  c.green=grass[c.id];c.wet=wet[c.id];c.heat*=.966
 }
 if(erosion){graze(g);g.years+=25000}
}
export function nearest(cells,p){
 let best=-2,index=0
 for(const c of cells){const d=dot(c,p);if(d>best){best=d;index=c.id}}
 return cells[index]
}
export function tectonics(g){
 for(const c of g.cells){
  const k=c.x+.21*Math.sin(8*c.z+g.seed)
  c.h=clamp(c.h+.038*Math.exp(-k*k*95)-.027*Math.exp(-((k-.13)**2)*170),-.19,.235)
  if(Math.abs(k)<.035&&c.z>0)c.heat=.9
 }
}
export function system(){
 return [{x:-12,y:0,z:0,vx:0,vy:0,vz:0,m:96,r:1.55,kind:'sun'},
 {x:0,y:0,z:0,vx:0,vy:0,vz:Math.sqrt(97/12),m:1,r:1,kind:'home'},
 {x:2.55,y:0,z:0,vx:0,vy:.13,vz:Math.sqrt(97/12)+.61,m:.004,r:.163,kind:'moon'},
 {x:-31,y:.8,z:0,vx:0,vy:0,vz:-Math.sqrt(96/19),m:.35,r:.71,kind:'world'}]
}
function kick(bodies,dt){
 for(const a of bodies)for(const b of bodies)if(a!==b){
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
  const k=dt*b.m/Math.max(.05,Math.hypot(x,y,z))**3
  a.vx+=k*x;a.vy+=k*y;a.vz+=k*z
 }
}
export function orbit(bodies,dt,collide){
 kick(bodies,dt*.5)
 for(const a of bodies){a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt}
 kick(bodies,dt*.5)
 const hits=[]
 for(let i=0;i<bodies.length;i++)for(let j=bodies.length-1;j>i;j--){
  const a=bodies[i],b=bodies[j]
  if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>a.r+b.r)continue
  // The star and the editable planet are permanent anchors.
  if(i===0&&j===1)continue
  const mass=a.m+b.m
  const hit=outcome(a,b)
  for(const k of ['x','y','z'])a[k]+=(b[k]-a[k])*b.m/mass
  for(const k of ['vx','vy','vz'])a[k]=(a[k]*a.m+b[k]*b.m)/mass
  if(i>1&&!b.fall&&b.m>a.m&&!(a.kind==='moon'&&b.kind==='rock'))a.kind=b.kind
  a.m=mass
  if(i>1)a.r=Math.cbrt(a.r**3+b.r**3)
  bodies.splice(j,1);if(collide)hits.push([a,b,hit])
 }
 for(const hit of hits)collide(...hit)
}
export function snapshot(g,bodies){
 return JSON.stringify({v:1,seed:g.seed,years:g.years,sea:g.sea,temp:g.temp,bodies,herds:g.herds,ring:g.ring,
  axis:g.axis,dust:g.dust,fire:g.fire,water:g.water,pressure:g.pressure,tilt:g.tilt,rotation:g.rotation,
  strata:g.cells.flatMap(c=>c.ice||c.lava||c.reservoir?[[c.id,c.ice||0,c.lava||0,c.reservoir||0]]:[]),
  cells:g.cells.map(c=>[c.h,c.wet,c.green,c.heat,c.air??.28].map(n=>Math.round(n*1e5)))})
}
export function recover(geo,raw){
 const a=JSON.parse(raw)
 if(a.v!==1||!Number.isInteger(a.seed)||!Number.isFinite(a.years)||Math.abs(a.sea)>.15||!Number.isFinite(a.sea)||!Number.isFinite(a.temp)||a.cells.length!==geo.vertices.length||
  a.bodies.length>18||a.bodies[0].kind!=='sun'||a.bodies[1].kind!=='home'||!a.bodies.every(b=>b.r>0&&b.m>0&&[b.x,b.y,b.z,b.vx,b.vy,b.vz,b.m,b.r].every(Number.isFinite)))throw Error('Monde incompatible')
 const g=planet(geo,a.seed)
 for(const c of g.cells){
  const v=a.cells[c.id]
  if(![4,5].includes(v.length)||!v.every(n=>Number.isInteger(n)&&Math.abs(n)<=100001))throw Error('Cellule invalide')
  ;[c.h,c.wet,c.green,c.heat,c.air=.28]=v.map(n=>n/1e5)
 }
 for(const [k,l,h] of [['dust',0,5],['fire',0,3],['water',0,.5],['pressure',0,1],['tilt',0,180],['rotation',.1,5]]){
   if(a[k]===undefined)continue
   if(!Number.isFinite(a[k])||a[k]<l||a[k]>h)throw Error('Climat invalide')
   g[k]=a[k]
 }
 if(Array.isArray(a.axis)&&a.axis.length===3&&a.axis.every(Number.isFinite)&&Math.abs(Math.hypot(...a.axis)-1)<.001)g.axis=a.axis
 if(Array.isArray(a.ring)&&a.ring.length===3&&a.ring.every(Number.isFinite)&&Math.abs(Math.hypot(...a.ring)-1)<.001)g.ring=a.ring
 if(a.strata){
   if(!Array.isArray(a.strata)||a.strata.length>g.cells.length)throw Error('Couches invalides')
   for(const [i,...v] of a.strata){
     if(!Number.isInteger(i)||!g.cells[i]||v.length!==3||!v.every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('Couches invalides')
     ;[g.cells[i].ice,g.cells[i].lava,g.cells[i].reservoir]=v
   }
 }
 if(a.herds){
  if(!Array.isArray(a.herds)||a.herds.length>48||!a.herds.every(([i,n])=>Number.isInteger(i)&&g.cells[i]&&Number.isInteger(n)&&n>=1&&n<=12))throw Error('Faune invalide')
  g.herds=a.herds
 }
 return {g:Object.assign(g,{years:a.years,temp:a.temp,sea:a.sea}),bodies:a.bodies}
}
// Fixed-step forecast. Stop drawing each path when its body is absorbed.
export function forecast(bodies,steps=960){
 const copy=bodies.map(b=>({...b})),tracks=new Map(copy.map(b=>[b,[]]))
 for(let i=0;i<steps;i++){
  if(i%4===0)for(const b of copy)tracks.get(b).push(b.x,b.y,b.z)
  orbit(copy,.035)
 }
 return Array.from(tracks.values())
}
