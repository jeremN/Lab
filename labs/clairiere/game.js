'use strict'
const key=storagePrefix+'v1',past=[],future=[]
let yaw=.48,pitch=.63,zoom=18,cx=0,cz=0,tool='Vue',kind='',size=1,roof=0,selected=-1,action=null,saveTimer
let deferred=false,petal='Prairie'
const tools={
 Vue:['Glisse pour tourner · Pince pour zoomer'],
 Bâtir:['Touche ou étire au sol',...plans,...(typeof parcel==='undefined'?[]:['Contour fermé','Cour libre','Tour conique']),'Maison courbe','Tracé libre','Surprise'],
 Mur:['Dessine un rempart','Droit','Courbe','Fortifié','Clôture'],
 Tracer:['Trace entre les arbres et les murs','Chemin','Pont','Pavés','Escalier','Pont couvert','Tunnel','Ruisseau','Passerelle'],
 Jardin:['Touche ou glisse pour semer','Arbre','Sapin','Fleurs','Rocher','Mouton','Poule','Cheval','Souche','Roseaux','Nénuphar',...greens,...extras],
 Relief:['Glisse pour modeler le sol','Monter','Creuser','Aplanir','Étang'],
 Ajuster:['Touche un bâtiment ou tire sur sa façade','Forme','Groupe','Pipette','Enduit','Tirer','Fenêtre','Porte','Mur plein','Cheminée','Lucarne'],
 Effacer:['Touche une construction ou un arbre']
}
const copy=()=>JSON.stringify(state)
function save(){
 clearTimeout(saveTimer)
 try{
  const raw=action?.before??(filming?JSON.stringify({...state,season:filming.season}):copy())
  window.studioNext?.archive(raw)
  if(window.LabSession)LabSession.write(key,raw)
  else localStorage.setItem(key,raw)
 }
 catch{$('#status').textContent='Stockage indisponible sur cet appareil.'}
}
function record(before){
 window.cameraNext?.changed()
 captureNext=true
 past.push(before);if(past.length>25)past.shift()
 future.length=0;updateHistory();clearTimeout(saveTimer);saveTimer=setTimeout(save,400)
}
function updateHistory(){
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length
}
function travel(from,to){
 if(!from.length||action)return
 captureNext=true
 const outline=JSON.stringify(state.outline)
 to.push(copy());state=JSON.parse(from.pop());load();save()
 if(outline!==JSON.stringify(state.outline))center()
}
function resize(){
 const w=innerWidth,h=innerHeight,ratio=w/h
 const eco=low,wasUltra=ultra
 const level=window.nextProfile?.level()
 ultra=level!=null?level>=3:$('#quality').value==='ultra'
 low=level!=null?level===0:$('#quality').value==='low'||($('#quality').value==='auto'&&(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||w<700))
 if($('#quality').value!=='auto')budget=1
 renderer.setPixelRatio(budget*(level===4?1.13:level===1?.9:1)*min(devicePixelRatio*(ultra?1.35:1),low?1:$('#quality').value==='cinema'?3:ultra?2.25:1.75,Math.sqrt((low?1100000:ultra?5200000:3200000)/(w*h))))
 renderer.setSize(w,h,false)
 renderer.shadowMap.enabled=!low
 if(eco!==low||level!=null&&ultra!==wasUltra){borderCounts=null;rebuild()}
 view()
}
function view(){
 staleMirror=true
 const span=zoom*max(1,.83*innerHeight/innerWidth)/2,side=span*innerWidth/innerHeight
 Object.assign(camera,{top:span,bottom:-span,left:-side,right:side})
 camera.position.set(cx+46*sin(yaw)*cos(pitch),1.2+46*sin(pitch),cz+46*cos(yaw)*cos(pitch))
 camera.lookAt(cx,1.2,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld();dirty=true
}
function center(){yaw=.48;pitch=.63;zoom=state.outline?islandZoom():18;cx=cz=0;view()}
function light(){
 staleMirror=true;lights()
 const t=state.time,angle=(t-6)*PI/12,day=clamp(sin(angle)*2+.22,0,1),rain=state.weather>=2
 sun.position.set(26*cos(angle),max(6,29*sin(angle)),14)
 sun.intensity=day*(rain?.68:3.18)
 sun.color.set(0xff9a62).lerp(color.set(0xffedcd),clamp(sin(angle),0,1))
 ambient.intensity=.74+day*.53
 ambient.color.set(0x6694f5).lerp(color.set(0xd3e7ff),day)
 ambient.groundColor.set(0x515389).lerp(color.set(0xd8b69e),day)
 material.color.set(rain?0xbfc6ce:0xffffff)
 glowMaterial.uniforms.strength.value=1-day
 if(halos)halos.visible=day<1
 glass.color.set(0xffffff)
 scene.fog.color.set(0x17326a).lerp(color.set(rain?0xb7c9c7:0xffebd0),day)
 scene.background.copy(scene.fog.color)
 scene.fog.near=state.weather===1?32:44;scene.fog.far=state.weather===1?61:71
 renderer.shadowMap.needsUpdate=true
 $('#hour').value=String(Math.floor(t)).padStart(2,'0')+' h '+String(Math.floor(t*60)%60).padStart(2,'0')
 dirty=true
}
function load(){
 terrain();rebuild();light();updateHistory();choose('Vue')
 for(const id of ['season','weather','biome'])$('#'+id).selectedIndex=state[id]
 $('#cycle').checked=state.cycle;$('#time').value=state.time
}
function choose(name){
 window.precision?.clear()
 navigation='';clearGroup();tool=name;selected=-1;kind=tools[name][1]||''
 for(const b of $('#tools').children)b.setAttribute('aria-pressed',String(b.title===name))
 settings()
}
function settings(){
 const el=$('#settings'),o=state.items[selected]
 el.replaceChildren()
 const hint=$('#hint')
 hint.textContent=tool+' · '+tools[tool][0]
 function list(label,values,value,fn){
  const sel=document.createElement('select')
  sel.setAttribute('aria-label',label)
  values.forEach(v=>sel.add(new Option(v,v)))
  sel.value=value;sel.onchange=()=>fn(sel.value);el.append(sel)
 }
 function slider(label,lo,hi,value,fn,step=.05){
  const l=document.createElement('label'),input=document.createElement('input')
  Object.assign(input,{type:'range',min:lo,max:hi,step,value})
  let before
  input.oninput=()=>{before??=copy();fn(+input.value)}
  input.onchange=()=>{if(before){record(before);before=null}}
  l.append(label,input);el.append(l)
 }
 if(tools[tool].length>1)list('Outil',tools[tool].slice(1),kind,v=>{clearGroup();kind=v;selected=-1;settings()})
 if(tool==='Ajuster'&&kind!=='Forme')hint.textContent=['Cheminée','Lucarne'].includes(kind)?'Touche le toit du côté souhaité':'Touche une travée de la façade'
 if(tool==='Bâtir'||o?.roof!=null){
  const shades=['Tuile','Ardoise','Chaume','Cuivre']
  list('Toiture',shades,shades[o?.roof??roof],v=>{
   roof=shades.indexOf(v)
   if(o){const before=copy();o.roof=roof;rebuild();record(before)}
  })
 }
 if((tool==='Bâtir'||o?.roof!=null)){
  list('Région',Object.keys(styles),o?.style||selectedStyle,v=>{
   selectedStyle=v
   if(o){const before=copy();o.style=v;rebuild();record(before)}
  })
 }
 if(typeof venelles!=='undefined'&&(o?.kind==='Pavés'||tool==='Tracer'&&kind==='Pavés'))venelles.options(o,list)
 if(kind==='Fleurs')list('Fleurs',['Prairie','Coquelicots','Marguerites','Lavande','Boutons d’or'],petal,v=>petal=v)
 if(extras.includes(kind))hint.textContent=kind+' · Touche pour poser'
 if(kind==='Ruisseau')hint.textContent='Trace en descendant la pente'
 if(kind==='Passerelle')hint.textContent='Glisse d’un bâtiment à l’autre'
 if(kind==='Maison courbe')hint.textContent='Étire la maison puis règle la courbure dans Ajuster'
 if(kind==='Escalier')hint.textContent='Glisse du pied vers le palier'
 if(o){
  hint.textContent=o.kind+' · Glisse pour déplacer ou étirer'
  if(o.h)slider('Hauteur',o.kind==='Clôture'?.6:o.kind==='Mur'?.8:1.3,o.kind==='Clôture'?2:6,o.h,v=>{o.h=v;rebuild()})
  if(o.w&&o.kind!=='Contour fermé')slider(o.kind==='Cour libre'?'Profondeur des ailes':'Largeur',o.plan?5.7:o.kind==='Maison'?1.5:.7,max(6,o.w),o.w,v=>{o.w=v;rebuild()})

  if(o.kind==='Maison'){
   slider('Patine · Neuf → Ruines',0,1,o.age??.12,v=>{o.age=v;rebuild()})
   slider('Pilotis',0,2.5,o.lift||0,v=>{o.lift=v;rebuild()})
  }
  if(typeof craft!=='undefined'&&o.kind==='Passerelle')slider('Flèche du pont',-.6,1.8,o.camber??.28,v=>{o.camber=v;rebuild()})
  if(o.kind==='Escalier')slider('Palier',0,4,o.rise??1.2,v=>{o.rise=v;rebuild()})
  const options=o.kind==='Escalier'?{noRail:'Rampe',wood:'Bois'}:{blind:'Fenêtres',closed:'Porte',noChimney:'Cheminée',noIvy:'Lierre',balcony:'Balcon',jetty:'Encorbellement',wood:'Bois',frame:'Colombages',gallery:'Galerie',deck:'Terrasse'}
  for(const [id,title] of Object.entries(options)){
   if(!['Maison','Escalier'].includes(o.kind)&&!(o.kind==='Tour'&&id==='blind'))continue
   const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',String(['balcony','jetty','wood','frame','gallery','deck'].includes(id)?!!o[id]:!o[id]))
   b.onclick=()=>{const before=copy();o[id]=!o[id];if(id==='blind'||id==='closed'){delete o.openings;delete o.placements;o.pair=false}record(before);rebuild();settings()};el.append(b)
  }
 }else if(!['Vue','Ajuster','Effacer'].includes(tool))slider(tool==='Relief'?'Rayon':'Taille',.55,1.9,size,v=>size=v)
 if(kind==='Enduit'){
  list('Matière',Object.keys(finishes),paint,v=>paint=v)
  hint.textContent='Touche une façade pour changer sa matière'
 }
 if(typeof parcel!=='undefined'&&parcel.is(kind))hint.textContent='Trace les murs · Relâche pour fermer le contour'
 if(kind==='Tracé libre')hint.textContent='Dessine une rangée de maisons reliées'
 if(tactile.matches&&canPreview())hint.textContent='Touche pour poser · Maintiens pour déplacer'
 if(kind==='Groupe')groupPanel(el,hint)
 if(kind==='Pipette')hint.textContent='Touche le bâtiment dont tu veux reprendre l’aspect'
 if(kind==='Tirer')hint.textContent='Monte la porte ou le toit · Descends la fenêtre'
 if(o?.kind==='Moulin à eau'&&millWall(o))hint.textContent='Roue fixée à la façade · Éloigne-la pour retrouver le moulin complet'
 else orientation(el,o)
 constructionOptions(el,o,list,slider)
 window.precision?.options(el)
 const fold=$('#fold')
 fold.hidden=!el.childElementCount
 fold.onclick=()=>{el.hidden=!el.hidden;fold.setAttribute('aria-expanded',String(!el.hidden))}
 el.hidden=fold.hidden;fold.setAttribute('aria-expanded',String(!el.hidden));placeHandles();navigationUI()
}
for(const id of ['undo','redo','center','sky','menu']){
 const b=$('#'+id);b.innerHTML=icon(id);b.title=b.getAttribute('aria-label')
}
for(const name of Object.keys(tools)){
 const b=document.createElement('button')
 b.title=name;b.setAttribute('aria-label',name);b.innerHTML=icon(name)
 b.onclick=()=>choose(name);$('#tools').append(b)
}
$('#undo').onclick=()=>travel(past,future)
$('#redo').onclick=()=>travel(future,past)
$('#center').onclick=center
$('#sky').onclick=()=>$('#climate').showModal()
$('#menu').onclick=()=>$('#book').showModal()
$('#quality').onchange=resize
for(const id of ['reset','empty'])$('#'+id).onclick=()=>{
 const before=copy();fresh(id==='reset');load();center();record(before);$('#book').close()
}
for(const id of ['season','weather','biome','time','cycle'])$('#'+id).oninput=e=>{
 const b=e.target
 state[id]=id==='time'?+b.value:id==='cycle'?b.checked:b.selectedIndex
 if(id==='season'||id==='biome'){terrain();rebuild()}
 light();clearTimeout(saveTimer);saveTimer=setTimeout(save,450)
}
function photo(){
 if(walking)stepCamera(0)
 painter()
 const link=document.createElement('a')
 link.href=printPhoto();link.download='Clairiere.png';link.click();$('#book').close()
}
$('#photo').onclick=photo
window.onkeydown=e=>{
 if(filming){if(e.key==='Escape')stopPanorama();return}
 if(action||$('dialog[open]')||e.target.matches('input,select'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
 if(e.key==='Escape')choose('Vue')
 if(e.key.toLowerCase()==='p')photo()
}
const ray=new T.Raycaster(),pointers=new Map()
function point(e){
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 return ray.intersectObject(ground)[0]?.point
}
let pickedPoint
function pick(){
 const hits=ray.intersectObjects([...targets,...farm.filter(g=>g.visible),...flock.filter(g=>g.visible)],true)
 for(const hit of hits){
  if(hit.object.parent.userData.sheep!=null)return hit.object.parent.userData.sheep
  const g=Object.values(groups).find(g=>g.mesh===hit.object)
  const id=g.ids[hit.instanceId]
  if(id>=0){pickedPoint=hit.point;return id}
 }
 return -1
}
function designHouse(a,p){
  const x=p.x,z=p.z,dx=x-a.p.x,dz=z-a.p.z
  const tower=kind.startsWith('Tour'),plan=tower?0:max(0,plans.indexOf(kind))
  const localX=dx*cos(bearing)-dz*sin(bearing),localZ=dx*sin(bearing)+dz*cos(bearing)
  const stretch=hypot(dx,dz)>.44,w=tower?clamp(hypot(dx,dz)*2,1.85*size,5):stretch?clamp(abs(localX),1.65,8):3.6*size
  const d=stretch?clamp(abs(localZ),1.65,8):2.9*size
  const obj={...structuredClone(finish),form:profile,kind:tower?'Tour':'Maison',w:plan?max(w,5.7):w,d:plan?max(2.4,d):d,h:(tower?3.55:2.45)*size,a:bearing,roof,plan,style:selectedStyle,age,
   sides:kind==='Tour carrée'?4:kind==='Tour octogonale'?8:0,x:stretch&&!tower?x-dx/2:x-dx,z:stretch&&!tower?z-dz/2:z-dz}
  if(kind==='Tour conique'){obj.sides=0;obj.h*=1.24;obj.w*=.82}
  if(kind==='Maison courbe'){obj.arc=1.2;if(!stretch)obj.w=5.8*size}
  if(kind==='Surprise'){
   a.recipe??=recipe()
   Object.assign(obj,a.recipe)
  }
  // Join adjacent aligned rooms along shared eaves.
  if(snap&&!stack&&!bearing&&kind==='Maison')for(const q of state.items.slice(0,a.index)){
   if(q.kind!=='Maison'||q.plan||q.arc||q.extra||q.a!==0||abs(q.z-obj.z)>.65)continue
   const edge=(q.w+w)/2
   if(abs(abs(q.x-obj.x)-edge)<.45){
    obj.x=q.x+Math.sign(obj.x-q.x)*edge;obj.z=q.z;obj.d=q.d;obj.h=q.h
   }
  }
  if(!stack)snapTo(obj,a.index)
  return obj
}
function apply(p,ending=false){
 const a=action,x=p.x,z=p.z,dx=x-a.p.x,dz=z-a.p.z
 if(tool==='Relief'){
  const last=a.last||p
  const n=max(1,Math.ceil(hypot(x-last.x,z-last.z)/(.32*size)))
  for(let i=1;i<=n;i++)brush(last.x+(x-last.x)*i/n,last.z+(z-last.z)*i/n,size*(kind==='Étang'?2.4:1.18),kind,kind==='Aplanir'?a.p.y:kind==='Monter'?.22:-.22)
  a.last=p
  terrain()
 }else if(tool==='Jardin'){
  if(a.last&&hypot(x-a.last.x,z-a.last.z)<size*(kind==='Fleurs'?.64:1.45))return
  if((extras.includes(kind)||['Marché','Cour fleurie'].includes(kind))&&a.last)return
  const bed=kind==='Fleurs'&&state.items.find(q=>q.kind===kind&&(q.petal||'Prairie')===petal&&hypot(q.x-x,q.z-z)<size*.42)
  if(bed)bed.density=min(3,(bed.density||1)+1)
  else state.items.push({x,z,kind,w:size,a:canOrient(kind)?bearing:0,...(kind==='Fleurs'?{petal}:{})})
  a.last=p
 }else if(tool==='Bâtir'){
  if(typeof parcel!=='undefined'&&parcel.is(kind)){parcel.trace(a,x,z,ending);return}
  if(kind==='Tracé libre'){
   traceHouses(a,x,z);return
  }
  if(kind!=='Maison')stack=false
  const obj=designHouse(a,p)
  state.items[a.index]=obj
 }else if(tool==='Mur'||tool==='Tracer'){
  const points=a.line,l=points.at(-1)
  if(kind==='Droit'||kind==='Passerelle'||kind==='Escalier'||kind==='Tunnel'){if(hypot(dx,dz)<.1)return;points.splice(1,1,[x,z])}
  else if(hypot(x-l[0],z-l[1])>.36)points.push([x,z])
  else if(ending&&tool==='Mur'&&points.length>1)points[points.length-1]=[x,z]
  else return
  const wall=tool==='Mur'&&kind!=='Clôture'
  state.items[a.index]={kind:wall?'Mur':kind,...(kind==='Pavés'&&typeof venelles!=='undefined'?venelles.defaults:{}),points:tool==='Mur'?joinWall(points,a.index,!wall):points,...(kind==='Tunnel'?{grade:max(.15,min(a.p.y,p.y))}:{}),...(tool==='Mur'?{curved:kind==='Courbe'||kind==='Fortifié',fort:kind==='Fortifié',h:(kind==='Clôture'?1:1.55)*size}:{w:size})}
 }else if(tool==='Ajuster'){
  if(a.batch){moveGroup(dx,dz);return}
  const q=a.original,o=state.items[selected]
  if(!q||hypot(dx,dz)<.08)return
  if(state.outline&&!movable([shifted(q,dx,dz)]))return
  if(q.kind==='Maison'&&a.side){
   const {axis,sign}=a.side,c=cos(q.a),s=sin(q.a)
   const change=axis==='w'?dx*c-dz*s:dx*s+dz*c
   o[axis]=clamp(q[axis]+sign*change,q.plan&&axis==='w'?5.7:1.5,max(8,q[axis]))
   const move=sign*(o[axis]-q[axis])/2
   o.x=q.x+move*(axis==='w'?c:s);o.z=q.z+move*(axis==='w'?-s:c)
  }else if(q.points){
   const moved=q.points.map(([u,v])=>[u+dx,v+dz])
   o.points=q.kind==='Mur'?joinWall(moved,selected):moved
  }
  else{o.x=x-a.p.x+q.x;o.z=z-a.p.z+q.z}
 }
 deferred=dirty=true
 a.changed=true
}
function cancel(){
 if(action?.aim)window.precision.interrupt()
 if(action?.batch&&!action.was){selection.delete(action.target);mark()}
 if(action?.changed){state=JSON.parse(action.before);terrain();rebuild();mark();settings()}
 action=null
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 const finger=e.pointerType==='touch'
 if(tool==='Vue'||navigation||e.button!==0||e.shiftKey||pointers.size>1){
  cancel()
  cameraStart(pointers.size===1&&e.button===0&&!e.shiftKey&&(navigation==='orbit'||!navigation&&!finger))
  return
 }
 if(window.precision?.active()){
  action={aim:true};window.precision.begin(e);return
 }
 if(finger){
  action={pending:e}
  if(canPreview())setTimeout(()=>{
   if(action?.pending!==e||pointers.size!==1)return
   beginEdit(e)
   if(!action)return
   action.preview=true
   action.hint=$('#hint').textContent
   $('#hint').textContent='Glisse pour positionner · Relâche pour poser'
  },300)
  return
 }
 beginEdit(e)
}
function beginEdit(e){
 action=null
 const p=point(e)
 if(!p)return
 action={p,before:copy(),index:state.items.length,line:[[p.x,p.z]]}
 if(tool==='Effacer'||tool==='Ajuster'){
  const i=pick()
  if(tool==='Effacer'){action.erase=i;return}
  if(kind==='Enduit'){
   const house=state.items[i]
   if(house?.kind==='Maison'){
    const [u,v]=relativeTo(volumes.find(q=>q.id===i&&!q.wing),pickedPoint.x,pickedPoint.z)
    const edge=abs(u/house.w)>abs(v/house.d)?(u>0?1:3):(v>0?0:2)
    house.faces??={};house.faces[edge]=paint
    record(action.before);rebuild()
   }
   action=null;return
  }
  if(kind==='Groupe'){beginGroup(i,p);return}
  if(kind==='Pipette'){sample(state.items[i]);action=null;return}
  if(kind==='Tirer'){
   const o=state.items[i]
   if(o?.kind!=='Maison'){action=null;return}
   selected=i;action.original=structuredClone(o);action.pull=describeGesture(o,pickedPoint,e);return
  }
  if(kind!=='Forme'){
   const o=state.items[i]
   if(o?.kind==='Maison'){
    const v=facadePoint(o,pickedPoint)
    if(kind==='Cheminée'){o.chimney=clamp(v.x/o.w,-.38,.38);o.noChimney=false}
    else if(kind==='Lucarne')o.dormer=clamp(v.x/o.w,-.35,.35)
    else{
     const n=max(1,Math.floor(o.w/1.26)),slot=clamp(Math.floor((v.x/o.w+.5)*n),0,n-1)
     o.openings??={}
     const face=(v.z>0?1:-1)+','+slot
     o.openings[face]=kind
     o.placements??={}
     o.placements[face]={u:v.x/o.w,v:v.y/o.h}
     const pair=Object.entries(o.openings).find(([k,t])=>t==='Fenêtre'&&o.openings[k.split(',')[0]+','+(+k.split(',')[1]+1)]==='Fenêtre')
     o.pair=!!pair;if(pair)o.back=pair[0].startsWith('-')
    }
    record(action.before);rebuild()
   }
   action=null;return
  }
  selected=i;settings()
  if(i<0)return
  const o=state.items[i]
  action.original=structuredClone(o)
  if(o.kind==='Maison'){
   const hit=pickedPoint
   const v=facadePoint(o,hit)
   if(v.y<o.h+(o.lift||0)+(o.onTop||0)+1.55*(o.levels||0)){
    const width=abs(v.x)/o.w>abs(v.z)/o.d
    action.side={axis:width?'w':'d',sign:Math.sign(width?v.x:v.z)}
   }
  }
 }else if(tool!=='Mur'&&tool!=='Tracer')apply(p)
}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)||!action)return
 pointers.set(e.pointerId,e)
 if(action.aim){window.precision.aim(e);return}
 if(action.pending){
  const first=action.pending
  if(hypot(e.clientX-first.clientX,e.clientY-first.clientY)<8)return
  const tapOnly=tool==='Effacer'||tool==='Ajuster'&&(!['Groupe','Forme','Tirer'].includes(kind)||stamp)
  if(tapOnly){cameraStart();return}
  beginEdit(first)
  if(!action)return
 }
 if(action.preview){
  const p=point(e)
  if(!p)return
  if(tool==='Bâtir'){action.p=p;apply(p)}
  else{
   const o=state.items[action.index]
   o.x=p.x;o.z=p.z;dirty=deferred=true
  }
  return
 }
 if(action.pull){pull(e);return}
 if(action.camera){
  moveCamera()
 }else if(tool!=='Effacer'){
  const p=point(e);if(p)apply(p)
 }
}
function joinRooms(index){
 const o=state.items[index]
 for(let i=index-1;i>=0;i--){
  const q=state.items[i]
  if(q.kind!=='Maison'||q.plan||q.arc||q.extra||q.lift||q.onTop||q.levels||q.openings||q.arch||(q.form||forms[0])!==o.form||q.a!==0||o.roof!==q.roof||q.z!==o.z||q.d!==o.d||q.h!==o.h)continue
  if(abs(abs(q.x-o.x)-(q.w+o.w)/2)>.001)continue
  // Keep the established finish when a new room joins this house.
  for(const field of ['balcony','wood','jetty','slope','age','style','noIvy','noChimney','blind','closed']){
   if(field in q)o[field]=q[field]
  }
  o.x=(o.x*o.w+q.x*q.w)/(q.w+o.w)
  o.w+=q.w
  state.items.splice(i,1)
 }
}
function end(e){
 if(!pointers.delete(e.pointerId)||!action)return
 if(action.camera&&pointers.size){cameraStart();return}
 if(e.type!=='pointerup'){cancel();return}
 if(action.aim){action=null;return}
 if(action.pending){
  beginEdit(action.pending)
  if(!action)return
 }
 if(!action.camera&&(['Mur','Tracer'].includes(tool)||kind==='Tracé libre'||typeof parcel!=='undefined'&&parcel.is(kind))){
  const p=point(e)
  if(typeof parcel!=='undefined'&&parcel.is(kind))apply(p||action.p,true)
  else if(p&&hypot(p.x-action.p.x,p.z-action.p.z)>.1)apply(p,true)
 }
 if(action.preview)$('#hint').textContent=action.hint
 if(action.batch&&!action.changed){if(action.was)selection.delete(action.target);mark();settings()}
 if(action.pull){selected=-1;settings()}
 if(action.erase>=0){state.items.splice(action.erase,1);action.changed=true}
 if(action.changed){
  if(tool==='Bâtir'){
   if(stack&&kind==='Maison')stackOn(state.items[action.index])
   else if(snap&&!bearing&&kind==='Maison')joinRooms(action.index)
  }
  if(tool==='Tracer'&&kind==='Passerelle'){
   const span=state.items[action.index]
   if(span&&!bridgeSpan(span)){
    cancel();$('#hint').textContent='Relie deux façades distinctes';return
   }
  }
  record(action.before);rebuild();if(tool==='Ajuster')settings()
 }
 action=null
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
canvas.onwheel=e=>{
 e.preventDefault()
 if(action)return
 const g={x:e.clientX,y:e.clientY},y=point(e)?.y??1.2
 const before=groundOffset(g,y)
 zoom=clamp(zoom*Math.exp(e.deltaY*.0012),5,42)
 const after=groundOffset(g,y)
 cx=clamp(cx+before.x-after.x,-18,18);cz=clamp(cz+before.z-after.z,-18,18);view()
}
canvas.ondblclick=e=>{if(tool==='Vue'){const p=point(e);if(p){cx=p.x;cz=p.z;view()}}}
window.onresize=resize
window.onpagehide=()=>{stopPanorama();cancel();save()}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){walkKeys.clear();pointers.clear();cancel();save()}
})
try{
 state=window.LabSession?LabSession.read(key,s=>Array.isArray(s.h)&&s.h.length===N*N&&s.h.every(Number.isFinite)&&Array.isArray(s.items)&&s.items.every(o=>typeof o?.kind==='string')):JSON.parse(localStorage.getItem(key))
}catch{}
if(state?.h?.length!==N*N)fresh()
if(state.outline)center()
load();resize()
const life=new T.Group()
scene.add(life)
const wool=new T.MeshLambertMaterial({color:0xfff5dc}),black=new T.MeshLambertMaterial({color:0x49342e}),mist=new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false,color:0xfffafa})
const flock=[],puffs=[]
seed=568
const rainGeo=new T.BufferGeometry(),drops=new Float32Array(5400)
for(let i=0;i<drops.length;i+=6){
 const x=rand()*36-18,y=rand()*17,z=rand()*36-18
 drops.set([x,y,z,x+.04,y-.26,z],i)
}
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xe8f7ff,transparent:true,opacity:.47}))
life.add(rain)
const wings=[]
for(let i=0;i<14;i++){
 const pair=new T.Group()
 for(const s of [-1,1]){
  const wing=new T.Mesh(shapes.round,i<10?wool:black)
  wing.position.x=s*.095;wing.scale.set(.12,.022,.065);pair.add(wing)
 }
 life.add(pair);wings.push(pair)
}
// A walker follows the actual path segments and turns back at the last point.
const walkers=[]
function walker(i){
 const g=new T.Group(),coat=new T.MeshLambertMaterial({color:[0xb94831,0x366478,0xc2833b,0x668042][i%4]})
 function piece(shape,mat,x,y,w,h,d){
  const m=new T.Mesh(shapes[shape],mat)
  m.position.set(x,y,0);m.scale.set(w,h,d);g.add(m)
 }
 for(const s of [-1,1])piece('box',black,s*.053,.105,.055,.21,.062)
 piece('cone',coat,0,.29,.15,.41,.13)
 piece('soft',new T.MeshLambertMaterial({color:0xe5a46f}),0,.48,.1,.11,.1)
 piece('cone',coat,0,.6,.129,.19,.129)
 for(const d of [-1,1])piece('box',coat,d*.126,.31,.05,.22,.07)
 piece('box',new T.MeshLambertMaterial({color:0xb98442}),0,.28,.23,.12,.19)
 g.children[7].position.z=.165
 life.add(g);return g
}
function stroll(t){
 let i=0
 for(const o of state.items){
  if(!['Chemin','Pavés'].includes(o.kind)||i>=6)continue
  let len=0
  eachEdge(o,(x,z,c,s,l)=>len+=l)
  if(len<2)continue
  const g=walkers[i]??=walker(i)
  const step=(t*.46+len*(.38+i*.29))%(len*2)
  let distance=len-abs(step-len)
  eachEdge(o,(x,z,c,s,l)=>{
   if(distance<0)return
   if(distance<=l){
    let u=x+c*distance,v=z+s*distance
    const pause=clamp(1.2-min(step,abs(step-len),2*len-step),0,1)
    if(pause>0){
     let nearest=2.65,target
     for(const q of homes){
      const a=q.x+q.s*(q.d/2+.38),b=q.z+q.c*(q.d/2+.38),d=hypot(a-u,b-v)
      if(d<nearest){nearest=d;target=[a,b]}
     }
     if(target){u+=(target[0]-u)*pause;v+=(target[1]-v)*pause}
    }
    let visit=0
    if(pause>0){
     for(const q of state.items){
      if(!['Marché','Cour fleurie','Potager'].includes(q.kind))continue
      if(q.kind==='Marché'&&(state.time<8||state.time>17))continue
      const x=q.x+sin(q.a||0)*q.w*.88,z=q.z+cos(q.a||0)*q.w*.88
      if(hypot(x-u,z-v)>2.35)continue
      visit=pause;u+=(x-u)*pause;v+=(z-v)*pause
      break
     }
    }
    const carrying=state.time>8&&state.time<17&&step>len
    g.children[7].visible=carrying
    for(const k of [5,6])g.children[k].rotation.x=carrying?-1.28:visit*(-1.1+.44*sin(5*t))+(1-pause)*sin(t*6+k*PI)*.42
    g.rotation.x=visit*(.18+.13*sin(t*4))
    g.position.set(u,max(.37,height(u,v)+.055)+.018*abs(sin(t*6)),v)
    g.rotation.y=Math.atan2(c,s)+(step>len?PI:0)
    g.children[0].rotation.x=sin(t*6)*.5*(1-pause)
    g.children[1].rotation.x=-g.children[0].rotation.x
    distance=-1
   }else distance-=l
  })
  g.visible=state.time>6+i*.18&&state.time<21-i*.22;i++
 }
 for(;i<walkers.length;i++)walkers[i].visible=false
}
function animate(t){
 turnMills(t);wildlife(t);atmosphere(t);placeHandles();breeze.value=t*1.36;rippleTime.value=t
 stroll(t);daily(t)
 let n=0
 for(const [index,o] of state.items.entries())if(o.kind==='Mouton'){
  const g=flock[n]??=animal()
  g.userData.sheep=index;graze(g,o,t,n);n++
 }
 for(;n<flock.length;n++)flock[n].visible=false
 let j=0
 const wind=(state.weather===2?2.45:1.04)+.37*sin(t*.67)+.24*sin(t*1.38)
 const direction=.56*sin(t*.25)+.35
 for(const p of smoke)for(let k=0;k<4;k++){
  if(j===puffs.length){const puff=new T.Mesh(shapes.soft,mist);life.add(puff);puffs.push(puff)}
  const m=puffs[j++],f=(t*.24+k/4)%1
  m.visible=true;m.position.copy(p);m.position.y+=f*2.7;m.position.x+=f*f*wind*cos(direction);m.position.z+=f*f*wind*sin(direction)
  m.scale.setScalar(.23*sin(f*PI)+.05)
 }
 for(;j<puffs.length;j++)puffs[j].visible=false
 wings.forEach((g,i)=>{
  const bird=i>=10,a=i*4+t*(bird?.35:.85),r=bird?10:1.5
  const flower=meadows[i%meadows.length]
  const x=r*cos(a)+(bird?0:flower?.x??6*cos(i)),z=r*sin(a)+(bird?0:flower?.z??5*sin(i))
  g.position.set(x,bird?6+i*.09:height(x,z)+.75+.3*cos(a*3),z);g.rotation.y=-a
  g.scale.setScalar(bird?2:1)
  g.children.forEach((m,k)=>m.rotation.z=(k?1:-1)*sin(t*(bird?5:19))*.88)
 })
 rain.visible=state.weather===2;rain.position.y=-(t*8%4)
}
let last=0,clock=0
const still=matchMedia('(prefers-reduced-motion: reduce)')
function frame(now){
 requestAnimationFrame(frame)
 if(typeof gpuView!=='undefined'&&gpuView.active)return
 if(document.hidden||(!dirty&&!walkKeys.size&&((!filming&&still.matches&&!state.cycle)||now-last<(window.engine20?engine20.step()-.65:low?55:33))))return
 if(deferred)rebuild()
 if(!dirty&&!filming&&!walking&&window.studioNext?.idle()){
  if(now-last<65)return
 }else if(!still.matches)tune(now-last)
 const dt=min((now-last)/1000,.1);last=now
 if(state.cycle){
  state.time=(state.time+dt*.11)%24
  if(clock>.45){light();$('#time').value=state.time;clock=0}
  clock+=dt
 }
 if(filming)panorama(dt)
 if(walking)stepCamera(dt)
 window.nextProfile?.tick()
 cropPlants()
 animate(still.matches?0:now/1000);painter();window.firstScene?.();milestone();dirty=false
}
requestAnimationFrame(frame)
