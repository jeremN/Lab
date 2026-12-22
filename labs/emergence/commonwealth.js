const {min,max,round}=Math
export const regimes=['Conseil','Fédération','Directoire','Assemblée']
export const cultures=['Maritime','Pastorale','Marchande','Savante','Artisane','Fluviale']
export const faiths=['Culte solaire','Tradition des sources','Culte des ancêtres','Humanisme']
export const discoveries=['Agroforesterie','Métallurgie fine','Stockage électrique','Propulsion orbitale']
export const missions=['Sonde lunaire','Installation lunaire','Prospection des astéroïdes']
export const peoples=['Borée','Ambre','Sélène','Nérée','Jade','Alizé']
export function nation(c){
 return c.nation??Math.floor(((c.k%96+96+6*Math.sin(Math.floor(c.k/96)*.21))%96)/16)
}
export function pact(a,b){return min(a,b)*6+max(a,b)}
export function affinity(g,a,b){
 if(nation(a)===nation(b))return 100
 return g.relations?.[pact(nation(a),nation(b))]||0
}
export function knows(g,c,k){return !!g.societies?.[nation(c)]?.tech.includes(k)}
export function chronicleEvent(w,text){
 const log=w.globe.orbit.news
 log.unshift('G'+w.turn+' · '+text)
 log.length=min(8,log.length)
}
export function council(g){
 g.societies??=peoples.map((name,i)=>({name,regime:i%4,culture:i,faith:(i+2)%4,
  stability:72,revolts:0,tech:[],progress:[0,0,0,0],priority:'auto'}))
 g.treaties??={}
 g.space??={missions:[],bases:[],returns:0,surveyed:[]}
 return g.societies
}
function research(w,s,towns){
 const choice=s.priority==='science'?3:s.focus
 const campuses=towns.filter(c=>c.pop>=16&&c.known?.length&&c.power.balance>=0)
 for(const c of campuses){
  const k=[choice,c.lab,1,0,2,3].find(i=>!s.tech.includes(i)&&(i!==3||s.tech.length>=2))
  if(k===undefined)break
  // Local results determine the rate. An unfunded experiment cannot advance.
  if(c.grain<=c.pop+1)continue
  c.grain--
  s.progress[k]+=1+Number(c.known.includes([2,4,5,1][k]))+Number(c.lab===k)+Number(s.culture===3)
  if(s.progress[k]>=80){
   s.tech.push(k)
   chronicleEvent(w,s.name+' · '+discoveries[k])
  }
 }
}
function expedition(w,id,towns){
 const g=w.globe,space=g.space,s=g.societies[id]
 const active=space.missions.find(m=>m.id===id)
 if(active){
  if(w.turn<active.due)return
  const destination=towns.find(c=>c.k===active.site)||towns[0]
  if(!destination)return
  if(active.kind===0)space.surveyed.push(id)
  if(active.kind===1)space.bases.push(id)
  if(active.kind===2){
   destination.depot.ore+=24;destination.depot.steel+=8
   space.returns+=24
   space.workshops??={}
   space.workshops[id]=min(2,(space.workshops[id]||0)+1)
  }
  chronicleEvent(w,s.name+' · '+missions[active.kind]+' terminée')
  space.missions.splice(space.missions.indexOf(active),1)
  return
 }
 if(!s.tech.includes(3)||!g.orbit.fleet?.length||w.turn%6!==id)return
 const kind=!space.surveyed.includes(id)?0:!space.bases.includes(id)?1:2
 const cost=[4,8,5][kind]
 const site=towns.find(c=>c.depot.steel>=cost&&c.grain>=c.pop+10&&c.power.balance>=0)
 if(!site)return
 site.depot.steel-=cost;site.grain-=10
 space.missions.push({id,kind,site:site.k,start:w.turn,due:w.turn+[5,9,12][kind]-(space.elevator!=null?2:0)})
 chronicleEvent(w,s.name+' · départ · '+missions[kind])
}
export function govern(w,links){
 const g=w.globe,states=council(g)
 const groups=states.map(()=>[])
 for(const c of g.cities)if(c.pop)groups[nation(c)].push(c)
 for(const [id,s] of states.entries()){
  const towns=groups[id]
  if(!towns.length)continue
  const need=towns.filter(c=>c.grain<c.pop).length
  const energy=towns.filter(c=>c.power?.balance<0).length
  const dissent=towns.filter(c=>c.desert||c.shock===w.turn||c.flood).length
  s.focus=need?0:energy?2:1
  s.stability=min(100,max(0,s.stability+2-round((need*13+energy*4+dissent*7)/towns.length)))
  s.movement=s.stability<35?'Grèves':s.stability<60?'Réformes':'Concorde'
  if(s.stability<15){
   s.regime=(s.regime+1)%4;s.stability=54;s.revolts++
   s.faith=(s.faith+1)%4
   chronicleEvent(w,s.name+' · révolution · '+regimes[s.regime])
  }
  research(w,s,towns)
  expedition(w,id,towns)
  const space=g.space
  if(!space.bases.includes(id))continue
  const phase=space.workshops?.[id]||0
  if(phase&&w.turn%4===0){
   const hub=towns.find(c=>c.depot.steel<34)
   if(hub)hub.depot.steel+=phase
  }
  if(phase===2&&space.elevator==null&&g.orbit.fleet?.some(o=>o.station)){
   const site=towns.find(c=>!c.mega&&Math.abs(Math.floor(c.k/96)-23.5)<2&&c.power.balance>=0&&c.depot.steel>=12)
   if(site){
    site.depot.steel-=12;space.elevator=site.k
    chronicleEvent(w,site.name+' · ascenseur orbital en service')
   }
  }
 }
 const checked=new Set()
 for(const [i,c] of g.cities.entries()){
  if(!c.pop)continue
  for(const other of links[i]||[]){
   if(!other.pop||nation(c)===nation(other))continue
   const id=pact(nation(c),nation(other))
   if(checked.has(id))continue
   checked.add(id)
   const a=states[nation(c)],b=states[nation(other)]
   const score=affinity(g,c,other)
   const peaceful=a.priority==='peace'||b.priority==='peace'
   const status=score<=-23&&!peaceful?'Conflit':score<=-12?'Embargo':score>=12?'Traité':'Neutralité'
   if(g.treaties[id]!==status&&status!=='Neutralité')chronicleEvent(w,a.name+' · '+status+' · '+b.name)
   g.treaties[id]=status
   if(peaceful||a.faith===b.faith&&w.turn%4===0)g.relations[id]=min(30,score+2)
   if(status==='Conflit'){
    const weaker=c.pop<other.pop?c:other
    weaker.grain=max(0,weaker.grain-4);weaker.shock=w.turn
    weaker.depot.damage=min(weaker.depot.blocks,weaker.depot.damage+1)
    if(w.turn%8===0&&weaker.pop>2){weaker.pop--;g.migrants++;(weaker===c?other:c).pop++}
   }
   if(status==='Traité'&&w.turn%5===0){
    const donor=a.tech.length>b.tech.length?a:b,recipient=donor===a?b:a
    const k=donor.tech.find(i=>!recipient.tech.includes(i))
    if(k!==undefined)recipient.progress[k]=min(79,recipient.progress[k]+5)
   }
  }
 }
}
