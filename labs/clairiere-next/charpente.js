'use strict'
const craft=(()=>{
 function stones(o,tint){
  if(low||o.age>.72||!district.geometry)return
  // A shared drainpipe marks the former gable on the exposed facades.
  if(o.seam){
   const x=o.seam*(o.w/2-.06)
   for(const side of [-1,1]){
    const z=side*(o.d/2+.18)
    if(overlap(o,x,z,.6)||atLanding(o,x,z))continue
    const y=height(...worldAt(o,x,z))-o.floor+.1,h=o.h-y
    if(h<.5)continue
    block(0x536960,x,y+h/2,z,.088,h,.088)
    for(const f of [.15,.78])block(0x895f43,x,y+h*f,z,.127,.067,.21)
    block(0x647972,x,y,z+side*.07,.094,.1,.23,0,0,side*.4)
   }
  }
  for(let edge=0;edge<4;edge++){
   const k=edge*PI/2,c=cos(k),s=sin(k),side=edge%2
   const span=side?o.d:o.w,r=(side?o.w:o.d)/2
   const rows=o.faces?.[edge]==='Pierre'?Math.floor(o.h/.194):2
   district.stones(span,rows,(o.x*41123+o.z*2737+edge*349)|0,(x,y,w,h,d,a)=>{
    const u=x*c+(r+.073)*s,v=(r+.073)*c-x*s
    if(overlap(o,u,v,y)||atLanding(o,u,v)||o.arch&&!side&&abs(u-(o.passage||0))<.79)return
    const tone=color.set(tint).multiplyScalar(.92+a*6+.08*sin(x*3+y*11)).getHex()
    block(tone,u,y,v,w,h,d,a,k)
   })
  }
 }
 function join(){
  // Work on collected shells only. Resolve sub-panel gaps along either
  // axis and leave the edited dimensions untouched for the next move.
  for(const o of volumes){
   if(o.kind!=='Maison'||o.k||o.wing||o.onTop)continue
   for(const q of o.near){
    if(q.order>=o.order||q.kind!=='Maison'||q.k||q.onTop||abs(q.floor-o.floor)>.42)continue
    const angle=q.a-o.a,skew=abs(sin(2*angle))
    if(skew>.02)continue
    const [u,v]=relativeTo(o,q.x,q.z),turn=abs(sin(angle))>.5
    const x=abs(u)-(o.w+(turn?q.d:q.w))/2,z=abs(v)-(o.d+(turn?q.w:q.d))/2
    if(!turn&&abs(v)<.19&&abs(x)<.31&&abs(o.d-q.d)<.32&&abs(o.floor+o.h-q.floor-q.h)<.4&&
       (q.form||'Deux pans')==='Deux pans'&&(o.form||'Deux pans')==='Deux pans'){
     // Bring almost aligned gables onto one ridge without changing the saved plan.
     const du=Math.sign(u)*x*.5
     o.x+=o.c*du+o.s*v;o.z+=o.c*v-o.s*du
     o.seam=Math.sign(u)
     o.w+=x;o.d=q.d;o.h=q.floor+q.h-o.floor;o.slope=q.slope
    }else if(x>0&&x<.23&&z<-.5){
     const nudge=Math.sign(u)*x*.5
     o.w+=x;o.x+=o.c*nudge;o.z-=o.s*nudge
    }else if(z>0&&z<.23&&x<-.5){
     const nudge=Math.sign(v)*z*.5
     o.d+=z;o.x+=o.s*nudge;o.z+=o.c*nudge
    }
   }
  }
 }
 function framing(o,wood){
  for(const sign of [-1,1]){
   const z=sign*(o.d/2+.102),y=o.h-.44
   // Clip braces into connected runs instead of hiding a whole bay.
   const n=Math.ceil(o.w/.16),dx=o.w/n
   let start=null
   for(let j=0;j<=n;j++){
    const x=j*dx-o.w/2
    const free=j<n&&!overlap(o,x+dx/2,z,y)&&!atLanding(o,x+dx/2,z)
    if(free&&start===null)start=x
    if(free||start===null)continue
    const width=x-start,count=Math.ceil(width/1.35),span=width/count
    if(width>.26){
     const nBeam=low?1:count*2,run=width/nBeam
     const level=i=>y-.23-.032*sin(PI*i/nBeam)
     for(let k=0;k<nBeam;k++){
      const a=level(k),b=level(k+1)
      box(wood,start+(k+.5)*run,(a+b)/2,z,run+.012,.08,.105,Math.atan2(b-a,run))
     }
     for(let i=0;i<count;i++){
      const u=start+(i+.5)*span,dir=i%2?1:-1
      box(wood,u,y+.024,z,hypot(span,.49),.076,.103,Math.atan(.49/span)*dir)
      if(!low&&span>.74&&o.h>2.3)box(wood,u,y+.024,z,hypot(span,.49),.066,.099,-Math.atan(.49/span)*dir)
      if(i)box(wood,u-span/2,y,z,.086,.51,.102)
      if(!low&&i&&span>.68&&o.h>=2.3){
       const post=u-span/2
       if(o.seam&&!atLanding(o,post,z+sign*.38)&&!overlap(o,post,z+sign*.38,y)){
        // Shared cornice with a recessed row of corbels along party houses.
        const edge=z+sign*.19
        box(wood,post,y-.21,edge,span,.09,.38)
        for(const d of [-1,1]){
         box(wood,post+d*span*.31,y-.35,edge,.077,.088,.46,0,0,sign*.55)
         box(0xcfac75,post+d*span*.31,y-.24,edge+sign*.19,.074,.095,.044)
        }
       }
       // Tie the overhanging floor to the plate with pegged knee braces.
       for(const d of [-1,1]){
        const v=post+d*span*.21
        box(wood,v,y+.315,z+sign*.042,hypot(span*.42,.23),.065,.085,d*Math.atan2(.23,span*.42))
       }
       box(0xc49357,post,y-.21,z+sign*.064,.051,.056,.042)
       if(!o.k&&o.form!=='Terrasse'){
        const edge=sign*(o.d/2+.18),level=roofY(o,post,edge)
        if(level>o.h-.28)box(wood,post,level-.094,edge,.091,.115,.39,0,0,sign*.28)
       }
      }
      // Projecting eaves rest on paired corbels at the posts of tall bays.
      if(!low&&o.h>=2.6&&span>.68&&i){
       const post=u-span/2
       if(!overlap(o,post,z+sign*.17,y)){
        block(wood,post,y+.23,z+sign*.09,.125,.11,.38)
        block(wood,post,y+.07,z+sign*.10,.096,.36,.094,0,0,sign*.67)
        block(0x543b2a,post,y+.23,z+sign*.27,.14,.12,.04)
       }
      }
     }
    }
    start=null
   }
  }
 }
 function tile(o,x,z,w,d,tint,i,j){
  // Split only cells crossing another roof. Test each quadrant against
  // every adjoining volume, including curved wings and tower shoulders.
  const relief=district.geometry?.relief(i,j)??.025
  // Meeting gables share a straight cut. Avoid resampling a coplanar
  // neighbour as a crossing roof, which used to leave pinholes in the tiles.
  if(o.seams){
   let left=x-w/2,right=x+w/2
   if(o.seams.includes(-1))left=max(left,-o.w/2)
   if(o.seams.includes(1))right=min(right,o.w/2)
   if(right-left<.002)return
   w=right-left;x=(left+right)/2
  }
  const tested=(u,v)=>overlap(o,u,v,roofY(o,u,v),true,!!o.seams)
  const hidden=tested(x,z)
  const split=o.near.length&&[[-1,-1],[1,-1],[-1,1],[1,1]].some(([u,v])=>tested(x+u*w*.47,z+v*d*.47)!==hidden)
  if(hidden&&!split)return
  const cuts=split?(ultra?3:2):1,dx=w/cuts,dz=d/cuts
  for(let a=0;a<cuts;a++)for(let b=0;b<cuts;b++){
   const u=x+(a+.5)*dx-w/2,v=z+(b+.5)*dz-d/2
   if(split&&tested(u,v))continue
   // Cap cut rows at the intersection with the adjacent roof.
   if(!low&&tested(u,v+dz*.65)&&!tested(u,v)){
    block(0x73695f,u,roofY(o,u,v)+.097,v+dz*.33,dx+.018,.062,.105)
   }
   const slope=(roofY(o,u,v+dz/2)-roofY(o,u,v-dz/2))/dz
   const bank=(roofY(o,u+dx/2,v)-roofY(o,u-dx/2,v))/dx
   const tilt=-Math.atan(slope),turn=Math.atan(bank*cos(tilt))
   const shade=color.set(tint).multiplyScalar(.84+relief*5+.073*sin(4*u+v)).getHex()
   block(shade,u,roofY(o,u,v)+.044+relief,v,dx/cos(turn)+.018,.143,dz/cos(tilt)+.066,turn,0,tilt*.91)
   if(ultra&&!split&&abs(slope)>.25){
    const lip=v+Math.sign(v)*dz*.4
    block(shade,u,roofY(o,u,lip)+.125+relief,lip,dx/cos(turn),.035,.068,turn,0,tilt)
   }
  }
 }
 return {stones,join,framing,tile}
})()

