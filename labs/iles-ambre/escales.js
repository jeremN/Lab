'use strict'
;(()=>{
 const {ports,initial,valid,act,ebb}=Archipel
 const key='ambre-escales-1',v=LabSession.read(key,valid)||initial()
 const dialog=$('#voyage'),canvas=$('#harbour')
 const name=i=>ports[i][0]
 function button(parent,text,action){
  const b=document.createElement('button')
  b.textContent=text;b.onclick=()=>go(action);b.dataset.route=action
  parent.append(b)
 }
 function show(note=''){
  const p=v.port,[place,person,plants,birds,plant,relic]=ports[p]
  const next=(p+1)%3,low=ebb(v),found=!!(v.relics&1<<p)
  const count=ports.filter((_,i)=>v.relics&1<<i).length
  $('#portName').textContent=place
  $('#tide').textContent=(low?'Marée basse':'Marée haute')+' · Jour '+(1+Math.floor(v.turn/2))
  $('#discoveries').textContent=count===3?'Phare rallumé':'Vestiges · '+count+'/3'
  $('#speaker').textContent=person
  $('#habitat').textContent='Rive '+v.coast[p]+'/4 · '+(v.coast[p]>=3?'Retour des oiseaux':'Habitat fragile')
  const mail=(v.mail|v.received)&1<<next
  const talk=found?'Tu as trouvé '+relic+'.':v.coast[p]>=3?'À marée basse, fouille les pierres du quai.':'Plantons '+plants+' à marée basse. À 3/4, '+birds+' nous guideront vers un vestige.'
  $('#story').textContent=note||(count===3?'Le phare éclaire les trois villages. Tu peux encore restaurer les rives.':!low&&!mail?'Emporte ces graines vers '+name(next)+' pour restaurer sa rive.':talk)
  const work=$('#tasks'),links=$('#sail')
  work.replaceChildren();links.replaceChildren()
  if(low&&v.coast[p]>=3&&!found)button(work,'Fouiller le quai','search')
  if(low&&v.coast[p]<4)button(work,plant,'plant')
  if(!low&&!mail)button(work,'Prendre les graines','mail')
  button(work,low?'Attendre le flot':'Attendre le jusant','wait')
  for(let i=0;i<3;i++)if(i!==p)button(links,((v.mail&1<<i)?'Livrer · ':'→ ')+name(i),i)
  paintPort(canvas,v)
 }
 function go(action){
  const delivery=typeof action==='number'&&(v.mail&1<<action)
  if(!act(v,action))return
  LabSession.write(key,JSON.stringify(v))
  const p=ports[v.port]
  show(action==='search'?(v.relics===7?'Les trois vestiges réunis, le phare éclaire de nouveau les îles.':'Tu as trouvé '+p[5]+'. Explore les autres villages.') :
   action==='mail'?'Les graines sont à bord. Cap sur '+name((v.port+1)%3)+' !':
   delivery?'Les graines sont arrivées. Les habitants ont replanté la rive.':'')
 }
 $('#openVoyage').onclick=()=>{
  checkpoint();dialog.showModal();show()
 }
 $('#closeVoyage').onclick=()=>dialog.close()
 new ResizeObserver(()=>{if(dialog.open)paintPort(canvas,v)}).observe(canvas)
 function openLink(){if(location.hash==='#escales'&&!dialog.open&&!$('#modal').open)$('#openVoyage').click()}
 addEventListener('hashchange',openLink)
 openLink()
})()
