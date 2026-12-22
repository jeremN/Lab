'use strict'
// Project the editor height field without creating a second WebGL context.
window.diorama=(()=>{
 seedFields.push('landShare','curves','inlet','thicket')
 const starts={
  amphitheatre:['amphitheatre',20,'lagoon','sand',96,65,20,true,'#b3d5ca'],
  spit:['spit',0,'boreal','ivory',64,60,30,true,'#b7cdd7'],
  beach:['strand',20,'lagoon','sand',0,65,20,false,'#bcdad1'],
  pool:['pool',0,'lagoon','ivory',82,60,30,true,'#9fb5a4'],
  dry:['solid',20,'lagoon','sand',0,60,30,false,'#e1d7bc'],
  reef:['chain',0,'bloom','rose',41,60,30,true,'#eedbd2'],
  black:['strand',0,'basalt','lava',93,54,94,true,'#a8c1bf'],
  bar:['strip',40,'boreal','ivory',12,60,30,false,'#bfdbe4']
 }
 const fields=['shape','format','habitat','tint','relief','landShare','curves','trees','backdrop']
 const plan=$('#plan'),canvas=document.createElement('canvas')
 canvas.width=600;canvas.height=390
 const ctx=canvas.getContext('2d')
 let relief=true,active=null,lastKey,scheduled=false,margin=0
 const strokes=[],brush=$('#landBrush'),undo=$('#undoLand')
 plan.draggable=false
 function controls(){
  plan.style.touchAction=brush.value?'none':'auto'
  plan.style.cursor=brush.value?'crosshair':''
  undo.disabled=!strokes.length
 }
 brush.onchange=controls
 undo.onclick=()=>{strokes.pop();update()}
 function sculpt(h,m,kind){
  const key=[kind,m,$('#seed').value].join('/')
  if(lastKey!==key){strokes.length=0;active=null}
  lastKey=key;margin=m
  controls()
  if(strokes.length)$('#shareSeed').hidden=true
  for(const {level,points} of strokes)for(const [x,z] of points){
   const r=level<0?6:11
   for(let j=Math.max(m,z-r);j<=Math.min(N-1-m,z+r);j++)
    for(let i=Math.max(0,x-r);i<=Math.min(N-1,x+r);i++){
     const k=j*N+i,f=clamp(1.5-Math.hypot(i-x,j-z)*1.5/r,0,1)
     const goal=level<0?Math.min(h[k],level):level===.62?Math.max(h[k],level):level
     h[k]+=(goal-h[k])*f*f*(3-2*f)
    }
  }
 }
 function paint(e){
  if(!active||active.id!==e.pointerId)return
  const b=plan.getBoundingClientRect(),u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height
  const a=u*600-300,c=v*390-200,det=2.35*1.23+1.12*.54
  const x=Math.round(relief?80+(1.23*a+1.12*c)/det:u*(N-1))
  const z=Math.round(relief?80+(2.35*c-.54*a)/det:margin+v*(N-1-margin*2))
  if(x<0||x>=N||z<margin||z>=N-margin)return
  const points=active.points,[i,j]=points.at(-1)||[x,z]
  const distance=Math.hypot(x-i,z-j)
  if(points.length&&distance<2)return
  if(!points.length){if(strokes.length>=64)return;strokes.push(active)}
  const steps=Math.max(1,Math.ceil(distance/3))
  for(let n=1;n<=steps&&points.length<512;n++)points.push([Math.round(i+(x-i)*n/steps),Math.round(j+(z-j)*n/steps)])
  if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;update()})}
 }
 plan.onpointerdown=e=>{
  if(!brush.value||active||e.button!==0)return
  plan.setPointerCapture(e.pointerId)
  active={id:e.pointerId,level:Number(brush.value),points:[]}
  paint(e)
 }
 plan.onpointermove=paint
 plan.onlostpointercapture=e=>{if(active?.id===e.pointerId)active=null}
 $('#importRow').addEventListener('change',()=>{strokes.length=0})
 function update(){ $('#editor').dispatchEvent(new Event('input')) }
 for(const button of $('#starts').children)button.onclick=()=>{
  strokes.length=0
  starts[button.dataset.start].forEach((value,i)=>{
   const el=$('#'+fields[i])
   if(el.type==='checkbox')el.checked=value
   else el.value=value
  })
  $('#thicket').value=74
  $('#inlet').value=42
  $('#soil').value='sand'
  $('#breadth').value=60
  update()
 }
 $('#projection').onclick=()=>{
  relief=!relief
  $('#projection').textContent=relief?'Voir le plan':'Voir en relief'
  update()
 }
 function preview({board,h,items,water},wet){
  plan.parentElement.classList.toggle('relief',relief)
  plan.alt=relief?'Maquette du terrain':'Plan du terrain'
  if(!relief)return false
  const m=board.margin,last=N-1-m
  const sand=new T.Color(sands[board.tint])
  const colors=Array.from({length:64},(_,i)=>sand.clone().multiplyScalar(.27+i*.019).getStyle())
  ctx.clearRect(0,0,600,390)
  const X=(x,z)=>300+2.35*(x-80)-1.12*(z-80)
  const Y=(x,z)=>200+.54*(x-80)+1.23*(z-80)
  // Paint back to front. Extend each column to a common base at the cut edges.
  for(let z=m;z<=last;z++)for(let x=0;x<N;x++){
   const k=z*N+x,v=h[k],px=X(x,z),py=Y(x,z)
   const dryBasin=v<0&&wet&&!wet[k]
   const top=py-24*(dryBasin?v:Math.max(0,v))
   const depth=z===last||x===N-1?py+27-top:4+24*Math.max(0,v)
   ctx.fillStyle=v<0?'#176475':colors[x===N-1?6:15]
   ctx.fillRect(px,top,4,depth)
   const slope=(x?v-h[k-1]:0)+(z>m?v-h[k-N]:0)
   const light=44+90*slope+4*sin(73*k)
   ctx.fillStyle=water.channel?.[k]>.85&&x>=14?'#439fa5':
    dryBasin?colors[clamp(Math.round(light+v*22),0,63)]:v<-.55?'#187e98':v<-.24?'#24a6ae':v<-.07?'#69cfc8':v<0?'#b3edda':
    colors[clamp(Math.round(light),0,63)]
   ctx.fillRect(px,top,4,3)
  }
  for(const item of items){
   const x=80+item.x*10,z=80+item.z*10
   const px=X(x,z),py=Y(x,z)-24*Math.max(0,height(item.x,item.z,h))
   const tree=['scrub','palm','mangrove','duneGrass','pine','blossom'].includes(item.kind)
   ctx.fillStyle='#153e3966';ctx.fillRect(px-3,py-2,11,4)
   ctx.fillStyle=tree?'#286450':'#815f49'
   ctx.beginPath();ctx.arc(px,py-4,5,0,TAU);ctx.fill()
   ctx.fillStyle=tree?'#8ead50':'#c6a188'
   ctx.beginPath();ctx.arc(px-1,py-6,3,0,TAU);ctx.fill()
  }
  plan.parentElement.style.backgroundColor=board.background
  plan.src=canvas.toDataURL()
  return true
 }
 return {preview,sculpt}
})()
