'use strict'
const groups=[
 ['Sable','add','dig','smooth','rake','tamp','terrace','stamp'],
 ['Bâtir','tower','wall','curve','gate','stairs','flag'],
 ['Ouvrages','bridge','drawbridge','canal','tunnel','lock','switcher'],
 ['Éditer','move','copy','plans','erase','orbit'],
 ['Eau','bucket','ditch','spring','river','pump','weir']
]
const paths=['road','paving','flight']
const spans=[...paths,'pump','weir','wall','curve','bridge','drawbridge','canal','tunnel','lock']
const picking=['move','copy','switcher','erase']
let selected=null,rotationOffset=0,anchor=null
function workshop(){
 for(const [name,first] of groups){
  const button=document.createElement('button')
  button.dataset.family=name;paintButton(button,name,name);button.onclick=()=>choose(first)
  $('#categories').insertBefore(button,$('#collapse'))
 }
 $('#collapse').onclick=()=>{
  const mini=$('footer').classList.toggle('mini')
  $('#collapse').setAttribute('aria-expanded',String(!mini))
  $('#collapse').setAttribute('aria-label',mini?'Afficher les outils':'Masquer les outils')
 }
 $('#cascade').onclick=()=>{
  const before=snapshot()
  restore(cascadeScene());remember(before)
  $('#home').click();choose('spring');$('#help').close()
 }
 $('#fort').onclick=()=>{
  const before=snapshot()
  restore(islandScene(fort()));remember(before)
  $('#home').click();choose('switcher');$('#help').close()
 }
 $('#sill').oninput=e=>$('#meter').textContent=(e.target.value/100).toFixed(2).replace('.',',')
 $('#chain').onchange=()=>$('#stopChain').click()
 $('#stopChain').onclick=()=>{anchor=null;$('#stopChain').hidden=true;hidePreview()}
 $('#adjust').onclick=()=>$('#tuning').showModal()
 $('#full').hidden=!document.fullscreenEnabled
 $('#full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{$('#full').textContent='Plein écran indisponible'}
 }
 document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran')
 $('#showFPS').onchange=()=>{
  frames=0;fpsStart=performance.now()
  $('#fps').hidden=!$('#showFPS').checked
 }
}
function category(id){
 selected=null;rotationOffset=0;anchor=null
 $('#stopChain').hidden=true
 const group=groups.find(g=>g.includes(id))
 for(const b of $('#categories').children)if(b.id!=='collapse')b.setAttribute('aria-pressed',String(b.dataset.family===group[0]))
 for(const b of $('#tools').children)b.hidden=!group.includes(b.id)
 $('footer').classList.remove('mini')
 $('#collapse').setAttribute('aria-expanded','true');$('#collapse').setAttribute('aria-label','Masquer les outils')
 const hints={drawbridge:'Pars de la charnière',spring:'Pose une source',river:'Trace de la source à la mer',pump:'Glisse de la prise à la sortie',weir:'Trace un barrage à seuil',terrace:'Glisse pour niveler',stamp:'Touche pour imprimer',curve:'Trace un arc',bridge:'Relie deux rives',canal:'Relie deux bassins',tunnel:'Traverse une dune',lock:'Trace une vanne',switcher:'Pont-levis, écluse ou débit',move:'Sélectionne puis déplace',copy:'Sélectionne puis copie',ditch:'Relie le chenal à la mer pour le remplir'}
 if(id==='stairs')$('#hint').textContent=$('#pathStyle').value==='stairs'?'Glisse pour orienter':'Glisse entre deux points'
 if(hints[id])$('#hint').textContent=hints[id]
 strokeHint()
 for(const label of $('#tuning').querySelectorAll('[data-for]'))label.hidden=!label.dataset.for.split(' ').includes(id)
 $('#adjust').hidden=!$('#tuning [data-for]:not([hidden])')
}
function endPoints(o){
 const r=(o.len||1.8)*o.size/2
 return [-1,1].map(s=>({x:o.x+s*r*cos(o.angle),z:o.z-s*r*sin(o.angle)}))
}
// A wall joins the actual centre line so the preview, saved segment
// and hydraulic mask agree. Other tools keep their endpoint-only snap.
function magnet(p,adjacent,mode=tool,enabled=$('#magnet').checked){
 if(!enabled)return p
 const wall=(mode==='wall'||mode==='curve')&&adjacent
 const dx=wall?p.x-adjacent.x:0,dz=wall?p.z-adjacent.z:0
 const length=hypot(dx,dz)
 let best=wall ? .42 : .32,target,side,gap=.42
 for(const o of objects){
  if(!spans.includes(o.kind)&&o.kind!=='tower')continue
  const ends=o.kind==='tower'?[o]:endPoints(o)
  const c=cos(o.angle),s=sin(o.angle)
  const parallel=wall&&o.kind==='wall'&&length>.001&&Math.abs(dx*s+dz*c)<.4*length
  if(parallel&&Math.abs((p.x-o.x)*s+(p.z-o.z)*c)>.12)continue
  for(const q of ends){
   const d=hypot(q.x-p.x,q.z-p.z)
   if(d<best){best=d;target=q}
  }
  if(!wall||parallel||o.kind!=='wall'||length<.001)continue
  const along=(p.x-o.x)*c-(p.z-o.z)*s
  if(Math.abs(along)>(o.len||1.8)*o.size/2)continue
  const d=Math.abs((p.x-o.x)*s+(p.z-o.z)*c)
  if(d<gap){gap=d;side={x:o.x+c*along,z:o.z-s*along}}
 }
 return target||side||p
}
function joinEnds(start,end,nearStart=end,nearEnd=start){
 const a=anchor||magnet(start,nearStart),b=magnet(end,nearEnd)
 // Do not turn a short intentional stroke into a default-length wall.
 if(hypot(a.x-b.x,a.z-b.z)<=.23&&hypot(start.x-end.x,start.z-end.z)>.23)
  return [anchor||start,end]
 return [a,b]
}
function segment(kind,a,b){
 const dx=b.x-a.x,dz=b.z-a.z
 return {kind,x:(a.x+b.x)/2,z:(a.z+b.z)/2,len:hypot(dx,dz)/size,size,angle:-Math.atan2(dz,dx)}
}
function plan(p){
 if(selected){
  return [{...selected,x:p.x,z:p.z,angle:selected.angle+rotationOffset}]
 }
 let obj=piece(p),parts
 if(tool==='stairs'&&$('#pathStyle').value==='stairs'&&action?.start){
  const a=action.start,dx=p.x-a.x,dz=p.z-a.z
  if(hypot(dx,dz)>.23)obj=stairAt(obj,a,.72*size,-Math.atan2(dz,dx))
 }
 if(tool==='stairs'&&$('#pathStyle').value!=='stairs'){
  const kind=$('#pathStyle').value,a=action?.start||p
  obj=hypot(a.x-p.x,a.z-p.z)>.22?segment(kind,a,p):{...obj,kind,len:2}
 }
 if(spans.includes(tool)){
  const [a,b]=joinEnds(action?.start||p,p)
  if(hypot(a.x-b.x,a.z-b.z)>.23)obj=segment(tool,a,b)
  else obj={kind:tool,size,x:a.x,z:a.z,angle,len:tool==='wall'||tool==='lock'?1.8:3}
 }
 if(tool==='curve'){
  const [a,b]=endPoints(obj),count=clamp(Math.ceil(obj.len*2),3,24)
  const bend=Number($('#bend').value)/100
  parts=[]
  let last=a
  for(let i=1;i<=count;i++){
   const t=i/count,f=4*bend*t*(1-t)
   const q={x:a.x+(b.x-a.x)*t-(b.z-a.z)*f,z:a.z+(b.z-a.z)*t+(b.x-a.x)*f}
   const part=segment('wall',last,q)
   part.len+=.075
   parts.push(part);last=q
  }
 }else parts=[obj]
 if(tool==='wall'||tool==='curve')parts.tip=endPoints(obj)[1]
 return stylePieces(parts)
}
function stylePieces(parts){
 for(const o of parts){
  if(['wall','tower','gate'].includes(o.kind)){
   o.rise=Number($('#rise').value)/100
   o.teeth=Number($('#teeth').value)
  }
  if(o.kind==='pump'||o.kind==='spring')o.rate=Number($('#rate').value)
  if(o.kind==='weir')o.sill=Number($('#sill').value)/100
  if(o.kind==='tower')o.roof=$('#roof').value
  if(o.kind==='wall')o.face=$('#face').value
  if(o.kind==='tower')o.sides=Number($('#sides').value)
  if(o.kind==='wall')o.thick=Number($('#thick').value)/100
 }
 if($('#mirror').checked&&['wall','curve','tower','gate','stairs','lock','canal','bridge','drawbridge','tunnel'].includes(tool))for(const o of parts.slice()){
  if(Math.abs(o.x)>.04||spans.includes(o.kind)&&Math.abs(sin(2*o.angle))>.05){
   const mirror={...o,x:-o.x,angle:PI-o.angle}
   if(!parts.some(p=>hypot(p.x-mirror.x,p.z-mirror.z)<.035&&Math.abs(sin(p.angle-mirror.angle))<.035))parts.push(mirror)
  }
 }
 if(['wall','curve','tower','stairs','gate'].includes(tool))radialCopies(parts,Number($('#radial').value))
 return parts
}
function design(g,o,m){
 const len=o.len||3
 if(paths.includes(o.kind))return makeRoute(g,o,m)
 if(o.kind==='drawbridge')return drawbridge(g,o,m)
 if(o.kind==='lock'){
  for(const s of [-1,1]){
   box(g,m(brick),s*len/2,.22,0,.2,2.7,.54)
   box(g,m(cream),s*len/2,1.58,0,.29,.12,.61)
  }
  box(g,m(0x714431),0,1.38,0,len,.16,.22)
  const y=o.open?1.12:.05
  box(g,m(0xb46738),0,y,0,len,o.open?.38:2.1,.22)
  for(const s of [-1,1])box(g,m(0x573f34),0,y+s*(o.open?.11:.64),0,len,.08,.28)
  rock(g,m(o.open?0x38bf87:red),0,1.55,0,.15,.15,.15)
  return
 }
 const pipe=o.kind==='canal',tunnel=o.kind==='tunnel'
 const span=pipe?.62:1.04
 if(tunnel){
  for(const s of [-1,1])box(g,m(brick),0,.05,s*.5,len,1.9,.18)
  box(g,m(gold),0,1,0,len,.23,1.2)
  for(const s of [-1,1])box(g,m(cream),s*len/2,1,0,.18,.31,1.32)
  return
 }
 const n=Math.max(1,Math.ceil(len/1.45))
 const beam=pipe?1.04:.56
 for(let i=0;i<=n;i++){
  const x=len*(i/n-.5)
  for(const s of [-1,1])box(g,m(brick),x,beam-1.24,s*span*.34,.24,2.48,.21)
 }
 box(g,m(gold),0,beam,0,len,.19,span)
 for(const s of [-1,1])box(g,m(cream),0,beam+.18,span*.46*s,len,.24,.1)
 if(pipe)box(g,m(0x24b8c2),0,beam+.12,0,len,.06,span*.7)
 else for(let i=0;i<len/.24;i++)box(g,m(0xf6cb8d),i*.24-len/2+.1,beam+.1,0,.205,.048,.8)
}
function carve(a,b,tunnel=false){
 const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
 const radius=tunnel?.43*size:.5*size
 const floor=tunnel?Math.min(height(a.x,a.z),height(b.x,b.z)):-Number($('#cut').value)/100
 for(let z=sea.margin;z<N-sea.margin;z++)for(let x=0;x<N;x++){
  const i=z*N+x,u=verts.getX(i)-a.x,v=verts.getZ(i)-a.z
  const t=clamp((u*dx+v*dz)/(l||1),0,1),d=hypot(u-dx*t,v-dz*t)/radius
  if(d<1&&heights[i]>floor)sea.sculpt(i,heights[i]+(floor-heights[i])*Math.min(1,(1-d)*4))
 }
}
function editPiece(p){
 if(tool==='switcher'){
  const item=objects[p.index]
  if(item?.kind==='pump'||item?.kind==='spring'){
   objects[p.index]={...item,off:!item.off}
   $('#hint').textContent=item.off?'Débit activé':'Débit coupé'
   return true
  }
  if(!['lock','drawbridge'].includes(item?.kind))return false
  objects[p.index]={...objects[p.index],open:!objects[p.index].open}
  if(item.kind==='drawbridge'){
   $('#hint').textContent=item.open?'Pont abaissé':'Pont levé'
   return true
  }
  $('#hint').textContent=objects[p.index].open?'Écluse ouverte':'Écluse fermée'
 }else if(!selected){
  selected=objects[p.index]
  if(selected)$('#hint').textContent='Touche la destination'
  return false
 }else{
  const i=objects.indexOf(selected)
  if(i<0){selected=null;return false}
  const [o]=plan(p)
  if(tool==='move')objects[i]=o
  else objects.push(o)
  selected=null;rotationOffset=0;$('#hint').textContent='Choisis une pièce'
 }
 return true
}