// Resolve only the rendered shells. Moving a road restores the original door.
craft.adapt=()=>{
 const paths=state.items.filter(p=>p.kind==='Chemin'||p.kind==='Pavés')
 for(const o of volumes){
  if(o.kind!=='Maison'||o.k||o.lift||o.onTop)continue
  const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>height(...worldAt(o,x*o.w*.5,z*o.d*.5)))
  if(max(...rim)-min(...rim)>.85)o.floor=max(.13,min(o.floor,min(...rim)+.36))
  if(o.h<1.88||o.w<2)continue
  for(const path of paths){
   const ends=[null,null]
   eachEdge(path,(x,z,c,s,len)=>{
    const [u,v]=relativeTo(o,x,z),[a,b]=relativeTo(o,x+c*len,z+s*len)
    if(abs(b-v)<.001)return
    for(const k of [0,1]){
     const t=((k-.5)*o.d-v)/(b-v)
     if(t>=0&&t<=1)ends[k]=u+t*(a-u)
    }
   })
   if(ends.some(x=>x==null||abs(x)>o.w/2-.84)||abs(ends[1]-ends[0])>.75)continue
   o.arch=true;o.passage=(ends[0]+ends[1])/2
   break
  }
 }
}
craft.growth=o=>{
 if(low||o.noIvy||o.kind!=='Maison'||state.season===3)return
 const age=o.age??.12
 for(const sign of [-1,1]){
  const z=sign*(o.d/2+.134),x=(o.w/2-.24)*sign
  if(overlap(o,x,z,.4)||atLanding(o,x,z))continue
  // Window boxes and their iron brackets follow the free gable corners.
  if(o.h>1.65&&o.w>1.85&&!o.arch&&!o.wing&&age<.7){
   const u=x-sign*.22,y=1.02,v=z+sign*.09
   if(!overlap(o,u,v,y)&&!atLanding(o,u,v)){
    box(0x814733,u,y,v,.66,.145,.22)
    box(0xb67850,u,y+.066,v,.71,.043,.245)
    for(const k of [-1,1])box(0x494539,u+k*.22,y-.08,v,.052,.18,.23)
    for(let j=-2;j<=2;j++){
     const a=u+j*.124,b=y+.14+.033*sin(o.z+j*19)
     ball(0x688541,a,b,v,.109,.088,.104)
     ball(state.season===2?0xe1a13d:j%2?0xf9eed5:0xcf6378,a,b+.065,v+sign*.045,.047,.049,.05)
    }
   }
  }
  for(let i=0;i<5+age*18;i++){
   const y=.08+i*.115,u=x+sin(i*.79+o.x)*.088
   if(y>o.h-.12)break
   box(0x60602c,u,y,z,.021,.153,.022,-.47*cos(i*.79+o.x))
   const side=i%2?1:-1
   ball(i%3?0x658047:0x9dab48,u+.065*side,y+.04,z+sign*.026,.109,.068,.071,.62*side)
   if(i%5===1)ball(state.season===2?0xefaa46:0xf9d1c1,u+.09*side,y+.1,z+sign*.08,.061,.061,.05)
  }
  for(let j=0;j<4+age*9;j++){
   const u=x-sign*j*.13
   if(o.arch&&abs(u-(o.passage||0))<.8)break
   const y=height(...worldAt(o,u,z))-o.floor
   ball(0x74843f,u,y+.015,z,.14,.064,.148)
   if(j%3===0)ball(0xffdf83,u,y+.134,z+sign*.09,.046,.048,.048)
  }
 }
}

