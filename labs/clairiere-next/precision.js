'use strict'
// A draft owns only a preview mesh. It never enters state.items or the undo stack.
window.precision=(()=>{
 const bar=document.createElement('div')
 bar.id='finePose'
 bar.hidden=true
 bar.innerHTML='<output></output><div><button title="Décaler à gauche">←</button><button title="Éloigner">↑</button><button title="Rapprocher">↓</button><button title="Décaler à droite">→</button><button title="Tourner de 5°">↻</button><button title="Annuler la pose">×</button><button id="confirmPose">Poser</button></div>'
 document.body.append(bar)
 const buttons=[...bar.querySelectorAll('button')]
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
  draft.x+=(u*cos(yaw)+v*sin(yaw))*.1
  draft.z+=(v*cos(yaw)-u*sin(yaw))*.1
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
 function options(el){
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
