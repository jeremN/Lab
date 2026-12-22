'use strict'
const realm=(()=>{
 const prices={'Entrepôt':[4,2],'Monastère':[7,6],'Château':[10,9],'Hôtel de ville':[8,7]}
 const domains=[
  ['Bois de Vire','4 vivres contre 3 bois',4],
  ['Prés de Lorme','2 écus contre 5 vivres',5],
  ['Col de Brume','3 vivres contre 6 écus',7]
 ]
 const benefits={'Monastère':'soins','Château':'péage','Hôtel de ville':'impôts'}
 const sites=k=>state.items.filter(o=>o.kind===k)
 const rank=o=>o.days>=8?'bourgeois':o.days>=4?'artisans':'arrivants'
 const status=o=>o.need===1?'faim':o.need===2?'eau demandée':rank(o)
 const neighbors=['Vire','Lorme','Brume']
 function families(o,i){
  const fold=document.createElement('details'),head=document.createElement('summary')
  head.textContent='Famille '+(i+1)+' · '+rank(o)
  fold.append(head)
  for(const [j,n] of (o.family||[70,70]).entries()){
   const row=document.createElement('div')
   row.textContent=['Adulte','Adulte','Enfant'][j]+' · '+['Repas','Eau','Soins'][j]+' · '+n+' %'
   fold.append(row)
  }
  return fold
 }
 function restore(v,src){
  v.borough.league=src.borough.league===true
  v.borough.tracks=Object.fromEntries(Object.entries(src.borough.tracks||{}).filter(([id,n])=>
   id.length<90&&id.split(',').length===4&&id.split(',').every(x=>Number.isFinite(Number(x)))&&
   Number.isInteger(n)&&n>=1&&n<=12).slice(-4096))
  const stores=src.borough.stores
  if(Array.isArray(stores)&&stores.length===3&&stores.every(row=>Array.isArray(row)&&row.length===3&&row.every(n=>Number.isInteger(n)&&n>=0&&n<=18)))v.borough.stores=stores
  v.borough.haulDays=src.borough.haulDays===true
  v.borough.calendar=src.borough.calendar===true
  for(const key of ['claims','orders','outposts']){
   const n=src.borough[key]
   if(Number.isInteger(n)&&n>=0&&n<=7)v.borough[key]=n
  }
  almanac.restore(v.borough,src.borough)
  convoy.restore(v.borough,src.borough)
  const stock=src.borough.neighbors
  if(Array.isArray(stock)&&stock.length===3&&stock.every(n=>Number.isInteger(n)&&n>=0&&n<=18))v.borough.neighbors=stock
  v.items.forEach((o,i)=>{
   const load=src.items[i].inTransit
   if(o.kind==='Entrepôt'&&Number.isInteger(load?.qty)&&load.qty!==0&&abs(load.qty)<=3&&Number.isFinite(load.left)&&load.left>=0&&load.left<=500)
    o.inTransit={qty:load.qty,left:load.left}
   const f=src.items[i].family
   if(o.kind==='Maison'&&Array.isArray(f)&&[2,3].includes(f.length)&&f.every(n=>Number.isInteger(n)&&n>=0&&n<=100))o.family=f
   guild.restore(o,src.items[i].lesson)
   for(const [k,limit] of Object.entries({soil:100,stage:3,days:99,need:2,annex:2})){
    const n=src.items[i][k]
    if(Number.isInteger(n)&&n>=0&&n<=limit)o[k]=n
   }
  })
 }
 // Each settlement exports one speciality and requests its two missing inputs.
 function barter(v){
  v.stores??=[[0,4,3],[3,0,4],[4,3,0]]
  const news=[]
  for(let i=0;i<3;i++){
   for(let j=0;j<3;j++){
    if(i===j)continue
    const reserves=v.stores[i]
    if(reserves[j]<4&&v.neighbors[j]>5&&v.neighbors[i]>1){
     const n=min(3,v.neighbors[j]-5)
     v.neighbors[j]-=n;reserves[j]+=n
     if(v.stores[j][i]<18){v.stores[j][i]++;v.neighbors[i]--}
     news.push(neighbors[j]+' → '+neighbors[i]+' · '+n+[' bois',' vivres',' écus'][j])
    }
    if(v.day%2===0&&reserves[j])reserves[j]--
   }
  }
  v.bulletin=news.join(' / ')||'Réserves suffisantes ou surplus épuisés.'
 }
 function advance(v,homes,workers,trained=new Set()){
  const events=[],halls=sites('Halle'),stores=sites('Entrepôt')
  let care=0,tax=0
  for(const o of state.items){
   if(!Object.hasOwn(prices,o.kind))continue
   if(o.stage<3&&!country.crew(o,homes,v)){events.push(o.kind+' · Aucun ouvrier ne peut rejoindre le chantier.');continue}
   if(o.stage<3&&++o.stage===3)events.push(o.kind+' achevé.')
   if(o.stage!==3)continue
   const power=1+(o.annex||0)
   if(o.kind==='Monastère')care+=power
   if(o.kind==='Château'&&v.day%3===0)v.coins+=power
   if(o.kind==='Hôtel de ville')tax+=power
  }
  const water=sites('Puits').concat(sites('Aqueduc'))
  let hardship=0
  for(let i=0;i<workers.length;i++){
   const o=homes[i]
   o.need=i>=v.food?1:i<care||water.some(q=>hypot(o.x-q.x,o.z-q.z)<9)?0:2
   o.days=clamp((o.days||0)+(o.need===1?-2:1),0,o.need===2?3:99)
   o.family??=[70,70]
   if(o.days>=4&&o.family.length===2)o.family.push(80)
   const met=[o.need!==1,o.need!==2,i<care||v.food>=v.heads*2]
   o.family=o.family.map((n,j)=>clamp(n+(met[j]?8:-12),0,100))
   if(o.family.some(n=>n<25))hardship++
   if(o.days===4||o.days===8)events.push('Foyer '+(i+1)+' · '+status(o)+'.')
   if(o.days>=8&&tax>0){tax--;v.coins++}
  }
  if(hardship)v.joy=max(0,v.joy-Math.ceil(5*hardship/workers.length))
  for(const o of homes.slice(workers.length)){o.days=0;delete o.family;delete o.need;delete o.lesson}
  const routes=[]
  for(const store of stores){
   if(store.stage!==3)continue
   let shortest
   for(const hall of halls){
    const path=lands.route(store,hall)
    if(!path)continue
    let distance=0
    for(let i=1;i<path.length;i++)distance+=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
    if(!shortest||distance<shortest.distance)shortest={store,path,distance}
   }
   if(!shortest)continue
   const load=store.inTransit
   if(load){
    const path=shortest.path
    if(v.deliveries.length<8)v.deliveries.push({path:load.qty<0?path:path.slice().reverse(),flour:true})
    load.left=max(0,load.left-8)
    if(load.left>0)continue
    if(load.qty<0)v.food-=load.qty
    else store.stock=(store.stock||0)+load.qty
    delete store.inTransit
   }
   routes.push(shortest)
  }
  for(const [i,job] of workers.entries()){
   if(job!=='Transport')continue
   const deficit=v.food<v.heads
   const link=routes.find(({store})=>!store.inTransit&&(deficit?store.stock:(store.stock||0)<18))
   if(!link)continue
   const {store,path}=link
   store.stock??=0
   const amount=deficit?-min(3,store.stock,v.heads-v.food):min(3,18-store.stock,max(0,v.food-v.heads*2))
   if(amount&&trained.has(homes[i]))v.coins++
   if(v.haulDays&&amount){
    store.inTransit={qty:amount,left:link.distance}
    if(amount>0)v.food-=amount
    else store.stock+=amount
   }else{store.stock+=amount;v.food-=amount}
   if(amount&&v.deliveries.length<8)v.deliveries.push({path:amount<0?path:path.slice().reverse(),flour:true})
  }
  for(let i=routes.length-1;i>=0;i--)if(routes[i].store.inTransit)routes.splice(i,1)
  // The neighbouring villages restock timber, food and coins independently.
  v.neighbors??=[9,10,12]
  if(v.league)barter(v)
  domains.forEach(([name,deal],i)=>{
   v.neighbors[i]=min(18,v.neighbors[i]+Number(!!(v.outposts&1<<i))+[2,state.season===3?0:3,4][i])
   const [buy,sell]=country.deal(v,i),cost=sell
   if(v.cargo?.[i]){
    const q=v.cargo[i]
    if(convoy.travel(v,i,convoy.inspect(v,i,state.items,lands.route)))events.push(name+' · livraison de '+q.qty+' '+convoy.units[i]+'.')
    return
   }
   if(v.caravans){
    if(v.orders&1<<i)convoy.dispatch(v,i,convoy.inspect(v,i,state.items,lands.route),[buy,sell])
    return
   }
   if(v.neighbors[i]<cost)return
   if(!(v.claims&v.orders&(1<<i)))return
   const n=i===1?sell:buy,link=routes.find(({store})=>i===1?v.coins>=buy&&(store.stock||0)<=13:store.stock>=n)
   if(!link)return
   v.neighbors[i]-=cost
   const o=link.store
   if(i===1){v.coins-=buy;o.stock=(o.stock||0)+5}
   else{o.stock-=n;if(i===0)v.wood+=3;else v.coins+=sell}
   events.push(name+' · '+buy+' contre '+sell+'.')
  })
  return events.join(' ').slice(0,155)
 }
 function show(v){
  $('#caravans').checked=!!v.caravans
  $('#league').checked=!!v.league
  const blocks=[[],[],[],[]]
  sites('Maison').slice(0,v.heads).forEach(o=>blocks[Number(o.x>=0)+2*Number(o.z>=0)].push(o))
  $('#districtReport').textContent=blocks.map((list,i)=>{
   const grade=list.reduce((a,o)=>a+min(8,o.days||0),0)/max(1,list.length)
   return ['Nord-ouest','Nord-est','Sud-ouest','Sud-est'][i]+' · '+list.length+' foyers · '+(!list.length?'libre':grade>=7?'prospère':grade>=4?'artisans':'installation')
  }).join(' / ')
  $('#exchangeLog').textContent=v.league?(v.bulletin||'Prochaine tournée demain.'):'Les hameaux réservent leurs stocks pour le conseil.'
  const panel=$('#estates'),works=$('#annexes')
  panel.replaceChildren();works.replaceChildren()
  function line(parent,text){
   const el=document.createElement('p');el.textContent=text;parent.append(el);return el
  }
  function button(parent,title,disabled,fn){
   const b=document.createElement('button');b.textContent=title;b.disabled=disabled
   b.onclick=()=>{const before=copy();fn();rebuild();record(before);save();borough.show()}
   parent.append(b)
  }
  almanac.panel(v,state.items,state.season,button,line)
  const stores=sites('Entrepôt').filter(o=>o.stage===3)
  line(panel,stores.reduce((n,o)=>n+(o.stock||0),0)+' / '+stores.length*18+' vivres en entrepôt')
  domains.forEach(([name,text,cost],i)=>{
   const bit=1<<i,owned=v.claims&bit
   const [buy,sell]=country.deal(v,i)
   const row=line(panel,name+' · '+buy+[' vivres → ',' écus → ',' vivres → '][i]+sell+[' bois',' vivres',' écus'][i])
   if(owned){
    button(row,'Voir',false,()=>country.focus(i))
    if(!(v.outposts&bit))button(row,'Relais · 4 bois',v.wood<4,()=>{v.wood-=4;v.outposts|=bit})
   }
   const available=(v.neighbors||[9,10,12])[i]
   line(row,neighbors[i]+' dispose de '+available+[' bois',' vivres',' écus'][i]+(stores.some(o=>sites('Halle').some(h=>lands.route(o,h)))?'':' · Liaison manquante'))
   if(owned&&(v.caravans||v.cargo?.[i])){
    const link=convoy.inspect(v,i,state.items,lands.route),q=v.cargo?.[i]
    row.className='domainRow'
    if(q){
     const eta=link?Math.ceil(link.path.length*(1-q.done)/convoy.speed):0
     line(row,q.paid+(i===1?' écus':' vivres')+' versés · '+q.qty+' '+convoy.units[i]+' en route')
     const bar=document.createElement('progress')
     bar.max=1;bar.value=q.done;bar.setAttribute('aria-label','Progression depuis '+name)
     row.append(bar)
     line(row,!link?'Convoi en attente · liaison coupée':!eta?'Déchargement en attente · dépôt plein ou occupé':'Arrivée prévue au jour '+(v.day+eta))
     if(link)button(row,'Voir le chariot',false,()=>{
      const [x,z,a]=convoy.position(link.path,q.done)
      cx=x;cz=z;yaw=a+.62;pitch=1.18;zoom=6;view();$('#council').close()
     })
    }else{
     const offer=convoy.offer(v,i,link,[buy,sell])
     if(typeof offer==='string')line(row,offer)
     else if(!(v.orders&bit))button(row,'Commander une fois',false,()=>convoy.dispatch(v,i,link,[buy,sell]))
    }
   }
   button(row,!owned?'Acquérir · '+cost+' écus':v.orders&bit?'Suspendre':v.caravans?'Renouveler à chaque retour':'Échanger chaque jour',!owned&&v.coins<cost,()=>{
    if(!owned){v.coins-=cost;v.claims|=bit}else v.orders^=bit
   })
  })
  for(const o of state.items){
   if(!Object.hasOwn(prices,o.kind)&&!(o.kind==='Habitat'&&o.stage))continue
   const row=line(works,o.kind+' · '+(o.stage<3?'chantier '+o.stage+'/3':o.kind==='Entrepôt'?(o.stock||0)+'/18 vivres':benefits[o.kind]+' ×'+(1+(o.annex||0))))
   if(o.inTransit)line(row,abs(o.inTransit.qty)+' vivres vers '+(o.inTransit.qty<0?'la halle':'le dépôt')+' · '+(sites('Halle').some(q=>lands.route(o,q))?Math.ceil(o.inTransit.left/8)+' j':'route coupée'))
   if(o.stage===3&&o.kind!=='Entrepôt'&&!(o.annex>=2))
    button(row,(o.annex?'Beffroi':'Aile')+' · 3 bois / 2 écus',v.wood<3||v.coins<2,()=>{v.wood-=3;v.coins-=2;o.annex=(o.annex||0)+1})
  }
  if(!works.children.length)line(works,'Pose un entrepôt ou un monument dans Travaux publics. Construction en trois jours.')
 }
 function scaffold(stage,b){
  b(0xa89878,0,.12,0,2.7,.3,2.1)
  for(const s of [-1,1]){
   for(let i=-2;i<=2;i++)b(i%2?0xa2937a:0xc2b59b,i*.52,.31,s*.94,.49,.21,.23)
   if(stage===2){
    b(0x865536,0,1.28,s*.94,2.8,.1,.11,s*.53)
    for(const end of [-1,1])b(0x6b422d,end*.65,2.48,s*.94,1.58,.13,.14,-end*.61)
   }
  }
  if(stage===2){
   b(0x523528,0,2.92,0,.15,.15,2.4)
   for(let i=0;i<7;i++)b(0xd0a76e,-1.37,.19+.23*i,1.16,.5,.065,.09)
   for(const s of [-1,1])b(0x735139,-1.37+s*.23,.89,1.16,.065,1.78,.075)
  }
  for(let i=0;i<5;i++){
   b(i%2?0x9b6b43:0xbe8f5d,-.64,.24+i*.093,1.15,1.3,.085,.24)
   if(stage>=1)b(0xb78853,1.24,.24+i*.32,0,.4,.085,2.4)
  }
  for(const s of [-1,1]){
   if(stage>=1)b(0x644530,1.3,.84,s*.74,.1,1.86,.11,0,0,s*.58)
   for(const t of [-1,1])b(0x755137,s*1.2,.53*stage,t*.9,.14,stage+.2,.14)
   for(let j=0;j<stage;j++)b(0xbc864c,0,.5+j,s*.9,2.7,.13,.16)
   if(stage===2)b(0x875531,s*.65,2.33,0,1.66,.14,.12,-s*.64)
  }
 }
 function draw(o,b){
  if(o.stage<3)return scaffold(o.stage,b)
  const keep=o.kind==='Château',depot=o.kind==='Entrepôt',hall=o.kind==='Hôtel de ville'
  const tile=keep?0x44576a:hall?0x38766b:0xae5032,wood=0x663827
  b(keep?0xb7aa92:0xffdca2,0,1,0,2.6,2.4,2)
  for(const s of [-1,1]){
   if(!keep)b(tile,s*.72,2.58,0,1.8,.18,2.5,-s*.58)
   for(let i=-2;i<=2;i++){
    b(wood,i*.59,1,s*1.02,.08,2.26,.09)
    if(i!==0)b('lit',i*.49,1.63,s*1.08,.22,.46,.07)
    if(keep)b(0xdec89e,i*.55,2.36,s*.91,.32,.4,.3)
   }
   for(let j=0;j<3;j++)b(wood,0,.18+j*.96,s*1.07,2.7,.1,.11)
   if(keep||o.annex>=2&&s===1){
    b(0xdac6a0,s*1.25,1.65,.85,.85,3.55,.86)
    b('lit',s*1.25,2.95,1.3,.24,.46,.05)
    for(let i=0;i<6;i++)b(tile,s*1.25,3.5+i*.18,.85,1.15-i*.18,.2,1.15-i*.18)
   }
  }
  b(wood,0,.65,1.15,depot?1.4:.65,1.34,.12)
  if(keep&&!low){
   for(const side of [-1,1]){
    b(0xa59a84,side*.54,.64,1.17,.29,1.38,.46)
    b(0xdac6a0,side*.54,1.32,1.17,.34,.15,.49)
    for(let j=0;j<3;j++)b(0x543a31,side*1.25,1.32+j*.72,1.289,.12,.42,.048)
   }
   for(let j=0;j<9;j++){
    const a=PI*(j+.5)/9
    b(j===4?0xf9dc9e:0xd9c3a3,.52*cos(a),1.31+.52*sin(a),1.19,.176,j===4?.31:.24,.47,a-PI/2)
   }
  }
  if(depot){
   for(const side of [-1,1]){
    b(0xb67c48,side*.34,.62,1.226,.637,1.16,.061)
    b(wood,side*.34,.62,1.268,1.21,.075,.062,side*1.08)
    b(wood,side*.78,1.5,1.34,.115,.12,.87)
   }
   b(wood,0,1.5,1.72,1.72,.123,.14)
   b(0x413334,0,1.325,1.69,.041,.37,.051)
  }
  if(depot)for(let i=0;i<Math.ceil((o.stock||0)/3);i++)b(0xcb864a,(i%3-1)*.52,.25+.48*Math.floor(i/3),1.52,.48,.46,.48)
  almanac.draw(o,b,state.borough||{day:1},state.season)
  if(o.annex){b(0xe4c491,-1.92,.8,0,1.4,1.88,1.8);b(tile,-1.94,1.93,0,1.68,.22,2.2);b('lit',-2,.94,.92,.4,.58,.08)}
 }
 return {prices,families,advance,show,status,restore,draw,scaffold}
})()
