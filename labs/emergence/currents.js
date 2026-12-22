import {emissions} from './air.js'
// One seasonal step on the same cylindrical grid as rain and drainage.
// Surface heat is stored in tenths of a degree. Pollution is a local index.
const {floor,min,max,round,sin,cos,PI}=Math
export function flowAt(x,y){
 const lat=(y+.5)/48-.5
 const a=2*PI*x/96
 return [sin(6*PI*Math.abs(lat)-1.2)+.32*sin(a*3),.65*cos(3*a+lat*8)*cos(PI*lat)]
}
export function transport(g,h,ambient){
 const n=h.length,prev=g.currents
 const heat=Array(n),haze=Array(n),offset=Array(n).fill(0)
 const source=new Float32Array(n)
 for(const c of g.cities)if(c.pop)source[c.k]=emissions(c)
 let sinks=0
 for(let k=0;k<n;k++){
  const y=floor(k/96),x=k%96
  const west=k-x+(x+95)%96,east=k-x+(x+1)%96
  const up=Math.abs(y-24)>9&&Math.abs(y-24)<20?west:east
  const cover=g.waterways?.cover[k]||0
  const mass=(prev?.haze[k]||0)*.62+(prev?.haze[up]||0)*.38
  haze[k]=min(100,round(source[k]+mass*(.92-.003*g.rain[k]-.0015*cover)))
  if(h[k]>0){sinks+=cover/100;heat[k]=0;continue}
  const [u,v]=flowAt(x,y)
  const initial=ambient(k)*10
  const own=prev?.heat[k]??initial
  const from=i=>h[i]<=0?(prev?.heat[i]??ambient(i)*10):own
  const advected=own+.36*Math.abs(u)*(from(u>0?west:east)-own)+.32*Math.abs(v)*(from(v>0?k-96:k+96)-own)
  heat[k]=round(max(-18,.77*advected+.23*initial))
  offset[k]=round((heat[k]-initial)*.38)
 }
 for(let k=0;k<n;k++)if(h[k]>0){
  let sum=0,count=0
  const x=k%96
  for(const i of [k-x+(x+95)%96,k-x+(x+1)%96,k-96,k+96]){
   if(h[i]<=0){sum+=heat[i];count++}
  }
  if(count)offset[k]=round(.18*(sum/count-ambient(k)*10))
 }
 g.currents={heat,haze,offset,sinks:round(sinks)}
}
export function climateMoves(g,links,turn){
 g.displacements??=[]
 const access=new Map(g.cities.map((c,i)=>[c,links[i]||[]]))
 const roads=new Map()
 for(const l of Object.values(g.roads||{})){
  if(!l.level||l.kind==='mer')continue
  for(const [a,b] of [[l.a,l.b],[l.b,l.a]]){
   if(!roads.has(a))roads.set(a,new Set())
   roads.get(a).add(b)
  }
 }
 g.transits=0
 for(const [i,c] of g.cities.entries()){
  if(!c.pop)continue
  if(c.flood||c.desert||c.water<10)c.stress=min(8,(c.stress||0)+1)
  else c.stress=max(0,(c.stress||0)-1)
  if(c.stress<3||c.pop<5||turn%3)continue
  const safe=q=>q.pop&&!q.flood&&!q.desert&&q.water>30&&q.grain>2*q.pop&&q.pop<q.depot.housing
  let host=links[i].find(safe),via=null
  if(!host)for(const hub of links[i]){
   if(!hub.pop||hub.flood||!roads.get(c.k)?.has(hub.k))continue
   host=access.get(hub)?.find(q=>q!==c&&safe(q)&&roads.get(hub.k)?.has(q.k))
   if(host){via=hub;break}
  }
  if(!host)continue
  const n=min(2,host.depot.housing-host.pop)
  c.pop-=n;host.pop+=n;g.migrants+=n
  if(via){
   g.transits+=n
   g.displacements.push([c.k,via.k,n],[via.k,host.k,n])
  }else g.displacements.push([c.k,host.k,n])
 }
}
export function winds(ctx,project,time,zoom,h){
 ctx.save()
 ctx.lineWidth=1.6;ctx.strokeStyle='#cfffffe0';ctx.beginPath()
 const stride=zoom>3?1:3
 for(let y=2;y<46;y+=stride)for(let x=0;x<96;x+=stride){
  const k=y*96+x
  if(h[k]>0)continue
  const [u,v]=flowAt(x,y)
  const t=(time*.32+(k*.618)%1)%1-.5
  const at=s=>project((x+s*u)*PI/48,((y+.5+s*v)/48-.5)*PI,.0007)
  const a=at(t-.48),b=at(t)
  if(!a||!b)continue
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  ctx.moveTo(...a);ctx.lineTo(...b)
  for(const d of [-.61,.61]){
   ctx.moveTo(...b);ctx.lineTo(b[0]-4*cos(angle+d),b[1]-4*sin(angle+d))
  }
 }
 ctx.stroke();ctx.restore()
}
