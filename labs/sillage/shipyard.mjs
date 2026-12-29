export const key='sillage.port.v1'
export const vessels=['Cargo','Remorqueur','Escorte']
export const costs=[36,30,44]
export const jobs=['Convoi','Entretien','Renfort RTS']
const weapons=['','swarm','beam','plasma','gun','burst','vector','rail','ion']
const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
export function readPort(raw,now=Date.now()){
 const fresh={metal:96,date:now,berths:[null,null,null],drive:0,armor:0,shield:0,weapon:'',damage:0}
 if(!raw)return fresh
 const p=JSON.parse(raw)
 if(!valid(p.metal,200)||!valid(p.date,Number.MAX_SAFE_INTEGER)||!valid(p.damage,100)||
  ![p.drive,p.armor,p.shield].every(x=>valid(x,1))||!weapons.includes(p.weapon)||
  !Array.isArray(p.berths)||p.berths.length!==3||!p.berths.every(b=>b===null||
   (valid(b.kind,2)&&valid(b.job,2)&&valid(b.start,Number.MAX_SAFE_INTEGER))))throw Error('Chantier illisible')
 return p
}
export const duration=b=>[18000,14000,24000][b.kind]
export const progress=(b,t)=>Math.min(1,Math.max(0,(t-b.start)/duration(b)))
export function support(p,job,t){
 return p.berths.reduce((n,b)=>n+(b&&b.job===job&&progress(b,t)===1?(b.kind===job?2:1):0),0)
}
// Deliver every 30 s. Count only ships already launched on each delivery date.
export function settle(p,t){
 const count=Math.floor((t-p.date)/30000)
 if(count<=0)return
 for(let i=1;i<=count&&p.metal<200;i++)
  p.metal=Math.min(200,p.metal+6+3*support(p,0,p.date+i*30000))
 p.date+=count*30000
}
export function order(p,index,kind,t){
 settle(p,t)
 if(!valid(index,2)||!valid(kind,2)||p.berths[index]||p.metal<costs[kind])return false
 p.metal-=costs[kind];p.berths[index]={kind,job:kind,start:t}
 return true
}
export function reinforce(game,p,t){
 const build=game.yard?.build
 if(build&&game.front?.posts.some(q=>q.station&&q.owner===0&&!q.contested))
  build.remaining=Math.max(0,build.remaining-.06*support(p,2,t))
}
export function outfit(p,ship){
 if(p.drive)ship.baseDrive*=1.15
 if(p.armor){ship.hp+=2;ship.maxHp+=2}
 if(p.shield)ship.shield=1
 ship.hp=Math.max(1,ship.hp-Math.floor(ship.maxHp*p.damage*.25/100))
}
