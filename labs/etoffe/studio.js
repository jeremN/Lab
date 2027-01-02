const tabs=[...document.querySelectorAll('nav button')],sections=[...document.querySelectorAll('section')]
tabs.forEach((b,i)=>b.onclick=()=>{
 tabs.forEach((t,j)=>{t.setAttribute('aria-pressed',j===i);sections[j].hidden=j!==i})
 $('aside').scrollTop=0;$('#status').textContent=''
})
tabs[0].click()
const defaults={...state},ranges=[[65,255,15,145],[35,167,12,105],[110,259,34,152],[36,98,17,50],[144,217,3,21],[70,158,17,78],[73,340,16,155]]
for(const cut of cuts)$('#cut').add(new Option(cut))
for(const m of fabrics)for(const id of ['fabric','inner'])$('#'+id).add(new Option(m.name))
const pattern=$('#pattern'),pen=pattern.getContext('2d')
function draft(){
 const [l,h,a,b]=ranges[state.cut],x=98+144*(state.flare-a)/(b-a),y=124+169*(state.length-l)/(h-l)
 const g=pen
 g.clearRect(0,0,600,330)
 g.strokeStyle='#c9bfb1';g.lineWidth=1;g.beginPath()
 for(let i=0;i<600;i+=24){g.moveTo(i,0);g.lineTo(i,330);g.moveTo(0,i);g.lineTo(600,i)}
 g.stroke()
 g.fillStyle=state.dye;g.strokeStyle='#30251f';g.lineWidth=3
 g.beginPath();g.moveTo(225,33);g.quadraticCurveTo(300,48,375,33)
 g.lineTo(300+x,y);g.quadraticCurveTo(300,y+30,300-x,y);g.closePath();g.fill();g.stroke()
 g.save();g.translate(300,32);g.scale(.92,.9);g.translate(-300,-32)
 g.setLineDash([9,6]);g.strokeStyle='#fff9e0'
 g.beginPath();g.moveTo(225,44);g.lineTo(300-x,y);g.quadraticCurveTo(300,y+30,300+x,y);g.lineTo(375,44);g.stroke();g.restore()
 g.fillStyle='#fff7e2'
 for(const s of [-1,1]){g.beginPath();g.arc(300+s*x,y,16,0,tau);g.fill();g.stroke()}
 g.fillStyle='#fff8e4';g.font='24px Georgia';g.textAlign='center';g.fillText('× '+state.panels,300,88)
}
function clamp(x){return Math.max(0,Math.min(1,x))}
function adjust(e){
 const r=pattern.getBoundingClientRect(),[l,h,a,b]=ranges[state.cut]
 state.length=Math.round(l+(h-l)*clamp(((e.clientY-r.top)*330/r.height-124)/169))
 state.flare=Math.round(a+(b-a)*clamp((Math.abs((e.clientX-r.left)*600/r.width-300)-98)/144))
 sync();reset()
}
pattern.onpointerdown=e=>{pattern.setPointerCapture(e.pointerId);adjust(e)}
pattern.onpointermove=e=>{if(pattern.hasPointerCapture(e.pointerId))adjust(e)}
function sync(){
 const [l,h,a,b]=ranges[state.cut]
 Object.assign($('#length'),{min:l,max:h});Object.assign($('#flare'),{min:a,max:b})
 for(const [key,value] of Object.entries(state)){
  const el=$('#'+key)
  if(!el)continue
  if(el.type==='checkbox')el.checked=value
  else if(el.tagName==='SELECT'&&key!=='panels')el.selectedIndex=value
  else el.value=value
  if(el.type==='range')el.nextElementSibling.textContent=value
 }
 $('#lining').disabled=state.cut===4
 $('#second').hidden=!state.lining
 $('#sew').textContent=state.joined?'Découdre les pans':'Assembler les pans'
 for(const b of document.querySelectorAll('#colors button'))b.setAttribute('aria-pressed',b.dataset.color===state.dye)
 draft()
}
for(const key of Object.keys(state)){
 const el=$('#'+key)
 if(!el)continue
 el.oninput=()=>{
  state[key]=el.type==='checkbox'?el.checked:el.tagName==='SELECT'&&key!=='panels'?el.selectedIndex:key==='dye'?el.value:+el.value
  if(key==='cut'){
   ;[state.length,state.flare]=patterns[state.cut]
   if(state.cut===4)state.lining=false
  }
  sync()
  if(['cut','length','flare','lining','panels'].includes(key))reset()
  else if(['dye','inner','fabric','print'].includes(key)){paint();draw()}
  else if(['extra','trim'].includes(key)){tailor();draw()}
 }
}
for(const [name,value] of Object.entries(palette)){
 const b=document.createElement('button');b.style.background=b.dataset.color=value;b.setAttribute('aria-label',name);b.title=name
 b.onclick=()=>{$('#dye').value=value;$('#dye').oninput()}
 $('#colors').append(b)
}
$('#sew').onclick=()=>{state.joined=!state.joined;sync();reset()}
const keyStore='etoffe-1',message=text=>$('#status').textContent=text
function validated(rows){
 if(!Array.isArray(rows)||rows.length>100)throw Error()
 return rows.map(({name,design:d})=>{
  if(typeof name!=='string'||!d||!/^#[a-f0-9]{6}$/i.test(d.dye)||![4,6,8,12].includes(d.panels))throw Error()
  const [l,h,a,b]=ranges[d.cut]
  const limits={length:[l,h],flare:[a,b],wind:[0,100],elastic:[0,100],spin:[-60,60]}
  const design={}
  for(const k of Object.keys(defaults)){
   const v=d[k]
   if(typeof v!==typeof defaults[k])throw Error()
   if(typeof v==='number'&&k!=='panels'){
    const [min,max]=limits[k]||[0,$('#'+k).options.length-1]
    if(!Number.isInteger(v)||v<min||v>max)throw Error()
   }
   design[k]=v
  }
  if(design.cut===4)design.lining=false
  return {name:name.slice(0,32),design}
 })
}
let library=[],timer=null,prior
try{library=validated(JSON.parse(localStorage.getItem(keyStore)||'[]'))}catch{message('Stockage local inaccessible ou données invalides.')}
function use(entry,show=false){
 Object.assign(state,entry.design);$('#title').value=entry.name
 if(show){state.walk=2;$('#show').textContent=entry.name}
 sync();reset()
}
function stop(){
 if(timer===null)return
 clearInterval(timer);timer=null;$('#play').textContent='Défilé';$('#show').textContent='';use(prior)
}
function gallery(){
 $('#library').replaceChildren()
 library.forEach((item,i)=>{
  const row=document.createElement('div'),load=document.createElement('button'),remove=document.createElement('button')
  row.className='row';load.textContent=item.name;load.onclick=()=>{stop();use(item)}
  remove.textContent='×';remove.setAttribute('aria-label','Retirer '+item.name)
  remove.onclick=()=>{stop();library.splice(i,1);save()}
  row.append(load,remove);$('#library').append(row)
 })
}
function save(){
 gallery()
 try{localStorage.setItem(keyStore,JSON.stringify(library));message('Collection enregistrée sur cet appareil.')}
 catch{message('Stockage indisponible. Télécharge la collection pour la conserver.')}
}
function entry(){return {name:$('#title').value.trim()||cuts[state.cut],design:{...state}}}
$('#save').onclick=()=>{if(library.length>=100)return message('Collection pleine.');library.push(entry());save()}
$('#play').onclick=()=>{
 if(timer!==null)return stop()
 prior=entry()
 const list=library.length?library.slice():[prior,{name:'Opéra',design:{...defaults,cut:2,length:242,flare:129,dye:palette.Garance,fabric:4,extra:1}},{name:'Brume',design:{...defaults,cut:6,length:316,dye:palette.Minuit,fabric:7,print:3}}]
 let i=0
 if(paused)$('#pause').click()
 const next=()=>use(list[i++%list.length],true)
 $('#play').textContent='Arrêter';next();timer=setInterval(next,7800)
}
function download(blob,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Etoffe-'+name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('#json').onclick=()=>download(new Blob([JSON.stringify(library.length?library:[entry()])],{type:'application/json'}),'collection.json')
$('#import').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  if(f.size>150000)throw Error()
  const rows=validated(JSON.parse(await f.text()))
  if(!rows.length||library.length+rows.length>100)throw Error()
  stop();library.push(...rows);save();use(rows[0])
 }catch{message('Collection invalide ou limite de 100 tenues dépassée.')}
 e.target.value=''
}
$('#png').onclick=()=>{draw();cv.toBlob(b=>download(b,'pose.png'))}
$('#glb').onclick=async()=>{
 draw()
 const snap=new T.Scene();snap.add(bust.clone())
 for(const c of parts)snap.add(c.mesh.clone())
 try{
  const bytes=await new GLTFExporter().parseAsync(snap,{binary:true})
  download(new Blob([bytes],{type:'model/gltf-binary'}),'pose.glb');message('Pose fixe exportée.')
 }catch(err){console.error(err);message('Erreur d’export GLB.')}
}
gallery();sync();reset();resize();requestAnimationFrame(loop)
