'use strict'
window.littoral=(()=>{
 const angle=$('#incidence'),oldControls=controls
 controls=function(){oldControls();angle.value=String(sea.incidence||0)}
 angle.value=String(sea.incidence||0)
 angle.onchange=()=>{sea.incidence=+angle.value;physics.invalidate();queueSave();requestDraw()}
 // The backshore is continuous at the west edge. Only the eastern edge
 // feeds the sea. An uncut barrier must therefore leave a dry hollow.
 function stage(kind,margin,seed,relief,width){
  const h=new Float32Array(N*N),half=8-margin*step,phase=seed*2.39996
  const spit=kind==='spit',opening=+$('#inlet').value/100
  $('#inletName').textContent=opening?'Passe':'Passe fermée'
  $('#basinNote').hidden=!spit
  const bend=z=>.28*sin(z*1.35+phase)+.13*cos(z*2.6-phase)
  const ramp=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
  for(let j=margin;j<N-margin;j++){
   const z=j*step-8,v=z/half,sway=bend(z)
   const beach=.7+sway+(width-.6)*3.2
   for(let i=0;i<N;i++){
    const x=i*step-8,u=x-beach
    const grain=.045*sin(3*x+z+phase)+.035*cos(2.4*z-x)
    const back=1-ramp((x+6.8+sway+.42*sin(z*.6))/2.1)
    let top=.31+grain*.25+relief*back*(1.15+.22*cos(z*2)+grain)
    let d
    if(spit){
     const bar=3.1+.44*cos(3*v+phase)+.24*sin(z+phase)
     const end=4.4*ramp((Math.abs(v)-.59)/.32)
     const hollow=Math.max(-u-.9,end+u-bar+.78)
     const gap=Math.abs(z-.24*half*sin(phase)-.22*sin(u*1.6)) - opening*1.45
     const bank=opening?Math.min(bar-u,gap):bar-u
     d=Math.max(-u-.9,Math.min(bank,hollow))
     top+=relief*.28*ramp(u-bar+1.6)
    }else{
     const flank=ramp((Math.abs(v)-.49)/.38)
     d=beach-x+4.25*flank+.18*cos(z+phase)
     const ledge=flank*ramp((d-.18)/1.28)
     top+=relief*ledge*(1.12+.31*sin(x*1.5+phase)+grain)
    }
    h[j*N+i]=clamp(d*(spit?.66:.43),-.95,top)
   }
  }
  // Compute props after editor strokes so a new channel clears its banks.
  function decorate(){
   const items=[],tree=coasts[$('#habitat').value].tree
   const density=+$('#thicket').value/100
   let state=(seed+733)>>>0
   function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
   for(let n=0;n<440*density&&items.length<96;n++){
    const x=random()*14.6-7.3,z=(random()*2-1)*(half-.67)
    const y=height(x,z,h),edge=Math.abs(z)/half
    if(x>-4.7&&edge<.68||y<.14||items.some(o=>hypot(o.x-x,o.z-z)<.59))continue
    const stone=edge>.71&&x>-3.6
    const kind=stone?(spit?'granite':'sandstone'):random()<.29?tree:random()<.55?'scrub':'duneGrass'
    const size=stone?.44+.49*random():.52+.4*random()
    items.push({kind,x,z,size,angle:random()*TAU})
   }
   return items
  }
  // Share the solver's four-connected flood with both editor projections.
  function connected(){
   const wet=new Uint8Array(h.length),blocked=new Uint8Array(h.length),rim=[]
   for(let j=margin;j<N-margin;j++)rim.push(j*N+N-1)
   Shore.prototype.fromSea.call({n:N,rim,blocked},i=>{
    if(wet[i]||h[i]>=0)return false
    wet[i]=1;return true
   })
   if(spit){
    const x=.7+bend(0)+(width-.6)*3.2+.65
    const centre=80*N+Math.round((x+8)/step)
    $('#basinNote').textContent=wet[centre]?'Bassin relié à la mer.':h[centre]<0?'Bassin à sec. Trace un chenal jusqu’à la mer pour le remplir.':'Centre du bassin comblé.'
   }
   return wet
  }
  return {h,decorate,connected,vaults:[]}
 }
 function design(kind,margin,seed,relief,width){
  const falls=kind==='falls'
  $('#fallsOptions').hidden=!falls
  const enabled=['falls','estuary','stack','grotto'].includes(kind)
  $('#coastalOptions').hidden=!enabled
  $('#strandOptions').hidden=kind!=='strand'
  const staged=kind==='spit'||kind==='amphitheatre'
  $('#stageOptions').hidden=!staged
  $('#inletRow').hidden=kind!=='spit'
  if(staged)return stage(kind,margin,seed,relief,width)
  if(kind==='pool'){
   const h=new Float32Array(N*N),half=8-margin*step
   for(let j=margin;j<N-margin;j++)for(let i=0;i<N;i++){
    const x=i*step-8,z=(j*step-8)/half
    const bend=.12*sin(seed+x*.85)
    const basin=hypot((x+1.6)/5,z)-(.33+.32*width)
    const cut=x<0?1:Math.abs(z-bend)-.16*width
    const bay=(5.4-x+.54*cos(6*z+seed))/6
    const ridge=.65+.22*cos(8*z+seed)+.12*sin(2*x)
    h[j*N+i]=clamp(Math.min(basin,cut,bay)*4,-.86,.28+relief*ridge)
   }
   return {h,vaults:[]}
  }
  if(kind==='strand'){
   const h=new Float32Array(N*N),share=+$('#landShare').value/100
   const amplitude=Math.min(share,1-share,.18)*$('#curves').value/100
   for(let j=margin;j<N-margin;j++){
    const z=j*step-8
    const shore=share+amplitude*(.7*sin(z*.83+seed)+.3*cos(2*z+seed*.47))
    for(let i=0;i<N;i++){
     const x=i*step,d=16*shore-x
     const dunes=.55+.23*sin(x*1.6+z+seed)+.19*cos(z*2.7-x)
     h[j*N+i]=clamp(d/(.8+width*4),-.91,.32+relief*dunes)
    }
   }
   return {h,vaults:[]}
  }
  if(!enabled)return
  const h=new Float32Array(N*N),vaults=[],items=[],half=8-margin*step
  const count=+$('#cuts').value,shift=+$('#shoreShift').value*.085,phase=seed*.71
  if(falls){
   const channel=new Float32Array(h.length),lip=2.3+shift
   const axis=x=>.0058*$('#bends').value*half*(sin(x*.94+phase)+.29*sin(x*1.72))
   const rise=1+relief*.91
   for(let i=0;i<N;i++){
    const x=i*step-8,u=clamp((lip-x)/(lip+6.6),0,1)
    const bed=-.17+rise*(.27*u+.73*Math.floor(u*count+.08)/count)
    for(let j=margin;j<N-margin;j++){
     const z=j*step-8,k=j*N+i,d=Math.abs(z-axis(x)),r=.17+width*.48
     const bank=clamp((d-r)*1.8,0,1)
     const crest=.43+bank*(.13*sin(z*4+x)+.24*relief*cos(x+phase))
     const shore=(lip-x+.38*cos(z*2+phase))*.57
     h[k]=clamp(Math.min(bed+bank*crest,shore),-.82,2.77)
     channel[k]=1-bank
    }
   }
   for(let i=0;i<42;i++){
    const x=-7.4+8*(i%13)/13,z=(half-.48)*sin(i*17+phase)
    if(Math.abs(z-axis(x))>1.3&&height(x,z,h)>.2)items.push({kind:i%3?'scrub':'palm',x,z,size:.7,angle:i%6})
   }
   return {h,vaults,items,channel,spring:{kind:'spring',x:-6.6,z:axis(-6.6),angle:0,size:.8,rate:+$('#springRate').value*.009}}
  }
  const delta=kind==='estuary',cap=kind==='stack'
  for(let j=margin;j<N-margin;j++)for(let i=0;i<N;i++){
   const k=j*N+i,x=i*step-8,z=j*step-8,u=x-shift
   const shore=1.1+.44*cos(1.3*z+phase)+.19*sin(3*z+phase)
   const ridge=.042*sin(z*4+u)+.061*cos(3*u+phase)
   if(delta){
    const spread=clamp((u+4)/6,0,1)
    let bank=10
    for(let b=0;b<count;b++){
     const arm=(b-(count-1)*.5)*half*1.41/count
     const axis=arm*spread+.56*sin(u*.87+phase)+.17*spread*sin(u*3+b*2)
     bank=Math.min(bank,Math.abs(z-axis)-width*(.69-.28*spread))
    }
    h[k]=clamp(Math.min((shore-u)*.3,bank*.83),-.78,.35+ridge+.6*relief*clamp((-u-3)/4,0,1))
   }else{
    const spacing=half*1.65/count,offset=Math.round(z/spacing+(count-1)/2)-(count-1)/2
    const span=z-offset*spacing,d=cap?Math.min(u+1,shore+.7-u):shore-u
    const cliff=cap?Math.min(d,half*.89-Math.abs(z)):d
    const top=clamp(cliff*5,-.75,1.53+relief*.97+ridge)
    const radius=Math.min(.46*spacing,.31+.53*width)
    const arch=1.12*(1-(span/radius)**2)
    h[k]=cap?Math.max(top,clamp(-u-2,-.28,.34)):top
    if(Math.abs(offset)<=count/2&&arch>.04&&top>.06&&(cap||d<1.6+width+ridge)){
     let mask=0
     for(let l=9;l<32;l++)if(l/8-1>=arch&&l/8-1<top)mask|=1<<l
     if(mask)vaults.push([k,mask>>>0])
     h[k]=-.22+ridge*.25
    }
   }
  }
  for(let j=0;j<90;j++){
   const x=-7.4+8.1*(.5+.5*sin(j*77.1+phase)),z=(half-.52)*cos(j*32.7+phase)
   const y=height(x,z,h)
   if(y<.19||items.some(o=>hypot(o.x-x,o.z-z)<.59))continue
   items.push({kind:j%7===0?'palm':j%3?'scrub':'duneGrass',x,z,angle:j%6,size:.66+.21*sin(j)})
  }
  return {h,vaults,items}
 }
 // One batch for sea birds, shore crabs and fading footprints.
 const animals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),160)
 animals.frustumCulled=false;animals.count=0;scene.add(animals)
 const pose=new T.Object3D(),tint=new T.Color(),tracks=[]
 const prior=animateLife
 let stamp=-1,previousBoard
 function piece(c,x,y,z,w,h,d,a=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,0,a);pose.updateMatrix()
  animals.setMatrixAt(animals.count,pose.matrix);animals.setColorAt(animals.count++,tint.setHex(c))
 }
 animateLife=function(t,dt){
  prior(t,dt)
  if(previousBoard!==board){tracks.length=0;previousBoard=board}
  animals.count=0
  if(!$('#wildlife').checked||graphics.level<1)return
  const budget=graphics.level===1?2:5
  for(let i=0;i<budget;i++){
   const a=t*.22+i*1.67,x=5.8*cos(a),z=(6.8-sea.margin*step)*sin(a),y=2.9+.3*cos(i+t)
   piece(0xf4f2dc,x,y,z,.06,.048,.155)
   for(const s of [-1,1])piece(0xe4e8e5,x+s*.16,y+.052*sin(6*t+i),z,.204,.023,.078,s*.39*sin(6*t+i))
   const v=(6.9-sea.margin*step)*sin(t*.102+i*3.8)
   let u=7.6
   while(u> -7.5&&height(u,v)<sea.level+.08)u-=.17
   u-=.12+.09*sin(t*2+i)
   const bed=height(u,v)
   if(u< -7.5||bed<sea.level||height(u,v,sea.depth)>.015)continue
   const b=bed+.046
   piece(0xcc5029,u,b,v,.118,.074,.11)
   for(const s of [-1,1]){
    piece(0xff8247,u+.055,b+.049,v+s*.119,.074,.053,.041)
    for(let l=-1;l<=1;l++)piece(0xa84327,u+l*.053,b-.023,v+s*.09,.016,.018,.074)
   }
   if(t-stamp>.29)tracks.push({u,v,t})
  }
  if(t-stamp>.29)stamp=t
  while(tracks.length>48||tracks.length&&t-tracks[0].t>5)tracks.shift()
  for(const p of tracks){
   if(height(p.u,p.v,sea.depth)>.005){p.wet=true;continue}
   if(!p.wet)piece(0xa77b54,p.u,height(p.u,p.v)+.004,p.v,.048*(1-(t-p.t)/5),.008,.022)
  }
  animals.instanceColor.needsUpdate=animals.instanceMatrix.needsUpdate=true
 }
 return {design,animals}
})()
