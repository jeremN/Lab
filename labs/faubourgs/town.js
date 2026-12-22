'use strict'
const borough=(()=>{
 const prices={'Halle':[4,3],'Débarcadère':[5,2],'Abbaye':[9,8],'Pagode':[8,7],'Aqueduc':[7,4],'Cathédrale':[12,14],'Fournil':[3,2],...realm.prices}
 const names=['Aline','Basile','Céleste','Dorian','Éloïse','Flore','Gabin','Hélène']
 const trades=['Libre','Culture','Pêche','Bois','Commerce','Transport']
 const houses=()=>state.items.filter(o=>o.kind==='Maison')
 const has=k=>state.items.some(o=>o.kind===k)
 function book(){return state.borough??={day:1,wood:12,food:20,coins:9,joy:65,heads:houses().length,news:'Le conseil attend ta première décision.'}}
 const read=readVillage
 readVillage=function(data){
  const v=read(data),s=data.village.borough
  if(s&&['day','wood','food','coins','joy','heads'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<1e8)){
   v.borough={day:s.day,wood:s.wood,food:s.food,coins:s.coins,joy:s.joy,heads:s.heads,news:String(s.news).slice(0,200)}
   v.borough.reserveDays=[1,2,4,7].includes(s.reserveDays)?s.reserveDays:2
   v.borough.streets=s.streets===true
   v.borough.hazards=s.hazards===true
   realm.restore(v,data.village)
   v.items.forEach((o,i)=>{const job=data.village.items[i].trade;if(trades.includes(job))o.trade=job
    if(['Maison','Habitat'].includes(o.kind)&&data.village.items[i].frontage===true)o.frontage=true
    const days=data.village.items[i].ill
    if(Number.isInteger(days)&&days>0&&days<=3)o.ill=days
    const n=data.village.items[i].stock
    if(Number.isInteger(n)&&n>=0&&n<=18)o.stock=n})
  }
  return v
 }
 function job(o,i){
  if(o.trade&&o.trade!=='Libre')return o.trade
  const nearby=state.items.filter(a=>hypot(a.x-o.x,a.z-o.z)<4.2)
  if(nearby.some(a=>['Verger','Blé','Potager','Cultures'].includes(a.kind)))return 'Culture'
  if(nearby.some(a=>a.kind==='Halle'))return 'Commerce'
  if(nearby.some(a=>a.kind==='Roseaux'||a.kind==='Débarcadère'))return 'Pêche'
  return trades[1+i%3]
 }
 function show(){
  const v=book(),list=houses()
  $('#ledger').textContent='Jour '+v.day+'  ·  '+min(v.heads,list.length)+' foyers  ·  '+v.food+' vivres  ·  '+v.coins+' écus'
  if(!$('#council').open)return
  $('#streets').checked=!!v.streets
  const site=state.items.find(o=>o.kind==='Habitat'&&o.stage)
  const target=site||list.findLast(o=>o.frontage)
  const streetView=$('#streetView')
  streetView.hidden=!target
  streetView.textContent=site?'Voir le chantier':'Voir la dernière maison de rue'
  streetView.onclick=()=>{
   if(!target)return
   cx=target.x;cz=target.z;zoom=innerWidth<600?9:11;yaw=(target.a||0)-.36;pitch=.92
   view();$('#council').close()
  }
  $('#streetReport').hidden=!v.streets&&!site?.frontage
  $('#streetReport').textContent='Maisons de rue · '+list.filter(o=>o.frontage).length+' · '+(site?
   (site.stage===1?'Fondations':'Charpente'):v.heads<list.length?'Logement disponible':v.joy<55?'Moral requis · 55 %':
   v.wood<4?'Bois insuffisant':v.food<v.heads?'Vivres insuffisants':'Recherche au prochain jour')
  $('#haulDays').checked=!!v.haulDays
  $('#hazards').checked=!!v.hazards
  country.summary(v);realm.show(v)
  $('#supply').textContent=lands.summary()
  $('#today').textContent=v.wood+' bois · '+v.food+' vivres · '+v.coins+' écus · Moral '+v.joy+' %'
  $('#needs').textContent=v.food<v.heads*2?'Les greniers se vident. Affecte des foyers à la pêche ou aux cultures.':!has('Halle')?'Construis une halle pour vendre les surplus aux caravanes.':site?'Les ouvriers construisent une maison.':v.heads>=list.length?(v.streets?'Trace un chemin près des habitations pour ouvrir des parcelles.':'Ajoute une maison pour accueillir un foyer.'):'Un foyer arrive si le moral dépasse 55 %.'
  const days=v.reserveDays||2
  $('#reserveControl').hidden=$('#fairNotice').hidden=!has('Halle')
  $('#reserveDays').value=days
  $('#fairNotice').textContent='Caravane dans '+(3-v.day%3)+' j · '+days*v.heads+' vivres réservés · '+min(12,max(0,v.food-days*v.heads))+' vendables aujourd’hui.'
  $('#chronicle').textContent=v.news
  const opened=new Set([...$('#households').querySelectorAll('details[open]')].map(el=>el.dataset.home))
  $('#households').replaceChildren()
  list.forEach((o,i)=>{
   const label=document.createElement('label')
   label.textContent=(names[i%8]+(i>=8?' '+(i+1):''))+(i>=v.heads?' · vacant':'')
   const select=document.createElement('select')
   for(const t of trades)select.add(new Option(t==='Libre'?'Auto · '+job({...o,trade:null},i):t,t))
   select.value=o.trade||'Libre'
   select.onchange=()=>{const before=copy();o.trade=select.value;rebuild();record(before);save();show()}
   if(v.hazards&&o.ill)label.append(' · Convalescence '+o.ill+' j')
   if(i<v.heads)label.append(' · '+realm.status(o)+(country.jobs.has(o)?' · '+country.jobs.get(o):''))
   label.append(select);$('#households').append(label)
   if(i>=v.heads)return
   const fold=realm.families(o,i)
   fold.dataset.home=String(i)
   fold.open=opened.has(String(i))
   const work=job(o,i),lesson=o.lesson
   const title=fold.querySelector('summary')
   title.textContent+=' · '+(lesson?lesson.work+' '+lesson.progress+'/4':o.family?.length===3?'Apprentissage':'Installation')
   const note=document.createElement('p'),visit=document.createElement('button')
   visit.textContent='Voir la maison'
   visit.onclick=()=>{cx=o.x;cz=o.z;zoom=innerWidth<600?6:7;yaw=(o.a||0)+.27;pitch=.47;view();$('#council').close()}
   fold.append(note)
   if(o.family?.length===3){
    const site=guild.workplace(o,work,state.items,lands.route)
    const pause=guild.reason(o,work,v,state.season,site)
    const skill=lesson?.work||work
    note.textContent=(pause||'Lieu de travail · '+site.kind)+' · '+(lesson?.progress===4?'Maîtrise':'Après formation')+' · +'+guild.crafts[skill][1]
    if(lesson){
     const bar=document.createElement('progress')
     bar.max=4;bar.value=lesson.progress;bar.setAttribute('aria-label','Jours de pratique')
     fold.append(bar)
    }else{
     const start=document.createElement('button')
     start.textContent='Transmettre · '+work+' · 2 écus'
     start.disabled=v.coins<2||!!pause
     start.onclick=()=>{
      const before=copy()
      if(!guild.enroll(o,v,work))return
      rebuild();record(before);save();show()
     }
     fold.append(start)
    }
   }else note.textContent='Installation · '+(o.days||0)+'/4 jours'
   fold.append(visit)
   $('#households').append(fold)
  })
  for(const b of $('#works').children){
   const [wood,cost]=prices[b.dataset.site]
   b.disabled=wood>v.wood||cost>v.coins
  }
 }
 $('#reserveDays').onchange=e=>{book().reserveDays=Number(e.target.value);save();show()}
 $('#streets').onchange=e=>{const before=copy();book().streets=e.target.checked;record(before);save();show()}
 $('#caravans').onchange=e=>{const before=copy();book().caravans=e.target.checked;rebuild();record(before);save();show()}
 $('#haulDays').onchange=e=>{book().haulDays=e.target.checked;save();show()}
 $('#hazards').onchange=e=>{book().hazards=e.target.checked;save();show()}
 function crisis(v,occupied){
  if(!v.hazards||!occupied.length)return ''
  const care=state.items.some(o=>o.kind==='Monastère'&&o.stage>=3)
  for(const o of occupied)if(o.ill)o.ill=max(0,o.ill-(care?2:1))
  const o=occupied[(v.day*7+Math.floor(v.day/7))%occupied.length]
  if(v.day%7===0&&state.season===1){
   if(state.items.some(q=>['Puits','Aqueduc'].includes(q.kind)&&hypot(o.x-q.x,o.z-q.z)<9))
    return ' Le point d’eau a permis de maîtriser un départ de feu.'
   o.age=.81;v.wood=max(0,v.wood-3);v.joy=max(0,v.joy-6)
   return ' Incendie en été. Une façade a brûlé et du bois a été perdu.'
  }
  if(v.day%5===0&&(state.season===3||v.food<v.heads*2)){
   o.ill=care?1:3
   return ' Maladie au bourg. Un foyer doit se reposer.'
  }
  return ''
 }
 function advance(){
  if(action||filming)return
  const before=copy(),v=book(),list=houses(),port=has('Débarcadère'),market=has('Halle')
  v.day++
  const festival=almanac.settle(v,state.items)
  country.calendar(v);v.heads=min(list.length,v.heads)
  const harvest=has('Blé')||has('Verger')||has('Potager')
  let sold=0
  const event=crisis(v,list.slice(0,v.heads))
  const workers=[],trained=new Set()
  list.slice(0,v.heads).forEach((o,i)=>{
   if(v.hazards&&o.ill){workers.push('Repos');return}
   const work=job(o,i);workers.push(work)
   if(work==='Culture'&&state.season!==3)v.food+=1+Number(harvest)+Number(has('Aqueduc'))+Number(state.season!==3)
   if(work==='Pêche')v.food+=port?4:2
   if(work==='Bois')v.wood+=2
   if(work==='Commerce')v.coins+=market?3:1
   if(o.lesson&&guild.practice(o,work,v,state.season,guild.workplace(o,work,state.items,lands.route)))trained.add(o)
   o.age=min(.87,(o.age??.12)+.006)
  })
  for(const o of state.items)if(o.kind==='Arbre'&&o.w<1.46)o.w+=.012
  lands.advance(v,workers)
  const report=realm.advance(v,list,workers,trained)
  v.food-=v.heads
  const feast=market&&v.day%7===0&&v.food>v.heads
  if(feast)v.food-=v.heads
  if(market&&v.day%3===0){
   sold=min(12,max(0,v.food-v.heads*(v.reserveDays||2)));v.coins+=sold*(v.food<3*v.heads?2:1);v.food-=sold
  }
  v.joy=clamp(v.joy+(v.food<0?-18:2)+(feast?12:0)+Number(has('Abbaye'))+Number(has('Pagode'))+2*Number(has('Cathédrale')),0,100)
  v.news=feast?'Fête de la halle. Les réserves ont nourri tout le village.':sold?'La caravane a acheté '+sold+' vivres.':'Les foyers ont livré leur production.'
  if(v.food<0){v.news='Pénurie dans le bourg.';v.food=0;if(v.heads>1&&v.joy<30)v.heads--}
  else if(v.heads<list.length&&(v.joy>55||!v.heads)){v.heads++;v.news+=' Un foyer s’installe.'}
  if(!v.heads&&list.length)v.heads=1
  if(report)v.news+=' '+report
  v.news+=event
  if(festival)v.news=festival+' '+v.news
  terrain();light();rebuild();record(before);save();show()
 }
 const prior=garden,place=apply
 for(const [name,[wood,cost]] of Object.entries(prices)){
  greens.push(name);tools.Jardin.push(name)
  const b=document.createElement('button');b.dataset.site=name
  b.textContent=name+' · '+wood+' bois / '+cost+' écus'
  b.onclick=()=>{$('#council').close();choose('Jardin');kind=name;settings()}
  $('#works').append(b)
 }
 apply=function(p,end){
  if(tool!=='Jardin'||!Object.hasOwn(prices,kind))return place(p,end)
  const v=book(),[wood,cost]=prices[kind]
  if(action.last)return
  if(v.wood<wood||v.coins<cost){
   action=null;$('#hint').textContent='Réserves insuffisantes · Ouvre le conseil du bourg'
   return
  }
  const n=state.items.length
  place(p,end)
  if(state.items.length>n){
   v.wood-=wood;v.coins-=cost
   if(Object.hasOwn(realm.prices,kind))state.items.at(-1).stage=0
  }
  show()
 }
 garden=function(o,id){
  const k=o.kind
  if(!Object.hasOwn(prices,k))return prior(o,id)
  origin(o.x,max(.08,height(o.x,o.z)),o.z,o.a);owner=id
  const w=o.w,stone=0xd4bb94,wood=0x663a29,tile=0x944738
  const cube=(c,x,y,z,a,b,d,r=0,ay=0,ax=0)=>box(c,x*w,y*w,z*w,a*w,b*w,d*w,r,ay,ax)
  if(Object.hasOwn(realm.prices,k))return realm.draw(o,cube)
  if(k==='Fournil'){
   cube(0xf8d099,0,.73,0,2.4,1.96,2)
   part('gable',0xf3cb91,0,2.04*w,0,2.43*w,.76*w,2.01*w)
   // The brick oven projects through the side wall into the bakehouse.
   part('post',stone,-1.05*w,.29*w,-.19*w,.673*w,.94*w,.708*w)
   ball(0xb56342,-1.05*w,.69*w,-.19*w,.663*w,.612*w,.693*w)
   cube(wood,0,1.66,1.012,2.54,.122,.14)
   for(const s of [-1,1]){
    cube(wood,s*1.12,.8,1.016,.12,1.64,.15)
    cube(wood,s*.49,1.99,1.033,1.22,.093,.092,-s*.56)
   }
   part('capstone',stone,.72*w,3.04*w,-.48*w,.62*w,.24*w,.62*w,PI)
   cube(0x392631,.72,3.164,-.48,.33,.021,.33)
   for(const s of [-1,1])cube(tile,s*.68,2,0,1.67,.17,2.53,-s*.59)
   cube(wood,0,.61,1.02,.7,1.28,.1)
   cube(0xb56342,.72,1.96,-.48,.46,2.14,.46)
   cube('lit',.73,.8,1.02,.42,.49,.09)
   for(let i=0;i<3;i++)ball(0xe4a24a,w*(i*.21-.93),w*.68,w*1.12,w*.108,w*.13,w*.3)
   cube(wood,-.72,.51,1.16,.85,.13,.5)
  }else if(k==='Halle'||k==='Débarcadère'){
   for(let i=0;i<15;i++)cube(i%2?0xb8764a:0xc58954,0,.16,(i-7)*.18,2,.15,.17)
   for(const s of [-1,1])for(const t of [-1,1])cube(wood,s*.88,.04,t*1.14,.12,k==='Halle'?3.4:1.55,.12)
   if(k==='Halle'&&!low){
    for(const s of [-1,1]){
     cube(wood,0,1.49,s*1.14,1.91,.121,.113)
     cube(wood,s*.88,1.55,0,.125,.129,2.63)
     for(const t of [-1,1])cube(wood,t*.676,1.262,s*1.14,.596,.08,.096,t*.79)
    }
    cube(wood,0,1.941,0,.125,.165,2.84)
    const stock=state.borough?.food||0
    for(let i=0;i<3;i++){
     const z=i*.58-.6
     cube(wood,-.54,.41,z,.56,.34,.54)
     for(const side of [-1,1])cube(0xdaae76,-.54+side*.26,.61,z,.04,.16,.54)
     const count=min(6,max(0,stock-i*6))
     for(let j=0;j<count;j++)ball([0xd95235,0xe8a232,0x83a440][i],(-.63+.18*(j%2))*w,.625*w,(z-.16+.16*Math.floor(j/2))*w,.09*w,.086*w,.09*w)
    }
   }
   if(k==='Halle')for(let i=0;i<11;i++)for(const s of [-1,1])cube(i%2?tile:0xffe1ae,s*.56,1.81,(i-5)*.25,1.3,.14,.26,-s*.35)
   for(let i=0;i<4;i++)cube(0xb78444,.5,.42,i*.44-.65,.44,.44,.42)
  }else if(k==='Pagode'){
   for(let i=0;i<4;i++){
    const r=1.36-i*.19
    cube(0xa04530,0,i+.48,0,r,.96,r)
    part('spire4',0x375667,0,w*(i+.79),0,w*r,w*.67,w*r)
   }
  }else if(k==='Aqueduc'){
   for(let i=-2;i<=2;i++)cube(stone,i*1.25,1,0,.32,3.8,.59)
   for(let i=-2;i<2;i++)for(let j=0;j<10;j++){
    const a=PI*(j+.5)/10
    part('voussoir',stone,w*((i+.5)*1.25+.625*cos(a)),w*(2.1+.63*sin(a)),0,.199*w,.27*w,.54*w,a-PI/2)
   }
   cube(stone,0,2.9,0,5.4,.33,.74);cube(0x62a8b7,0,3.08,0,5.3,.03,.43)
  }else{
   cube(stone,0,1.13,0,2,2.7,3.4)
   for(const s of [-1,1]){
    cube(tile,s*.58,2.84,0,1.52,.19,3.73,-s*.67)
    const h=k==='Abbaye'?3:4.2
    cube(stone,s*.87,h/2,1.58,.81,h,.84)
    cube('lit',s*.87,h-.65,2.01,.22,.69,.05)
    part('pine',0x465269,s*.87*w,(h+.84)*w,1.58*w,.74*w,1.8*w,.74*w)
   }
   cube(wood,0,.63,1.72,.81,1.5,.1)
  }
 }
 $('#ledger').onclick=()=>{$('#council').showModal();show()}
 $('#nextDay').onclick=advance
 let elapsed=0
 setInterval(()=>{
  if(document.hidden)return
  if($('#autonomy').checked&&!action&&!document.querySelector('dialog[open]')&&++elapsed>=30){elapsed=0;advance()}
  if(!$('#council').open)show()
 },1000)
 show()
 return {advance,book,job,show}
})()

