// The reconstruction scenario runs on the continent's seasonal clock.
// Work, studies, and freight all use the same local water and power budgets.
const {min,max,round}=Math
export const services=['Pompes','Centrale','Routes']
export const hypotheses=['Des réserves couvertes réduisent les pertes en saison sèche','Des filets plus fins améliorent la pêche locale','Une conduite étanche évite les pertes d’eau','Des pales inclinées augmentent la production']
export function initialize(w){
 w.recovery=true
 for(const [i,t] of w.towns.entries()){
  t.grid={health:[[35,70,25],[60,30,50],[30,40,70],[45,65,20]][i],
   priority:i%3,water:5,energy:5,freight:1,repair:0,tests:[],trial:null}
 }
 return w
}
export function ready(w){
 return w.recovery&&w.towns.every(t=>{
  const g=t.grid
  return g?.health?.length===3&&g.health.every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&
   [g.water,g.energy,g.freight,g.repair].every(Number.isFinite)&&Array.isArray(g.tests)&&
   Number.isInteger(g.priority)&&g.priority>=0&&g.priority<3
 })
}
export function mobilize(t,index){
 if(!t.people||!Number.isInteger(index)||index<0||index>2)return
 t.grid.priority=index
}
export function restore(w,t,id,record){
 const g=t.grid,cell=w.cells[t.home]
 const rain=cell.rain??w.rain
 const demand=Math.ceil(t.people/3),health=g.health
 if(id)g.priority=health.indexOf(min(...health))
 // Local failures follow actual flood, fire, and seasonal stress.
 const hazard=cell.fire?1:cell.flood||rain>.92?2:rain<.21?0:-1
 if(hazard>=0){
  const before=health[hazard]
  health[hazard]=max(0,before-9)
  if(before>=30&&health[hazard]<30)record(w,t.name+' · panne de '+services[hazard].toLowerCase())
 }
 const j=g.priority
 g.repair=0
 if(health[j]<100&&t.wood>=1){
  const gain=min(100-health[j],6+min(5,g.freight))
  t.wood--;health[j]+=gain;g.repair=gain
  if(health[j]===100)record(w,t.name+' · '+services[j]+' en service')
 }
 const generation=(6+6*rain)*health[1]/100
 g.energy=round(generation*(t.craft.includes(3)?1.2:1))
 const pump=min(g.energy,(4+12*cell.table)*health[0]/100)
 g.water=round(pump*(t.craft.includes(2)?1.3:1))
 g.freight=max(0,Math.floor(health[2]/20))
 cell.table=max(0,cell.table-g.water*.006)
 const shortage=max(0,demand-g.water)
 g.shortage=shortage
 if(shortage)t.food=max(0,t.food-shortage)
 if(!g.trial){
  const k=[...(shortage?[g.energy<demand?3:2]:[]),...(t.catch?[1]:[]),0,2,3,1]
   .find(k=>!t.craft.includes(k)&&!g.tests.some(x=>x.k===k&&w.turn-x.turn<12))
  if(k===undefined)return
  g.trial={k,n:0,base:0,treated:0,wins:0}
  record(w,t.name+' · hypothèse · '+hypotheses[k])
 }
 if(g.energy<2)return
 const trial=g.trial,k=trial.k
 if(t.craft.includes(k)){g.trial=null;return}
 // Paired trials use identical conditions from this season, including
 // saturation: a better pump cannot help a village already at capacity.
 const output=improved=>{
  if(k===0)return min(10,t.food)*min(1,rain+(improved?.4:.18))
  if(k===1)return min(t.catch||0,improved?5:1)
  if(k===2)return min(demand,pump*(improved?1.3:1))
  return min(demand+2,generation*(improved?1.2:1))
 }
 const a=output(false),b=output(true)
 trial.n++;trial.base+=a;trial.treated+=b
 if(b-a>.1)trial.wins++
 if(trial.n<4)return
 trial.valid=trial.wins>=2&&trial.treated-trial.base>.75
 trial.turn=w.turn
 if(trial.valid)t.craft.push(k)
 g.tests.unshift(trial);g.tests.length=min(g.tests.length,8)
 record(w,t.name+' · '+(trial.valid?'résultat confirmé':'effet insuffisant')+' · '+hypotheses[k])
 g.trial=null
}
