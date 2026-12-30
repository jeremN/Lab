'use strict'
const gridOutput={base:5,cell:4,relay:2,panel:1}
const signals=new Map()
const machineCost={drill:2,mill:3}
function rule(k){
 const r=g.rules[k]||{}
 return {reserve:[1,2,5].includes(r.reserve)?r.reserve:0,remote:r.remote===true,priority:[0,1,2].includes(r.priority)?r.priority:1,
  filter:[0,1,2].includes(r.filter)?r.filter:-1,
  limit:[1,5,10].includes(r.limit)?r.limit:0}
}
function drillSite(key,used){
 const [x,y]=key.split(',').map(Number),filter=rule(key).filter
 let distance=9,point
 for(let a=x-3;a<=x+3;a++)for(let b=y-3;b<=y+3;b++){
  const d=(a-x)**2+(b-y)**2,k=a+','+b
  if(d>distance||g.blocks[k]||used.has(k))continue
  const type=rock(a,b)
  if(type<0||filter!==-1&&filter!==type)continue
  point=[a,b];distance=d
 }
 return point
}
// A preview and a real cycle use the same ledger. Reserve each rock once,
// even when adjacent drills run on separate networks.
function schedule(net,used=new Set()){
 const supply=2+net.keys.reduce((n,k)=>n+(gridOutput[g.blocks[k]]||0),0)
 const bin=[0,0,0,0]
 for(const b of net.bins)b.forEach((v,i)=>bin[i]+=v)
 const stock=bin.slice(),events=[],status=new Map()
 const fast=net.bins.length?routesToBin(net,true):new Map()
 const order=[...net.drills,...net.mills].sort((a,b)=>rule(b).priority-rule(a).priority)
 let demand=0,spent=0
 for(let pass=0;pass<2;pass++)for(const key of order){
  const type=g.blocks[key],cost=machineCost[type],cfg=rule(key)
  const belt=g.blocks[fast.get(key)]==='belt'
  if(pass&&!belt)continue
  const state=status.get(key)||{runs:0,belt}
  status.set(key,state)
  if(!cfg.priority){state.reason='Pause';continue}
  const remote=near(...key.split(',').map(Number))>36
  if(remote&&(!cfg.remote||!net.bins.length||!net.keys.some(k=>g.blocks[k]==='relay'))){state.reason='Hors portée';continue}
  let source
  if(type==='drill'){
   // Saturated bins never consume power or destroy a deposit.
   if(cfg.limit&&net.bins.length){
    const choices=new Set(used),[x,y]=key.split(',').map(Number)
    for(let i=x-3;i<=x+3;i++)for(let j=y-3;j<=y+3;j++){
     if((x-i)**2+(y-j)**2<=9&&bin[rock(i,j)]>=cfg.limit)choices.add(i+','+j)
    }
    source=drillSite(key,choices)
    if(!source&&drillSite(key,used)){state.reason='Quota atteint';continue}
   }else source=drillSite(key,used)
   if(!source){state.reason='Filon épuisé';continue}
  }else{
   if(!net.bins.length){state.reason='Entrepôt requis';continue}
   if(cfg.limit&&bin[3]>=cfg.limit){state.reason='Quota atteint';continue}
   if(cfg.reserve&&(bin[0]-2<2*cfg.reserve||bin[1]-1<cfg.reserve)){state.reason='Réserve protégée';continue}
   if(bin[0]<2||!bin[1]){state.reason='Manque de minerai';continue}
  }
  const power=cost+(remote?2:0)
  demand+=power
  if(spent+power>supply){state.reason='Énergie insuffisante';continue}
  spent+=power
  const ore=source?rock(...source):3
  if(source)used.add(source.join())
  else{bin[0]-=2;bin[1]--}
  if(net.bins.length)bin[ore]++
  events.push({key,source,ore,belt,pass})
  state.runs++;state.reason=''
 }
 return {supply,demand,spent,bin,stock,status,events,fast}
}
function produce(){
 transfers.length=0;signals.clear()
 const used=new Set()
 for(const net of components()){
  if(!net.mills.length&&!net.drills.length&&!net.bins.length)continue
  const job=schedule(net,used)
  for(const [key,state] of job.status)signals.set(key,state)
  const bin=net.bins[0]
  if(bin){
   bin.splice(0,4,...job.bin)
   for(const extra of net.bins.slice(1))extra.fill(0)
  }
  let links
  for(const {key,source,ore,belt,pass} of job.events){
   if(source)extract(...source,bin?null:undefined)
   if(!pathsVisible||transfers.length>=48)continue
   if(bin&&!belt)links??=routesToBin(net)
   const route=belt?job.fast:links,path=[]
   for(let id=key;id;id=route?.get(id))path.push(id.split(',').map(Number))
   transfers.push({path,source,type:ore,start:t+pass*.55,belt})
  }
 }
}
function station(k){
 const used=new Set()
 let net,job
 for(const candidate of components()){
  const forecast=schedule(candidate,used)
  if(candidate.keys.includes(k)){net=candidate;job=forecast;break}
 }
 if(!net)return
 const bin=net.bins[0],cfg=rule(k),p=g.blocks[k]
 const options=[]
 function set(field,value){
  g.rules[k]={...cfg,[field]:value}
  signals.delete(k);save();station(k)
 }
 const state=job.status.get(k)
 if(state){
  options.push(['Pilotage distant · '+(cfg.remote?'Actif':'Inactif')+' · relais, stock et 2 énergie',()=>set('remote',!cfg.remote)])
  options.push(['Priorité · '+['Pause','Normale','Haute'][cfg.priority],()=>set('priority',(cfg.priority+1)%3)])
  if(p==='mill')options.push(['Réserve après fonte · '+(cfg.reserve?2*cfg.reserve+' cuivre et '+cfg.reserve+' glace':'Aucune'),()=>set('reserve',({0:1,1:2,2:5,5:0})[cfg.reserve])])
  if(p==='drill')options.push(['Cible · '+(ores[cfg.filter]||'Tous les minerais'),()=>set('filter',cfg.filter===2?-1:cfg.filter+1)])
  if(p!=='drill'||bin)options.push(['Quota · '+(cfg.limit?cfg.limit+(p==='drill'?' par minerai':' alliage'+(cfg.limit===1?'':'s')):'Illimité'),()=>set('limit',({0:1,1:5,5:10,10:0})[cfg.limit])])
 }
 if(bin)options.push(['Charger la soute',()=>{net.keys.forEach(emptyBin);save()}],
  ['Déposer 2 cuivre et 1 glace',()=>{
   if(g.bag[0]<2||!g.bag[1])return say('Réserves insuffisantes')
   g.bag[0]-=2;g.bag[1]--;bin[0]+=2;bin[1]++;save()
  }])
 options.push([pathsVisible?'Masquer les flux':'Afficher les flux',()=>{
  pathsVisible=!pathsVisible;transfers.length=0
  say(pathsVisible?'Flux visibles à la prochaine production':'Flux masqués')
 }])
 const shortage=job.demand>job.supply
 const html='<section class="gridPower"><strong>Prochain cycle · 3 s</strong><span>⚡ '+job.spent+' / '+job.supply+'</span>'+
  '<div><i style="width:'+100*job.spent/job.supply+'%"></i></div>'+
  (shortage?'<em>Demande '+job.demand+' · ajoute un panneau (+1) ou une pile (+4).</em>':'')+
  '<small>Socle 2 · base +5 · pile +4 · relais +2 · panneau +1</small></section>'+
  '<div class="machines">'+[...job.status].map(([key,v])=>{
   const name=plans[g.blocks[key]][0]
   const report=v.runs?(v.runs===2?'2 passages':v.reason==='Réserve protégée'?'1 passage · réserve':v.reason==='Quota atteint'?'1 passage · quota':v.reason==='Énergie insuffisante'?'1 passage · ⚡ limitée':'1 passage'):v.reason
   return '<button data-machine="'+key+'" class="'+(key===k?'focus':'')+'">'+name+' '+key+'<small>'+
    (v.belt?'Convoyeur':'Standard')+' · '+machineCost[g.blocks[key]]+' ⚡/passage</small><span>'+report+'</span></button>'
  }).join('')+'</div>'+
  (bin?'<div class="ledger">'+ores.map((name,i)=>'<span style="color:'+colors[i]+'">'+name+'<b>'+job.stock[i]+' → '+job.bin[i]+'</b></span>').join('')+'</div>':'<p>Sans entrepôt, le minerai reste en vol.</p>')
 menu(plans[p][0]+' · '+k,html,options)
 for(const b of dialog.querySelectorAll('[data-machine]'))b.onclick=()=>{dialog.close();station(b.dataset.machine)}
}
