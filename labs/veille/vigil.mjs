export const names=['Forges','Verrière','Canal','Faubourg','Halles','Abbaye']
export const buildings={
 lamp:['Relais',2,'Rétablit la liaison avec le voisin et absorbe une attaque.'],
 home:['Hospice',3,'Accueille quatre habitants supplémentaires.'],
 mill:['Distillerie',4,'Produit deux huiles avec trois habitants.'],
 wall:['Bastion',4,'Repousse les ombres tant qu’il reste trois habitants.'],
 chapel:['Sanctuaire',3,'Rassure les habitants chaque nuit.']
}
export function fresh(seed=1,infinite=false){
 return {seed,infinite,day:1,oil:10,wood:8,fear:8,outposts:0,law:0,tech:0,scouts:0,
 wards:names.map((_,i)=>({on:true,n:6,rot:0,fatigue:0,job:i===0?1:0,sites:[]})),
 news:'Protège 24 habitants. Les losanges annoncent les attaques de ce soir.'}
}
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
export function budget(s){
 const live=grid(s),storm=s.day%5===0
 let oil=(storm?0:2)+s.outposts+(s.tech?1:0),wood=0
 s.wards.forEach((w,i)=>{
  if(!live[i])return
  oil-=1+Number(w.rot>=2)
  if(w.n>=3){
   oil+=count(w,'mill')*2
   if(w.fatigue<3){
    if(w.job===1)oil+=2
    if(w.job===2)wood+=2
   }
  }
 })
 if(s.beam!=null)oil-=2
 if(s.law===1)oil++
 if(s.law===2)wood--
 return {live,oil,wood,storm}
}
export function canBuild(s,i,id,x,z){
 const w=s.wards[i],piece=buildings[id]
 if(!w||!piece||s.wood<piece[1]||w.sites.length>=4||!Number.isFinite(x+z))return false
 const r=Math.hypot(x,z),a=Math.atan2(x,-z)-i*Math.PI/3
 if(r<8||r>15||Math.cos(a)<.89||s.wards.some(v=>v.sites.some(b=>Math.hypot(b.x-x,b.z-z)<2.2)))return false
 return true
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
 const {live,oil,wood}=budget(s)
 if(ending(s)||s.oil+oil<0||s.wood+wood<0)return false
 const danger=risks(s),before=population(s),messages=[]
 let moved=0,unrest=0
 s.oil=Math.min(40,s.oil+oil);s.wood+=wood
 const refugees=[]
 s.wards.forEach((w,i)=>{
  const working=live[i]&&w.n>=3&&w.job&&w.fatigue<3
  w.fatigue=working?w.fatigue+1:Math.max(0,w.fatigue-2)
  const exposed=danger.includes(i)&&(!live[i]||s.day%5===0||w.rot>=2)
  let hit=exposed&&s.beam!==i&&!(count(w,'wall')&&w.n>=3)
  if(hit&&count(w,'lamp')){
   w.sites.splice(w.sites.findIndex(b=>b.id==='lamp'),1);hit=false
   messages.push(names[i]+' perd son relais.')
  }
  w.rot=Math.min(3,Math.max(0,w.rot+(hit?1:live[i]?-1:0)))
  if(live[i])unrest-=count(w,'chapel')+(w.job===0&&w.n?1:0)
  if(hit)unrest+=3
  let flee=s.beam===i?0:Math.min(w.n,hit?(live[i]?2:w.n):live[i]?0:1)
  w.n-=flee;refugees.push(flee)
 })
 refugees.forEach((flee,i)=>{
  for(const d of [1,-1,2,-2,3]){
   const j=(i+d+6)%6,v=s.wards[j]
   if(!live[j]||danger.includes(j)&&s.day%5===0&&s.beam!==j&&!(count(v,'wall')&&v.n>=3))continue
   const take=Math.min(flee,cap(v)-v.n)
   v.n+=take;flee-=take;moved+=take
  }
 })
 if(s.scouts&&--s.scouts===0){
  s.wood+=5;s.oil+=3
  if(s.day>=8&&s.outposts<2){s.outposts++;messages.push('Colonie fondée · +1 huile par nuit.')}
  else messages.push('Ruines fouillées · +5 bois et +3 huiles.')
 }
 const lost=before-population(s)
 s.fear=Math.max(0,Math.min(100,s.fear+unrest+lost*3+[0,4,-3][s.law]))
 if(s.fear>=70){s.wood=Math.max(0,s.wood-2);messages.push('Émeute · deux bois perdus.')}
 if(s.beam!=null){messages.push(names[s.beam]+' sous le faisceau.');delete s.beam}
 s.day++
 s.news=[moved+' déplacés, '+lost+' disparus.',...messages].join(' ')
 return true
}
