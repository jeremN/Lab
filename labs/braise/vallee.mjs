import {sight,specialty,price,designate,mission,batteries,readyRail} from './doctrines.mjs'
import {flying,altitude,blast,burn,convoy,dam} from './relief.mjs'
// One square is 20 old tactical units. North is positive Y.
export const W=64,H=44, cell=(x,y)=>Math.floor(x)+W*Math.floor(y)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
import {legacy,event,evaluate,terrainFor} from './front.mjs'
export {missions} from './front.mjs'
export const maps=[
 ['Vallée industrielle','#94b65f','#47743a','#cfac79','#3eacaa',[10,22,34]],
 ['Radium','#dd9658','#9c6238','#f8ca83','#4b9888',[7,28]],
 ['Port Mercure','#9ec87e','#34815e','#efd499','#2595b9',[9,19,36]],
 ['Hiver atomique','#e3edf2','#527c83','#adbed0','#5893b6',[15,31]],
 ['Nouvelle Aurore','#8aab8f','#465e54','#adb2a5','#318896',[6,16,26,38]],
 ['Complexe 47','#81895a','#444a45','#b59165','#95c64b',[12,24,32]]
]
export function random(seed){
 let x=seed
 return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
}
// South-west deployment offset, then village and outlying deposits.
const plans=[
 [0,[21,18],[19,31],[26,12],[7,38]],
 [-8,[22,8],[17,28],[23,34],[6,33]],
 [6,[31,13],[15,11],[32,20],[6,6]],
 [-5,[24,16],[19,30],[25,32],[8,37]],
 [9,[24,26],[14,7],[27,16],[7,14]],
 [2,[29,21],[14,12],[27,24],[7,36]]
]
function channel(id,x,y){
 const d=Math.abs(x-32),r=Math.hypot(x-32,(y-22)*1.25)
 switch(id){
  case 1:return Math.abs(x-32-6*Math.sin((y-22)*.16))<1.6
  case 2:return Math.abs(d-9)<3+1.6*Math.cos(y*.31)||d<13&&(y<6||y>38)
  case 3:return d<1.6+Math.max(0,12-Math.min(y,44-y))*.92
  case 4:return Math.abs(x-32-(Math.floor(y/5)-4)*2)<2||d<10&&[10,11,32,33].includes(y)
  case 5:return r>8&&r<12
  default:return d<2+Math.round(.85*Math.sin(y*.32))
 }
}
export function terrain(id=0,seed=12,edits=[]){
 const rand=random(seed+id*734),lanes=maps[id][5],tiles=[]
 const wells=[],towns=[],[dy,[tx,ty],...mines]=plans[id]
 for(let side of [0,1]){
  const X=x=>side?W-x:x
  for(let [x,y] of [[10,16+dy],...mines])wells.push({x:X(x),y:side?44-y:y})
  towns.push({x:X(tx),y:side?44-ty:ty,owner:-1,timer:0})
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const a=Math.min(x,63-x)
  const river=channel(id,x+.5,y)
  const lane=lanes.find(n=>Math.abs(y-n)<=1)
  const road=lane&&a>=7||Math.abs(a-7)<=1&&y>=lanes[0]&&y<=lanes.at(-1)
  let kind=river?(lane?'bridge':'water'):road?'road':'grass'
  if(kind==='grass'&&a!==3&&!wells.concat(towns).some(p=>dist(p,{x,y})<3)&&Math.hypot(a-8,y-22)>6){
   const h=Math.sin(a*.53+id)+Math.cos(y*.68+seed)+.5*Math.sin((x+y)*.67)
   if(h>1.36||a<2||y<2||y>41)kind='hill'
   else if(h<-.8&&rand()<.8)kind='wood'
   else if(id===4&&x%3&&y%3)kind='block'
  }
  if(id){
   const base=Math.abs(y-(x<32?22+dy:22-dy))<=7&&a>=3&&a<=16
   const avenue=id===4&&(x%6<=1||y%5===1)||id===5&&Math.abs(Math.hypot(x-32,(y-22)*1.25)-14)<1
   const access=wells.concat(towns).some(p=>Math.abs(p.x-x)<=1&&Math.abs(y-p.y)<=Math.abs(lanes.reduce((v,n)=>Math.abs(n-p.y)<Math.abs(v-p.y)?n:v)-p.y))
   if(base&&!road)kind='grass'
   else if(!river&&(access||avenue||Math.abs(a-7)<=1))kind='road'
   else if(id===1&&!road&&!river&&Math.abs(x-32-6*Math.sin((y-22)*.16))<5)kind='hill'
   else if(id===4&&!river&&!road&&kind==='hill')kind='block'
  }
  tiles.push(kind)
 }
 // Connect the market square to the nearest crossing without filling water.
 for(const t of towns){
  const lane=lanes.reduce((a,b)=>Math.abs(t.y-b)<Math.abs(t.y-a)?b:a)
  for(let y=Math.min(lane,t.y);y<=Math.max(lane,t.y);y++)for(const x of [t.x-1,t.x]){
   const i=cell(x,y)
   if(!['bridge','water'].includes(tiles[i]))tiles[i]='road'
  }
 }
 for(const [i,t] of edits)if(Number.isInteger(i)&&tiles[i]&&['wood','hill','grass','road'].includes(t)&&!['bridge','water'].includes(tiles[i]))tiles[i]=t
 return {id,seed,tiles,wells,towns,lanes:[...lanes],edits}
}
export const defs={
 hq:['QG',0,750,0,6,16,1.3,12],power:['Centrale',55,220,0,0,0,0,9],
 mine:['Raffinerie',75,260,0,0,0,0,-3],camp:['Caserne',50,170,0,0,0,0,-2],
 factory:['Usine',95,280,0,0,0,0,-4],port:['Aérodrome',120,230,0,0,0,0,-5],
 radar:['Radar',65,135,0,0,0,0,-3],lab:['Laboratoire',145,175,0,0,0,0,-5],
 gun:['Bastion',70,210,0,7,17,1.35,-3],wall:['Mur',10,185],aa:['DCA',65,155,0,10,26,.8,-2],
 tank:['Blindé',48,135,2.1,5,18,1.3,0,'factory'],air:['Aéronef',85,84,3.8,6,12,.8,0,'port'],
 squad:['Escouade',24,68,1.85,4,6,.65,0,'camp'],how:['Artillerie',85,90,1.45,10,42,3.4,0,'factory'],
 bus:['Transport',40,145,3.1,0,0,0,0,'factory'],truck:['Collecteur',35,95,2.35,0,0,0,0,'mine'],
 scout:['Libellule',46,48,4.7,0,0,0,0,'factory'],
 engineer:['Génie',55,86,2.1,0,0,0,0,'camp'],
 twin:['Bison',98,206,1.52,6,17,1.85,0,'factory'],
 walker:['Échasse',82,124,2.4,4.6,15,.88,0,'factory'],
 zeppelin:['Argonaute',145,175,1.33,6.8,38,3.8,0,'port'],
 rig:['Convoi QG',160,250,1.45,0,0,0,0,'factory']
}
export const mobile=u=>!!defs[u.type][3],ready=u=>!u.build&&u.hp>0&&!u.cargoOf
export function spawn(s,type,team,x,y){
 const hp=Math.round(defs[type][2]*(team!==1?1:type==='tank'?1.25:specialty(type)?1.2:1))
 const u={type,team,x,y,id:++s.uid,hp,max:hp,cool:0,a:team?Math.PI:0,path:[],queue:[]}
 s.units.push(u);return u
}
export function start(id=0,team=0,seed=12,edits=[],campaign=false){
 const s={...terrain(id,seed,edits),team,campaign,score:0,uid:0,time:0,next:24,units:[],money:[360,360],charge:[35,35],shots:[],scars:[],fog:true,groups:[[],[]],bridges:{},seen:[],end:''}
 for(let f of [0,1]){
  for(const [type,x,y] of [['hq',7.5,22.5],['mine',10,16],['truck',11,16],['camp',5,18],['factory',10,25],['tank',12,22],['tank',13,24],['squad',12,20],['gun',15,22]]){
   spawn(s,type,f,f?64-x:x,f?44-y-plans[id][0]:y+plans[id][0])
  }
 }
 return s
}
export function operation(op,team,{won,stars}){
 const s=start(terrainFor[op],team,12+op*37,[],true)
 Object.assign(s,{op,won:[...won],stars:[...stars]})
 s.money[team]+=stars.length*15
 if(op===11)spawn(s,'hq',1-team,team?7.5:56.5,team?12.5:31.5)
 return s
}
const solid=t=>['hill','water','block'].includes(t)
export function route(s,u,p){
 if(flying(u))return [p]
 const from=cell(u.x,u.y),end=cell(p.x,p.y)
 const blocked=new Set(s.units.filter(v=>v.type==='wall'&&v.hp>0).map(v=>cell(v.x,v.y)))
 const prev=new Int32Array(W*H).fill(-1),q=[from]
 prev[from]=from
 for(let k=0;k<q.length&&prev[end]===-1;k++){
  const i=q[k]
  for(const j of [i+1,i-1,i+W,i-W]){
   if(prev[j]!==-1||Math.abs(j%W-i%W)>1||solid(s.tiles[j])||blocked.has(j))continue
   prev[j]=i;q.push(j)
  }
 }
 if(prev[end]===-1)return []
 let path=[p],i=end
 while(i!==from&&prev[i]!==from){
  const j=prev[i]
  if(j-i!==prev[j]-j)path.push({x:j%W+.5,y:Math.floor(j/W)+.5})
  i=j
 }
 return path.reverse()
}
export function order(s,u,x,y){
 if(x<0||y<0||x>=W||y>=H)return false
 const path=route(s,u,{x,y})
 if(!path.length)return false
 u.path=path;delete u.job;delete u.mark;delete u.hold;return true
}
export function energy(s,f){
 return s.units.reduce((n,u)=>n+(u.team===f&&ready(u)?defs[u.type][7]||0:0),dam(s)&&s.towns[0].owner===f?6:0)
}
// Intercept ground fire with the first completed wall on the line of fire.
export function intercept(s,p){
 if(p.r||p.special||p.airborne)return null
 const dx=p.tx-p.x,dy=p.ty-p.y,len=dx*dx+dy*dy
 if(!len)return null
 let nearest=1,wall=null
 for(const u of s.units)if(u.type==='wall'&&u.team!==p.team&&u.hp>0&&!u.build){
  const k=((u.x-p.x)*dx+(u.y-p.y)*dy)/len
  if(k>0&&k<nearest&&(u.x-p.x-k*dx)**2+(u.y-p.y-k*dy)**2<.49){wall=u;nearest=k}
 }
 return wall
}
export function build(s,type,f,x,y){
 const cost=defs[type][1]
 if(s.money[f]<cost)return 'Fonds insuffisants'
 if(type==='mine'){
  const p=s.wells.find(w=>dist(w,{x,y})<2)
  if(!p)return 'Choisis un gisement doré'
  ;({x,y}=p)
 }
 if(x<1||x>=63||y<1||y>=43||solid(s.tiles[cell(x,y)])||s.tiles[cell(x,y)]==='bridge')return 'Terrain impraticable'
 const pieces=s.units.filter(u=>!mobile(u))
 if(!pieces.some(u=>u.team===f&&ready(u)&&u.type!=='wall'&&dist(u,{x,y})<=10))return 'À moins de 10 cases de ta base'
 if(pieces.some(u=>dist(u,{x,y})<(type==='wall'&&u.type==='wall'?.9:type==='wall'?1.6:2.6)))return 'Emplacement occupé'
 const u=spawn(s,type,f,x,y)
 u.build=type==='wall'?1:5
 s.money[f]-=cost
 if(type==='wall')repath(s)
}
export function train(s,type,f){
 if(type==='scout'&&f!==0)return 'Drone réservé à la Ligue'
 const d=defs[type],base=s.units.filter(u=>u.team===f&&u.type===d[8]&&ready(u)).sort((a,b)=>a.queue.length-b.queue.length)[0]
 if(!base)return 'Construis le bâtiment requis'
 if(base.queue.length>=5||s.units.filter(u=>u.team===f).length>=50)return 'Capacité atteinte'
 const cost=price(type,d[1],f)
 if(s.money[f]<cost)return 'Fonds insuffisants'
 s.money[f]-=cost;base.queue.push({type,left:Math.max(3,cost/11)})
}
// Preserve the actual footprint, including separate spans over two channels.
function crossing(tiles,i,id,lanes){
 const lane=lanes.find(n=>Math.abs(Math.floor(i/W)-n)<=1)
 const span=new Set([i])
 for(const k of span)for(const j of [k-1,k+1,k-W,k+W]){
  if(tiles[j]==='bridge'&&Math.abs(k%W-j%W)<=1)span.add(j)
 }
 const cells=[...span].sort((a,b)=>a-b)
 const key=id===2||id===5?lane+'-'+cells[0]:lane
 const row=cells.filter(k=>Math.floor(k/W)===lane)
 const x=(row[0]%W+row.at(-1)%W+1)/2
 return {cells,key,x,y:lane+.5,work:0}
}
export function gaps(s){
 if(s.gaps)return s.gaps
 s.gaps=[]
 if(!Object.values(s.bridges).some(n=>n>=210))return s.gaps
 // Recover missing bridge footprints in 3.1–3.3 saves without resetting the map.
 const {tiles}=terrain(s.id,s.seed,s.edits)
 tiles.forEach((v,i)=>{
  if(v!=='bridge'||s.tiles[i]!=='water')return
  const gap=crossing(tiles,i,s.id,s.lanes)
  for(const k of gap.cells)tiles[k]='water'
  if(gap.cells.every(k=>s.tiles[k]==='water'))s.gaps.push(gap)
 })
 return s.gaps
}
export function rebuildBridge(s,p){
 const gap=gaps(s).find(g=>g.cells.some(k=>Math.hypot(k%W+.5-p.x,(k/W|0)+.5-p.y)<1.6))
 if(!gap)return 'Touche un pont détruit marqué ×'
 const engineers=s.units.filter(u=>u.type==='engineer'&&u.team===s.team&&ready(u))
 if(!engineers.length)return 'Forme le Génie à la caserne'
 const banks=new Set()
 for(const k of gap.cells)for(const j of [k-1,k+1])if(s.tiles[j]==='road')banks.add(j)
 const jobs=[]
 for(const engineer of engineers)for(const k of banks){
  const bank={x:k%W+.5,y:(k/W|0)+.5}
  const path=route(s,engineer,bank)
  if(!path.length)continue
  let last=engineer,d=0
  for(const point of path){d+=dist(last,point);last=point}
  jobs.push({engineer,bank,d})
 }
 const job=jobs.sort((a,b)=>a.d-b.d).find(j=>j.engineer.job==null||j.engineer.job===gap.key)
 if(!job)return 'Génie occupé ou rive inaccessible'
 for(const u of engineers)if(u.job===gap.key)delete u.job
 const {engineer,bank}=job
 order(s,engineer,bank.x,bank.y)
 engineer.job=gap.key
 if(!gap.work)gap.east=bank.x>gap.x
}
function works(s,dt,hit){
 for(const gap of gaps(s)){
  const crew=s.units.find(u=>u.job===gap.key&&u.type==='engineer'&&ready(u))
  if(!crew||crew.path.length||!gap.cells.some(k=>Math.hypot(k%W+.5-crew.x,(k/W|0)+.5-crew.y)<1.6))continue
  gap.work+=dt
  if(gap.work<8)continue
  for(const k of gap.cells)s.tiles[k]='bridge'
  delete s.bridges[gap.key];delete crew.job
  s.gaps=s.gaps.filter(g=>g!==gap)
  repath(s);hit({x:gap.x,y:gap.y,terrainChanged:true,restored:true},1)
 }
}
export function embark(s,bus){
 if(bus?.type!=='bus'||!ready(bus)||bus.team!==s.team)return 'Sélectionne un transport'
 if(s.units.some(u=>u.cargoOf===bus.id))return 'Transport déjà occupé'
 const troop=s.units.find(u=>u.type==='squad'&&ready(u)&&u.team===bus.team&&dist(u,bus)<3)
 if(!troop)return 'Approche une escouade à moins de 3 cases'
 troop.cargoOf=bus.id;troop.path=[];delete troop.mark
}
export function land(s,bus,p){
 const troop=bus?.type==='bus'&&bus.team===s.team&&s.units.find(u=>u.cargoOf===bus.id)
 if(!troop)return 'Choisis un transport chargé'
 if(dist(bus,p)>4)return 'Touche une rive à moins de 4 cases'
 const path=route(s,bus,p)
 if(!path.length||path.reduce((d,q,i)=>d+dist(path[i-1]||bus,q),0)>5)return 'Accès bloqué'
 delete troop.cargoOf
 Object.assign(troop,{x:bus.x,y:bus.y,a:bus.a,path})
 bus.ramp=s.time+1.25
}
function repath(s){
 for(const u of s.units)if(u.path.length)u.path=route(s,u,u.path.at(-1))
}
export function strike(s,f,x,y){
 if(!s.units.some(u=>u.team===f&&u.type==='lab'&&ready(u))||s.charge[f]<100||energy(s,f)<0)return 'Laboratoire alimenté et charge de 100 % requis'
 if(f&&s.rail?.target)return 'Salve déjà engagée'
 s.charge[f]=0
 if(f)mission(s,x,y)
 else s.shots.push({x,y,tx:x,ty:y,left:1,total:1,damage:240,r:3.5,team:0,special:true,orbital:true})
}
export function visible(s,p){
 return !s.fog||s.team===0&&p.markedUntil>s.time||s.units.some(u=>u.team===s.team&&ready(u)&&dist(u,p)<(u.type==='radar'&&energy(s,u.team)>=0?17:sight(u)))
}
function plan(s){
 const f=1-s.team,own=s.units.filter(u=>u.team===f&&ready(u))
 const base=own.find(u=>u.type==='hq')
 if(!base)return
 const missing=['camp','factory','mine'].find(t=>!s.units.some(u=>u.team===f&&u.type===t))
 const needed=missing|| (energy(s,f)<4?'power':!own.some(u=>u.type==='port')?'port':!own.some(u=>u.type==='lab')?'lab':'gun')
 if(needed==='mine'){
  for(const w of [...s.wells].sort((a,b)=>dist(a,base)-dist(b,base)))if(!build(s,needed,f,w.x,w.y))break
 }else for(let i=0;i<26;i++){
  const a=i*2.4,r=4+i*.17
  if(!build(s,needed,f,base.x+Math.cos(a)*r,base.y+Math.sin(a)*r))break
 }
 s.wave=(s.wave||0)+1
 const roster=f?[s.wave%2?'walker':'twin','squad','zeppelin']:[s.wave%2?'tank':'how','squad',s.wave%2?'scout':'air']
 if(!own.some(u=>u.type==='truck'))train(s,'truck',f)
 for(const t of roster)train(s,t,f)
 const target=s.units.find(u=>u.team!==f&&u.type==='hq')
 if(!target)return
 if(s.charge[f]>=100)strike(s,f,target.x,target.y)
 const force=own.filter(u=>mobile(u)&&(defs[u.type][4]||u.type==='scout'))
 const threat=s.units.filter(u=>u.team!==f&&ready(u)&&dist(u,base)<13).sort((a,b)=>dist(a,base)-dist(b,base))[0]
 const lanes=s.lanes.map(y=>({y,danger:s.units.filter(u=>u.team!==f&&ready(u)&&Math.abs(u.y-y)<5&&Math.abs(u.x-32)<12).length}))
 lanes.sort((a,b)=>a.danger-b.danger||Math.abs(b.y-base.y)-Math.abs(a.y-base.y))
 for(const [i,u] of force.entries()){
  if(u.hp<u.max*.3)u.retreat=true
  if(u.retreat){
   if(dist(u,base)>3){order(s,u,base.x,base.y);continue}
   if(s.money[f]<20)continue
   s.money[f]-=20;u.hp=Math.min(u.max,u.hp+u.max*.5);delete u.retreat
  }
  const town=s.towns.find(t=>t.owner!==f)
  const p=threat||(u.type==='scout'?town||target:i===0?base:u.type==='squad'&&town?town:target)
  if(!threat&&p===target&&!flying(u)&&i%2&&Math.abs(u.x-base.x)<20){
   const lane=lanes.find(l=>s.tiles.slice(l.y*W,(l.y+1)*W).includes('bridge'))
   if(lane){
    const via={x:32.5,y:lane.y+.5}
    const a=route(s,u,via),b=route(s,via,{x:p.x,y:p.y})
    if(a.length&&b.length){u.path=a.concat(b);continue}
   }
  }
  order(s,u,p.x,p.y)
 }
}
export function step(s,dt,hit=()=>{}){
 if(s.end)return
 if(s.campaign)legacy(s)
 s.time+=dt
 if(s.campaign)event(s,spawn,order)
 convoy(s,dt);burn(s,dt);works(s,dt,hit)
 if(s.time>=s.next){s.next+=s.campaign?21-Math.floor(s.op/2):(s.interval||18);plan(s)}
 const power=[energy(s,0),energy(s,1)]
 const laboratory=s.units.some(u=>u.type==='lab'&&u.team===1&&ready(u))
 if(laboratory)readyRail(s)
 batteries(s,laboratory&&power[1]>=0,dt)
 for(const f of [0,1]){
  s.money[f]+=dt*(1.3+s.towns.filter(t=>t.owner===f).length*2)
  s.charge[f]=Math.min(100,s.charge[f]+dt*.65)
 }
 for(const t of s.towns){
  const near=s.units.filter(u=>ready(u)&&u.type==='squad'&&dist(u,t)<2.5)
  if(near.length&&near.every(u=>u.team===near[0].team)&&near[0].team!==t.owner){
   if(t.by!==near[0].team)t.timer=0
   t.by=near[0].team;t.timer+=dt
   if(t.timer>=4){t.owner=t.by;t.timer=0}
  }else t.timer=0
 }
 for(const u of s.units){
  const f=u.team,d=defs[u.type]
  if(u.build){u.build=Math.max(0,u.build-dt);continue}
  if(!ready(u))continue
  designate(s,u)
  const on=power[f]>=0
  if(u.queue.length&&on){
   const item=u.queue[0]
   if((item.left-=dt)<=0){
    const v=spawn(s,item.type,f,u.x,u.y)
    u.queue.shift()
    const p=u.rally||{x:u.x+(f?-2:2),y:u.y}
    order(s,v,p.x,p.y)
   }
  }
  if(u.type==='truck'&&!u.path.length&&!u.hold){
   const sites=u.load?s.units.filter(b=>b.type==='mine'&&b.team===f&&ready(b)):s.wells
   const target=sites.filter(w=>u.load||!s.units.some(b=>b.type==='mine'&&dist(w,b)<1)).sort((a,b)=>dist(a,u)-dist(b,u))[0]
   if(target){
    if(dist(target,u)<.8){
     if(u.load&&on){s.money[f]+=78;if(s.campaign&&s.op===1&&f===s.team)s.score++}
     if(!u.load||on)u.load=!u.load
    }else if(!u.retry||u.retry<s.time){order(s,u,target.x,target.y);u.retry=s.time+2}
   }
  }
  if(u.mark){
   const target=s.units.find(v=>v.id===u.mark&&ready(v))
   if(!target){delete u.mark;u.path=[]}
   else if(dist(u,target)>d[4]&&(!u.pursue||u.pursue<s.time)){
    u.path=route(s,u,{x:target.x,y:target.y});u.pursue=s.time+1
   }
  }
  const p=u.path[0]
  if(p){
   const speed=d[3]*(f?1:1.13),delta=dist(p,u),t=s.tiles[cell(u.x,u.y)]
   // Foot squads take cover in shell holes. Tracked armour loses momentum.
   const crater=!flying(u)&&s.craters?.some(c=>dist(c,u)<c.r)
   const k=Math.min(1,dt*speed*(crater&&u.type!=='squad'&&u.type!=='engineer'?.64:1)*(flying(u)?1:t==='wood'&&u.type!=='walker'?.65:t==='road'?1.2:1)/(delta||.001))
   const a=Math.atan2(p.y-u.y,p.x-u.x)
   u.a+=Math.atan2(Math.sin(a-u.a),Math.cos(a-u.a))*Math.min(1,dt*7)
   u.travel=(u.travel||0)+k*delta
   u.x+=(p.x-u.x)*k;u.y+=(p.y-u.y)*k
   if(k===1)u.path.shift()
  }
  if(!d[4]||(!on&&d[7]<0))continue
  u.cool-=dt
  const reach=d[4]+(!flying(u)&&altitude(s,u.x,u.y)>.9?1.5:0)
  let enemy,range=reach
  for(const v of s.units)if(v.team!==f&&ready(v)&&(u.type!=='aa'||flying(v))&&(!flying(v)||!['how','squad','zeppelin','twin'].includes(u.type))){
   const r=dist(v,u)
   if(r<=reach&&(r<range||v.id===u.mark)){enemy=v;range=r;if(v.id===u.mark)break}
  }
  const bearing=enemy?Math.atan2(enemy.y-u.y,enemy.x-u.x):u.a
  const yaw=u.yaw??u.a
  const turn=Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw))
  const limit=dt*(u.type==='twin'?2.8:u.type==='aa'?10:5.2)
  u.yaw=yaw+Math.max(-limit,Math.min(limit,turn))
  if(!enemy)continue
  if(u.mark===enemy.id)u.path=[]
  if(u.cool>0||Math.abs(turn)>limit+.08)continue
  u.cool=d[6];u.fired=s.time;u.fireYaw=u.yaw
  const total=Math.max(.15,range/(u.type==='how'?8:17))
  const radius=u.type==='how'?2:u.type==='zeppelin'?1.65:0
  for(const side of u.type==='twin'?[-1,1]:[0]){
   const x=u.x-side*.21*Math.sin(u.yaw),y=u.y+side*.21*Math.cos(u.yaw)
   const delay=side===1?.13:0
   s.shots.push({x,y,tx:enemy.x,ty:enemy.y,left:total+delay,total,team:f,airborne:flying(u)||flying(enemy),damage:d[5],r:radius,id:enemy.id})
  }
 }
 s.shots=s.shots.filter(p=>{
  p.left-=dt
  if(p.left>0)return true
  const barrier=intercept(s,p)
  if(barrier){barrier.hp-=p.damage;barrier.blocked=s.time;return false}
  const center=p.special?p:{x:p.tx,y:p.ty}
  for(const u of s.units)if(!u.cargoOf&&u.team!==p.team&&(!p.r||!flying(u))&&(p.r?dist(center,u)<p.r:p.id===u.id)){
   const sheltered=!p.orbital&&['squad','engineer'].includes(u.type)&&s.craters?.some(c=>dist(c,u)<c.r)
   u.hp-=p.damage*(sheltered?.7:1)*(p.team===0&&u.markedUntil>s.time?1.25:1)*(s.tiles[cell(u.x,u.y)]==='wood'&&!flying(u)?.72:1)
  }
  if(p.r){
   const i=cell(center.x,center.y)
   blast(s,center.x,center.y,p.r)
   if(s.tiles[i]==='bridge'){
    const gap=crossing(s.tiles,i,s.id,s.lanes),{key,cells:span}=gap
    s.bridges[key]=(s.bridges[key]||0)+p.damage
    if(s.bridges[key]>=210){
     for(const j of span)s.tiles[j]='water'
     // Refuse to strand either army or isolate an objective on an island.
     const tank={type:'tank',...s.units.find(u=>u.type==='hq')}
     const isolated=[...s.towns,...s.wells,...s.units.filter(u=>u.type==='hq')].some(p=>!route(s,tank,p).length&&cell(p.x,p.y)!==cell(tank.x,tank.y))
     if(isolated){for(const j of span)s.tiles[j]='bridge'}
     else{
      s.gaps.push(gap)
      for(const v of s.units)if(!flying(v)&&!v.cargoOf&&span.includes(cell(v.x,v.y)))v.hp=0
      for(const v of s.units)if(v.cargoOf&&s.units.some(carrier=>carrier.id===v.cargoOf&&carrier.hp<=0&&span.includes(cell(carrier.x,carrier.y)))){
       v.hp=0
      }
      p.terrainChanged=true;repath(s)
     }
    }
   }
  }
  hit({...center,terrainChanged:p.terrainChanged},p.r)
  return false
 })
 for(const u of s.units)if(u.hp<=0){
  if(s.campaign&&s.op===4&&u.team!==s.team)s.score++
  if(u.cargoOf)continue
  hit(u,2);s.scars.push({x:u.x,y:u.y,a:u.a,type:u.type,at:s.time,building:!mobile(u)});if(s.scars.length>48)s.scars.shift()
  for(const v of s.units)if(v.cargoOf===u.id&&v.hp>0){delete v.cargoOf;v.x=u.x;v.y=u.y}
 }
 s.units=s.units.filter(u=>u.hp>0)
 for(let f=0;f<2;f++)if(!s.units.some(u=>u.team===f&&u.type==='hq'))s.end=f===s.team?'Défaite':'Victoire'
 if(s.campaign)evaluate(s,dt,energy(s,s.team)>=0)
}
