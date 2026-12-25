'use strict'
const visitor=new T.PerspectiveCamera(63,1,.045,100)
let walking=false,walkX=0,walkZ=0,heading=0,tilt=0,lookAt=null
const walkKeys=new Set()
function stepCamera(dt){
 const held=(...keys)=>Number(keys.some(k=>walkKeys.has(k)))
 const advance=held('ArrowUp','w','z')-held('ArrowDown','s')
 const lateral=held('ArrowRight','d')-held('ArrowLeft','a','q')
 const speed=dt*2.7/max(1,hypot(advance,lateral))
 walkX=clamp(walkX+speed*(lateral*cos(heading)-advance*sin(heading)),-17.5,17.5)
 walkZ=clamp(walkZ-speed*(advance*cos(heading)+lateral*sin(heading)),-17.5,17.5)
 let bed=max(.2,height(walkX,walkZ))
 for(const o of roadsNow)if(o.kind==='Tunnel'){
  const [a,b]=o.points,dx=b[0]-a[0],dz=b[1]-a[1]
  const t=((walkX-a[0])*dx+(walkZ-a[1])*dz)/(dx*dx+dz*dz)
  if(t>0&&t<1&&hypot(walkX-a[0]-dx*t,walkZ-a[1]-dz*t)<o.w/2)bed=o.grade
 }
 visitor.position.set(walkX,bed+Number($('#eye').value),walkZ)
 visitor.rotation.set(tilt,heading,0,'YXZ')
 visitor.fov=Number($('#lens').value);visitor.aspect=innerWidth/innerHeight
 visitor.updateProjectionMatrix();visitor.updateMatrixWorld()
}
function walk(enable){
 walking=enable;walkKeys.clear();lookAt=null;dirty=true
 document.body.classList.toggle('walking',enable)
 if(enable){
  $('#book').close();choose('Vue')
  walkX=clamp(cx+sin(yaw)*6,-16,16);walkZ=clamp(cz+cos(yaw)*6,-16,16)
  heading=yaw;tilt=.09;stepCamera(0)
 }else{light();view()}
}
$('#walk').onclick=()=>walk(true)
$('#exitWalk').onclick=()=>walk(false)
$('#walkShot').onclick=()=>photo()
for(const b of document.querySelectorAll('[data-step]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);walkKeys.add(b.dataset.step);dirty=true}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>walkKeys.delete(b.dataset.step)
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel']){
 canvas.addEventListener(type,e=>{
  if(!walking)return
  e.stopImmediatePropagation()
  if(type==='wheel'){e.preventDefault();$('#lens').value=+$('#lens').value+Math.sign(e.deltaY)*3}
  else if(type==='pointerdown'){canvas.setPointerCapture(e.pointerId);lookAt=e}
  else if(e.pointerId===lookAt?.pointerId){
   if(type==='pointermove'){
    heading-=(e.clientX-lookAt.clientX)*.006
    tilt=clamp(tilt-(e.clientY-lookAt.clientY)*.006,-1.34,1.34)
    lookAt=e
   }else lookAt=null
  }
  dirty=true
 },true)
}
window.addEventListener('keydown',e=>{
 if(!walking)return
 e.stopImmediatePropagation()
 if(e.key==='Escape')walk(false)
 else if(e.key.toLowerCase()==='p')photo()
 else{walkKeys.add(e.key.length===1?e.key.toLowerCase():e.key);dirty=true}
},true)
window.addEventListener('keyup',e=>walkKeys.delete(e.key.length===1?e.key.toLowerCase():e.key))
window.addEventListener('blur',()=>walkKeys.clear())
for(const id of ['lens','eye','focus','blur'])$('#'+id).oninput=()=>dirty=true

function download(blob,name){
 const link=document.createElement('a'),url=URL.createObjectURL(blob)
 link.download=name;link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function exportMap(json){
 download(new Blob(['{"format":"clairiere-2","village":',json,'}'],{type:'application/json'}),'Clairiere.json')
}
function readVillage(data){
 const s=data.village
 const number=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 function check(v){if(!v)throw Error('Fichier de village invalide ou trop grand.')}
 check(data.format==='clairiere-2'&&Array.isArray(s.h)&&s.h.length===N*N&&s.h.every(h=>number(h,-3,8)))
 check(Array.isArray(s.items)&&s.items.length<=1800&&number(s.time,0,24))
 for(const [k,v] of [['weather',$('#weather').options.length-1],['season',3],['biome',2]])check(Number.isInteger(s[k])&&number(s[k],0,v))
 const lineTypes=[...(typeof parcel==='undefined'?[]:['Contour fermé','Cour libre']),'Passerelle','Chemin','Pavés','Pont','Escalier','Pont couvert','Tunnel','Ruisseau','Mur','Clôture']
 let length=0,cost=0
 const items=s.items.map(q=>{
  const {kind}=q
  check([...lineTypes,...tools.Jardin.slice(1),'Maison','Tour'].includes(kind))
  const o={kind}
  if(lineTypes.includes(kind)){
   check(Array.isArray(q.points)&&q.points.length>=2&&q.points.length<=2000)
   o.points=q.points.map(p=>{check(Array.isArray(p)&&p.length===2&&p.every(v=>number(v,-40,40)));return p})
   eachEdge(o,(x,z,c,u,l)=>length+=l)
   check(length<2000)
   if(typeof parcel!=='undefined'&&parcel.is(kind)){
    check(parcel.valid(o.points)&&number(q.h,.3,12)&&Number.isInteger(q.roof)&&number(q.roof,0,3)&&Object.hasOwn(styles,q.style))
    Object.assign(o,{roof:q.roof,h:q.h,style:q.style})
    cost+=48
   }
   if(kind==='Passerelle')check(o.points.length===2)
   if(kind==='Tunnel'){check(number(q.grade,0,8)&&o.points.length===2);o.grade=q.grade}
  }else{
   check(number(q.x,-40,40)&&number(q.z,-40,40))
   Object.assign(o,{x:q.x,z:q.z,a:q.a??0});check(number(o.a,-10,10))
  }
  if(['Maison','Tour','Mur','Clôture'].includes(kind)){check(number(q.h,.3,12));o.h=q.h}
  if(!['Mur','Clôture'].includes(kind)){check(number(q.w,.2,48));o.w=q.w}
  if(['Maison','Tour'].includes(kind)){
   const depth=q.d??(kind==='Tour'?q.w:null)
   check(number(depth,.4,14)&&Number.isInteger(q.roof)&&number(q.roof,0,3))
   check([0,4,8].includes(q.sides??0)&&[0,1,2,3].includes(q.plan??0))
   check(!q.style||Object.hasOwn(styles,q.style))
   Object.assign(o,{roof:q.roof,d:depth,style:q.style||'Vallon',sides:q.sides||0,plan:q.plan||0,form:forms.includes(q.form)?q.form:forms[0]})
   if(q.faces){
    o.faces={}
    for(const [k,v] of Object.entries(q.faces)){
     check(/^[0-3]$/.test(k)&&Object.hasOwn(finishes,v));o.faces[k]=v
    }
   }
   if(kind==='Maison'&&!o.plan){
    if(q.arc!=null){check(number(q.arc,-1.8,1.8));o.arc=q.arc}
    if(q.extra!=null){check(['Aile','Tour intégrée'].includes(q.extra));o.extra=q.extra}
   }
   cost+=o.w*o.d*(1+o.plan)+(o.extra?10:0)
   for(const [key,value] of Object.entries(q.openings||{})){
    check(/^-?1,[0-9]{1,3}$/.test(key)&&['Porte','Fenêtre','Mur plein'].includes(value))
    o.openings??={};o.openings[key]=value
    const p=q.placements?.[key]
    if(p){check(number(p.u,-10,10)&&number(p.v,-10,10));o.placements??={};o.placements[key]={u:p.u,v:p.v}}
   }
  }
  if(kind==='Pavés')for(const [k,limit] of [['stonework',2],['border',3]]){
   if(Number.isInteger(q[k])&&q[k]>0&&q[k]<=limit)o[k]=q[k]
  }
  if(Number.isInteger(q.truss)&&q.truss>=1&&q.truss<=3)o.truss=q.truss
  for(const name of ['masonry','drawbridge','curved','fort','gallery','frame','deck','noRail','wood','blind','closed','noChimney','noIvy','leftChimney','balcony','jetty','pair','arch','back'])if(q[name]===true)o[name]=true
  for(const [k,a,b] of [['ivy',0,1],['beams',0,4],['glass',0,3],['camber',-.6,1.8],['sag',-.55,.55],['twist',-.45,.45],['lean',-.55,.55],['bulge',0,2],['overhang',0,.72],['chimney',-.4,.4],['dormer',-.4,.4],['slope',.4,1.6],['bow',-.7,.7],['levels',0,4],['lift',0,3],['onTop',-5,35],['age',0,1],['density',1,3],['rise',0,4],['eave',0,.7]]){
   if(q[k]!=null){check(number(q[k],a,b));o[k]=q[k]}
  }
  if(typeof q.petal==='string')o.petal=q.petal.slice(0,30)
  return o
 })
 check(cost<2800)
 const extra={}
 if(s.archipelago===true)extra.archipelago=true
 if(s.outline){
  check(Array.isArray(s.outline)&&s.outline.length>=3&&s.outline.length<=128&&s.outline.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>number(v,-18,18)))&&number(s.cliff,1,6))
  extra.outline=s.outline;extra.cliff=s.cliff;extra.format=s.format===1?1:2
 }
 if(typeof s.code==='string'&&Number.isInteger(s.theme)&&number(s.theme,0,4)){
  extra.code=s.code.slice(0,32);extra.theme=s.theme
 }
 return {...extra,h:s.h,items,cycle:!!s.cycle,weather:s.weather,season:s.season,biome:s.biome,time:s.time}
}
$('#export').onclick=()=>exportMap(copy())
$('#import').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>5000000)throw Error()
  const next=readVillage(JSON.parse(await file.text()))
  const before=copy()
  try{state=next;load();center()}catch(error){state=JSON.parse(before);load();throw error}
  record(before);$('#collection').close()
 }catch{$('#notice').textContent='Impossible de lire ce village. Carte conservée.'}
 e.target.value=''
}

