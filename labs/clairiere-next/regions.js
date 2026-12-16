'use strict'
// Apply regional defaults only to rendering copies. Explicit roof edits win.
{
 Object.assign(styles,{
  'Japon traditionnel':[0xffedcd,0x542f29,0x8e8380,0xeac497],
  Nordique:[0xa73729,0x522f26,0x897d72,0xffeed3],
  Gothique:[0xbab5af,0x423e4c,0x817781,0xe8ddbf],
  Flandres:[0xbb6043,0x523e36,0x956650,0xf7deaf],
  'Hauts plateaux':[0xf3dcad,0x673e2b,0x89766e,0xffd291],
  Riviera:[0xffdfac,0x36726d,0xc0ad8e,0xfff1cc]
 })
 const regional={
  'Japon traditionnel':{slope:.7,eave:.55,bow:-.39,sag:.2},
  Alpes:{slope:1.04,eave:.53},
  Nordique:{slope:1.39,eave:.3},
  Toscane:{slope:.51,eave:.24},
  Gothique:{slope:1.52,eave:.15}
 }
 const collectBase=collect,facade=frontage
 collect=function(o,id,palette){
  if(o.kind==='Maison'){
   if(Object.hasOwn(regional,o.style))o={...regional[o.style],...o}
   if(o.style==='Flandres')o={slope:1.28,eave:.09,...o}
   if(o.style==='Hauts plateaux')o={slope:.67,eave:.67,frame:true,...o}
   if(o.style==='Riviera')o={slope:.53,eave:.22,...o}
  }
  collectBase(o,id,palette)
 }
 frontage=function(o,wood,roof){
  facade(o,wood,roof)
  const {w,d,h,style}=o
  if(style==='Japon traditionnel'){
   const n=Math.ceil(w/.8)
   for(const side of [-1,1]){
    const z=side*(d/2+.116)
    for(let i=0;i<n;i++){
     const x=w*((i+.5)/n-.5)
     if(overlap(o,x,z,h-.48))continue
     box(wood,x,h-.39,z,w/n+.01,.092,.13)
     box(wood,x,h-.17,z,w/n+.01,.075,.16)
     for(const t of [-.35,0,.35])box(wood,x+t*w/n,h-.28,z,.04,.22,.07)
    }
    if(!o.form||o.form==='Deux pans'){
     const x=side*w/2,y=roofY(o,x,0)
     if(!overlap(o,x,0,y,true)){
      block(roof,x,y+.21,0,.48,.16,.28,side*.44)
      ball(0xdca655,x+side*.22,y+.36,0,.08,.105,.08)
     }
    }
   }
  }else if(style==='Nordique'&&(!o.form||o.form==='Deux pans')){
   for(const s of [-1,1]){
    const x=s*(w/2+.105),top=roofY(o,x,0),rise=top-h
    if(overlap(o,x,0,h)||rise<.33)continue
    for(const t of [-1,1]){
     const extension=min(.32,rise*.46)
     box(0xffefd6,x,h+rise*.5+extension*.5,t*(d/4-extension*d/(4*rise)),.14,.129,hypot(d/2,rise)*(1+extension/rise),0,0,t*Math.atan2(rise,d/2))
    }
    box(0xffefd6,x,h,0,.14,.133,d)
    box(0xffefd6,x,h+rise*.5,0,.14,rise,.095)
   }
  }else if(style==='Toscane'&&!o.gallery&&!o.deck&&!o.arch&&h>1.82){
   const z=d/2+.8,y=min(h-.32,2.01),n=Math.ceil(w/1.35)
   for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    if(overlap(o,x,z,1)||overlap(o,x,d/2+.28,1))continue
    block(wood,x,y,z,w/n+.02,.14,.15)
    for(let j=0;j<4;j++)block(roof,x,y+.35-j*.073,z-.69+j*.26,w/n+.02,.115,.34,0,0,.27)
    for(const t of [-1,1]){
     const u=x+t*(w/n-.14)/2
     box(0xefd2a1,u,y/2-.2,z,.135,y+.4,.16)
     block(0xc18a60,u,y-.17,z,.174,.15,.23)
    }
   }
  }else if(style==='Gothique'){
   for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*(w/2-.09),z=t*(d/2+.18)
    if(overlap(o,x,z,1))continue
    block(0x958c89,x,h*.41-.24,z,.31,h*.82+.48,.4)
    block(0xd9c7af,x,h*.82,z,.36,.15,.48)
    part('pine',roof,x,h*.82+.33,z,.21,.56,.21)
   }
   if(!o.form||o.form==='Deux pans')for(const s of [-1,1]){
    const x=s*(w/2+.08),rise=roofY(o,x,0)-h,r=min(.46,rise*.26,d*.18),y=h+rise*.36
    if(r<.16||overlap(o,x,0,y))continue
    part('post',wood,x,y,0,r,.12,r,PI/2)
    for(let i=0;i<8;i++){
     const a=i*PI/4
     ball(i%2?0x608dae:0xb65564,x+s*.065,y+r*.59*cos(a),r*.59*sin(a),.037,.23*r,.23*r)
    }
    ball(0xffcd6e,x+s*.065,y,0,.048,r*.24,r*.24)
   }
  }else if(style==='Flandres'&&(!o.form||o.form==='Deux pans')){
   const n=Math.max(2,Math.ceil(d/.82)),width=d/(2*n+1)
   for(const side of [-1,1])for(let i=-n;i<=n;i++){
    const x=side*(w*.5+.054),z=width*i
    const cap=max(h+.21,roofY(o,x,z)+.33)
    if(overlap(o,x,z,h-.05)||overlap(o,x,z,cap,true))continue
    block(0xb3583f,x,(h+cap)*.5-.06,z,.18,cap-h+.15,width+.005)
    block(0xffdfb5,x,cap,z,.235,.096,width+.046)
    if(i===0&&cap>h+.72)block(wood,x+side*.104,h+.39,z,.037,.39,width*.54)
   }
  }else if(style==='Hauts plateaux'){
   const n=Math.ceil(w/.68),reach=o.eave??.67
   for(const s of [-1,1])for(let j=0;j<=n;j++){
    const x=w*(j/n-.5),z=s*(d+reach)/2
    if(overlap(o,x,z,h-.35))continue
    const drop=h-roofY(o,x,s*(d/2+reach))
    box(wood,x,h-drop/2-.11,z,.116,.16,reach+.11,0,0,s*Math.atan2(drop,reach))
    if(j===0||j===n)box(wood,x,h-drop-.36,z,.116,.12,hypot(reach,.62),0,0,-s*.72)
   }
  }else if(style==='Riviera'&&h>1.91&&!o.arch&&!o.gallery){
   const n=max(1,Math.floor(w/1.53)),span=w/n,z=d/2+.92
   for(let j=0;j<n;j++){
    const x=(j+.5)*span-w/2
    if(overlap(o,x,z,1)||overlap(o,x,d/2+.3,1))continue
    const top=min(h-.16,2.18),r=span*.5
    block(0xf8dbab,x,top,z-.43,span+.025,.16,1.14)
    for(const s of [-1,1]){
     const u=x+s*(r-.07)
     part('post',0xffedcd,u,top*.5-.3,z,.099,top+.6,.099)
     block(wood,u,top-.46,z,.23,.105,.23)
    }
    for(let k=0;k<11;k++){
     const a=PI*(k+.5)/11
     block(0xffedcd,x+r*cos(a),top-.52+.45*sin(a),z,hypot(r*sin(a),.45*cos(a))*PI/11+.03,.17,.22,Math.atan2(-.45*cos(a),r*sin(a)))
    }
   }
  }
 }
}

