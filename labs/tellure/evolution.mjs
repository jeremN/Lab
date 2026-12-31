// Transport across the welded geodesic mesh. Read the old field throughout each sweep.
export function weather(g){
 const vapor=new Float32Array(g.cells.length)
 for(const c of g.cells){
  let wind=-Infinity,up=c
  for(const id of c.links){
   const b=g.cells[id],k=c.z*b.x-c.x*b.z+(.22+.55*(g.declination||0))*(b.y-c.y)
   if(k>wind){up=b;wind=k}
  }
  const sea=c.h<=g.sea
  const reserve=sea?Math.max(0,(g.sea-c.h-(c.ice||0))/.003):c.wet*.1
  const evap=Math.min(reserve,.09,Math.max(0,c.temp+5)*.0023)*(sea?1:c.wet*.45)*(g.pressure??1)
  const air=(c.air??.28)*.43+(up.air??.28)*.57+evap
  const limit=.19+Math.max(0,c.temp)*.009
  c.rain=Math.min(air,Math.max(0,air-limit)*.42+Math.max(0,c.h-up.h)*air*2)
  c.evap=evap
  vapor[c.id]=air-c.rain
 }
 for(const c of g.cells)c.air=vapor[c.id]
}
export function drift(g){
 const next=new Float32Array(g.cells.length)
 const t=g.years/8e7+g.seed
 let peak=0
 for(const c of g.cells){
  const fault=c.x*Math.cos(t)+c.z*Math.sin(t)+.15*Math.sin(9*c.y+t)
  const side=Math.sign(fault)
  let upstream=c,best=0
  for(const j of c.links){
   const b=g.cells[j],speed=side*(b.x*c.z-b.z*c.x)
   if(speed>best){best=speed;upstream=b}
  }
  const stress=Math.exp(-fault*fault*450)
  const pulse=stress*Math.max(0,Math.sin(c.y*13+11*t)-.82)
  peak=Math.max(peak,pulse)
  next[c.id]=Math.max(-.19,Math.min(.235,c.h*.84+upstream.h*.16+stress*.0018*c.z+pulse*.018))
  if(pulse>.14)c.heat=Math.max(c.heat,.42)
 }
 for(const c of g.cells)c.h=next[c.id]
 g.quake=peak>.14
}
export function graze(g){
 const cells=g.cells
 if(!g.herds)g.herds=cells.filter(c=>c.id%31===0&&c.green>.32&&c.h>g.sea).slice(0,48).map(c=>[c.id,5])
 const next=[]
 for(const [id,n] of g.herds){
  const c=cells[id]
  let best=c,score=-Infinity
  for(const i of [id,...c.links]){
   const b=cells[i],f=b.h>g.sea?b.green-b.heat-Math.abs(b.temp-18)*.012:-5
   if(f>score){best=b;score=f}
  }
  const pop=n+(score>.44?1:score<.14?-1:0)
  if(pop<=0)continue
  best.green=Math.max(0,best.green-.008*pop)
  next.push([best.id,Math.min(12,pop)])
 }
 g.herds=next
}
export function cluster(b,seed){
 const sun=b[0],phase=seed*2.39996
 for(let i=0;i<4;i++){
  const t=phase+i*2.4,r=i===3?54:5+i*10+Math.sin(t),v=Math.sqrt((sun.m+(i===3?22:0))/r)
  b.push({kind:i===3?'star':'world',x:sun.x+r*Math.cos(t),y:Math.sin(t),z:sun.z+r*Math.sin(t),
   vx:sun.vx-v*Math.sin(t),vy:0,vz:sun.vz+v*Math.cos(t),m:i===3?22:.18,r:i===3?1.12:.45+.18*Math.cos(t)})
 }
 return b
}
export function irradiance(b,p,years){
 let flux=0
 for(const s of b)if(s.kind==='sun'||s.kind==='star'){
  flux+=144*(s.m/96)**3*(1+Math.min(2,years/1e10))/Math.max(.1,(s.x-p.x)**2+(s.y-p.y)**2+(s.z-p.z)**2)
 }
 return flux
}
