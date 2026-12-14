'use strict'
function showcase(){
 fresh()
 const put=(kind,x,z,w=1,a=0)=>state.items.push({kind,x,z,w,a})
 Object.assign(state.items[0],{age:.69,balcony:true,h:3.26})
 Object.assign(state.items[2],{sides:8,style:'Littoral'})
 Object.assign(state.items[3],{style:'Alpes',wood:true})
 state.items=state.items.filter(o=>o.kind!=='Arbre'||![-7,-8,-5,7,8,9].includes(o.x))
 put('Moulin à vent',-7.9,-1.45,1.1,.55)
 put('Moulin à eau',5.24,1.56,1.01,-.33)
 put('Puits',-3.52,5.02,.71)
 put('Charrette',-1.6,5.55,.69,.34)
 put('Banc',1.45,2.1,.79,-.56)
 put('Tonneau',-4.1,1.4,.78)
 put('Linge',.1,-4.7,.85,.39)
 for(const x of [-.69,1.02])put('Lanterne',x,4.4,.79)
 for(let i=0;i<4;i++)put('Haie',-6.7,1.25*i,.89,PI/2)
 for(let i=0;i<3;i++)put('Blé',-10.15,2.45*i-1.42,1.15)
 put('Arbre',9.75,1,1.15)
 put('Arbre',-9,6.7,1.32)
 put('Arbre',-5.8,-5,.94)
 put('Arbre',9.2,6.8,1.26)
 put('Jardin fleuri',-3.4,7,.87,.28);put('Potager',-5.3,7,.89,.28)
}
$('#willows').onclick=()=>{
 const before=copy();willowCourt();load();center();yaw=.17;pitch=.53;zoom=min(19,max(15,15*innerHeight/innerWidth));view();record(before);$('#book').close()
}
$('#showcase').onclick=()=>{
 const before=copy();showcase();load();center();record(before);$('#book').close()
}
let database
async function villageStore(mode,fn){
 if(!database)database=await new Promise((resolve,reject)=>{
  const r=indexedDB.open(storagePrefix+'library',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('villages',{keyPath:'id',autoIncrement:true})
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
 return new Promise((resolve,reject)=>{
  const t=database.transaction('villages',mode)
  const request=fn(t.objectStore('villages'))
  t.oncomplete=()=>resolve(request.result);t.onabort=()=>reject(t.error)
 })
}
function storageFailure(){$('#notice').textContent='Stockage du navigateur indisponible ou plein.'}
async function gallery(){
 const list=$('#slots')
 try{
  const villages=await villageStore('readonly',s=>s.getAll())
  list.replaceChildren()
  if(!villages.length)list.textContent='Aucun village conservé.'
  for(const entry of villages.reverse()){
   const row=document.createElement('article'),img=new Image(),open=document.createElement('button'),remove=document.createElement('button')
   img.src=entry.thumb;img.alt=''
   open.append(img,entry.name);remove.textContent='×';remove.setAttribute('aria-label','Supprimer '+entry.name)
   open.onclick=()=>{
    const before=copy();state=JSON.parse(entry.json);load();center();record(before);$('#collection').close()
   }
   remove.onclick=async()=>{
    if(!confirm('Supprimer la copie « '+entry.name+' » ?'))return
    try{await villageStore('readwrite',s=>s.delete(entry.id));gallery()}catch{storageFailure()}
   }
   const file=document.createElement('button');file.textContent='↓';file.setAttribute('aria-label','Exporter '+entry.name);file.onclick=()=>exportMap(entry.json)
   row.append(open,file,remove);list.append(row)
  }
 }catch{storageFailure()}
}
$('#villages').onclick=()=>{$('#book').close();$('#notice').textContent='';$('#collection').showModal();gallery()}
$('#archive').onsubmit=async e=>{
 e.preventDefault()
 const field=$('#villageName'),name=field.value.trim()
 if(!name)return
 const mini=document.createElement('canvas')
 mini.width=228;mini.height=162
 const scale=max(mini.width/canvas.width,mini.height/canvas.height)
 mini.getContext('2d').drawImage(canvas,(228-canvas.width*scale)/2,(162-canvas.height*scale)/2,canvas.width*scale,canvas.height*scale)
 try{
  await villageStore('readwrite',s=>s.add({name,json:copy(),thumb:mini.toDataURL('image/webp')}))
  field.value='';$('#notice').textContent='Copie enregistrée.';gallery()
 }catch{storageFailure()}
}
function printPhoto(){
 const result=document.createElement('canvas'),ctx=result.getContext('2d')
 const ratio=[canvas.width/canvas.height,1,1.5,.75][$('#format').selectedIndex]
 result.width=Math.round(min(canvas.width,canvas.height*ratio))
 result.height=Math.round(min(canvas.height,canvas.width/ratio))
 ctx.filter=['none','sepia(.32) saturate(1.18)','grayscale(1) contrast(1.18)'][$('#filter').selectedIndex]
 ctx.drawImage(canvas,(result.width-canvas.width)/2,(result.height-canvas.height)/2)
 return result.toDataURL()
}

// A gentle band-limited stream and intermittent birds, synthesised locally.
let audio
function silence(){
 if(audio){clearInterval(audio.timer);audio.ctx.close();audio=null}
 $('#sound').checked=false
}
$('#sound').onchange=()=>{
 if(!$('#sound').checked){silence();return}
 try{
  const ctx=new AudioContext(),pan=ctx.createStereoPanner()
  audio={ctx,pan};pan.connect(ctx.destination)
  const data=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  const samples=data.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const stream=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  stream.buffer=data;stream.loop=true;filter.type='lowpass';filter.frequency.value=680;gain.gain.value=.083
  stream.connect(filter).connect(gain).connect(pan);stream.start()
  audio.timer=setInterval(()=>{
   if(state.time<6||state.time>19||Math.random()<.48)return
   const bird=ctx.createStereoPanner();bird.pan.value=Math.random()*1.7-.85;bird.connect(ctx.destination)
   for(let j=0;j<3;j++){
    const start=ctx.currentTime+j*.162,osc=ctx.createOscillator(),env=ctx.createGain()
    osc.frequency.setValueAtTime(1750+j*90,start);osc.frequency.exponentialRampToValueAtTime(2660,start+.08)
    env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(.017,start+.03);env.gain.linearRampToValueAtTime(0,start+.128)
    osc.connect(env).connect(bird);osc.start(start);osc.stop(start+.13)
   }
  },3200)
 }catch{silence();$('#status').textContent='Audio indisponible sur cet appareil.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();if(!action)save()}})
window.addEventListener('pagehide',silence)
const specks=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(150*3),3)
specks.setAttribute('position',dots)
const insects=new T.Points(specks,new T.PointsMaterial({color:0xffeba4,size:2.5,sizeAttenuation:false,transparent:true,opacity:.77,depthWrite:false}))
insects.frustumCulled=false;scene.add(insects)
const skyTime={value:0},wetness={value:0}
const originalLawn=ground.material.onBeforeCompile
ground.material.onBeforeCompile=shader=>{
 originalLawn(shader)
 shader.uniforms.skyTime=skyTime;shader.uniforms.wetness=wetness
 shader.fragmentShader='uniform float skyTime,wetness;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 p=lawn*18.;
  float cloud=sin(p.x+skyTime*.072+sin(p.y*1.35))+.55*cos(p.y-.05*skyTime)+.38*sin(p.x*1.7+p.y*.85);
  outgoingLight*=1.-smoothstep(.2,1.5,cloud)*.19-.24*wetness;
  #include <opaque_fragment>
 `)
}
function atmosphere(t){
 skyTime.value=t;wetness.value=state.weather===2?1:0
 const dusk=state.time<6||state.time>=18
 const fog=state.weather===1?1:clamp(1-abs(state.time-6.45)/1.7,0,1)*.71
 scene.fog.near=44-12*fog;scene.fog.far=71-10*fog
 insects.visible=state.weather!==2&&state.season!==3
 if(insects.visible){
  insects.material.color.set(dusk?0xe9ff62:0xffefb4)
  insects.material.opacity=dusk?.87:.42
  insects.material.size=(dusk?3:1.55)*renderer.getPixelRatio()
  for(let i=0;i<dots.count;i++){
   const x=sin(i*241)*11+sin(t*.37+i),z=cos(i*13.8)*10+cos(t*.42+i)
   dots.setXYZ(i,x,max(0,height(x,z))+.3+(dusk?.66:1.6)*(1+sin(t*.78+i*81)),z)
  }
  dots.needsUpdate=true
 }
 if(audio)audio.pan.pan.setTargetAtTime(clamp(((5-cx)*cos(yaw)-(3-cz)*sin(yaw))*.14,-1,1),audio.ctx.currentTime,.25)
}
