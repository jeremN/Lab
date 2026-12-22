'use strict'
// A draft owns only a preview mesh. It never enters state.items or the undo stack.
window.precision=(()=>{
 const bar=document.createElement('div')
 bar.id='finePose'
 bar.hidden=true
 bar.innerHTML='<output></output><div><button title="Décaler à gauche">←</button><button title="Éloigner">↑</button><button title="Rapprocher">↓</button><button title="Décaler à droite">→</button><button title="Tourner de 5°">↻</button><button title="Annuler la pose">×</button><button id="confirmPose">Poser</button></div>'
 document.body.append(bar)
 const buttons=[...bar.querySelectorAll('button')]
 const step=document.createElement('button')
 step.textContent='Pas · 0,1'
 step.style.cssText='display:inline-block;width:auto;padding:3px 8px;min-height:32px;font-size:13px;margin:0 0 4px 8px'
 let increment=.1
 step.onclick=()=>{
  increment=increment===.1?.025:increment===.025?.5:.1
  step.textContent='Pas · '+String(increment).replace('.',',')
 }
 bar.firstElementChild.after(step)
 for(const b of buttons)if(b.title)b.setAttribute('aria-label',b.title)
 const ghost=new T.Group(),material=new T.MeshBasicMaterial({transparent:true,opacity:.46,depthWrite:false})
 scene.add(ghost)
 let enabled=tactile.matches,draft=null,shape,prior=null
 function clear(){
  draft=null;ghost.visible=false;bar.hidden=true;dirty=true
 }
 function available(){
  return tool==='Bâtir'&&canPreview()&&kind!=='Surprise'&&!stack
 }
 function refresh(){
  if(!draft)return
  if(!available()||draft.kind!==kind){clear();return}
  const o=designHouse({p:draft,index:state.items.length},draft)
  draft.model=o
  const tower=o.kind==='Tour',d=tower?o.w:o.d
  const key=tower?(o.sides||24):0
  if(shape!==key){
   for(const child of ghost.children)child.geometry.dispose()
   ghost.clear()
   const geo=tower?new T.CylinderGeometry(.5,.5,1,key):new T.BoxGeometry()
   ghost.add(new T.Mesh(geo,material),new T.LineSegments(new T.EdgesGeometry(geo),edge))
   shape=key
  }
  ghost.visible=true
  ghost.position.set(o.x,height(o.x,o.z)+o.h/2,o.z)
  ghost.rotation.y=o.a
  ghost.scale.set(o.w,o.h,d)
  const valid=movable([o])
  material.color.setHex(valid?0x48cca6:0xed6049)
  buttons[6].disabled=!valid
  const aligned=hypot(o.x-draft.x,o.z-draft.z)>.001
  bar.querySelector('output').textContent=valid?
   kind+' · '+o.w.toFixed(1)+' × '+d.toFixed(1)+' · '+Math.round(bearing*180/PI)+'°'+(aligned?' · Aimanté':''):'Hors du terrain'
  bar.hidden=false;dirty=true
 }
 const edge=new T.LineBasicMaterial({color:0xfff9cd})
 function aim(e){
  const pos=point({clientX:e.clientX,clientY:e.clientY-(e.pointerType==='touch'?52:0)})
  if(!pos){clear();return}
  draft={kind,x:pos.x,z:pos.z}
  refresh()
 }
 for(const [i,[u,v]] of [[-1,0],[0,-1],[0,1],[1,0]].entries())buttons[i].onclick=()=>{
  if(!draft)return
  draft.x+=(u*cos(yaw)+v*sin(yaw))*increment
  draft.z+=(v*cos(yaw)-u*sin(yaw))*increment
  refresh()
 }
 buttons[4].onclick=()=>{
  bearing=normalAngle(bearing-PI/36);settings();refresh()
 }
 buttons[5].onclick=clear
 buttons[6].onclick=()=>{
  if(!draft||action||pointers.size)return
  refresh()
  if(!draft||buttons[6].disabled)return
  const before=copy(),index=state.items.length
  state.items.push(draft.model)
  if(snap&&!bearing&&kind==='Maison')joinRooms(index)
  clear();record(before);rebuild();settings()
 }
 let focusItem,tab=0
 function workshop(el,o){
  const picker=el.querySelector('[aria-label="Toiture"]')
  if(!picker)return
  function palette(label,colors,index,change){
   const row=document.createElement('div')
   row.className='pigments'
   row.append(label)
   colors.forEach(([name,color],i)=>{
    const b=document.createElement('button')
    b.style.setProperty('--swatch',color)
    b.title=name;b.setAttribute('aria-label',label+' · '+name)
    b.setAttribute('aria-pressed',String(index===i))
    b.onclick=()=>{change(i);settings()}
    row.append(b)
   })
   el.append(row)
  }
  palette('Toit',[['Tuile','#a54a35'],['Ardoise','#465f76'],['Chaume','#c18a39'],['Cuivre','#468478']],picker.selectedIndex,i=>{picker.selectedIndex=i;picker.onchange()})
  picker.hidden=true
  if(o?.kind!=='Maison')return
  const set=(key,i)=>{const before=copy();o[key]=i;record(before);rebuild()}
  palette('Bois',[['Régional','#93654d'],['Chêne','#583a29'],['Sauge','#52685c'],['Bleu nuit','#38465d'],['Basque','#923f38']],o.beams||0,i=>set('beams',i))
  palette('Verre',[['Éclairé','#ffdb80'],['Fumé','#3a484f'],['Azur','#78adb8'],['Ambre','#ce894c']],o.glass||0,i=>set('glass',i))
  if((!o.form||o.form==='Deux pans')&&!o.arc&&!['Nordique','Gothique','Flandres'].includes(o.style)){
   const truss=document.createElement('button')
   truss.textContent='Pignon · '+['Régional','Ferme','Éventail','Croix'][o.truss||0]
   truss.title='Changer la charpente des pignons libres'
   truss.onclick=()=>{set('truss',((o.truss||0)+1)%4);settings()}
   el.append(truss)
  }
  const base=document.createElement('button')
  base.textContent='Soubassement'
  base.setAttribute('aria-pressed',String(!!o.masonry))
  base.onclick=()=>{set('masonry',!o.masonry);settings()}
  el.append(base)
  const door=window.hearth?.nearby(selected)
  if(door){
   const visit=document.createElement('button')
   visit.textContent='Visiter'
   visit.onclick=()=>window.hearth.enter(door)
   el.append(visit)
  }
  const prune=document.createElement('button')
  prune.textContent='Tailler le lierre';prune.disabled=!!o.noIvy
  prune.onclick=()=>set('ivy',0)
  el.append(prune)
  if(o!==focusItem){focusItem=o;tab=0}
  const strip=document.createElement('div')
  strip.className='workshop'
  const groups=[[],[],[]]
  for(const node of [...el.children]){
   if(node.hidden||node.getAttribute('aria-label')==='Outil')continue
   const i=node.matches('.pigments,[aria-label="Région"]')?1:node.matches('button')&&!node.querySelector('svg')?2:0
   groups[i].push(node)
  }
  function show(k){
   tab=k
   groups.forEach((g,i)=>{for(const n of g)n.hidden=i!==k
    strip.children[i].setAttribute('aria-pressed',String(i===k))})
   el.scrollTop=0
  }
  for(const [i,name] of ['Forme','Matières','Façade'].entries()){
   const b=document.createElement('button')
   b.textContent=name;b.onclick=()=>show(i);strip.append(b)
  }
  el.prepend(strip);show(tab)
 }
 function options(el){
  workshop(el,state.items[selected])
  if(!available()){clear();return}
  const toggle=document.createElement('button')
  toggle.id='fineToggle';toggle.textContent=enabled?'Pose précise':'Pose directe'
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.onclick=()=>{enabled=!enabled;clear();settings()}
  el.prepend(toggle)
  if(enabled&&!navigation)$('#hint').textContent='Vise puis ajuste · Deux doigts pour la carte'
  refresh()
 }
 for(const type of ['input','change','click'])$('#settings').addEventListener(type,refresh)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')clear()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
 document.addEventListener('click',e=>{if(e.target.closest('header,#tools,#ledger'))clear()},true)
 function begin(e){
  prior=draft
  aim(e)
 }
 function interrupt(){
  draft=prior;prior=null
  if(draft)refresh()
  else clear()
 }
 return {clear,options,begin,interrupt,aim,active:()=>enabled&&available()}
})()
