import {depot} from './industry.js'
import {nation} from './commonwealth.js'
import {coast} from './freight.js'

// Public engineering is a player-directed programme shared across peoples.
// It does not replace the field trials or the societies' discoveries.
export const branches=[
 ['Serres','+4 sacs par saison et par serre.'],
 ['Héliostats','+4 unités solaires par saison et par centrale.'],
 ['Académies','Chaque académie produit un point en quatre saisons.'],
 ['Aquaponie','Les serres produisent 8 sacs et récupèrent 6 unités d’eau.'],
 ['Concentrateurs','Chaque centrale produit 8 unités solaires.'],
 ['Caravanes','Une fondation mobilise 6 colons et 18 sacs au lieu de 8 et 24.'],
 ['Semences','Les serres produisent 12 sacs même par grand froid.'],
 ['Réseau local','Les centrales produisent 12 unités solaires.'],
 ['Préfabrication','Les ouvrages coûtent moitié moins de vivres et un acier.']
]
export const works=['hothouse','heliostat','academy']
export const learned=(g,i)=>!!g.charter?.tech.includes(i)
export const points=g=>g.charter?.points??3
export function validCharter(g){
 const v=g.charter
 if(v!=null&&(!Number.isInteger(v.points)||v.points<0||!Array.isArray(v.tech)||v.tech.length>9||
  v.tech.some((i,j)=>!Number.isInteger(i)||!branches[i]||v.tech.indexOf(i)!==j||i>2&&!v.tech.includes(i-3))))return false
 return g.cities.every(c=>c&&(c.projects==null||Array.isArray(c.projects)&&c.projects.length<=3&&
  c.projects.every((i,j)=>Number.isInteger(i)&&works[i]&&learned(g,i)&&c.projects.indexOf(i)===j)))
}
export function cost(i){return 1+Math.floor(i/3)*2}
export function research(g,i){
 if(!Number.isInteger(i)||!branches[i]||learned(g,i)||points(g)<cost(i)||i>=3&&!learned(g,i-3))return false
 const v=g.charter??={tech:[],points:3}
 v.points-=cost(i)
 v.tech.push(i)
 return true
}
export function award(w){
 const g=w.globe
 if(w.turn%4)return
 const v=g.charter??={tech:[],points:3}
 v.points+=1+g.cities.filter(c=>c.pop&&c.projects?.includes(2)).length
}
export function yieldOf(g,c,i){
 if(!c.projects?.includes(i))return 0
 return learned(g,i+6)?12:learned(g,i+3)?8:4
}
const {sin,cos,acos,PI,min,max,floor}=Math
function arc(a,b){
 const y=(floor(a/96)+.5)*PI/48,z=(floor(b/96)+.5)*PI/48
 return acos(max(-1,min(1,cos(y)*cos(z)+sin(y)*sin(z)*cos((a%96-b%96)*PI/48))))
}
export function proposal(g,h,k,i=-1){
 const city=g.cities.find(c=>c.k===k)
 if(!Number.isInteger(k)||k<0||k>=4608||!(h[k]>0))return {error:'Sélectionne une terre émergée.'}
 if(k===g.site)return {error:'Le Val est réservé. Touche une terre libre ou une cité.'}
 if(city){
  if(!city.pop)return {error:'Ruines en attente de repeuplement.'}
  if(!Number.isInteger(i)||!works[i]||!learned(g,i))return {error:'Débloque cet ouvrage dans Science.'}
  if(city.projects?.includes(i))return {error:'Ouvrage déjà en service.'}
  const [grain,steel]=learned(g,8)?[4,1]:[8,2]
  if(city.grain<grain+city.pop)return {error:'Préserve une saison de vivres. Il manque '+(grain+city.pop-city.grain)+' sacs.'}
  if((city.depot?.steel??2)<steel)return {error:'Acier insuffisant.'}
  return {city,grain,steel}
 }
 if(h[k]>.68)return {error:'Pente excessive. Choisis un terrain sous 2 176 m.'}
 if(g.cities.length>=120)return {error:'Capacité mondiale atteinte (120 cités).'}
 if(g.cities.some(c=>arc(c.k,k)<.145)||arc(g.site,k)<.145)return {error:'Trop près d’une agglomération. Éloigne-toi de trois cases.'}
 const pop=learned(g,5)?6:8,grain=3*pop
 const source=g.cities.filter(c=>c.pop>=pop+8&&c.grain>=grain+c.pop-pop&&arc(c.k,k)<.78)
  .sort((a,b)=>arc(a.k,k)-arc(b.k,k))[0]
 if(!source)return {error:'Aucune cité à portée ne peut céder '+pop+' colons et '+grain+' sacs.'}
 return {source,grain,pop}
}
export function construct(w,h,k,i){
 const g=w.globe
 const {source,city,grain,pop,steel,error}=proposal(g,h,k,i)
 if(error)return false
 if(city){
  // The two founding steel units are normally issued during first extraction.
  depot(city)
  city.grain-=grain
  city.depot.steel-=steel
  ;(city.projects??=[]).push(i)
  return true
 }
 source.pop-=pop;source.grain-=grain
 const outpost={k,name:'Escale '+(1+(g.foundations||0)),nation:nation(source),pop,grain,soil:80,water:45,harvest:0,
  skill:min(2,source.skill),port:coast(k,h),founded:w.turn}
 g.foundations=(g.foundations||0)+1
 g.migrants+=pop
 g.displacements.push([source.k,k,pop])
 g.cities.push(outpost)
 return true
}