// A tidal fort with a navigable moat and an inlet on its eastern side.
function fort(){
 const h=original.slice(),items=demo().filter(o=>!['palm','parasol','stones','wood'].includes(o.kind))
 for(let i=0;i<h.length;i++){
  const x=verts.getX(i),z=verts.getZ(i)
  const r=hypot(x,z)
  const ring=hypot(Math.max(0,Math.abs(x)-1.62),Math.max(0,Math.abs(z)-1.22))
  const waterway=Math.min(Math.abs(ring-1.28)-.32,Math.max(2.94-x,Math.abs(z+.22)-.39))
  const shore=clamp(5.1-r+.17*sin(x*2+z)+.12*sin(z*3-x),-1.5,.38)
  h[i]=Math.min(waterway*1.72,Math.max(h[i],shore))
  if(waterway<0){
   // Fade the outlet into the seabed before the horizon triangles.
   const fade=typeof nextLab!=='undefined'?clamp((x-4.45)/1.95,0,1):0
   h[i]=Math.max(h[i],-.43-1.6*fade*fade*(3-2*fade))
  }
 }
 for(const o of items){
  if(o.kind==='tower'){
   o.sides=o.x===0?8:o.z>0?6:4
   if(o.x===0)o.rise=1.08
   if(o.z<0&&o.x!==0)o.roof='spire'
  }
 }
 const add=(kind,x,z,size,angle=0,len=0)=>items.push({kind,x,z,size,angle,len})
 for(const o of items)if(o.kind==='wall')o.face='braced'
 add('drawbridge',0,2.58,.82,-PI/2,2.3)
 add('lock',3.76,-.22,.78,PI/2,1.94)
 items.at(-1).open=true
 add('palm',-4,-.92,1.02,-.8)
 add('palm',-4.25,-.11,.76,.9)
 add('palm',3.28,-2.61,.85,1.7)
 add('parasol',2.52,3.05,.86)
 add('stones',2.05,3.58,.84)
 add('wood',-.71,4.35,.8,.42)
 for(const [x,z] of [[-3.8,.44],[-3.9,.85],[3.75,-1.62],[-2.38,3.44],[2.67,3.51],[-2.84,-3.04]])add('grass',x,z,.85)
 return {h,items,coast:'lagoon',water:{waves:.07,direction:'east'}}
}