window.borough=borough
// Market days bring a wagon to the hall and a barge to the landing.
{
 const old=animate
 const vehicle=(river)=>{
  const g=new T.Group()
  function piece(x,y,z,w,h,d,c){
   const m=new T.Mesh(shapes.box,new T.MeshLambertMaterial({color:c}))
   m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m)
  }
  piece(0,.18,0,.65,.26,river?1.64:1.04,0x714337)
  if(river){
   piece(0,.81,0,.04,1.4,.04,0x56352c)
   piece(0,1.02,0,.87,.82,.055,0xffddb5)
  }else for(const s of [-1,1])for(const t of [-1,1])piece(s*.32,.15,t*.37,.09,.31,.31,0x382622)
  for(const s of [-1,1])piece(0,.43,s*.21,.44,.34,.36,s>0?0xc78e4f:0x9f4d38)
  life.add(g);return g
 }
 const boat=vehicle(true),wagon=vehicle(false)
 animate=function(t){
  old(t)
  const day=state.borough?.day||1
  for(const g of [boat,wagon]){
   const river=g===boat
   const dest=state.items.find(o=>o.kind===(river?'Débarcadère':'Halle'))
   g.visible=!!dest&&(river||day%3===0||day%7===0)
   if(!g.visible)continue
   const z=dest.z+sin(t*.19)*7,x=dest.x+(river?0:1.8)
   let best=x
   if(river)for(let i=0;i<36;i++){
    const u=x+(i%2?1:-1)*Math.ceil(i/2)*.35
    if(height(u,z)<-.03){best=u;break}
   }
   if(abs(z)>16||abs(best)>16||river!==(height(best,z)<0)){g.visible=false;continue}
   g.position.set(best,river?.028:height(best,z),z)
  }
 }
}
