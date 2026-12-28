export function sectorMap(stars,seed){
 let v=seed>>>0
 const rand=()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<stars.length;i++){
  const p=stars[i]
  for(let n=0;n<40;n++){
   const x=Math.round(8+rand()*83),y=Math.round(8+rand()*53)
   if(stars.some((b,j)=>j!==i&&Math.hypot(x-b[0],y-b[1])<14))continue
   p[0]=x;p[1]=y;break
  }
 }
}
export function envoy(a,g,team,task){
 if(![1,2].includes(team)||!g.front||g.front.result)return false
 const allies=a.ties??={},v=allies[team]??={intel:0,next:0}
 const cost={scan:1000,cut:2500,aid:6000}[task]
 if(!cost||g.yard.metal<cost||v.next>a.clock)return false
 const allied=a.peace?.[team]>a.clock
 if(task==='cut'&&(!v.intel||allied)||task==='aid'&&!allied)return false
 const c=g.front
 if(task==='scan'){
  v.intel=1
  a.news.unshift('Renseignement · réserves '+Math.round(c.reserve[team])+' t · renfort estimé dans '+Math.max(0,Math.round(c.next[team]-g.time))+' s')
 }else if(task==='cut'){
  v.intel=0;c.next[team]=Math.max(c.next[team],g.time)+240
  c.reserve[team]=Math.max(0,c.reserve[team]-3000);a.news.unshift('Sabotage · renforts retardés de 240 s')
 }else{
  v.ally=a.clock+540
  a.peace[team]=Math.max(v.ally,a.peace[team])
  a.news.unshift('Alliance logistique · convois civils protégés et ravitaillement pendant 540 s')
 }
 v.next=a.clock+90;g.yard.metal-=cost
 a.news.length=Math.min(5,a.news.length);return true
}
export function aid(a){
 if(!a.ties)return
 const active=Object.values(a.ties).some(t=>t.ally>a.clock)
 if(!active)return
 for(const f of a.civils||[])f.guard=true
 if(a.clock%90)return
 for(const g of Object.values(a.worlds))if(!g.front.result){
  const carrier=g.ships.find(q=>q.kind==='tanker'&&!q.team&&q.hp)
  if(carrier)carrier.cargo=Math.min(72000,carrier.cargo+6000)
  g.yard.metal+=1300
 }
}
