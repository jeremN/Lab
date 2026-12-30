import {industry,build} from './industry.mjs'
export const clans=['Givre','Safran','Corail','Iris']
export const colors=['#68edff','#ffca54','#ff6f69','#c89aff']
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const home=[0,2,8,6]
export function init(){
 const nodes=Array.from({length:9},(_,id)=>({id,x:(id%3-1)*50,z:(Math.floor(id/3)-1)*50,owner:home.indexOf(id),pressure:0,claim:-1}))
 const teams=clans.map(()=>({score:0,ore:28}))
 const units=Array.from({length:16},(_,id)=>{
  const team=id>>2,a=id*Math.PI/2,b=nodes[home[team]]
  return {id,team,x:b.x+6*Math.cos(a),z:b.z+6*Math.sin(a),hp:100,target:home[team],cool:0,delay:0,stance:'hold',heading:a,kind:['tank','air','gun','tank'][id%4]}
 })
 return {version:1,tick:0,teams,units,nodes,winner:-1}
}
export function command(g,team,o){
 const q=g.units[o?.id]
 if(!q||!Number.isInteger(o.id)||q.team!==team||!Number.isInteger(o.target)||!g.nodes[o.target]||!['hold','rush','refit'].includes(o.stance)||g.winner!==-1)return false
 if(o.build&&!build(g,team,o.target,o.build))return false
 q.target=o.target;q.stance=o.stance;return true
}
export function bot(g,q){
 const value=n=>distance(n,q)*.3+(n.owner===q.team?33:0)+(n.id===4?-12:0)+
  g.units.filter(u=>u.team===q.team&&u.id!==q.id&&u.target===n.id).length*12-
  (n.owner===q.team&&n.pressure?45:0)+5*Math.sin((g.bias||0)+n.id*9+q.id*5+Math.floor(g.tick/200))
 const target=g.nodes.reduce((a,b)=>value(a)<value(b)?a:b)
 return {id:q.id,target:target.id,stance:q.hp<31?'refit':target.owner===q.team?'hold':'rush'}
}
export function step(g,hit=()=>{}){
 if(g.winner!==-1)return
 g.tick++
 const pending=Array(40).fill(0)
 industry(g,pending,hit)
 for(const q of g.units){
  const t=g.teams[q.team],base=g.nodes[home[q.team]]
  if(!q.hp){
   if(q.delay>0)q.delay--
   else if(t.ore>=12){t.ore-=12;q.hp=100;q.x=base.x;q.z=base.z}
   continue
  }
  const b=q.stance==='refit'?base:g.nodes[q.target],a=q.id*1.571+g.tick*.01
  const dx=b.x+5*Math.cos(a)-q.x,dz=b.z+5*Math.sin(a)-q.z
  const d=Math.hypot(dx,dz),v=Math.min(1,(q.kind==='air'?1.54:q.kind==='gun'?.68:1)*(q.stance==='rush'?.93:.69)/Math.max(.01,d))
  q.x+=dx*v;q.z+=dz*v;q.heading=Math.atan2(dx,dz)
  if(distance(base,q)<10&&q.hp<100&&t.ore>=.1){q.hp=Math.min(100,q.hp+1);t.ore-=.1}
  if(q.cool>0){q.cool--;continue}
  let enemy,near=q.kind==='gun'?31:q.stance==='hold'?21:16
  for(const u of g.units)if(u.team!==q.team&&u.hp&&distance(q,u)<near){near=distance(q,u);enemy=u}
  if(enemy){const ambush=q.stance==='hold'&&q.hidden
   pending[enemy.id]+=(q.kind==='gun'?15:q.kind==='air'?5:q.stance==='rush'?9:7)+(ambush?6:0)
   q.hidden=false;q.cool=q.kind==='gun'?14:7;hit(q,enemy)}else q.hidden=q.stance==='hold'&&d<7
 }
 for(const u of g.units)if(pending[u.id]){
  u.hp=Math.max(0,u.hp-pending[u.id]);if(!u.hp)u.delay=55
 }
 for(const n of g.nodes){
  const forces=clans.map((_,i)=>g.units.filter(u=>u.hp&&u.team===i&&distance(n,u)<12).length)
  const best=Math.max(...forces),team=forces.indexOf(best)
  if(best&&forces.lastIndexOf(best)===team&&team!==n.owner){
   if(n.claim!==team){n.pressure=0;n.claim=team}
   n.pressure+=best
   if(n.pressure>=40){n.owner=team;n.pressure=0;n.job=null;n.supplied=false}
  }else n.pressure=Math.max(0,n.pressure-1)
  if(n.owner>=0&&g.tick%10===0){
   const t=g.teams[n.owner];t.score+=n.id===4?3:1;if(n.supplied)t.ore+=.75
  }
 }
 if(g.tick%10===0){
  for(const t of g.teams)t.ore=Math.min(100,t.ore+1)
  const scores=g.teams.map(t=>t.score),max=Math.max(...scores)
  if(max>=420&&scores.indexOf(max)===scores.lastIndexOf(max))g.winner=scores.indexOf(max)
 }
}
export function resume(raw){
 const g=JSON.parse(raw)
 if(g.version!==1||!Number.isInteger(g.tick)||g.tick<0||![-1,0,1,2,3].includes(g.winner)||(g.units.length<16||g.units.length>40)||g.nodes.length!==9||g.teams.length!==4||
 !g.units.every((u,i)=>u.id===i&&(i<16?u.team===(i>>2):[0,1,2,3].includes(u.team))&&Number.isInteger(u.target)&&g.nodes[u.target]&&[u.hp,u.x,u.z,u.heading,u.cool,u.delay].every(Number.isFinite))||
 !g.nodes.every((n,i)=>n.id===i&&Number.isInteger(n.owner)&&n.owner>=-1&&n.owner<4&&[n.pressure,n.x,n.z].every(Number.isFinite))||
 !g.teams.every(t=>[t.score,t.ore].every(Number.isFinite)))throw Error('Sauvegarde incompatible')
 for(const u of g.units)u.kind??='tank'
 if(g.units.some(u=>!['air','tank','gun'].includes(u.kind))||g.nodes.some(n=>n.job&&(!['air','tank','gun'].includes(n.job.kind)||!Number.isInteger(n.job.left)||n.job.left<1)))throw Error('Production invalide')
 return g
}