// The garden tools also work outside the generated valleys.
const regionalGardens={
 'Japon traditionnel':['Cerisier','Tōrō',1],Nordique:['Bouleau','Séchoir',0],
 Toscane:['Cyprès','Jarre',0],Gothique:['If','Pinacle',1]
}
{
 const previous=garden
 for(const [name,[plant,decor]] of Object.entries(regionalGardens)){
  $('#valleyStyle').add(new Option(name,name))
  greens.push(plant,decor);tools.Jardin.push(plant,decor)
 }
 garden=function(o,id){
  const k=o.kind,w=o.w,snow=state.season===3
  if(!Object.values(regionalGardens).some(([p,d])=>k===p||k===d))return previous(o,id)
  origin(o.x,height(o.x,o.z),o.z,o.a);owner=id
  const post=(c,x,y,z,r,h,a=0)=>part('post',c,w*x,w*y,w*z,w*r,w*h,w*r,a)
  const stone=0x9d9585
  if(k==='Cerisier'||k==='Bouleau'){
   const birch=k==='Bouleau',bark=birch?0xf9eed6:0x694037
   post(bark,0,.81,0,.096,2.1)
   if(birch)for(let j=0;j<6;j++)post(0x574743,0,j*.22,0,.099,.063)
   const leaf=(birch?[0xa9ce66,0x71a246,0xe6a43b,0xe6ebe1]:[0xffafbf,0x80a343,0xd5593b,0xeee7e2])[state.season]
   for(let i=0;i<7;i++){
    const a=2.4*i,r=(birch?.31:.67)*(1-i/8),y=1.36+i*(birch?.24:.134)
    part('post',bark,w*r*cos(a)/2,w*(y-.31),w*r*sin(a)/2,.054*w,hypot(r,.72)*w,.054*w,-Math.atan2(r,.72),-a)
    const b=w*(birch?.41:.62)*(1-i*.035)
    ball(leaf,w*r*cos(a),w*y,w*r*sin(a),b,b*(birch?1.63:.76),b,0,a)
    if(!low)ball(snow?0xffffff:birch?0xd4cd69:state.season===0?0xffdbdd:leaf,w*r*cos(a),w*y+b*.42,w*r*sin(a),b*.8,b*.52,b*.76)
   }
  }else if(k==='Cyprès'||k==='If'){
   post(0x604533,0,.39,0,.096,1.1)
   const c=k==='Cyprès'
   for(let i=0;i<3;i++){
    const r=w*(c?.42:.72)*(1-i*.19)
    ball(snow?0xcbdad5:[0x224c3d,0x326143,0x447952][i],0,w*((c?1.28:.89)+i*(c?.72:.46)),0,r,w*(c?1.05:.61),r,0,i)
   }
  }else if(k==='Jarre'){
   ball(0xc97445,0,.39*w,0,.36*w,.48*w,.36*w)
   post(0xdb9065,0,.81,0,.256,.13);post(0x683c31,0,.88,0,.194,.036)
   for(const s of [-1,1])post(0xcc7d4a,s*.32,.63,0,.047,.31,s*.61)
  }else if(k==='Séchoir'){
   for(const s of [-1,1])post(0x815439,s*.79,.61,0,.065,1.66)
   for(let i=0;i<3;i++)box(0x955734,0,w*(.5+.4*i),0,w*1.83,.083*w,.09*w)
   for(let i=0;i<6;i++)ball(0xe4b765,(i-2.5)*.24*w,w*.98,0,.11*w,.38*w,.14*w,0,0,.35)
  }else{
   const lantern=k==='Tōrō'
   post(stone,0,.05,0,.42,.29);post(stone,0,.54,0,lantern?.127:.245,1)
   post(0xc3b6a3,0,.96,0,.33,.13)
   if(lantern){
    box('lit',0,1.21*w,0,.37*w,.41*w,.37*w)
    for(const s of [-1,1])for(const t of [-1,1])post(0x484742,s*.19,1.21,t*.19,.036,.44)
   }
   part('pine',snow?0xf5f2ea:0x505664,0,w*(lantern?1.59:1.55),0,w*(lantern?.56:.35),w*(lantern?.36:1.15),w*(lantern?.56:.35))
   ball(stone,0,w*(lantern?1.81:2.13),0,.095*w,.13*w,.095*w)
  }
 }
}

{
 const previous=groupPanel
 groupPanel=function(el,hint){
  previous(el,hint)
  const houses=[...selection].map(i=>state.items[i]).filter(o=>o?.kind==='Maison')
  if(!houses.length||stamp)return
  const picker=document.createElement('select')
  picker.setAttribute('aria-label','Région du quartier')
  picker.add(new Option('Région du quartier',''))
  for(const name of Object.keys(styles))picker.add(new Option(name,name))
  picker.onchange=()=>{
   if(!picker.value)return
   const before=copy()
   for(const o of houses)o.style=picker.value
   rebuild();record(before);settings()
  }
  el.append(picker)
 }
}
