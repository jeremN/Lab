export const key='patchwork.ile.v2'
export const foods=['Courge','Fraise','Prune','Arc-en-ciel','Poisson']
export const dishes=[
 {name:'Maïs soufflé',cost:[],shape:'mais',cooked:'pop'},
 {name:'Courge rôtie',cost:[0],shape:'courge',cooked:'roti'},
 {name:'Poisson grillé',cost:[4],shape:'truite',cooked:'grille'},
 {name:'Petits sablés',cost:[1,2],shape:'fraise',cooked:'biscuit'},
 {name:'Marmite du pêcheur',cost:[0,4],shape:'truite',cooked:'roti'},
 {name:'Étoiles confites',cost:[3],shape:'prune',cooked:'etoile'}
]
export const prizes=['Sans accessoire','Nœud cerise','Fleur de lin','Couronne','Étoile de mer']
export const needs=[0,1,2,4,6]
export function fresh(){
 return {bag:[1,0,0,0,0],beds:[null,null,null,null],book:dishes.map(()=>0),
   look:0,fish:0,record:0,visits:[0,0],tasks:0,imported:0}
}
export const stars=g=>g.book.filter(Boolean).length
export function order(g){
 const route=[1,2,3,4,5,0]
 return {cat:g.tasks%2?'Suie':'Nori',dish:route[g.tasks%route.length]}
}
export function ready(g,id){
 return dishes[id].cost.every(k=>g.bag[k]>0)
}
export function serve(g,id){
 if(!ready(g,id))return false
 dishes[id].cost.forEach(k=>g.bag[k]--)
 g.book[id]++
 if(order(g).dish===id){g.tasks++;g.bag[3]++}
 return true
}
export function bed(g,i,seed,now){
 const p=g.beds[i]
 if(!p){
   g.beds[i]={seed,until:0}
   return 'Semis en place · Touche pour arroser'
 }
 if(!p.until){
   p.until=now+8000
   return 'Arrosé · Récolte dans 8 s'
 }
 if(now<p.until)return 'Encore '+Math.ceil((p.until-now)/1000)+' s'
 g.bag[p.seed]++
 g.beds[i]=null
 return foods[p.seed]+' récoltée !'
}
// Only the number of earned gifts is read. Florilège keeps its own inventory.
export function gifts(raw){
 try{
   const total=JSON.parse(raw)?.total
   return Number.isSafeInteger(total)&&total>0?Math.floor(total/3):0
 }catch{return 0}
}
export function restore(raw){
 if(raw==null)return fresh()
 const g=JSON.parse(raw)
 const nat=n=>Number.isSafeInteger(n)&&n>=0
 for(const [k,n] of [['bag',5],['visits',2],['book',dishes.length]]){
   if(!Array.isArray(g[k])||g[k].length!==n||!g[k].every(nat))throw Error(k)
 }
 if(!Array.isArray(g.beds)||g.beds.length!==4||!g.beds.every(p=>p===null||([0,1,2].includes(p.seed)&&nat(p.until))))throw Error('beds')
 if(![g.tasks,g.fish,g.record,g.look,g.imported].every(nat)||!(needs[g.look]<=stars(g)))throw Error('g')
 return g
}
export function island(){
 let raw=null,g,blocked=false
 try{raw=localStorage.getItem(key);g=restore(raw)}catch{blocked=true;g=fresh()}
 function save(){
   try{
     if(blocked||localStorage.getItem(key)!==raw){blocked=true;return false}
     const next=JSON.stringify(g)
     localStorage.setItem(key,next);raw=next;return true
   }catch{blocked=true;return false}
 }
 return {g,save,get blocked(){return blocked}}
}