// Work in the gable's vertical plane. Positive rotation about X lifts
// the negative Z end of a member. The eave follows the actual roof profile.
craft.truss=(o,sign,wood,trim)=>{
 const model=o.truss||(o.frame?1:0)
 if(!model||o.k||o.style==='Nordique'||o.style==='Gothique'||o.style==='Flandres')return false
 const x=sign*(o.w/2+.116),r=o.d/2,h=o.h,rise=roofY(o,x,0)-h
 if(r<.71||rise<.61||o.age>.72)return false
 const scale=min(1,r*.84,rise),gauge=.105*scale
 function timber(z,y,v,b,thick=1,face=0){
  const len=hypot(v-z,b-y)
  if(len<.04||overlap(o,x,(z+v)/2,(y+b)/2))return
  box(wood,x+sign*face,(y+b)/2,(z+v)/2,.118*scale,thick*gauge,len+.022,0,0,-Math.atan2(b-y,v-z))
 }
 const foot=h-.05,top=h+rise-.09
 timber(-r,foot,r,foot,1.42)
 const light=rise>1.08&&!o.blind&&r>1
 const sill=h+rise*.21,lintel=sill+min(.48,rise*.36)
 timber(0,light?lintel:foot,0,top,1.15)
 if(light){
  const face=x+sign*.026,y=(sill+lintel)/2
  block(trim,x,y,0,.115,lintel-sill+.13,.53)
  box('lit',face+sign*.05,y,0,.053,lintel-sill,.38)
  box(wood,face+sign*.09,y,0,.04,lintel-sill,.034)
  block(wood,face,sill-.05,0,.26,.092,.65)
  timber(0,foot,0,sill-.05)
 }
 for(const s of [-1,1]){
  const end=r+(o.eave??.32)
  const n=low?2:o.bow?8:4
  for(let i=0;i<n;i++){
   const u=s*end*i/n,v=s*end*(i+1)/n
   timber(u,roofY(o,x,u)-.083,v,roofY(o,x,v)-.083,1.24,.036)
  }
  const inner=light?.29:0,outer=r*.59
  const shoulder=min(roofY(o,x,s*outer)-.1,h+rise*.42)
  if(model!==2)timber(s*inner,foot,s*outer,shoulder,.86)
  if(model===2){
   for(const f of [.43,.72]){
    const z=r*f
    if(z>inner+.08)timber(s*inner,foot+.07,s*z,roofY(o,x,s*z)-.08,.76)
   }
  }else if(model===3){
   timber(s*outer,foot,s*inner,shoulder,.86,.021)
   timber(s*outer,foot,s*outer,shoulder,.88)
  }else timber(s*outer,shoulder,s*r*.84,foot,.88)
  if(light)timber(s*.29,foot,s*.29,roofY(o,x,s*.29)-.08,.88)
  if(!low){
   for(const z of [outer,r*.89]){
    block(wood,x+sign*.043,foot,s*z,.22*scale,.16*scale,.16*scale)
    ball(0xd4a265,x+sign*.16*scale,foot,s*z,.028,.034,.034)
   }
  }
 }
 return true
}
