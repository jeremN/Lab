export const costs={mine:12,fort:18,factory:20,tank:14,air:19,gun:22}
export const names={mine:'Mine',fort:'Bastion',factory:'Usine',tank:'Blindés',air:'Aile',gun:'Artillerie'}
const bases=[0,2,8,6]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function network(g,i){
 const fed=new Set(),base=g.nodes[bases[i]]
 if(base.owner===i)fed.add(base)
 for(const n of fed)for(const m of g.nodes)if(m.owner===i&&dist(m,n)<=51)fed.add(m)
 return fed
}
export function build(g,team,id,kind){
 const n=g.nodes[id],t=g.teams[team]
 if(!n||!t||!Object.hasOwn(costs,kind)||t.ore<costs[kind]||g.winner!==-1||n.pressure||!network(g,team).has(n))return false
 if(['mine','fort','factory'].includes(kind)){
  if(n.structure)return false
  n.structure=kind
 }else{
  if(n.structure!=='factory'||n.job||g.units.filter(u=>u.team===team).length+g.nodes.filter(m=>m.owner===team&&m.job).length>=10)return false
  n.job={kind,left:85}
 }
 t.ore-=costs[kind];return true
}
export function industry(g,pending,hit){
 for(let i=0;i<4;i++){
  const supply=network(g,i)
  for(const n of g.nodes)if(n.owner===i){
   n.supplied=supply.has(n)
   if(!n.supplied||n.pressure)continue
   if(n.structure==='mine'&&g.tick%10===0)g.teams[i].ore+=2
   if(n.structure==='fort'&&g.tick%11===0){
    const target=g.units.find(u=>u.team!==i&&u.hp&&dist(n,u)<24)
    if(target){pending[target.id]+=10;hit(n,target)}
   }
   if(n.job&&--n.job.left<=0){
    g.units.push({id:g.units.length,team:i,x:n.x,z:n.z,hp:100,target:n.id,cool:0,delay:0,stance:'hold',heading:0,kind:n.job.kind})
    n.job=null
   }
  }
 }
}
export function sight(g,team){
 const allied=g.units.filter(u=>u.team===team&&u.hp)
 const seen=p=>allied.some(u=>dist(p,u)<(u.kind==='air'?52:32))||g.nodes.some(n=>n.owner===team&&dist(n,p)<24)
 return {...g,units:g.units.filter(u=>u.team===team||seen(u)),nodes:g.nodes.map(n=>seen(n)?n:{id:n.id,x:n.x,z:n.z,owner:-1,pressure:0,unknown:true}),teams:g.teams.map((t,i)=>i===team?t:{score:t.score})}
}
export function automate(g,i){
 const links=[...network(g,i)]
 for(const n of links)if(!n.structure)build(g,i,n.id,!links.some(m=>m.structure==='factory')?'factory':links.some(m=>m.structure==='mine')?'fort':'mine')
 const plant=links.find(n=>n.structure==='factory')
 if(plant&&g.teams[i].ore>24)build(g,i,plant.id,['air','gun','tank'][(g.units.length+i)%3])
}