// Fixed steps rise along local -Z. Fitted stairs use the route's local +X.
function stairAxis(o){
 const fixed=o.kind==='stairs'
 const heading=o.angle+(fixed?PI/2:0)
 const radius=(fixed ? .72 : o.len/2)*o.size
 const foot={x:o.x-radius*cos(heading),z:o.z+radius*sin(heading)}
 return {heading,radius,foot}
}
function stairAt(o,foot,radius,heading){
 return {...o,x:foot.x+radius*cos(heading),z:foot.z-radius*sin(heading),
  angle:heading-(o.kind==='stairs'?PI/2:0)}
}
function startStairTurn(e){
 // hit() already set the ray. Pick the visible step, even above a steep slope.
 const hit=ray.intersectObjects(structures.children,true)[0]
 if(!hit)return
 const index=pieceIndex(hit.object),o=objects[index]
 if(!['stairs','flight'].includes(o?.kind))return
 const {foot,radius,heading}=stairAxis(o)
 const dx=hit.point.x-foot.x,dz=hit.point.z-foot.z
 const offset=hypot(dx,dz)<.14*o.size?0:heading+Math.atan2(dz,dx)
 return {index,o,foot,radius,offset,x:e.clientX,y:e.clientY,
  plane:new T.Plane(new T.Vector3(0,1,0),-hit.point.y)}
}
function turnStair(e){
 const {index,o,foot,radius,offset,x,y,plane}=action.turn
 if(!action.changed&&hypot(e.clientX-x,e.clientY-y)<4)return
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 const p=ray.ray.intersectPlane(plane,new T.Vector3())
 if(!p||hypot(p.x-foot.x,p.z-foot.z)<.06)return
 const heading=offset-Math.atan2(p.z-foot.z,p.x-foot.x)
 const next=stairAt(o,foot,radius,heading)
 if(Math.abs(next.x)>8||Math.abs(next.z)>8-sea.margin*step||
    Math.abs(foot.x+2*radius*cos(heading))>8||Math.abs(foot.z-2*radius*sin(heading))>8-sea.margin*step)return
 objects[index]=next
 structures.children[index].rotation.y=next.angle
 action.changed=true
 follow()
}
