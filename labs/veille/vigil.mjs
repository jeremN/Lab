import {decision,arrive} from './chronicle.mjs'
import {night,nights} from './nights.mjs'
import {trace} from './optics.mjs'
export const names=['Forges','Verrière','Canal','Faubourg','Halles','Abbaye']
export const buildings={
 lamp:['Relais',2,'Rétablit la liaison avec le voisin et absorbe une attaque.'],
 home:['Hospice',3,'Accueille quatre habitants supplémentaires.'],
 mill:['Distillerie',4,'Produit deux huiles avec trois habitants.'],
 wall:['Bastion',4,'Repousse les ombres tant qu’il reste trois habitants.'],
 spot:['Projecteur',3,'Éclaire la rue voisine (+6) pour 1 huile par nuit. Oriente-le dans Réseau.'],
 mirror:['Miroir',2,'Renvoie le rayon reçu vers la rue suivante (+4), sans huile.'],
 chapel:['Sanctuaire',3,'Rassure les habitants chaque nuit.']
}
export function fresh(seed=1,infinite=false){
 return {seed,infinite,tower:1,heat:1,aim:0,split:true,sweep:true,lock:0,day:1,oil:10,wood:8,fear:8,outposts:0,law:0,tech:0,scouts:0,
 wards:names.map((_,i)=>({on:true,n:6,rot:0,fatigue:0,job:i===0?1:0,sites:[]})),
 news:'Touche le Brasier pour régler le feu. Les losanges annoncent les vagues.'}
}
export const solidarity=w=>Number.isInteger(w.bond)&&w.bond>=0&&w.bond<=3?w.bond:0
export const ranks=['Campement','Voisinage','Atelier','Guilde']
export const population=s=>s.wards.reduce((a,w)=>a+w.n,0)
export const count=(w,id)=>w.sites.filter(b=>b.id===id).length
export const cap=w=>8+4*count(w,'home')
export const ending=s=>population(s)<24||s.fear>=100?'La dernière flamme s’éteint':!s.infinite&&s.day>30?'L’aube est revenue':''
export function risks(s){
 const n=s.day%10===0?6:Math.min(5,1+Math.floor(s.day/6))
 const start=((Math.imul(s.seed+s.day,2654435761)>>>0)>>>8)%6
 return Array.from({length:n},(_,i)=>(start+i*5)%6)
}
// The central gas main feeds opposite districts. A relay bridges one unlit sector.
export function grid(s){
 const live=s.wards.map((w,i)=>w.on&&i%3===0)
 for(let k=0;k<6;k++)s.wards.forEach((w,i)=>{
  if(!w.on||live[i])return
  for(const d of [1,-1])if(live[(i+d+6)%6]||count(w,'lamp')&&live[(i+d*2+6)%6])live[i]=true
 })
 return live
}
export function focusLight(s,i){
 if(ending(s)||!Number.isInteger(i)||!s.wards[i])return false
 if(s.beam===i){delete s.beam;return true}
 if(!risks(s).includes(i))return false
 s.beam=i
 return true
}
export const stages=['','Brasier','Chaufferie','Couronne','Phare','Cathédrale solaire']
export const fires=['Braises','Feu vif','Fournaise','Incandescence']
export const upgrades=[null,[3,4],[8,6],[15,9],[22,12]]
export function restoreTower(s){
 // 2.x saves retain the one-night protection and all existing construction.
 if(!Number.isInteger(s.tower)||!stages[s.tower])s.tower=1
 if(!Number.isInteger(s.heat)||!fires[s.heat])s.heat=1
 if(!Number.isInteger(s.aim)||!names[s.aim])s.aim=0
 s.split=s.split!==false;s.sweep=s.sweep!==false
 if(s.tower===5){
  if(![0,1,2].includes(s.sun))s.sun=0
  s.dawn=s.sun===2&&s.dawn===true
 }
 s.lock=s.tower===3&&s.lock===1?1:0
 return s
}
export function upgrade(s){
 const req=upgrades[s.tower]
 if(!req||ending(s)||s.day<req[0]||s.wood<req[1])return false
 s.wood-=req[1];s.tower++;s.lock=0
 if(s.tower===5){s.sun=1;s.dawn=false}
 s.news=stages[s.tower]+' en service.'
 return true
}
export function sunrise(s){
 if(s.tower!==5||s.sun!==2||ending(s))return false
 s.dawn=!s.dawn
 return true
}
export function direct(s,i){
 if(s.tower<2||s.lock||ending(s)||!Number.isInteger(i)||!names[i])return false
 s.aim=i
 return true
}
export function budget(s){
 const live=grid(s),storm=s.day%5===0
 let oil=(storm?0:2)+s.outposts+(s.tech?1:0),wood=0
 s.wards.forEach((w,i)=>{
  if(!live[i])return
  oil-=1+Number(w.rot>=2)+(w.direction===0?0:count(w,'spot'))
  if(w.n>=3){
   oil+=count(w,'mill')*2
   if(w.fatigue<3){
    if(w.job===1)oil+=2
    if(w.job===2)wood+=2
   }
  }
 })
 if(s.beam!=null)oil-=2
 if(decision(s,3)===0)oil++
 if(s.law===1)oil++
 if(s.law===2)wood--
 // Economy returns one oil. The fire automatically steps down before going into debt.
 let heat=s.heat
 while(heat>0&&s.oil+oil+1<heat)heat--
 return {live,oil:oil+1-heat,wood,storm,heat}
}
export function wave(s){
 const {live,heat,storm}=budget(s),targets=risks(s)
 const {streets}=trace(s,live)
 const solar=s.tower===5&&s.sun===2&&s.dawn
 const kind=night(s)
 const basePower=(storm?14:10)+Math.min(2,Math.floor(s.day/12))
 return s.wards.map((w,i)=>{
  const distance=Math.min(Math.abs(i-s.aim),6-Math.abs(i-s.aim))
  let reach=8+heat*3+(decision(s,4)===1?1:0)
  if(s.tower===2)reach+=s.split?(distance===0||distance===3?2:0):distance===0?4:0
  if(s.tower===3)reach+=distance===0?5:distance===1?2:0
  if(s.tower>=4)reach+=s.sweep?3:distance===0?8:distance===1?3:0
  const {limit,shade,light}=streets[i]
  const warmth=heat+(solar?1:0)+(count(w,'home')?1:0)
  const cold=!!w.n&&warmth<(storm?2:1)
  reach=Math.min(18,(live[i]?Math.min(limit,reach-w.rot):3)+light)
  const danger=targets.includes(i),wall=count(w,'wall')>0&&w.n>=3
  const watched=kind===0&&danger&&live[i]&&w.n>=3&&w.job!==0&&w.fatigue<3
  const power=basePower+(watched?2:0)
  const mist=kind===1&&danger&&live[i]&&!light&&!count(w,'lamp')
  if(mist)reach=Math.max(3,reach-(s.tower>=3?1:2))
  const guard=solar?'aurore':s.beam===i?'secours':wall?'bastion':reach>=power?'lumière':count(w,'lamp')?'relais':null
  return {kind,watched,mist,danger,reach,power,guard,cold,warmth,shade,light,hit:danger&&!guard}
 })
}
export function canBuild(s,i,id,x,z){
 const w=s.wards[i],piece=buildings[id]
 if(!w||!piece||s.wood<piece[1]||w.sites.length>=4||!Number.isFinite(x+z))return false
 const r=Math.hypot(x,z),a=Math.atan2(x,-z)-i*Math.PI/3
 if(r<8||r>15||Math.cos(a)<.89||s.wards.some(v=>v.sites.some(b=>Math.hypot(b.x-x,b.z-z)<2.2)))return false
 return true
}
export function shadows(s,i,id,x,z){
 if(!canBuild(s,i,id,x,z))return []
 const draft=structuredClone(s)
 construct(draft,i,id,x,z)
 const before=trace(s,grid(s)),after=trace(draft,grid(draft))
 return names.filter((_,j)=>after.streets[j].limit<before.streets[j].limit||
  after.streets[j].light<before.streets[j].light||
  after.paths.some(p=>p.to===j&&p.block&&!before.paths.some(q=>q.to===j&&q.from===p.from&&q.block)))
}
export function construct(s,i,id,x,z){
 if(!canBuild(s,i,id,x,z))return false
 s.wood-=buildings[id][1];s.wards[i].sites.push({x,z,id});return true
}
// Run the actual night on an independent copy, including lost relays and scout returns.
export function outlook(s){
 const next=structuredClone(s)
 return advance(next)?next:null
}
export function advance(s){
 const {live,oil,wood,heat,storm}=budget(s)
 if(ending(s)||s.oil+oil<0||s.wood+wood<0)return false
 const fronts=wave(s),before=population(s),messages=[]
 let moved=0,unrest=0
 s.oil=Math.min(40,s.oil+oil);s.wood+=wood
 const kind=night(s),refugees=[]
 const spill=fronts.map((f,i)=>kind===2&&fronts[(i+5)%6].hit&&!['bastion','secours'].includes(f.guard))
 if(spill.some(Boolean))messages.push('Marée vers '+names.filter((_,i)=>spill[i]).join(', ')+'.')
 const crossing=kind===3&&s.scouts&&s.escort
 if(crossing){delete s.escort;messages.push('L’automate ouvre la route dans la tempête.')}
 else if(kind===3&&s.scouts)messages.push('Expédition suspendue.')
 s.wards.forEach((w,i)=>{
  const working=live[i]&&w.n>=3&&w.job&&w.fatigue<3
  w.fatigue=working?w.fatigue+1:Math.max(0,w.fatigue-2)
  const {hit,danger,guard}=fronts[i]
  if(danger&&guard==='relais'){
   w.sites.splice(w.sites.findIndex(b=>b.id==='lamp'),1)
   messages.push(names[i]+' perd son relais.')
  }
  w.rot=Math.min(3,Math.max(0,w.rot+(hit?(kind===2?2:1):live[i]&&!spill[i]?-1:0)+Number(spill[i])))
  if(live[i])unrest-=count(w,'chapel')+(kind!==3&&w.job===0&&w.n?1:0)
  const stable=live[i]&&w.n>=3&&!hit&&!fronts[i].cold
  w.bond=Math.max(0,Math.min(3,solidarity(w)+(stable?1:-1)))
  if(w.bond===3&&kind!==3)unrest--
  if(fronts[i].cold)unrest+=2
  if(hit)unrest+=3
  let flee=s.beam===i?0:Math.min(w.n,hit?(live[i]?2:w.n):live[i]?0:1)
  w.n-=flee;refugees.push(flee)
 })
 s.convoys=[]
 refugees.forEach((flee,i)=>{
  const destinations=[1,-1,2,-2,3].map(d=>(i+d+6)%6)
  if(destinations.includes(s.refuge))destinations.unshift(s.refuge)
  for(const j of new Set(destinations)){
   if(!flee)break
   const v=s.wards[j]
   if(!live[j]||fronts[j].hit)continue
   const take=Math.min(flee,cap(v)-v.n)
   if(take)s.convoys.push({from:i,to:j,count:take})
   v.n+=take;flee-=take;moved+=take
  }
 })
 if((kind!==3||crossing)&&s.scouts&&--s.scouts===0)arrive(s,messages)
 const lost=before-population(s)
 s.fear=Math.max(0,Math.min(100,s.fear+unrest+lost*3+[0,4,-3][s.law]))
 if(s.fear>=70){s.wood=Math.max(0,s.wood-2);messages.push('Émeute · deux bois perdus.')}
 if(s.beam!=null){messages.push(names[s.beam]+' sous protection.');delete s.beam}
 const cold=fronts.filter(f=>f.cold).length
 if(cold)messages.push('Froid · +'+2*cold+' peur.')
 const breaches=fronts.filter(f=>f.hit).length
 messages.unshift(nights[kind][0]+' · '+(breaches?breaches+' brèche'+(breaches>1?'s.':'.'):'Vague repoussée.'))
 if(s.tower===5){
  if(s.sun===2&&s.dawn){
   s.lastDawn=s.day;s.sun=0;s.dawn=false;messages.push('Aurore libérée.')
  }else if(!storm&&heat>=2&&s.sun<2){
   s.sun++;messages.push('Réserve solaire '+s.sun+'/2.')
  }
 }
 if(s.tower===3)s.lock=1-s.lock
 s.day++
 s.news=[moved+' déplacés, '+lost+' disparus.',...messages].join(' ')
 return true
}
