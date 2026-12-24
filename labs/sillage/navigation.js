import {resumeSpace,circuit} from './passage.js'
import {role,phenomena,chart,jobs,sectors,linkCode,fromLink} from './voyage.js'

export function navigation($,depart,home,review){
  const modal=$('map'),key='sillage-crossing'
  let plan,save,arrived=false
  const mission={
    tanker:'Livre au quai mobile à moins de 0,95 u/s de vitesse relative. Trois chocs violents détruisent le fret.',
    frigate:'Ralentis sous 2,8 u/s à chaque balise pour attendre ton convoi. Rejoins ensuite le quai.',
    flagship:'Approche chaque capsule et lance tes drones. Reviens ensuite au quai.',
    corvette:'Scanne les trois balises en moins de 40 secondes, puis rejoins le quai.'
  }
  for(const id of Object.keys(phenomena))$('zone').add(new Option(sectors[id],id))
  $('vessel').innerHTML=$('hull').innerHTML
  try{
    const s=JSON.parse(localStorage.getItem(key))
    if(s&&Object.hasOwn(jobs,s.kind)&&Array.isArray(s.path)&&s.path.length>0&&s.path.length<3&&s.path.every(x=>Object.hasOwn(sectors,x))&&[0,1,2].includes(s.damage)){
      save={...chart(s),contract:true,kind:s.kind,path:s.path,damage:s.damage,rescued:[0,1,2,3].includes(s.rescued)?s.rescued:null,flight:s.flight==='assist'?'assist':'inertia'}
    }
  }catch{}
  function plot(path){
    const c=$('atlas').getContext('2d')
    c.clearRect(0,0,640,180)
    c.font='19px system-ui';c.textAlign='center'
    for(let i=0;i<3;i++){
      const x=105+215*i,y=i===1?52:90
      if(i){
        c.strokeStyle='#679aaa';c.setLineDash([6,7])
        c.beginPath();c.moveTo(x-193,142-y);c.lineTo(x-23,y);c.stroke()
      }
      c.fillStyle=path[i]?'#93ebff':'#44687e'
      c.beginPath();c.arc(x,y,15,0,Math.PI*2);c.fill()
      c.fillText(sectors[path[i]]||'Escale '+(i+1),x,y+49)
    }
  }
  function update(){
    const settings=chart({seed:+$('seed').value,sector:$('zone').value,density:+$('density').value,traffic:+$('traffic').value,marks:+$('marks').value})
    Object.assign(plan,settings,{kind:$('vessel').value,flight:$('motor').value})
    $('mapTitle').textContent=plan.contract?jobs[plan.kind]:'Vol libre'
    $('brief').textContent=(plan.contract?mission[role(plan.kind)]+' Maintiens Guide ou G pour piloter avec assistance.':'Explore sans rival. Les balises sont facultatives. Maintiens Guide pour rejoindre la prochaine cible.')+(plan.sector==='moon'?' Gravité lunaire active.':'')
    $('density').parentElement.hidden=!!phenomena[plan.sector]
    if(phenomena[plan.sector])$('brief').textContent=phenomena[plan.sector]+' '+$('brief').textContent
    if(plan.sector==='nebula'&&role(plan.kind)==='frigate'&&plan.contract){
      $('mapTitle').textContent='SOS dans les Dentelles'
      $('brief').textContent='Secours les trois navettes avant la fin de leurs réserves. Passe sous 2,8 u/s à chaque signal. Contourne les filaments lumineux ou privilégie le bouclier pour limiter la chauffe.'
    }
    if(plan.sector==='wreck'&&role(plan.kind)==='frigate'&&plan.contract)
      $('brief').textContent='SOS à Vesta. Rejoins les trois navettes avant la fin de leurs réserves. Ralentis sous 2,8 u/s à chaque signal. Si une navette manque, le convoi doit rejoindre les docks.'
    if(plan.sector==='comet'&&role(plan.kind)==='corvette'&&plan.contract){
      $('mapTitle').textContent='Prélèvement · Éos'
      $('brief').textContent='Reste 3 s dans la zone dorée, à moins de 1,15 u/s de vitesse relative. Rapporte la poussière au quai. Maintiens Guide ou G pour synchroniser ta vitesse.'
    }
    plan.module=$('module').value
    plan.space=!plan.contract&&$('space').checked
    $('spaceOption').hidden=plan.contract
    $('resumeSpace').hidden=plan.contract||!resumeSpace()
    $('marksOption').hidden=plan.contract||plan.space
    $('motor').disabled=plan.space
    $('commerceOption').hidden=!plan.space
    plan.commerce=plan.space&&$('commerce').checked
    $('starChart').hidden=!plan.space
    if(plan.space){
      const path=circuit(plan.seed),i=path.indexOf(plan.sector)
      $('starChart').replaceChildren()
      for(let j=-Math.floor(path.length/2);j<Math.ceil(path.length/2);j++){
        const id=path[(i+j+path.length)%path.length]
        const b=document.createElement('button')
        b.type='button';b.textContent=sectors[id];b.title='Partir de '+sectors[id]
        b.disabled=j===0;b.onclick=()=>{$('zone').value=id;update()}
        $('starChart').append(b)
      }
      $('starChart').children[Math.floor(path.length/2)].scrollIntoView({block:'nearest',inline:'center'})
      plan.marks=0;plan.flight='inertia';$('motor').value='inertia'
      plan.visited=[plan.sector]
      $('brief').textContent=plan.sector==='yard'?
       'Maintiens Guide ou G pour prendre un conteneur au cargo de 400 m, puis livre-le à la station Atlas de 1,2 km. La carte permet de rejoindre directement le quai.':
       'Passe à droite ou à gauche à hauteur du centre pour changer de secteur. Maintiens Guide pour rallier le quai et réparer, puis repars librement.'
    }
    if(plan.space&&plan.sector==='yard'&&plan.titanPreview)$('brief').textContent='Titan · Décolle pour suivre la sortie du porte-escadre Isthme. Pousse la commande pour reprendre le vol.'
    if(plan.titanPreview&&plan.space&&plan.sector==='yard')$('brief').textContent+=' Démo sans sauvegarde.'
    else if(plan.space)$('brief').textContent+=' Ouvre la carte en vol pour accepter un contrat Atlas.'
    $('url').hidden=true
    for(const k of ['seed','traffic','density','marks'])$(k).value=plan[k]
    plot([plan.sector])
  }
  function open(contract,preset=chart()){
    $('space').checked=!!preset.space
    $('commerce').checked=!!preset.commerce
    arrived=false
    plan={contract,path:[],damage:0,titanPreview:!!preset.titanPreview}
    $('vessel').value=contract?'tanker':$('hull').value
    $('motor').value=$('flight').value==='assist'?'assist':'inertia'
    $('zone').value=preset.sector
    for(const k of ['seed','density','marks','traffic'])$(k).value=preset[k]
    itinerary()
    $('marksOption').hidden=contract
    $('hangar').hidden=$('routes').hidden=$('replay').hidden=true
    $('planner').hidden=$('depart').hidden=false
    $('depart').textContent='Décoller'
    modal.showModal();update()
  }
  function go(sector){
    modal.close()
    if(sector){
      plan.sector=sector
      if(sector==='yard')plan.damage=0
    }
    depart({...plan,titanPreview:!!plan.titanPreview&&plan.space&&plan.sector==='yard',seed:(plan.seed-1+plan.path.length)%999999+1,record:$('record').checked})
  }
  function arrival(route,canReview,resuming=false){
    arrived=true
    const failed=route.failed
    if(!failed&&!resuming){
      plan.path.push(plan.sector);plan.damage=route.damage
      plan.rescued=route.survivors.length?route.saved:null
      if(plan.contract){
        save=plan.path.length<3?structuredClone(plan):null
        try{localStorage.setItem(key,JSON.stringify(save))}catch{}
      }
    }
    const choose=plan.contract&&!failed&&plan.path.length<3
    $('leg').textContent=sectors[plan.sector]+' · '+plan.seed
    $('mapTitle').textContent=failed||(choose?'À quai · '+plan.path.length+'/3':plan.contract?'Traversée accomplie':'Amarrage réussi')
    $('planner').hidden=$('resumeTrip').hidden=true
    const emergency=plan.rescued!=null&&plan.rescued<3
    $('short').hidden=$('detour').hidden=emergency
    $('routes').hidden=!choose
    const detour=Object.keys(phenomena)[(plan.seed+plan.path.length)%3]
    $('detour').textContent=sectors[detour]
    $('detour').onclick=()=>go(detour)
    $('depart').hidden=choose
    $('depart').textContent=failed?'Réessayer':'Rejouer'
    $('atlas').hidden=!plan.contract
    $('hangar').hidden=!canReview&&!route.port
    $('replay').hidden=!canReview
    $('brief').textContent=failed?'Repars du début de cette étape.':choose?'Choisis ta route. La lune rapproche le quai sous gravité. Les docks réparent le fret.':plan.path.map(x=>sectors[x]).join(' → ')
    if(plan.rescued!=null&&!failed){
      $('brief').textContent='Navettes sauvées · '+plan.rescued+'/3. '+(choose?
        emergency?'Escale de secours aux docks.':'Escadrille complète. Toutes les routes sont ouvertes.':$('brief').textContent)
    }
    plot(plan.path)
    modal.showModal()
  }
  $('planner').onchange=update
  $('depart').onclick=()=>{
    if(!arrived)update()
    else if(plan.path.length===3||!plan.contract){
      plan.sector=plan.path[0];plan.path=[];plan.damage=0
    }
    go()
  }
  $('resumeTrip').onclick=()=>{
    plan=structuredClone(save)
    plan.sector=plan.path.at(-1)
    arrival({damage:plan.damage},false,true)
  }
  $('short').onclick=()=>go('moon')
  $('repair').onclick=()=>go('yard')
  $('resumeSpace').onclick=()=>{const saved=resumeSpace();if(saved){modal.close();depart(saved)}}
  $('explore').onclick=()=>open(false)
  $('contracts').onclick=()=>{
    // Keep the pilot's ship, region and seed when switching itineraries.
    plan.contract=!plan.contract
    itinerary();update()
  }
  function itinerary(){
    $('contracts').textContent=plan.contract?'Passer en vol libre':'Traversée · trois escales'
    $('leg').textContent=plan.contract?'Traversée · trois escales':'Vol libre'
    $('atlas').hidden=!plan.contract
    $('resumeTrip').hidden=!plan.contract||!save
  }
  $('closeMap').onclick=()=>{modal.close();if(arrived)home()}
  modal.oncancel=()=>{if(arrived)home()}
  $('replay').onclick=()=>{modal.close();review(()=>modal.showModal())}
  $('share').onclick=async()=>{
    update()
    const url=new URL(location.href)
    url.hash=linkCode(plan)
    $('url').value=url.href;$('url').hidden=false
    try{await navigator.clipboard.writeText(url.href)}catch{$('url').select()}
  }
  const preset=fromLink(location.hash)
  if(preset)open(false,preset)
  if(['#escale','#titan'].includes(location.hash))open(false,{...chart({sector:'yard'}),space:true,titanPreview:location.hash==='#titan'})
  const requested=new URLSearchParams(location.search).get('coque')
  if(location.hash==='#escale'&&['vesper','palan'].includes(requested)){
    $('vessel').value=requested
    update()
  }
  if(location.hash==='#routes')open(false,{...chart({sector:'belt'}),space:true,commerce:true})
  if(location.hash==='#atlas')open(false,{...chart({sector:'binary'}),space:true})
  if(location.hash==='#eos'){
    open(true,chart({sector:'comet'}))
    $('vessel').value='corvette'
    update()
  }
  if(location.hash==='#vesta'||location.hash==='#myr'){
    open(true,chart({sector:location.hash==='#myr'?'nebula':'wreck'}))
    $('vessel').value='frigate'
    update()
  }
  return arrival
}
