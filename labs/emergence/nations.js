import {restore,freight} from './recovery.js'
const {abs,min,max,sin,cos,floor,round,hypot}=Math
export const crafts=['Greniers','Filets','Aqueducs','Moulins']
export const jobs=['Culture','Pêche','Construction','Commerce']
export const colors=[0xd99544,0x4595bc,0xc96a6a,0x9387ba]
export function settle(w,W,H){
 const towns=w.towns=[],phase=w.origin*.018
 w.annals=[];w.trades=0;w.migrants=0
 w.cells.forEach((a,i)=>{
  const x=i%W,y=floor(i/W)
  const coast=H-7+2*sin(x*.28+phase)+cos(.51*x)
  a.ocean=y>coast||x>W-5+2*cos(y*.36+phase)
  a.lake=!a.ocean&&hypot((x-W*.69)/4,(y-12-sin(phase)*2)/2.6)<1
  if(a.ocean||a.lake){
   a.river=true;a.h=a.ocean?0:.95;a.flow=.9;a.tree=false;a.id=[-1,-1,-1]
  }else if(!a.river)a.h=round(min(a.h,2.1+sin(x*.38+phase)+.8*cos(y*.51)+.95)*4)/4
  a.base=a.h;a.table=.48;a.fish=a.ocean||a.lake?6:0
 })
 for(const [id,name] of ['Le Val','Orme','Sureau','Les Dunes'].entries()){
  let home=[w.home,17*W+W-14,28*W+11,30*W+W-22][id]
  if(id===2)home=28*W+min(11,...w.river.slice(26,30).map(x=>x-3))
  const town={name,home,people:12,food:32,wood:12,homes:5,craft:[],workers:[],cargo:0}
  towns.push(town)
  for(const j of [-W-1,-W,-W+1,-1,0,1,W-1,W,W+1]){
   const a=w.cells[home+j]
   Object.assign(a,{land:j===0?'school':j<-1?'field':'house',tree:false,owner:id,id:[-1,-1,-1]})
  }
  for(let n=0;n<8;n++)town.workers.push({job:n%4,i:home})
 }
 borders(w,W)
 w.links=[]
 for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)w.links.push({a,b,trust:40,policy:0})
 w.herds=[]
}
function record(w,text){
 w.annals.unshift({turn:w.turn,text})
 if(w.annals.length>80)w.annals.pop()
}
export function waters(w,W,H){
 let runoff=0
 for(let y=0;y<H;y++){
  for(let i=y*W;i<(y+1)*W;i++){
   const a=w.cells[i]
   a.table=min(1,max(0,a.table*.92+.08*a.wet+(a.river?.012:0)))
   if(a.ocean||a.lake){
    a.flow=a.ocean?1:.2+.76*a.table
    a.fish=min(12,a.fish+.13*a.fish*(1-a.fish/12)+.035)
   }else if(a.river){
    a.flow=min(1.7,a.flow+runoff)
    a.h=max(a.base-.27,a.h-.0008*a.flow)
   }else{
    a.wet=.84*a.wet+.16*a.table
    runoff+=max(0,a.wet-.74)*.002
    if(a.flood)a.h=max(a.base-.5,a.h-.014)
   }
  }
 }
 w.flow+=runoff
 // Groups move towards moister summer pasture, returning upland in spring.
 w.herds=[]
 const dir=w.turn%4<2?1:-1
 for(let i=W;i<w.cells.length-W;i++){
  const a=w.cells[i],b=w.cells[i+dir*W]
  if(a.id[1]<0||b.id[1]>=0||b.id[0]<0||b.land||b.fire||b.flood||b.river)continue
  if((i+w.turn)%4||![-1,1,-2,2].some(d=>w.cells[i+d]?.id[1]>=0))continue
  w.herds.push([i,i+dir*W,a.id[1]])
 }
 for(const [i,j,id] of w.herds){
  w.cells[i].id[1]=-1;w.cells[j].id[1]=id
 }
 w.migrants=w.herds.length
}
export function societies(w,W){
 const {towns,turn,cells}=w
 const dist=(i,j)=>abs(i%W-j%W)+abs(floor(i/W)-floor(j/W))
 const move=(i,j)=>i%W!==j%W?i+Math.sign(j%W-i%W):i+Math.sign(j-i)*W
 for(const [id,v] of towns.entries()){
  if(!v.people)continue
  const {home}=v
  let lake=-1,tree=-1
  for(let i=0;i<cells.length;i++){
   const a=cells[i]
   if(a.fish>1&&(lake<0||dist(home,i)<dist(home,lake)))lake=i
   if(a.tree&&!a.land&&(tree<0||dist(home,i)<dist(home,tree)))tree=i
  }
  const link=w.links.find(l=>(l.a===id||l.b===id)&&l.policy>=0&&l.trust>=55&&towns[l.a+l.b-id].people)
  const neighbor=link?towns[link.a+link.b-id].home:home
  let catchToday=0
  for(const [n,p] of v.workers.entries()){
   if(n>=v.people)break
   const dest=[home-W+n%3-1,lake,tree,neighbor][p.job]
   const goal=p.back||dest<0?home:dest
   p.from=p.i;p.i=move(p.i,goal)
   const a=cells[p.i]
   if(!a.river&&!a.land)a.path=min(9,(a.path||0)+1)
   if(p.i!==goal)continue
   if(p.back){p.back=false;continue}
   p.back=true
   if(p.job===1&&lake>=0){
    const haul=min(floor(a.fish),v.craft.includes(1)?5:2)
    a.fish-=haul;catchToday+=haul
   }
   if(p.job===2&&a.tree){a.tree=false;v.wood+=3}
   if(p.job===3&&neighbor!==home)v.cargo++
  }
  v.catch=catchToday
  if(!id){v.people=w.people;v.food=w.food;v.wood+=w.wood-(v.lastWood??12)}
  else{
   const harvest=round((.59+cells[home].wet)*10+Number(v.craft.includes(3))*2)
   v.food=max(0,v.food+harvest-Math.ceil(v.people*.81))
   if(!v.food)v.people--
   else if(v.food>35&&turn%4===0&&v.people<v.homes*3)v.people++
  }
  v.food=min(v.craft.includes(0)?160:120,v.food+catchToday+(v.craft.includes(2)?2:0))
  if(w.recovery&&v.people)restore(w,v,id,record)
  if(!v.people){
   record(w,v.name+' abandonné · retour de la forêt')
   for(const a of cells)if(a.owner===id&&a.land){a.land='';a.ruin=true}
   continue
  }
  if(!v.project&&v.people>=v.homes*3-2&&v.wood>=4&&v.homes<12){
   const i=cells.findIndex((a,i)=>!a.river&&!a.land&&!a.tree&&dist(home,i)<=4)
   if(i>=0){v.wood-=4;v.project={i,stage:0};Object.assign(cells[i],{land:'site',owner:id})}
  }
  if(v.project){
   const site=cells[v.project.i]
   site.stage=++v.project.stage
   if(site.stage===4){site.land='house';v.project=null;v.homes++;record(w,v.name+' · maison achevée')}
  }
  if(!w.recovery&&(turn+id*9)%44===12&&v.craft.length<4){
   const k=[0,1,2,3].map(x=>(x+id)%4).find(x=>!v.craft.includes(x))
   v.craft.push(k);record(w,v.name+' découvre '+crafts[k])
  }
 }
 for(const l of w.links){
  const a=towns[l.a],b=towns[l.b]
  if(!a.people||!b.people)continue
  const [rich,poor]=a.food>b.food?[a,b]:[b,a]
  const old=l.trust
  l.trust=max(0,min(100,old+l.policy+(poor.food<5?-2:1)))
  if((old<55)!==(l.trust<55))record(w,a.name+' et '+b.name+(l.trust>=55?' ouvrent une route':' ferment leur frontière'))
  if(l.policy<0||l.trust<55||turn%4)continue
  const capacity=w.recovery?freight(a,b,W):Infinity
  const n=min(capacity,3+min(4,rich.cargo),floor((rich.food-poor.food)/2))
  if(w.recovery){
   a.grid.remaining-=n;b.grid.remaining-=n
   const [source,target]=a.grid.healthIndex<b.grid.healthIndex?[a,b]:[b,a]
   if(source.grid.healthIndex<40&&target.grid.healthIndex>70&&source.people>2&&target.people<target.homes*3&&capacity>n){
    source.people--;target.people++
    source.grid.remaining--;target.grid.remaining--
    record(w,'Exode sanitaire · '+source.name+' → '+target.name)
   }
  }
  rich.food-=n;poor.food+=n;rich.cargo=0;w.trades+=n
  if(capacity&&turn%12===0){
   const expert=a.craft.length>b.craft.length?a:b,pupil=expert===a?b:a
   const k=expert.craft.find(x=>!pupil.craft.includes(x))
   if(k!==undefined){pupil.craft.push(k);record(w,expert.name+' transmet '+crafts[k]+' à '+pupil.name)}
  }
 }
 const capital=towns[0]
 if(w.recovery)w.people=capital.people
 w.food=capital.food;w.wood=capital.lastWood=max(0,capital.wood)
 borders(w,W)
}
function borders({cells,towns},W){
 cells.forEach((a,i)=>{
  if(a.river)return
  let score=0;a.border=-1
  for(const [id,v] of towns.entries()){
   if(!v.people)continue
   const power=4+v.people*.38-abs(i%W-v.home%W)-abs(floor(i/W)-floor(v.home/W))
   if(power>score){a.border=id;score=power}
  }
 })
}
