// Station refits consume the same cargo as the orbital market.
export function refit(plan,player,i){
 const h=plan.horizons
 if(!Number.isInteger(i)||i<0||i>2||!h.stock[i])return false
 if(i===0){
  if(player.heat<=0&&player.shield>=1)return false
  player.heat=0;player.shield=1
 }else if(i===1){
  if(player.hp>=player.maxHp)return false
  player.hp=Math.min(player.maxHp,player.hp+3)
 }else{
  if(h.development[plan.sector]>=6)return false
  h.development[plan.sector]++
  h.cash+=32
 }
 h.stock[i]--
 return true
}
export function visit(plan,player,save,refresh){
 const modal=document.getElementById('deck')
 const rooms=['Radiateurs','Cale sèche','Atelier','Sas']
 const verbs=['Purger et recharger','Réparer la coque','Tisser des voiles']
 const supplies=['eau','silicium','fibres']
 const coordinates=[[75,68],[285,68],[75,222],[285,222]]
 let current=3
 const drawing=coordinates.map(([x,y],i)=>`
  <g transform="translate(${x} ${y})">
   <path fill="#142b40" stroke="#7192ad" stroke-width="2" d="M-64 -30L-48 -48H46L64 -30V28L44 46H-44L-64 28Z"/>
   <path fill="#0a1828" stroke="#294960" d="M-55 -26L-42 -38H40L55 -26V24L39 36H-39L-55 24Z"/>
   ${Array.from({length:7},(_,k)=>`<rect x="${k*14-47}" y="-33" width="10" height="${i===0?38:i===1?10+10*(3-Math.abs(3-k)):12}" rx="2" fill="${['#43879b','#b17c42','#56aa8e','#5e768d'][i]}"/>`).join('')}
   <text y="26" text-anchor="middle" fill="#e1f4ff" font-size="13">${rooms[i]}</text>
  </g>`).join('')
 modal.innerHTML=`<form method="dialog"><button>Retour au quai</button></form>
  <h2>${plan.sector==='yard'?'Atlas':'Escale'} · Pont de service</h2>
  <button id="tourDeck">Visite 3D</button>
  <button id="roam" hidden>Marche libre</button>
  <section id="walkView" hidden><canvas id="insideDeck" hidden aria-label="Glisse pour regarder autour de toi"></canvas>
  <svg id="locator" viewBox="-11 -11 22 22" aria-label="Position sur le pont" hidden>
   <path d="M-2 -9H2V9H-2Z M-10 -8H-2V-2H-10Z M2 -8H10V-2H2Z M-10 2H-2V8H-10Z M2 2H10V8H2Z" fill="#446479" stroke="#90cbd9" stroke-width=".2"/>
   <path d="M0 -1.5L1 1L0 .6L-1 1Z" fill="#ffdb72"/>
  </svg>
  <button id="walkPad" hidden aria-label="Joystick de marche"><i></i></button></section>
  <svg viewBox="0 0 360 290" aria-hidden="true">
   <defs><pattern id="gridDeck" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#789bbc29"/></pattern></defs>
   <rect width="360" height="290" fill="url(#gridDeck)"/>
   <path d="M75 68H285M180 68V222M75 222H285" stroke="#35526b" stroke-width="19" fill="none"/>
   <path d="M75 68H285M180 68V222M75 222H285" stroke="#c5e0be" stroke-dasharray="4 6" fill="none"/>
   ${drawing}<circle id="crewDeck" r="6" fill="#ffda87" stroke="#fffae5" stroke-width="2"/>
  </svg><div></div><p role="status"></p><button id="orderDeck"></button>`
 const dot=modal.querySelector('circle'),status=modal.querySelector('p'),order=modal.querySelector('#orderDeck')
 const tour=modal.querySelector('#tourDeck'),canvas=modal.querySelector('canvas'),planView=modal.querySelector('svg[aria-hidden]')
 const roam=modal.querySelector('#roam'),viewport=modal.querySelector('#walkView')
 let interiorView,motion,free=false
 function locate(i){
  if(!free)return
  current=i
  present()
 }
 function toggle(on){
  free=on
  modal.querySelector('#locator').toggleAttribute('hidden',!on)
  interiorView.free(on)
  roam.textContent=on?'Guidage':'Marche libre'
  if(!on){
   if(current<0)current=3
   interiorView.move(current,true)
   const [x,y]=coordinates[current]
   dot.setAttribute('cx',x);dot.setAttribute('cy',y)
  }
  present()
 }
 roam.onclick=()=>toggle(!free)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 tour.onclick=async()=>{
  if(!interiorView){
   tour.disabled=true
   try{
    const module=await import('./interior.js')
    interiorView=await module.interior(canvas,current,locate)
    if(!modal.open||!canvas.isConnected){interiorView.dispose();return}
   }catch{tour.textContent='3D indisponible';return}
   tour.disabled=false
  }
  if(free)toggle(false)
  viewport.hidden=roam.hidden=!canvas.hidden
  canvas.hidden=!canvas.hidden;planView.hidden=!canvas.hidden
  planView.style.display=canvas.hidden?'':'none'
  if(!canvas.hidden)interiorView.move(current,true)
  tour.textContent=canvas.hidden?'Visite 3D':'Plan du pont'
 }
 modal.onclose=()=>{motion?.cancel();interiorView?.dispose()}
 const buttons=rooms.map((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>move(i)
  modal.querySelector('div').append(b)
  return b
 })
 function present(){
  const h=plan.horizons
  buttons.forEach((b,i)=>{b.disabled=free;b.setAttribute('aria-pressed',String(i===current))})
  if(free){
   status.textContent=(current<0?'Coursive':rooms[current])+' · Joystick ou ZQSD pour marcher, glisse pour regarder.'
   if(current<0||current===3){order.hidden=true;return}
  }
  status.textContent=(free?rooms[current]+' · ':'')+(current===3?'Choisis un compartiment. Les fournitures se trouvent au comptoir.':
   ['Bouclier '+Math.round(player.shield*100)+' % · Chaleur '+Math.round(player.heat*100)+' %',
    'Coque '+player.hp+'/'+player.maxHp+' · Réparation +3',
    'Développement '+h.development[plan.sector]+'/6 · Prime 32 crédits'][current]+' · '+h.stock[current]+' lot(s) de '+supplies[current])
  order.hidden=current===3
  order.textContent=verbs[current]||''
  order.disabled=!h.stock[current]||[player.heat<=0&&player.shield>=1,player.hp>=player.maxHp,h.development[plan.sector]>=6][current]
 }
 function move(i){
  const [x,y]=coordinates[current],[u,v]=coordinates[i]
  current=i
  roam.disabled=tour.disabled=true
  dot.setAttribute('cx',u);dot.setAttribute('cy',v)
  buttons.forEach(b=>b.disabled=true);order.hidden=true
  status.textContent='En route vers '+rooms[i].toLowerCase()
  if(!canvas.hidden)interiorView.move(i,reduced)
  motion=dot.animate([[x-u,y-v],[180-u,y-v],[180-u,0],[0,0]].map(([a,b])=>({transform:'translate('+a+'px,'+b+'px)'})),
   reduced?0:canvas.hidden?750:2100)
  motion.onfinish=()=>{roam.disabled=tour.disabled=false;present()}

 }
 order.onclick=()=>{if(refit(plan,player,current)){save();refresh();present()}}
 dot.setAttribute('cx',285);dot.setAttribute('cy',222)
 modal.showModal();present()
}
