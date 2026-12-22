export const titles=['La relève','Or jaune','Les môles','Double gel','La percée','Le verrou','Ciel rouge','La réserve','Les arches','Le relais','Les forges','Le dernier feu']
export const missions=['Tenir un village 30 s','Livrer 8 chargements','Défendre le port 180 s','Garder les deux villages 20 s','Détruire 12 unités','Détruire les QG ennemis','Réunir 3 aéronefs','Stocker 900 crédits','Tenir un village avec 2 bastions actifs 45 s','Alimenter 2 radars et un labo 30 s','Aligner 4 Bisons','Détruire les deux QG ennemis']
export const terrainFor=[0,1,2,3,4,5,4,1,2,3,0,5]
const goals=[30,8,180,20,12,Infinity,3,900,45,30,4,Infinity]
const orders=['Garder le QG intact','Contrôler un village','Conserver les deux blindés initiaux','Finir en moins de 150 s']
export const secondary=i=>orders[i%4]
const events=['Renfort de deux escouades','Raid de blindés','Subvention de 150 crédits','Raid aérien']
export const dispatch=i=>events[[0,1,3,2,0,1,3,1,0,2,3,1][i]]
export function unlocked(won,i){
 if(!i)return true
 if(i===11)return won.includes(10)
 if(i%3===0)return won.includes(i-1)&&won.includes(i-2)
 return won.includes(i-i%3)
}
export function legacy(s){
 if(!s.campaign||s.op!=null)return
 s.op=s.id
 s.won=Array.from({length:s.id},(_,i)=>i)
 s.stars=[]
 if(s.end==='Victoire')s.won.push(s.op)
 if(s.time>=40)s.dispatched=true
}
export function bonus(s){
 const own=s.units.filter(u=>u.team===s.team&&u.hp>0)
 switch(s.op%4){
  case 0:return own.some(u=>u.type==='hq'&&u.hp===u.max)
  case 1:return s.towns.some(t=>t.owner===s.team)
  case 2:return own.filter(u=>u.type==='tank'&&u.id<=18).length===2
  case 3:return s.time<150
 }
}
export function event(s,spawn,order){
 if(s.dispatched||s.time<40)return
 s.dispatched=true
 const kind=dispatch(s.op),ally=kind===events[0]
 if(kind===events[2]){s.money[s.team]+=150;return}
 const f=ally?s.team:1-s.team
 const base=s.units.find(u=>u.team===f&&u.type==='hq')
 const target=s.units.find(u=>u.team!==f&&u.type==='hq')
 if(!base||!target)return
 for(let j=0;j<2;j++){
  const u=spawn(s,ally?'squad':kind===events[1]?'tank':'air',f,base.x,base.y)
  order(s,u,ally?base.x+(f?-4:4):target.x,ally?base.y+j:target.y)
 }
}
export function evaluate(s,dt,powered){
 const n=s.towns.filter(t=>t.owner===s.team).length
 const count=type=>s.units.filter(u=>u.team===s.team&&u.type===type&&!u.build).length
 switch(s.op){
  case 0:case 3:s.score=n>=(s.op===0?1:2)?s.score+dt:0;break
  case 2:s.score=s.time;break
  case 6:s.score=count('air');break
  case 7:s.score=s.money[s.team];break
  case 8:s.score=n&&powered&&count('gun')>=2?s.score+dt:0;break
  case 9:s.score=powered&&count('radar')>=2&&count('lab')?s.score+dt:0;break
  case 10:s.score=count('twin');break
 }
 if(s.score>=goals[s.op])s.end='Victoire'
 if(!count('hq'))s.end='Défaite'
 if(s.end==='Victoire'){
  if(!s.won.includes(s.op))s.won.push(s.op)
  if(bonus(s)&&!s.stars.includes(s.op))s.stars.push(s.op)
 }
}
