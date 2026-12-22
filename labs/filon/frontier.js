// Les champs propres à une destination voyagent ensemble, la soute reste à bord.
const biomes=[
 {name:'Orbite',color:'#ff903c',hue:19,rich:0},
 {name:'Nérée',color:'#57daff',hue:197,rich:1},
 {name:'Ione',color:'#d595ff',hue:276,rich:2},
 {name:'Ferrum',color:'#ff6842',hue:7,rich:0}
]
function planet(){return biomes[g.stage===1?0:1+(g.stage-2)%3]}
function initWorld(){
 g.bag[3]??=0
 g.loot??=[]
 g.stock??={}
 g.salvaged??={}
 g.drones??=[]
 g.discovered??=0
}
function geology(i,j,a,b,x,y,d){
 const edge=d+.6*sin(2*a+b)+.45*cos(a-2*b)
 if(edge>0)return -1
 const vein=abs(b+sin(a*.85+i)*1.5+(hash(i,j,74)-.5)*4)
 const cavity=hypot(a-.7,b+.4*sin(i))
 if((i||j)&&hash(i,j,31)<.54){
  if(cavity<1.6)return -1
  if(cavity<2.35)return 2
 }
 if(vein<.85)return i||j?planet().rich:1
 if(i||j){
  if(hash(x,y,66)>.9)return 2
  if(hash(x,y,39)<.22)return planet().rich
 }
 return hash(x,y,18)<.25?1:0
}
function wreck(x,y){
 if(abs(x)%16!==8||abs(y)%16!==8||g.salvaged[x+','+y])return false
 return x===8&&y===-8||((abs(x)>8||abs(y)>8)&&hash(x,y,804)<.46)
}
function salvage(x,y){
 g.salvaged[x+','+y]=true;g.discovered++
 for(const type of [0,0,1,2,3])scatter(x,y,type)
 say('Épave récupérée · alliage et minerais');save()
}
function scatter(x,y,type){
 const a=Math.random()*tau
 g.loot.push({x,y,type,vx:cos(a)*2,vy:sin(a)*2,age:0})
}
function collect(dt){
 const range=g.tractor?10:5
 for(const f of g.loot){
  const d=near(f.x,f.y)
  if(d>25&&f.age>2)continue
  f.age+=dt
  f.pulled=f.age>.32&&d<range
  if(f.pulled&&d<.55){g.bag[f.type]++;f.done=true;continue}
  const force=f.pulled?32/d:0
  f.vx+=(force*(g.x-f.x)-4*f.vx)*dt
  f.vy+=(force*(g.y-f.y)-4*f.vy)*dt
  f.x+=f.vx*dt;f.y+=f.vy*dt
 }
 if(g.hangar){
  const reserved=new Set()
  for(let i=0;i<2;i++){
   const drone=g.drones[i]??={x:g.x,y:g.y}
   let pick,dist=Infinity
   if(drone.load==null)for(const f of g.loot){
    if(f.done||f.pulled||reserved.has(f)||near(f.x,f.y)>24)continue
    const d=hypot(drone.x-f.x,drone.y-f.y)
    if(d<dist){dist=d;pick=f}
   }
   if(pick)reserved.add(pick)
   const dx=(pick?.x??(g.x+(drone.load==null?(i?1.3:-1.3):0)))-drone.x
   const dy=(pick?.y??(g.y+(drone.load==null ? .4 : 0)))-drone.y
   const d=hypot(dx,dy),s=Math.min(1,dt*10/(d||1))
   drone.x+=dx*s;drone.y+=dy*s
   if(d<.32){
    if(pick){pick.done=true;drone.load=pick.type}
    else if(drone.load!=null){g.bag[drone.load]++;delete drone.load}
   }
  }
 }
 g.loot=g.loot.filter(f=>!f.done)
}
// Une composante de station partage ses machines et ses conteneurs.
function components(){
 const seen=new Set(),nets=[]
 for(const root in g.blocks){
  if(seen.has(root)||g.blocks[root].startsWith('ore'))continue
  const net={keys:[],bins:[],mills:[],drills:[]},queue=[root]
  while(queue.length){
   const k=queue.pop(),p=g.blocks[k]
   if(!p||seen.has(k)||p.startsWith('ore'))continue
   seen.add(k);net.keys.push(k)
   if(p==='store')net.bins.push(g.stock[k]??=[0,0,0,0])
   if(p==='mill')net.mills.push(k)
   if(p==='drill')net.drills.push(k)
   const [x,y]=k.split(',').map(Number)
   queue.push([x+1,y].join(),[x-1,y].join(),[x,y+1].join(),[x,y-1].join())
  }
  nets.push(net)
 }
 return nets
}
// One breadth-first traversal per active station, rooted at its actual stock bin.
const transfers=[]
let pathsVisible=true
function routesToBin(net){
 const root=net.keys.find(k=>g.blocks[k]==='store')
 const remaining=new Set(net.keys),queue=[root],links=new Map()
 remaining.delete(root)
 for(let j=0;j<queue.length;j++){
  const k=queue[j],[x,y]=k.split(',').map(Number)
  for(const neighbour of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
   const n=neighbour.join()
   if(!remaining.delete(n))continue
   links.set(n,k);queue.push(n)
  }
 }
 return links
}
function produce(){
 transfers.length=0
 for(const net of components()){
  const bin=net.bins[0]
  let routes
  function track(key,type,source){
   if(!pathsVisible||transfers.length>=48)return
   const path=[]
   if(bin)routes??=routesToBin(net)
   for(let k=key;k;k=routes?.get(k))path.push(k.split(',').map(Number))
   transfers.push({path,type,source,start:t})
  }
  for(const extra of net.bins.slice(1))extra.forEach((n,i)=>{bin[i]+=n;extra[i]=0})
  for(const k of net.drills){
   const [x,y]=k.split(',').map(Number)
   if(near(x,y)>36)continue
   const v=closest(x,y,3,true)
   if(v){track(k,rock(...v),v);extract(...v,bin)}
  }
  if(!bin)continue
  for(const k of net.mills){
   if(near(...k.split(',').map(Number))>36)continue
   if(bin[0]>=2&&bin[1]){bin[0]-=2;bin[1]--;bin[3]++;track(k,3)}
  }
 }
}
function emptyBin(k){
 g.stock[k]?.forEach((n,i)=>g.bag[i]+=n)
 delete g.stock[k]
}
function station(k){
 const net=components().find(n=>n.keys.includes(k))
 const bin=net.bins[0]
 const options=[]
 if(bin){
  options.push(['Charger la soute',()=>{net.keys.forEach(emptyBin);save()}],
   ['Déposer 2 cuivre et 1 glace',()=>{
    if(g.bag[0]<2||!g.bag[1])return say('Réserves insuffisantes')
    g.bag[0]-=2;g.bag[1]--;bin[0]+=2;bin[1]++;save()
   }])
 }
 options.push([pathsVisible?'Masquer les flux':'Afficher les flux',()=>{
  pathsVisible=!pathsVisible;transfers.length=0
  say(pathsVisible?'Flux visibles à la prochaine production':'Flux masqués')
 }])
 const stalled=net.drills.filter(k=>!closest(...k.split(',').map(Number),3,true)).length
 const stock=ores.map((_,i)=>net.bins.reduce((sum,b)=>sum+b[i],0))
 const batches=Math.min(net.mills.length,Math.floor(stock[0]/2),stock[1])
 const report=[]
 if(stalled)report.push(stalled+' foreuse(s) sans minerai à portée.')
 if(net.drills.length&&!bin)report.push('Sans entrepôt, les minerais restent en vol.')
 if(net.mills.length&&bin)report.push(batches?'Stock disponible pour '+batches+' alliage(s) au prochain cycle.':'Raffinage en attente de cuivre ou de glace.')
 if(net.drills.length||net.mills.length)report.push('Les machines à plus de 36 blocs se mettent en veille.')
 const status=report.length?'<p>'+report.join(' ')+'</p>':''
 menu('Station · '+net.keys.length+' modules',status+'<p>'+net.drills.length+' foreuse(s) · '+net.mills.length+' raffinerie(s) · '+net.bins.length+' entrepôt(s)</p><p>'+
 (bin?ores.map((name,i)=>name+' × '+stock[i]).join(' · '):'Relie un entrepôt par des panneaux pour stocker la production.')+'</p><p>Une raffinerie transforme 2 cuivre et 1 glace en 1 alliage toutes les 3 secondes.</p>',options)
}

// A hardpoint is a mirrored pair. Moving into an occupied row swaps both pairs.
const sockets=['Nez','Épaules','Flancs','Ailerons','Poupe']
function refit(index){
 const rows=g.mounts??=modulesList.slice()
 const label=i=>sockets[i]+' · '+(g[rows[i]]?plans[rows[i]][0]:'Libre')
 menu('Chantier naval',index===undefined?'<p>Choisis un équipement pour déplacer sa paire de modules.</p>':'<p>'+label(index)+' · choisis la nouvelle position. Les équipements seront échangés.</p>',
 rows.flatMap((p,i)=>{
  if(index===undefined)return g[p]?[[label(i),()=>refit(i)]]:[]
  if(index===i)return []
  return [[label(i),()=>{
   ;[rows[i],rows[index]]=[rows[index],rows[i]]
   save();refit()
  }]]
 }))
}
function mount(p){
 const i=(g.mounts||modulesList).indexOf(p)
 return [[.43,-.66],[.63,-.36],[.81,-.05],[.88,.28],[.66,.58]][i]
}
