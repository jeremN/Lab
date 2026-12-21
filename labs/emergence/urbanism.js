// Plan the settlement once. Neither a change in the dominant trade route
// nor a later earthquake should rotate the old town or move its streets.
const {min,max,round,floor,ceil,cos,sin,PI,atan2}=Math
export const works={build:'Extension',renew:'Rénovation',convert:'Reconversion commerciale',demolish:'Démolition'}
export const mobility=['Équilibre','Bus renforcés','Tramway','Fret prioritaire']
export const targetLots=c=>min(50,max(3,ceil(c.pop*.31))+2*max(0,(c.depot?.blocks||0)-(c.depot?.damage||0)))
function survey(c,h,near){
 const k=c.k,x=k%96,y=floor(k/96)
 const east=h[k+(x===95?-95:1)],west=h[k+(x===0?95:-1)]
 const gx=(east-west)*.5,gy=((h[k+96]??h[k])-(h[k-96]??h[k]))*.5
 const contour=atan2(gx,-gy)
 const dx=near?(near.k%96-x+144)%96-48:0
 const route=near?atan2(floor(near.k/96)-y,dx*cos(((y+.5)/48-.5)*PI)):contour
 const axis=c.port?.angle??route+.28*sin(2*(contour-route))
 return {axis,route,gx,gy,size:targetLots(c),retail:[],renewed:[],policy:0}
}
function projects(c,u,turn){
 const demand=targetLots(c),job=u.job
 u.ages=Array.from({length:u.size},(_,i)=>Math.min(120,(u.ages?.[i]||0)+1))
 if(job){
  job.step++
  if(job.step<4)return
  if(job.kind==='build')u.size++
  if(job.kind==='demolish'){
   u.size--
   u.retail=u.retail.filter(i=>i<u.size)
   u.renewed=u.renewed.filter(i=>i<u.size)
  }
  if(job.kind==='convert')u.retail.push(job.index)
  if(job.kind==='renew')u.ages[job.index]=0
  if(job.kind==='renew'&&!u.renewed.includes(job.index))u.renewed.push(job.index)
  delete u.job
  return
 }
 const begin=(kind,index)=>u.job={kind,index,step:0}
 if(u.size>demand+2)return begin('demolish',u.size-1)
 if(u.size<demand)return begin('build',u.size)
 if(u.size<6)return
 const oldest=u.ages.indexOf(Math.max(...u.ages.slice(3)),3)
 if(u.ages[oldest]>=96&&c.depot?.steel>=1){
  c.depot.steel--;return begin('renew',oldest)
 }
 const target=min(5,floor((u.size+(u.goods>6?3:0))/7))
 if(u.retail.length<target){
  // Select an inner avenue before developing peripheral shopping streets.
  for(let i=4;i<u.size;i+=2)if(!u.retail.includes(i))return begin('convert',i)
 }
 if(c.region?.works||((turn+c.k)%24===0&&c.firm?.fund>=50)){
  if(!c.region?.works)c.firm.fund-=50
  begin('renew',3+(floor(turn/24)+c.k)%(u.size-3))
 }
}
function commute(c,u){
 const r=c.region||{},d=c.depot
 const funded=(u.policy===2&&u.tracks!==4&&c.pop>=32&&d.steel>=2)
 if(funded){d.steel-=2;u.tracks=min(4,(u.tracks||0)+1)}
 const bus=u.policy===1&&c.pop>=12&&d.steel>=1
 if(bus)d.steel--
 const tram=u.tracks===4&&c.power?.balance>=0
 u.mode=tram?'Tramway':r.metro?'Métro':bus||c.pop>=18?'Bus':'Marche'
 const demand=round(.92*c.pop)+u.retail.length*4+(r.air?9:0)+u.goods
 const transit=(u.express||0)+(r.metro?31:0)+(tram?29:0)+(bus?20:c.pop>=18?8:0)
 if(u.express)u.mode+=' + express'
 u.riders=min(demand,transit)
 const vehicles=max(0,demand-u.riders)
 const capacity=15+floor(u.size*.95)+u.gates*4+(u.policy===3?8:0)
 u.congestion=min(95,round(100*max(0,vehicles-capacity)/max(1,vehicles)))
 u.vehicles=vehicles
 // A congested city restricts next season's deliveries. Freight priority
 // reserves the loading bays, while tram and bus passengers clear lanes.
 u.delay=u.policy===3?0:floor(u.congestion/20)
 if(u.retail.length&&c.firm)c.firm.fund=min(20000,c.firm.fund+round(u.retail.length*(100-u.congestion)*.04))
}
export function urbanSeason(w,h,links){
 const g=w.globe,total=g.logistics
 total.riders=0;total.queues=0
 const towns=new Map()
 for(const [i,c] of g.cities.entries()){
  if(!c.pop)continue
  const u=c.urban??=survey(c,h,links[i]?.[0])
  u.express=0;u.goods=0;u.gates=0;u.flights=0;u.ships=0
  towns.set(c.k,c)
 }
 for(const l of Object.values(g.roads)){
  if(!l.level||l.kind==='mer')continue
  for(const k of [l.a,l.b])if(towns.has(k))towns.get(k).urban.gates++
  const a=towns.get(l.a),b=towns.get(l.b)
  if(!a||!b||a.pop+b.pop<70||l.level<2)continue
  if([a,b].every(c=>c.power?.balance>=0&&(c.region?.metro||c.urban.tracks===4))){
   for(const c of [a,b])c.urban.express=min(24,c.urban.express+8)
  }
 }
 for(const rows of [g.routes,g.freight,total.flights,total.ships]){
  for(const [a,b,n] of rows)for(const k of [a,b]){
   const u=towns.get(k)?.urban
   if(!u)continue
   u.goods+=n
   if(rows===total.flights)u.flights+=n
   if(rows===total.ships)u.ships+=n
  }
 }
 for(const load of g.haul||[])for(const k of [load.from,load.to]){
  const u=towns.get(k)?.urban
  if(u)u.goods+=load.n
 }
 for(const c of towns.values()){
  const u=c.urban
  projects(c,u,w.turn)
  commute(c,u)
  total.riders+=u.riders
  if(u.congestion>=40)total.queues++
 }
}
export function validUrban(u){
 if(u==null)return true
 const slot=n=>Number.isInteger(n)&&n>=3&&n<50
 return [u.axis,u.gx,u.gy,u.route].every(Number.isFinite)&&Number.isInteger(u.size)&&u.size>=3&&u.size<=50&&
  Number.isInteger(u.policy)&&!!mobility[u.policy]&&[u.retail,u.renewed].every(a=>Array.isArray(a)&&a.length<=50&&a.every(slot))&&
  (!u.job||Object.hasOwn(works,u.job.kind)&&slot(u.job.index)&&Number.isInteger(u.job.step)&&u.job.step>=0&&u.job.step<4)&&
  [u.tracks??0,u.delay??0,u.goods,u.congestion,u.riders,u.gates,u.vehicles,u.ships,u.flights].every(n=>Number.isInteger(n)&&n>=0)
}
