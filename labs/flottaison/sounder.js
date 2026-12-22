export const stations=[
 {label:'Ruines',x:-2.6,z:-1,depth:1.9,range:1.12},
 {label:'Épave',x:1.6,z:1,depth:1.9,range:.95},
 {label:'Récif',x:4.4,z:-3.1,depth:2.5,range:1.18}
]
export const equipped=g=>g.mode==='sandbox'||g.ocean.ships.some(v=>v.kind===2&&!v.left)
export const colony=g=>g.world.reefs?.find(q=>q.id===g.sea.id)?.choice
export const nearby=d=>stations.findIndex(q=>Math.hypot(d.x-q.x,d.z-q.z)<=q.range)
export function surveyReef(g,choice){
 const d=g.world.dive
 if(g.end||!equipped(g)||nearby(d)!==2||-d.y<stations[2].depth||colony(g)||
   !['study','mine'].includes(choice))return false
 if(choice==='mine'){
  if(g.society.parts>36)return false
  g.society.parts+=4
 }else g.knowledge+=6
 g.world.reefs??=[]
 g.world.reefs.push({id:g.sea.id,choice})
 return true
}
