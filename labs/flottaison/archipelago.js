import {equipped,nearby,stations} from './sounder.js'
import {connected,deliver,free,has,pay,pier,sector,weather} from './drift.js'

export const basins=['Passage du levant','Détroit des glaces','Mer des moussons','Courant des cendres']
export const trades=['Scierie','Récupération','Aquaculture','Raffinerie','Arsenal']
export const supplies=['bois','métal','vivres','carburant','obus']
export const directions=['Bâbord','Avant','Tribord','Arrière']
export const fronts=['Courant froid','Accalmie','Front tropical','Brume saline']
export const cells=144
export function prepare(g){
 g.world??={colonies:[],heat:true,poison:0,shells:6,anchored:false,mode:0,skirmish:null,
  battles:0,firing:null,dive:{x:-2.6,z:2,y:-1.4}}
}
export function validWorld(g,int){
 const w=g.world
 if(!w)return w===undefined
 const range=(x,max)=>int(x)&&x<=max
 if(w.reefs!==undefined&&(!Array.isArray(w.reefs)||w.reefs.length>cells||
  !w.reefs.every(q=>q&&range(q.id,cells-1)&&['mine','study'].includes(q.choice))||
  new Set(w.reefs.map(q=>q.id)).size!==w.reefs.length))return false
 const ship=v=>v&&range(v.side,3)&&range(v.hp,6)&&range(v.range,5)
 const f=w.firing
 if(f!==null&&(!f||!int(f.turn)||!Array.isArray(f.shots)||f.shots.length>83||
    !f.shots.every(s=>s&&int(s.from)&&range(s.side,3)&&range(s.range,5))))return false
 const b=w.skirmish
 return range(w.mode,2)&&range(w.poison,100)&&range(w.shells,60)&&int(w.battles)&&typeof w.heat==='boolean'&&typeof w.anchored==='boolean'&&
  w.dive&&[w.dive.x,w.dive.z,w.dive.y].every(v=>Number.isFinite(v)&&Math.abs(v)<=14)&&
  (b===null||b&&Array.isArray(b.raiders)&&b.raiders.length<=4&&b.raiders.every(ship)&&range(b.round,8)&&range(b.aim,3))&&
  Array.isArray(w.colonies)&&w.colonies.length<=12&&new Set(w.colonies.map(c=>c?.id)).size===w.colonies.length&&
  w.colonies.every(c=>c&&range(c.id,cells-1)&&g.sea?.seen.includes(c.id)&&range(c.trade,4)&&range(c.level,3)&&range(c.stock,30)&&range(c.integrity,10)&&int(c.people))
}
export function edgeBit(a,b){
 const dx=b.x-a.x,dz=b.z-a.z
 return Math.abs(dx)+Math.abs(dz)===1&&(dx===0||dz===0)?dx===1?1:dz===1?2:dx===-1?4:8:0
}
export function weldMasks(g){
 const masks=new Map()
 for(const e of g.links)if(e.welded&&!e.broken){
  const a=pier(g,e.a),b=pier(g,e.b)
  masks.set(e.a,(masks.get(e.a)||0)|edgeBit(a,b))
  masks.set(e.b,(masks.get(e.b)||0)|edgeBit(b,a))
 }
 return masks
}
export function weld(g,e){
 if(!g.links.includes(e)||e.broken)return false
 const a=pier(g,e.a),b=pier(g,e.b)
 if(!edgeBit(a,b)||a.away||b.away)return false
 if(!e.welded&&(a.flood||b.flood||!connected(g).includes(a)||!pay(g,0,1)))return false
 e.welded=!e.welded;return true
}
export function climate(g,id=g.sea.id,turn=g.turn){
 const basin=Math.floor(id/36),biome=sector(g,id).region
 const front=(Math.floor(turn/9)+basin+1)%4
 const wind=(turn*.077+(sector(g,id).seed%96)*.065)
 const temperature=Math.round([16,11,26,-11,19,13][biome]+[0,-16,7,2][basin]+[-7,1,6,-3][front]+4*Math.sin(turn*.57))
 const ice=Math.min(1,Math.max(0,(2-temperature)/19))
 return {temperature,wind,ice,front}
}
export function heating(g,w=weather(g)){
 const list=connected(g),s=g.sea
 const boilers=list.filter(p=>p.type==='boiler'&&!p.fire&&!p.flood&&p.damage<8)
 const stock=free(g)?boilers.length:Math.max(0,s.fuel-(s.target===null?0:2))
 const n=w.temperature<8&&g.world.heat?Math.min(stock,boilers.length):0
 const heat=new Map()
 for(const p of boilers.slice(0,n))heat.set(p.id,32+6*(p.level||0))
 // Heat flows along active pipes. A welded street loses less than a gangway.
 for(const id of heat.keys()){
  for(const e of g.links)if(!e.broken&&(e.a===id||e.b===id)){
   const next=e.a===id?e.b:e.a
   const value=heat.get(id)-(e.welded?2:7)
   if(value>(heat.get(next)||0)){heat.delete(next);heat.set(next,value)}
  }
 }
 const housing=list.filter(p=>['home','tower','beacon'].includes(p.type))
 const cold=housing.filter(p=>w.temperature+(heat.get(p.id)||0)<4).length
 return {n,cold,heat}
}
export function cleanse(g){
 if(!g.world.poison||g.sea.water<4||!has(g,'water'))return false
 g.sea.water-=4;g.world.poison=Math.max(0,g.world.poison-45);return true
}
export function found(g,trade){
 const world=g.world,id=g.sea.id
 if(!Number.isInteger(trade)||!trades[trade]||world.colonies.length>=12||world.colonies.some(c=>c.id===id))return false
 if(!free(g)&&(!has(g,'dock')||g.people<24||g.people-g.sick<6||!pay(g,5,4)))return false
 if(!free(g)){
  g.people-=6;g.sea.crew.length=g.people;g.sick=Math.min(g.sick,g.people)
  while(g.jobs.reduce((a,b)=>a+b)>Math.floor((g.people-g.sick)/6))g.jobs[g.jobs.findLastIndex(n=>n>0)]--
 }
 world.colonies.push({id,trade,stock:0,people:6,level:1,integrity:10})
 return true
}
export function develop(g,c){
 if(!g.world.colonies.includes(c))return false
 if(c.integrity<10){
  if(!pay(g,1,1))return false
  c.integrity=10
 }else{
  if(c.level>=3||!pay(g,3,2))return false
  c.level++
 }
 return true
}
export function receive(g,c,volume){
 const n=Math.min(c.stock,volume)
 let amount
 if(c.trade<3)amount=deliver(g,c.trade,n)
 else if(c.trade===3){amount=Math.min(n,40-g.sea.fuel);g.sea.fuel+=amount}
 else {amount=Math.min(n,60-g.world.shells);g.world.shells+=amount}
 c.stock-=amount
 return amount
}
export function prepareAttack(g){
 if(g.world.skirmish||g.end)return false
 const count=Math.min(4,1+g.ocean.ports[g.sea.id].threat)
 g.world.skirmish={round:0,aim:0,raiders:Array.from({length:count},(_,i)=>({hp:2,side:i,range:3+i%2}))}
 g.ocean.raid=0;g.sea.contact=null;g.world.firing=null;return true
}
export function guns(g){
 return connected(g).filter(p=>p.type==='battery'&&!p.fire&&!p.flood&&p.damage<8)
}
export function fire(g,b){
 const w=g.world,guard=g.ocean.ships.some(v=>v.kind===1&&!v.left)
 const weapons=guns(g)
 const volley=Math.min(Math.ceil((1+weapons.length+(guard?1:0))/(w.mode===1?2:1)),free(g)?10:w.shells)
 const sorted=b.raiders.slice().sort((a,c)=>Number(c.side===b.aim)-Number(a.side===b.aim)||a.range-c.range)
 const shots=[]
 for(let i=0;i<volley;i++){
  const target=sorted.find(r=>r.hp>0)
  if(!target)break
  target.hp=Math.max(0,target.hp-(weapons[i]?.level?2:1))
  shots.push({from:weapons[i]?.id||1,side:target.side,range:target.range})
 }
 if(!free(g))w.shells-=shots.length
 w.firing={turn:g.turn+1,shots}
}
function fight(g,notes){
 const w=g.world,b=w.skirmish
 if(!b)return
 b.round++
 if(w.mode!==2)fire(g,b)
 b.raiders=b.raiders.filter(v=>v.hp)
 for(const v of b.raiders){
  v.range=Math.max(0,v.range-(w.mode===2?0:1))
  if(v.range>1)continue
  const project=p=>[-p.x,p.z,p.x,-p.z][v.side]
  const target=connected(g).sort((a,b)=>project(b)-project(a))[0]
  target.damage=Math.min(10,target.damage+(target.type==='breakwater'||w.mode===1?2:5))
  if(!v.range&&target.type!=='breakwater')target.fire=1
  notes.push('Impact nº '+target.id)
 }
 if(!b.raiders.length){
  const p=g.ocean.ports[g.sea.id]
  p.safe=true;p.threat=0;w.battles++
  notes.push('Victoire · +'+deliver(g,1,4)+' métal');w.skirmish=null
 }else if(w.mode===2||b.round===6){
  const c=w.colonies.find(q=>q.id===g.sea.id)
  if(c)c.integrity=Math.max(0,c.integrity-3)
  g.morale=Math.max(0,g.morale-6);w.skirmish=null;notes.push('Retraite · moral −6')
 }
 if(!w.skirmish)w.mode=0
}
export function archipelagoTick(g,w,notes,active=true){
 const a=g.world
 a.firing=null
 if(!free(g)){
  const {n,cold}=heating(g,w)
  g.sea.fuel-=n
  if(cold&&g.turn%2===0){g.sick=Math.min(g.people,g.sick+Math.min(3,cold));notes.push('Froid dans les logements')}
  const leaks=g.docks.filter(p=>p.flood||p.type==='fuel'&&p.fire).length
  a.poison=Math.max(0,Math.min(100,a.poison+leaks*7+(w.temperature>29?3:0)-(has(g,'water')?2:0)))
  if(a.poison>=40){g.sick=Math.min(g.people,g.sick+Math.ceil(a.poison/35));notes.push('Eau contaminée')}
 }
 for(const c of a.colonies){
  const port=g.ocean.ports[c.id]
  const protectedPort=port.safe||g.ocean.treaty[port.owner]||g.ocean.ships.some(v=>v.kind===1&&v.dest===c.id)
  if(!protectedPort&&port.threat>=2&&(g.turn+c.id+1)%13===0)c.integrity=Math.max(0,c.integrity-1)
  if(c.integrity)c.stock=Math.min(30,c.stock+(c.integrity<5?1:c.level+1))
 }
 if(active)fight(g,notes)
}
export function reload(g){
 if(g.world.shells>=60||!pay(g,0,1))return false
 g.world.shells=Math.min(60,g.world.shells+5);return true
}
export function sample(g){
 const p=g.ocean.ports[g.sea.id],d=g.world.dive
 const reserved=g.ocean.ships.filter(v=>v.left&&v.kind===2&&v.dest===g.sea.id).length
 if(p.wreck<=reserved||!equipped(g)||-d.y<stations[1].depth||nearby(d)!==1)return false
 if(!p.visits)g.ocean.depths++
 p.visits++;p.wreck--;g.knowledge+=g.ocean.law===2?7:4
 deliver(g,1,3)
 return true
}
