export const stations20=[
 {label:'Cloche',x:-4.3,z:1.6,depth:2.1,range:.85},
 {label:'Balise',x:3,z:-1.6,depth:2.4,range:.8}
]
export const story=g=>g.veilles??={chapter:0,log:[],echoes:[],reputation:0,next:0,pact:0,mentor:0,keel:[]}
export function consistent(v){
 if(v===undefined)return true
 const int=k=>Number.isSafeInteger(k)&&k>=0
 return !!v&&[v.chapter,v.reputation,v.next,v.pact,v.mentor].every(int)&&v.chapter<=5&&v.pact<=2&&
 [v.echoes,v.keel].every(a=>Array.isArray(a)&&a.length<=512&&a.every(int))&&
 Array.isArray(v.log)&&v.log.length<=8&&v.log.every(x=>typeof x==='string')
}
const journal=(v,line)=>{v.log.unshift(line);v.log.length=Math.min(8,v.log.length)}
export function echo(g,index){
 const v=story(g),p=stations20[index-3],d=g.world.dive,key=g.sea.id*2+index-3
 if(g.end||!p||Math.hypot(p.x-d.x,p.z-d.z)>p.range||-d.y<p.depth||v.echoes.includes(key))return false
 v.echoes.push(key);g.knowledge+=3
 journal(v,p.label+' · secteur '+(g.sea.id+1)+' · coordonnées retrouvées')
 return true
}
export function watch(g,notes){
 if(!g.veilles||g.end)return
 const v=g.veilles
 if(v.mentor&&g.turn%4===3){
  const crew=g.sea.crew.filter(c=>c.family===v.mentor)
  if(crew.length){
   for(const c of crew)c.fatigue=Math.max(0,c.fatigue-1)
   g.knowledge++;notes.push('Atelier familial · repos et +1 savoir')
  }
 }
 if(v.chapter===5&&g.turn%6===5){
  if(v.pact===1)g.morale=Math.min(100,g.morale+2)
  else g.society.parts=Math.min(40,g.society.parts+2)
  notes.push(v.pact===1?'Les îles célèbrent la traversée.':'Les ateliers livrent deux pièces.')
 }
}
export function book(g,{act,finish,open,lens,fallback,rescue,cities}){
 const v=story(g),f=g.society.families,c=g.society.cities
 const conditions=[!!v.mentor,v.echoes.length>=2,v.keel.some(id=>g.docks.some(p=>p.id===id&&p.flood!==4)),v.reputation>=2,true]
 const chapters=[
 ['Les mains du port','Choisis une famille pour transmettre son métier.'],
 ['Les noyés','Retrouve deux signaux au fond des mers. Les cités gardent aussi des copies des cartes.'],
 ['La nuit de verre','Installe une quille de roulis sur un ponton.'],
 ['Le détroit','Gagne deux marques de confiance en échangeant avec les villes en dérive.'],
 ['Le dernier rivage','Les capitaines attendent ton choix. Quel avenir pour la cité ?'],
 ['Épilogue',v.pact===1?'Archipel solidaire · +2 moral toutes les six relèves.':'Chantiers nomades · +2 pièces toutes les six relèves.']
 ]
 const next=(name,disabled,fn)=>act(name,()=>{fn();finish('veilles')},disabled||!!g.end)
 const title=chapters[v.chapter]
 let html='<h2>Les îles de verre</h2><h3>'+title[0]+'</h3><p>'+title[1]+'</p>'
 const pass=k=>{journal(v,'Relève '+g.turn+' · '+title[0]);v.chapter++;if(k)v.pact=k}
 if(v.chapter<4)html+=next('Continuer',!conditions[v.chapter],()=>pass(0))
 if(v.chapter===4)html+=next('Fédérer les îles',false,()=>pass(1))+next('Fonder les chantiers',false,()=>pass(2))
 html+='<h3>Atelier familial</h3><p>Une famille se repose et transmet un savoir toutes les quatre relèves.</p>'
 for(const a of f.slice(0,5))html+=next((a.id===v.mentor?'✓ ':'')+a.name+' · '+a.size+' pers. · '+(['Marine','Charpente','Santé','Sciences'][a.job]||'Réserve'),a.id===v.mentor,()=>{v.mentor=a.id})
 html+='<h3>Signaux retrouvés · '+v.echoes.length+'</h3>'
 if(!fallback)html+=act('Plonger',()=>lens('dive'))
 html+=next('Acheter une carte · 4 savoirs',g.knowledge<4||v.echoes.length>=2,()=>{g.knowledge-=4;v.echoes.push(500+v.echoes.length)})
 html+='<h3>Ambassades · '+v.reputation+' marques</h3><p>Une liaison tous les trois tours. Secourir une ville améliore ses relations. À proximité, une alliée peut envoyer une famille.</p>'
 for(const [i,town] of c.entries()){
  const close=town.id===g.sea.id
  html+='<p>'+cities[i]+' · '+town.people+' habitants · '+(close?'À couple':town.ally?'Alliée':town.relation?'Neutre':'Hostile')+'</p>'
  html+=next('Livrer 2 carburants',g.sea.fuel<2||v.next>g.turn||town.stock>=30&&town.relation>=10,()=>{
   g.sea.fuel-=2;town.stock=Math.min(30,town.stock+3);town.relation=Math.min(10,town.relation+1)
   v.next=g.turn+3;v.reputation++;journal(v,'Convoi reçu à '+cities[i])
  })
  if(close&&!town.ally)html+=next('Négocier un corridor · 3 pièces',town.relation<2||g.society.parts<3||g.turn<v.next,()=>{
   g.society.parts-=3;town.ally=true;town.relation=Math.max(5,town.relation);v.next=g.turn+3;v.reputation+=2
   journal(v,'Ravitaillement assuré par '+cities[i])
  })
  if(close&&town.ally)html+=next('Accueillir une famille',town.people<=16||g.turn<v.next,()=>{
   const saved=rescue(g,4);if(!saved){journal(v,"Pas de place disponible");return}town.people-=saved;v.next=g.turn+3;journal(v,saved+' arrivées depuis '+cities[i])
  })
 }
 return html+act('Diplomatie',()=>open('diplomacy'))+'<h3>Journal</h3>'+v.log.map(x=>'<p>'+x.replace(/[&<>]/g,'')+'</p>').join('')
}
