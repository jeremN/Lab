'use strict'
const groups=[
 ['Sable','add','dig','smooth','tamp','bucket','ditch'],
 ['Bâtir','tower','wall','curve','gate','stairs','flag'],
 ['Ouvrages','bridge','canal','tunnel','lock','switcher'],
 ['Éditer','move','copy','erase','orbit']
]
const spans=['wall','curve','bridge','canal','tunnel','lock']
const picking=['move','copy','switcher','erase']
let selected=null,rotationOffset=0
function workshop(){
 for(const [name,first] of groups){
  const button=document.createElement('button')
  button.textContent=name;button.onclick=()=>choose(first)
  $('#categories').insertBefore(button,$('#collapse'))
 }
 $('#collapse').onclick=()=>{
  const mini=$('footer').classList.toggle('mini')
  $('#collapse').textContent=mini?'↑':'↓'
  $('#collapse').setAttribute('aria-label',mini?'Afficher les outils':'Masquer les outils')
 }
 $('#adjust').onclick=()=>$('#tuning').showModal()
 $('#full').hidden=!document.fullscreenEnabled
 $('#full').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{$('#full').textContent='Plein écran indisponible'}
 }
 document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran')
 $('#showFPS').onchange=()=>$('#fps').hidden=!$('#showFPS').checked
}
function category(id){
 selected=null;rotationOffset=0
 const group=groups.find(g=>g.includes(id))
 for(const b of $('#categories').children)if(b.id!=='collapse')b.setAttribute('aria-pressed',String(b.textContent===group[0]))
 for(const b of $('#tools').children)b.hidden=!group.includes(b.id)
 $('footer').classList.remove('mini')
 $('#collapse').textContent='↓';$('#collapse').setAttribute('aria-label','Masquer les outils')
 const hints={curve:'Trace un arc',bridge:'Relie deux rives',canal:'Relie deux bassins',tunnel:'Traverse une dune',lock:'Trace une vanne',switcher:'Touche une écluse',move:'Sélectionne puis déplace',copy:'Sélectionne puis copie',ditch:'Trace une douve'}
 if(hints[id])$('#hint').textContent=hints[id]
 for(const label of $('#tuning').querySelectorAll('[data-for]'))label.hidden=!label.dataset.for.split(' ').includes(id)
 $('#adjust').hidden=!$('#tuning [data-for]:not([hidden])')
}
function endPoints(o){
 const r=(o.len||1.8)*o.size/2
 return [-1,1].map(s=>({x:o.x+s*r*cos(o.angle),z:o.z-s*r*sin(o.angle)}))
}
function magnet(p){
 if(!$('#magnet').checked)return p
 let best=.32,target=p
 for(const o of objects){
  if(!spans.includes(o.kind)&&o.kind!=='tower')continue
  for(const q of o.kind==='tower'?[o]:endPoints(o)){
   const d=hypot(q.x-p.x,q.z-p.z)
   if(d<best){best=d;target=q}
  }
 }
 return target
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
 if(spans.includes(tool)){
  const a=magnet(action?.start||p),b=magnet(p)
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
 for(const o of parts){
  if(['wall','tower','gate'].includes(o.kind)){
   o.rise=Number($('#rise').value)/100
   o.teeth=Number($('#teeth').value)
  }
  if(o.kind==='tower')o.sides=Number($('#sides').value)
  if(o.kind==='wall')o.thick=Number($('#thick').value)/100
 }
 if($('#mirror').checked&&tool!=='flag')for(const o of parts.slice()){
  if(Math.abs(o.x)>.04)parts.push({...o,x:-o.x,angle:PI-o.angle})
 }
 return parts
}
function design(g,o,m){
 const len=o.len||3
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
 const radius=size*(tunnel?.43:.5)
 const floor=tunnel?Math.min(height(a.x,a.z),height(b.x,b.z)):-Number($('#cut').value)/100
 for(let z=sea.margin;z<N-sea.margin;z++)for(let x=0;x<N;x++){
  const i=z*N+x,u=verts.getX(i)-a.x,v=verts.getZ(i)-a.z
  const t=clamp((u*dx+v*dz)/(l||1),0,1),d=hypot(u-dx*t,v-dz*t)/radius
  if(d<1&&heights[i]>floor)sea.sculpt(i,heights[i]+(floor-heights[i])*Math.min(1,(1-d)*4))
 }
}
function editPiece(p){
 if(tool==='switcher'){
  if(objects[p.index]?.kind!=='lock')return false
  objects[p.index]={...objects[p.index],open:!objects[p.index].open}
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
