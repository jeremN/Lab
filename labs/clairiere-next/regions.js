'use strict'
// Apply regional defaults only to rendering copies. Explicit roof edits win.
{
 Object.assign(styles,{
  Flandres:[0xbb6043,0x523e36,0x956650,0xf7deaf],
  'Hauts plateaux':[0xf3dcad,0x673e2b,0x89766e,0xffd291],
  Riviera:[0xffdfac,0x36726d,0xc0ad8e,0xfff1cc]
 })
 const collectBase=collect,facade=frontage
 collect=function(o,id,palette){
  if(o.kind==='Maison'){
   if(o.style==='Flandres')o={slope:1.28,eave:.09,...o}
   if(o.style==='Hauts plateaux')o={slope:.67,eave:.67,frame:true,...o}
   if(o.style==='Riviera')o={slope:.53,eave:.22,...o}
  }
  collectBase(o,id,palette)
 }
 frontage=function(o,wood,roof){
  facade(o,wood,roof)
  const {w,d,h,style}=o
  if(style==='Flandres'&&(!o.form||o.form==='Deux pans')){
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