// Capture the rendered milestones, never replace the live scene to replay them.
const film=[]
let captureNext=true,playTimer,frameIndex=0
function milestone(){
 if(!captureNext||walking||action)return
 const c=document.createElement('canvas'),s=min(1,960/max(canvas.width,canvas.height))
 c.width=canvas.width*s;c.height=canvas.height*s
 c.getContext('2d').drawImage(canvas,0,0,c.width,c.height)
 film.push(c.toDataURL('image/webp',.81));if(film.length>80)film.shift()
 captureNext=false
}
$('#movie').onclick=()=>{
 $('#book').close();$('#theater').showModal()
 frameIndex=0
 function advance(){
  $('#slide').src=film[frameIndex]||canvas.toDataURL()
  $('#counter').textContent=(frameIndex+1)+' / '+max(1,film.length)
  frameIndex=(frameIndex+1)%max(1,film.length)
 }
 advance();playTimer=setInterval(advance,530)
}
$('#theater').onclose=()=>clearInterval(playTimer)
$('#saveMovie').onclick=async()=>{
 const b=$('#saveMovie')
 b.disabled=true;b.textContent='Enregistrement…'
 let stream
 try{
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=960;c.height=540
  stream=c.captureStream(12)
  const recorder=new MediaRecorder(stream,{mimeType:'video/webm'}),parts=[]
  recorder.ondataavailable=e=>parts.push(e.data)
  recorder.onstop=()=>download(new Blob(parts,{type:'video/webm'}),'Clairiere.webm')
  recorder.start()
  for(const src of film.slice()){
   const img=new Image();img.src=src;await img.decode()
   const s=min(c.width/img.width,c.height/img.height)
   ctx.fillStyle='#213831';ctx.fillRect(0,0,c.width,c.height)
   ctx.drawImage(img,(c.width-img.width*s)/2,(c.height-img.height*s)/2,img.width*s,img.height*s)
   await new Promise(resolve=>setTimeout(resolve,450))
  }
  recorder.stop()
 }catch{$('#counter').textContent='Export WebM non disponible dans ce navigateur.'}
 finally{stream?.getTracks().forEach(t=>t.stop());b.disabled=false;b.textContent='Exporter la vidéo'}
}
