export const factions=['Ligue de Nacre','Directoire','Nomades']
export const colors=['#80f7dc','#ff8b67','#cc9aff']
export const first=6
export const zones=[
 ['Rade',3,0,3450,2.77,0],
 ['Forge',3,0,3450,3.83,0],
 ['Veille',3,0,3450,5.15,0],
 ['Bastion',3,0,3450,.13,0],
 ['Traverse',3,0,3450,1.43,0]
]
export const titles=['La tête de pont','Le choix de la Ligue','Le verrou de Nacre']
export const radius=370
export const owned=(c,team)=>c.posts.filter(p=>p.owner===team).length
export function objective(c){
 if(c.result)return c.result
 if(owned(c,0)===0)return 'Reprendre un relais · '+Math.ceil(720-c.cut)+' s'
 if(!c.stage)return 'Contrôler deux relais'
 if(c.stage===1){
  if(!c.route)return 'Choisir une opération'
  return c.route==='forge'?'Tenir Forge · '+Math.ceil(360-c.hold)+' s':'Prendre Veille ou Bastion'
 }
 return 'Tenir trois relais · '+Math.ceil(480-c.hold)+' s'
}
function note(g,text){
 g.front.log.unshift({time:g.time,text})
 g.front.log.length=Math.min(8,g.front.log.length)
}
export function start(g,world,make){
 g.front={stage:0,route:null,hold:0,cut:0,result:null,log:[],reserve:[0,8000,4000],
  posts:[0,-1,2,1,-1].map(owner=>({owner,claim:-1,progress:0,contested:false})),
  next:[0,950,720],invasion:[0,0,0]}
 g.ships.length=3
 for(const [team,i,kind] of [[1,3,'cruiser'],[1,3,'corvette'],[2,2,'corvette'],[2,2,'corvette']])
  launch(g,world,make,team,i,kind)
 note(g,'La Ligue tient Rade. Forge et Traverse sont libres.')
 return g
}
function launch(g,world,make,team,i,kind){
 const id=g.ships.length,post=world[first+i]
 const q=make(kind,id,post,1)
 q.team=team
 q.name=(team===2?'Vif':kind==='cruiser'?'Dogue':'Griffe')+' '+id
 q.x+=id%2?70:-70;q.a=team===1?Math.PI:0
 q.order={mode:'sector',target:-(first+i),dx:id%2?90:-90}
 g.ships.push(q)
}
function decide(g,world,team,make){
 const c=g.front,units=g.ships.filter(q=>q.hp&&q.team===team)
 const held=c.posts.map((p,i)=>p.owner===team?i:-1).filter(i=>i>=0)
 // The Directorate protects its industrial base. Nomads prey on undefended posts.
 const home=held.includes(team===1?3:2)?team===1?3:2:held[0]
 if(home!=null&&units.length<4&&c.reserve[team]>=18000){
  launch(g,world,make,team,home,'corvette')
  c.reserve[team]-=18000
  note(g,factions[team]+' · renfort à '+zones[home][0])
 }
 const threatened=held.find(i=>c.posts[i].claim!==-1||c.posts[i].contested)
 const candidates=c.posts.map((p,i)=>{
  const t=world[first+i]
  const defenders=g.ships.filter(q=>q.hp&&q.team!==team&&near(q,t)).length
  const score=team===1?(i===4?4:0)+(p.owner===0?3:0):(i===1?2:0)-defenders*3+(p.owner===0?2:0)
  return {i,score}
 }).filter(({i})=>c.posts[i].owner!==team).sort((a,b)=>b.score-a.score)
 const target=threatened??candidates[0]?.i
 if(target==null)return
 units.forEach((q,j)=>{
  const i=j===0&&units.length>1&&home!=null?home:target
  q.order={mode:'sector',target:-(first+i),dx:50*(j-1)}
 })
 if(units.length)note(g,factions[team]+' en route vers '+zones[target][0])
}
const near=(q,b)=>Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z)<radius
export function chooseRoute(g,route){
 const c=g.front
 if(c.stage!==1||c.route||!['forge','raid'].includes(route)||c.result)return false
 c.route=route;c.hold=0
 note(g,route==='forge'?'Opération Fonderie engagée':'Opération Brèche engagée')
 return true
}
function capture(g,p,i,b,dt){
 const teams=new Set(g.ships.filter(q=>q.hp&&q.kind!=='tanker'&&q.wing==null&&near(q,b)&&
  Math.hypot(q.vx-b.vx,q.vy-b.vy,q.vz-b.vz)<1.6).map(q=>q.team))
 p.contested=teams.size>1
 if(p.contested)return
 const team=teams.values().next().value
 if(team==null||team===p.owner){
  p.progress=Math.max(0,p.progress-dt*2)
  if(!p.progress)p.claim=-1
  return
 }
 if(team!==p.claim){p.claim=team;p.progress=0}
 p.progress+=dt
 if(p.progress>=90){
  p.owner=team;p.claim=-1;p.progress=0
  note(g,b.name+' passe sous contrôle · '+factions[team])
 }
}
export function tick(g,world,dt,make){
 const c=g.front
 if(c.result)return
 c.posts.forEach((p,i)=>{
  capture(g,p,i,world[first+i],dt)
  if(p.owner<0||p.contested)return
  const income=dt*(i===1?9:5)
  if(p.owner===0)g.yard.metal+=income
  else c.reserve[p.owner]+=income
 })
 for(const team of [1,2]){
  if(g.time>=c.next[team]){
   decide(g,world,team,make)
   c.next[team]=g.time+(team===1?1550:1240)
  }
  c.invasion[team]=c.posts.filter(p=>p.owner===team&&!p.contested).length>=3?c.invasion[team]+dt:0
  if(c.invasion[team]>=900)c.result='Défaite · '+factions[team]+' domine le système'
 }
 const count=owned(c,0)
 c.cut=count?0:c.cut+dt
 if(c.cut>=720)c.result='Défaite · réseau de la Ligue perdu'
 if(!g.ships.some(q=>!q.team&&q.hp)&&!g.yard.build&&g.yard.metal<18000&&!count)c.result='Défaite · flotte détruite'
 if(c.result)return
 if(c.stage===0&&count>=2){
  c.stage=1;note(g,'Deux relais acquis. Choisissez la prochaine opération.')
 }else if(c.stage===1&&c.route){
  const forge=c.route==='forge'
  c.hold=forge&&c.posts[1].owner===0&&!c.posts[1].contested?c.hold+dt:0
  if(forge?c.hold>=360:c.posts.slice(2,4).some(p=>p.owner===0)){
   c.stage=2;c.hold=0
   if(forge){g.yard.metal+=24000;note(g,'Fonderie sécurisée · +24 kt')}
   else{
    for(const q of g.ships)if(!q.team&&q.hp){q.hp=q.maxHp;q.reactor=100;q.damage=null;q.leak=q.breaches=0}
    c.next[1]+=600;c.next[2]+=600;note(g,'Flotte réparée · offensives retardées de 600 s')
   }
  }
 }else if(c.stage===2){
  c.hold=c.posts.filter(p=>p.owner===0&&!p.contested).length>=3?c.hold+dt:0
  if(c.hold>=480)c.result='Victoire · système sous contrôle'
 }
}
