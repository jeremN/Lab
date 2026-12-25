'use strict'
// Les bâtiments possédés empruntent les chenaux des Indiennes. Un changement
// de contrat prend effet au prochain quai, sans téléporter le navire.
function armement(ships,log,prior){
 const lanes=ships.filter(s=>s.name==='Indiennes').map(s=>s.path)
 const captains=['Alma · vitesse','Idris · fret','Maëlle · défense']
 const depots=log.depots=[10,11,12].map((_,i)=>['dock','market','fort'].includes(prior.depots?.[i])?prior.depots[i]:null)
 const near=(o,kind)=>depots.some((v,i)=>v===kind&&hypot(o.x-trip.ports[10+i][0],o.y-trip.ports[10+i][1])<155)
 const owned=log.armada=[]
 function path(a,b){
  const chain=[...lanes[0],...lanes[1].slice(1)]
  const i=chain.indexOf(trip.ports[a]),j=chain.indexOf(trip.ports[b])
  const legs=chain.slice(min(i,j),max(i,j)+1)
  return i>j?legs.reverse():legs
 }
 const valid=n=>[10,11,12].includes(n)
 function assign(ship){
  const r=ship.record
  ship.hidden=r.captain<0
  ship.path=path(r.a,r.b)
  ship.speed=(r.captain===0?26:19)+(depots[r.a-10]==='dock'?6:0)
  ship.leg=r.leg;ship.dir=1
 }
 const fleet=[0,1,2].map(i=>{
  const old=prior.armada?.[i]
  const r={captain:-1,a:10,b:11,leg:1,x:2400,y:220,profit:0,escort:false,raided:false}
  if(old&&valid(old.a)&&valid(old.b)&&old.a!==old.b&&[0,1,2].includes(old.captain)&&
   Number.isInteger(old.leg)&&old.leg>0&&path(old.a,old.b)[old.leg]&&Number.isFinite(old.x+old.y)){
   Object.assign(r,{a:old.a,b:old.b,captain:old.captain,leg:old.leg,x:old.x,y:old.y,
    profit:Number.isSafeInteger(old.profit)?old.profit:0,escort:!!old.escort,raided:!!old.raided,
    next:valid(old.next)&&old.next!==old.b?old.next:null})
  }
  owned.push(r)
  const ship={record:r,x:r.x,y:r.y,kind:i,name:['Aurore','Zéphyr','Hirondelle'][i],flag:log.banner,a:0}
  const guard={x:r.x,y:r.y,a:0,kind:1,flag:log.banner,hidden:true,companyGuard:true,name:' Escorte'}
  ship.guard=guard
  assign(ship);ships.push(ship,guard)
  return ship
 })
 function sail(o){
  const r=o.record,guard=o.guard
  if(o.hidden)return
  Object.assign(r,{x:o.x,y:o.y,leg:o.leg})
  guard.hidden=!r.escort
  if(r.escort){
   guard.a=o.a
   guard.x=o.x-22*cos(o.a);guard.y=o.y-22*sin(o.a)
  }
  if(!log.raids||r.raided||r.safeUntil>t)return
  const pirate=ships.find(b=>b.base&&!(b.away>t)&&!protectedFlag(b.flag)&&hypot(o.x-b.x,o.y-b.y)<63)
  if(!pirate)return
  if(near(o,'fort')||r.escort||r.captain===2||hypot(o.x-p.x,o.y-p.y)<65){
   if(pirate!==engaged()&&!pirate.blockade)pirate.away=t+20
   report(o.name+' · assaut repoussé')
   r.safeUntil=t+24
  }else{
   r.raided=true;report(o.name+' · cargaison pillée')
  }
 }
 function engaged(){return cruising.battle.target}
 function unload(o){
  const r=o.record
  if(!r.raided&&!embargo(r.a)&&!embargo(r.b)&&log.goods[r.a]){
   const pay=5+(depots[r.b-10]==='market'?3:0)+o.kind+(r.captain===1?3:0)+(Math.abs(r.a-r.b)===2?4:0)
   log.goods[r.a]--;log.goods[r.b]=min(16,log.goods[r.b]+1)
   coin+=pay;r.profit+=pay;report(o.name+' · '+trip.names[r.b]+' +'+pay+' écus')
  }
  const from=r.a;r.a=r.b;r.b=r.next||from;r.next=null;r.leg=1;r.raided=false
  assign(o);save()
 }
 function panel(){
  const box=$('companyShips')
  box.replaceChildren()
  function selector(values,active,title){
   const el=document.createElement('select')
   el.setAttribute('aria-label',title)
   for(const [id,label] of values)el.add(new Option(label,id))
   el.value=active;box.append(el);return el
  }
  function button(label,cost,fn){
   const b=document.createElement('button');b.textContent=label;b.disabled=coin<cost
   b.onclick=()=>{if(coin<cost||fn()===false)return;coin-=cost;save();balance();panel()}
   box.append(b)
  }
  const ports=[10,11,12].map(i=>[i,trip.names[i]])
  for(const [i,o] of fleet.entries()){
   const r=o.record
   const info=document.createElement('p');box.append(info)
   info.textContent=o.name+' · '+['Sloop','Brigantin','Galion'][i]
   if(o.hidden){
    const a=selector(ports,10,'Départ'),b=selector(ports,11,'Arrivée')
    const captain=selector(captains.map((s,j)=>[j,s]),i,'Capitaine')
    const cost=9+3*i
    button('Acquérir et recruter · '+cost+' écus',cost,()=>{
     if(a.value===b.value){info.textContent='Choisis deux ports distincts';return false}
     if(owned.some(s=>s.captain===+captain.value)){info.textContent='Capitaine déjà engagé';return false}
     const [x,y]=trip.ports[+a.value]
     Object.assign(r,{a:+a.value,b:+b.value,captain:+captain.value,x,y})
     o.x=x;o.y=y;assign(o)
    })
    break
   }
   info.textContent+=' · '+captains[r.captain]+' · '+trip.names[r.a]+' → '+trip.names[r.b]+' · +'+r.profit+
    (r.raided?' · pillé':embargo(r.a)||embargo(r.b)?' · blocus':'')
   const select=selector(ports.filter(([id])=>id!==r.b),r.next||r.a,'Destination après '+trip.names[r.b])
   button('Après '+trip.names[r.b]+' → '+trip.names[r.next||r.a],0,()=>{r.next=+select.value})
   select.onchange=()=>{select.nextElementSibling.textContent='Confirmer → '+trip.names[select.value]}
   if(!r.escort)button('Engager une escorte · 6 écus',6,()=>{r.escort=true})
   else info.textContent+=' · escorté'
  }
  const title=document.createElement('h3')
  title.textContent='Comptoirs des Indiennes'
  box.append(title)
  const types=[['dock','Arsenal · +6 vitesse au départ'],['market','Halle · +3 écus à l’arrivée'],['fort','Batterie · défense à 155 m']]
  for(const [port,name] of ports){
   const i=port-10
   const info=document.createElement('p');box.append(info)
   info.textContent=name+' · '+log.goods[port]+' lots'+(embargo(port)?' · blocus':'')
   const choice=selector(types,depots[i]||'dock','Spécialité de '+name)
   const cost=depots[i]?5:8
   button((depots[i]?'Transformer':'Bâtir')+' · '+cost+' écus',cost,()=>{
    if(choice.value===depots[i]||embargo(port))return false
    depots[i]=choice.value
   })
   const confirm=choice.nextElementSibling
   choice.onchange=()=>{confirm.disabled=coin<cost||choice.value===depots[i]||embargo(port)}
   choice.onchange()
  }
 }
 return {sail,unload,panel}
}
