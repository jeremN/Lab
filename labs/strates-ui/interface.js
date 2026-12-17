const hud = (() => {
 const $ = id => document.getElementById(id)
 const icons = {
  play:'M7 5L19 12 7 19Z', pause:'M8 5V19M16 5V19',
  reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  save:'M3 8h4l2-3h6l2 3h4v12H3ZM16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  cinema:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  close:'M6 6l12 12M18 6 6 18', arrow:'M7 14l5-5 5 5',
  seed:'M3 6h2c7 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 5-3h2m-3-3 3 3-3 3',
  terrain:'M2 19 10 5l5 8 3-5 5 11ZM7 10l3 2 3-2',
  settings:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  libre:'M5 4l15 7-7 2-3 7Z',
  orbite:'M21 7c1 3-3 7-8 9S3 18 3 15s3-6 8-8 9-3 10 0ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  survol:'M2 11 22 3l-8 18-3-8ZM11 13 22 3',
  immersion:'M3 8l9 6 9-6M3 14l9 6 9-6'
 }
 const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'
 const names={family:'Nuages',light:'Lumière',terrain:'Paysage',settings:'Réglages'}
 const triggers=[...document.querySelectorAll('[data-open]')]
 const nav=document.querySelector('nav')
 const preview=(key,i)=>'<img alt="" src="../strates-ui/'+key+i+'.webp">'
 let active=null
 function play(on){
  const label=on?'Pause':'Lecture'
  $('play').innerHTML=icon(on?'pause':'play')
  $('play').title=label+' (Espace)'
  $('play').setAttribute('aria-label',label)
 }
 function route(){
  Array.from(nav.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===$('path').selectedIndex))
 }
 function sync(){
  triggers.forEach(b=>{
   const key=b.dataset.open
   b.setAttribute('aria-expanded',key===active)
   if(key==='family'||key==='light'){
    const select=$(key)
    b.innerHTML=preview(key,select.selectedIndex)+'<span><small>'+names[key]+'</small><strong>'+select.selectedOptions[0].text+'</strong></span>'+icon('arrow')
   }else b.innerHTML=icon(key)+'<span>'+names[key]+'</span>'
  })
 }
 function show(key){
  active=key
  $('panel').hidden=!key
  sync()
  if(!key)return
  $('heading').textContent=names[key]
  $('settings').hidden=key!=='settings'
  $('choices').hidden=key==='settings'
  $('choices').replaceChildren()
  if(key!=='settings'){
   const select=$(key)
   Array.from(select.options).forEach((opt,i)=>{
    const b=document.createElement('button')
    b.setAttribute('aria-pressed',opt.selected)
    b.innerHTML=preview(key,i)+'<span>'+opt.text+'</span>'
    b.onclick=()=>{
     select.selectedIndex=i
     select.dispatchEvent(new Event('change'))
     show(key==='light'&&opt.text==='Cycle solaire'?'settings':null)
     if(!active)document.querySelector('[data-open="'+key+'"]').focus({preventScroll:true})
    }
    $('choices').append(b)
   })
  }
  $('panel').scrollTop=0
 }
 function init(){
  for(const key of ['reset','save','cinema','close'])$(key).innerHTML=icon(key)
  $('seed').insertAdjacentHTML('beforeend',icon('seed'))
  play(true)
  for(const [i,label] of ['Libre','Orbite','Survol','Immersion'].entries()){
   const b=document.createElement('button')
   b.innerHTML=icon(label.toLowerCase())+label
   b.onclick=()=>{
    $('path').selectedIndex=i
    $('path').dispatchEvent(new Event('change'))
    route()
   }
   nav.append(b)
  }
  route()
  triggers.forEach(b=>{
   b.setAttribute('aria-controls','panel')
   b.onclick=()=>show(active===b.dataset.open?null:b.dataset.open)
  })
  $('close').onclick=()=>show(null)
  document.querySelector('canvas').addEventListener('pointerdown',()=>{if(active)show(null)})
  $('cinema').addEventListener('click',()=>show(null))
  for(const input of document.querySelectorAll('#settings input:not(#hour)')){
   const out=document.createElement('output')
   input.after(out)
   const update=()=>out.textContent=input.value+' %'
   input.addEventListener('input',update)
   $('reset').addEventListener('click',update)
   update()
  }
  document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.body.classList.contains('cinema'))return
   if(e.key==='Escape'||e.key.toLowerCase()==='c')show(null)
   if(e.key.toLowerCase()==='t')show(active==='settings'?null:'settings')
   const id={r:'reset',p:'save',n:'seed'}[e.key.toLowerCase()]
   if(id)$(id).click()
   if(e.code==='Space'&&!e.target.closest('button,input,a')){e.preventDefault();$('play').click()}
  })
  sync()
 }
 return {init,route,play}
})()

// Keep the remaining finger anchored when switching from pinch to orbit.
function touchCamera(canvas,rotate,zoom,tap){
 const points=new Map()
 let start
 const span=()=>{
  const [a,b]=points.values()
  return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 }
 canvas.onpointerdown=e=>{
  if(points.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,e);start=points.size===1?e:null
 }
 canvas.onpointermove=e=>{
  const before=points.get(e.pointerId)
  if(!before)return
  const gap=points.size===2?span():0
  points.set(e.pointerId,e)
  if(points.size===2){
   const next=span()
   if(next>8&&gap>8)zoom(gap/next)
  }else{
   if(start&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>5)start=null
   rotate(e.clientX-before.clientX,e.clientY-before.clientY)
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!points.delete(e.pointerId))return
  if(e.type==='pointerup'&&start&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<5)tap()
  start=null
 }
 addEventListener('blur',()=>{points.clear();start=null})
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))}
}
