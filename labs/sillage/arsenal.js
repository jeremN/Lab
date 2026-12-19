// The range uses the same fixed-step weapons and collision model as Tactique.
export const rangeMap={
 ships:[[75,30],[22,16],[15,31],[26,47],[83,13],[84,47]],
 rocks:[[9,8,3],[48,55,3],[52,6,3],[94,51,2]]
}
export const weapons={swarm:'Nuée · 36 missiles',torpedo:'Torpilles',laser:'Lance laser',defense:'Défense antimissile',guns:'Artillerie'}
const sequence=Object.keys(weapons)
export function rangeDirector(g,replace,launch){
 let next=1,cycle=0,mode='auto',weapon=sequence[0]
 function choose(value){
  if(value!=='auto'&&!sequence.includes(value))return
  mode=value;cycle=0;weapon=mode==='auto'?sequence[0]:mode
  next=g.time+.25
  g.lock=g.salvo=null;g.charge=0
  g.shots.length=0
 }
 function tick(){
  for(const [i,q] of g.ships.entries()){
   if(!q.hp&&g.time-q.death>=3)replace(i)
  }
  const p=g.p
  const enemies=g.ships.filter(q=>q.id>0&&q.hp)
  const ready=p.hp&&enemies.length&&g.time>=next
  if(ready){
   weapon=mode==='auto'?sequence[cycle++%sequence.length]:mode
   next=g.time+(weapon==='guns'?8:weapon==='defense'?6:5)
   g.charge=0
   if(weapon==='defense'){
    p.defense=0
    for(const q of enemies)for(const side of [-1,1])launch(q,p,side)
   }
  }
  g.power=weapon==='laser'?1:weapon==='defense'?2:0
  return {brake:true,prime:ready&&weapon==='laser',salvo:ready&&(weapon==='swarm'||weapon==='torpedo'),swarm:weapon==='swarm'}
 }
 return {choose,tick,get weapon(){return weapon},get automatic(){return mode==='auto'}}
}
