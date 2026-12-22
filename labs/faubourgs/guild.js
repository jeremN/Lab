'use strict'
const guild=(()=>{
 const crafts={
  Culture:[0x657934,'un vivre','Cultures','Blé','Verger','Potager'],
  Pêche:[0x236e83,'un vivre','Débarcadère','Roseaux'],
  Bois:[0x97502b,'un bois','Forêt','Arbre'],
  Commerce:[0x953c53,'un écu','Halle'],
  Transport:[0x4c5088,'un écu par chargement','Entrepôt']
 }
 function restore(o,data){
  if(o.kind==='Maison'&&o.family?.length===3&&Object.hasOwn(crafts,data?.work)&&
   Number.isInteger(data.progress)&&data.progress>=0&&data.progress<=4)
   o.lesson={work:data.work,progress:data.progress}
 }
 function enroll(o,v,work){
  if(o.lesson||o.family?.length!==3||!Object.hasOwn(crafts,work)||v.coins<2)return false
  v.coins-=2
  o.lesson={work,progress:0}
  return true
 }
 function workplace(o,work,items,route){
  if(!Object.hasOwn(crafts,work))return
  const sites=crafts[work].slice(2)
  const distance=q=>Math.hypot(o.x-q.x,o.z-q.z)
  return items.filter(q=>sites.includes(q.kind)&&!(q.stage<3)).sort((a,b)=>distance(a)-distance(b)).find(q=>route(o,q))
 }
 function reason(o,work,v,season,site){
  if(work==='Repos'||v.hazards&&o.ill)return 'Convalescence'
  if(o.lesson&&work!==o.lesson.work)return 'Réaffecte le foyer à '+o.lesson.work
  if(o.family?.some(n=>n<25))return 'Remonter les besoins à 25 %'
  if(season===3&&work==='Culture')return 'Reprise au printemps'
  return site?'':'Aucun lieu de travail accessible'
 }
 function practice(o,work,v,season,site){
  if(!o.lesson||reason(o,work,v,season,site))return false
  if(o.lesson.progress<4)o.lesson.progress++
  if(o.lesson.progress!==4)return false
  if(work==='Bois')v.wood++
  if(work==='Commerce')v.coins++
  if(work==='Culture'||work==='Pêche')v.food++
  return true
 }
 function badge(o){
  const {work,progress}=o.lesson
  const tint=crafts[work][0],x=o.w*.31,z=o.d*.5+.53,y=Math.min(1.72,o.h*.69)
  const trim=progress===4?0xf9bd47:0xf9e4b7
  box(0x492d21,x,y+.48,z-.18,.09,.11,.84)
  for(const s of [-1,1])box(0x33231e,x+s*.21,y+.34,z,.039,.24,.046)
  box(trim,x,y,z,.82,.59,.096)
  box(tint,x,y,z,.74,.51,.106)
  const line=(u,v,w,h,a=0)=>box(trim,x+u,y+v,z+.065,w,h,.032,a)
  if(work==='Pêche'){
   ball(trim,x+.048,y,z+.065,.36,.19,.04)
   for(const s of [-1,1])line(-.15,s*.052,.16,.055,-s*.65)
  }else if(work==='Commerce'){
   for(const s of [-1,0,1])ball(trim,x+s*.14,y+(s===0?.08:-.057),z+.065,.146,.146,.04)
  }else if(work==='Bois'){
   line(0,0,.055,.42,.49);line(.04,.1,.23,.145,.49)
  }else if(work==='Transport'){
   line(0,.044,.46,.115);for(const s of [-1,1])ball(trim,x+s*.146,y-.082,z+.065,.118,.118,.04)
  }else{
   line(0,0,.028,.39)
   for(const s of [-1,1])for(let i=0;i<3;i++)line(s*.066,i*.104-.085,.14,.05,s*.62)
  }
  for(let i=0;i<progress;i++)box(trim,x-.21+i*.14,y-.34,z,.087,.08,.08)
 }
 return {crafts,restore,enroll,workplace,practice,reason,badge}
})()
