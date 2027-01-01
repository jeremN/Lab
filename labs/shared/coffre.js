import {saveStore} from './storage.js'
const slots={
 'patchwork.ile.v2':'Miso Patchwork · Île','lab.patchwork.v1':'Miso Patchwork · Coutures',
 'patchwork.fourneau.v1':'Miso Patchwork · Fournées',
 'florilege.v1':'Florilège · Jardin',
 'tellure.v1':'Tellure · Planète',
 'vigiles.v1':'Vigiles · Bataille','sillage.port.v1':'Sillage · Port Nacre',
 'sillage.atlas.v1':'Sillage RTS · Galaxie','havres-ocean-5':'Havres · Grand Large',
 'clairiere-next-v1':'Clairière','estran-next-v1':'Estran','faubourgs-v1':'Faubourgs',
 'veille-long-1':'Veille','braise-vallee-3':'Braise · Bataille','braise-front-4':'Braise · Progression',
 'filon-v1':'Filon','flottaison-1-campaign':'Flottaison · Campagne','flottaison-1-survival':'Flottaison · Survie',
 'emergence-field-1':'Émergence · Terrain'
}
const vault=saveStore('coffre-v1'),dialog=document.querySelector('#vault')
const status=dialog.querySelector('output'),list=dialog.querySelector('section')
function button(row,title,handler){
 const b=document.createElement('button')
 b.textContent=title
 b.onclick=async()=>{
  b.disabled=true
  try{await handler()}catch{status.textContent='Opération impossible. Vérifie le stockage disponible.'}
  finally{b.disabled=false}
 }
 row.append(b)
}
let version=0
async function render(){
 const token=++version
 list.replaceChildren()
 for(const [key,name] of Object.entries(slots)){
  const current=localStorage.getItem(key)
  const copy=await vault.get(key)
  if(token!==version)return
  if(!current&&!copy)continue
  const row=document.createElement('article'),title=document.createElement('b')
  title.textContent=name;row.append(title)
  const label=document.createElement('small')
  label.textContent=copy?'Copie du '+new Date(copy.date).toLocaleString('fr-FR'):'Aucune copie locale'
  row.append(label)
  if(current){
   button(row,'Copier',async()=>{
    JSON.parse(current)
    if(copy&&!confirm('Remplacer la copie de '+name+' ?'))return
    await vault.put(key,{date:Date.now(),raw:current})
    status.textContent='Copie locale créée.';await render()
   })
   button(row,'Exporter',()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,key,state:JSON.parse(current)})],{type:'application/json'}))
    a.download=key+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   })
  }
  if(copy)button(row,'Restaurer',async()=>{
   JSON.parse(copy.raw)
   if(!confirm('Remplacer la partie active de '+name+' par sa copie locale ?'))return
   if(localStorage.getItem(key)!==current){status.textContent='Partie modifiée dans un autre onglet. Rouvre le coffre.';return}
   localStorage.setItem(key,copy.raw)
   status.textContent='Copie restaurée. Rouvre le jeu pour la charger.';await render()
  })
  list.append(row)
 }
 if(!list.children.length)status.textContent='Aucune partie compatible sur ce navigateur.'
}
document.querySelector('#openVault').onclick=()=>{
 dialog.showModal();status.textContent=''
 render().catch(()=>{status.textContent='Stockage du navigateur indisponible.'})
}
