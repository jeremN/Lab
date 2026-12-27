import {contact} from './patrouille.mjs'
export const hulls={
 corvette:['Épervier',.12],cruiser:['Rempart',.448],tanker:['Atlas',1.2],
 frigate:['Vigie',.165],destroyer:['Foudre',.219],dard:['Dard',.108],
 carrier:['Essaim',.395],flagship:['Citadelle',.625],orque:['Orque',.29]
}
export const yards={corvette:['corvette','frigate','destroyer','dard'],cruiser:['cruiser','carrier','flagship','orque'],tanker:['tanker']}
export const systems=['Nacre','Ambre','Cendre','Exode','Hélice','Opale','Silex','Orage','Voile','Aube']
export function refit(q,hull){
 if(!yards[q.kind]?.includes(hull))return
 q.hull=hull;q.length=hulls[hull][1]
 q.name=hulls[hull][0]+(q.id>2?' '+q.id:'')
}
const range=(q,b)=>Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z)
export function command(g,world,make){
 for(const q of g.ships){
  if(q.team||!q.hp||q.silent)continue
  const enemies=g.ships.filter(b=>b.hp&&b.team!==q.team&&(!g.front||contact(q,b)))
  let target=enemies.sort((a,b)=>range(a,q)-range(b,q))[0]
  if(q.hull==='carrier'&&target&&range(q,target)<1800&&!q.launched){
   q.launched=true
   for(const side of [-1,1]){
    const f=make('corvette',g.ships.length,q,0)
    Object.assign(f,{hull:'drone',wing:q.id,doctrine:'escort',length:.029,name:'Aile '+f.id,
     hp:22,maxHp:22,ammo:2,dry:1450,fuel:464,force:88,x:q.x,y:q.y+side*2,z:q.z+side*.4})
    g.ships.push(f)
   }
  }
  if(!q.doctrine||q.queue.length||g.time<(q.review||0))continue
  q.review=g.time+12
  const intercept=b=>({mode:'intercept',target:b.id})
  if(q.doctrine==='attack'){
   if(target)q.order=intercept(target)
  }else if(q.doctrine==='escort'){
   const lead=g.ships[q.wing??2]
   if(!lead?.hp){q.doctrine='attack';continue}
   const threat=enemies.sort((a,b)=>range(a,lead)-range(b,lead))[0]
   q.order=threat&&range(lead,threat)<1150?intercept(threat):{mode:'escort',target:lead.id,dx:-65,dy:q.id%2?70:-70}
  }else if(q.doctrine==='guard'){
   const home=world[6+(q.guard||0)]||world[3]
   target=enemies.sort((a,b)=>range(a,home)-range(b,home))[0]
   q.order=target&&range(home,target)<970?intercept(target):{mode:'sector',target:-world.indexOf(home),dx:55*(q.id%3-1)}
  }
 }
}
export function delegate(g,q,role,world){
 if(q.team||q.kind==='tanker'||!q.hp)return
 q.doctrine=role;q.review=0
 if(role){
  q.queue=[]
  const posts=g.front?.posts.map((p,i)=>({i,owner:p.owner,d:range(q,world[i+6])}))
  q.guard=posts?.filter(p=>!p.owner).sort((a,b)=>a.d-b.d)[0]?.i??0
 }else q.order={mode:'drift'}
}
export function director(g,current){
 const active=g.ships.filter(q=>q.hp&&!q.team)
 const score=q=>g.shots.reduce((s,m)=>s+(m.target===q.id?4:m.source===q.id?2:0),0)+
  g.events.filter(e=>e.id===q.id).length*3+(q.id===current?.5:0)
 return active.sort((a,b)=>score(b)-score(a))[0]?.id
}
