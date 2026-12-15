'use strict'
// Bend one continuous house around a circular arc. Limit the curvature
// inside tight turns so both eaves keep a positive length.
let bent=null
function drawVolume(o,id){
 bent=o.k?o:null
 try{building(o,id,o.styleColors)}finally{bent=null}
}
function curvedPart(type,tint,x,y,z,w,h,d,az,ay,ax){
 const o=bent
 // Most parts are already short tiles or strips. Subdivide long beams,
 // foundations and floor slabs before rotating them onto the tangent.
 const count=type==='box'||type==='block'?(!az&&!ay?Math.ceil(w/.36):1):1
 const back=base.elements[0]*o.c+base.elements[8]*o.s<0?-1:1
 bent=null
 for(let j=0;j<count;j++){
  const u=(x+w*((j+.5)/count-.5))*back,v=z*back
  const [a,b]=arcAt(o,u,v)
  const stretch=max(.22,1-v*o.k),side=abs(sin(ay))>.7
  const width=side?w:w*stretch,depth=side?d*stretch:d
  const join=count>1?.026:0
  part(type,tint,a*back,y,b*back,width/count+join,h,depth,az,ay-o.k*u,ax)
 }
 bent=o
}
function facadePoint(o,p){
 const q=volumes.find(q=>q.id===state.items.indexOf(o)&&!q.wing)
 if(!q||!q.k)return p.clone().sub(new T.Vector3(o.x,wallBase(o)+(o.lift||0)+(o.onTop||0),o.z)).applyAxisAngle(new T.Vector3(0,1,0),-o.a)
 const [x,z]=relativeTo(q,p.x,p.z)
 return new T.Vector3(x,p.y-q.floor,z)
}

// Additions are derived from the parent, so copy, undo and rotation have
// one owner. Try the other flank when the preferred site is occupied.
function annexes(){
 const main=volumes.slice()
 for(const q of main){
  if(q.wing||q.kind!=='Maison'||!q.extra)continue
  const tower=q.extra==='Tour intégrée',roof=q.roof
  const w=tower?clamp(q.d*.76,1.65,2.7):clamp(q.w*.58,1.9,3.8)
  const d=tower?w:clamp(q.d*.73,1.65,3.1)
  for(const s of [1,-1]){
   const u=s*(q.w*.5+(tower?-.12:w*.5-.34)),v=tower?q.d*.36:q.d*.19
   const [x,z]=worldAt(q,u,v)
   if(volumes.some(r=>r!==q&&footprintAt(r,x,z,min(w,d)*.43)))continue
   const h=tower?q.h+1.32:max(1.63,q.h*.74)
   collect({kind:tower?'Tour':'Maison',wing:true,derived:true,x,z,w,d,h,roof,style:q.style,
    a:q.a-(q.k||0)*u,floor:q.floor,age:q.age,sides:tower?8:0,noChimney:true,frame:!tower,
    slope:.82,form:'Deux pans',closed:true},q.id,q.styleColors)
   break
  }
 }
}

// Find two facing façades by walking from the selected points towards the
// opposite building. A free end is carried by a timber trestle.
function bridgeEnd(p,other){
 const [x,z]=p,dx=other[0]-x,dz=other[1]-z,len=hypot(dx,dz)
 const fallback={x,z,y:max(.1,height(x,z))+1.68}
 if(len<.1)return fallback
 let best,score=Infinity
 for(const q of volumes){
  if(!footprintAt(q,x,z,1.05))continue
  const gap=hypot(q.x-x,q.z-z)
  if(gap>=score)continue
  const distance=hypot(q.x-other[0],q.z-other[1])
  if(distance<.1){best={...fallback,q,blocked:true};score=gap;continue}
  const u=(other[0]-q.x)/distance,v=(other[1]-q.z)/distance
  let l=0,r=hypot(q.w,q.d||q.w)+1
  for(let j=0;j<12;j++){
   const t=(l+r)/2
   if(footprintAt(q,q.x+t*u,q.z+t*v))l=t
   else r=t
  }
  score=gap
  let px=q.x+l*u,pz=q.z+l*v,angle=Math.atan2(u,v)
  if(q.kind==='Maison'){
   let [a,b]=relativeTo(q,px,pz)
   if(abs(a/q.w)>abs(b/q.d)){
    b=clamp(b,-q.d*.29,q.d*.29)
    angle=q.a+Math.sign(a)*PI/2
   }else{
    a=clamp(a,-q.w*.34,q.w*.34)
    angle=q.a+(b<0?PI:0)
   }
   angle-=(q.k||0)*a
   ;[px,pz]=worldAt(q,a,b)
  }
  best={x:px,z:pz,y:q.floor+max(.18,min(q.h*.51,q.h-1.74)),angle,q}
 }
 return best||fallback
}
const spansByItem=new Map()
function bridgeSpan(o){
 const p=o.points[0],q=o.points.at(-1),a=bridgeEnd(p,q),b=bridgeEnd(q,p)
 if(a.blocked||b.blocked||(a.q&&a.q===b.q)||hypot(b.x-a.x,b.z-a.z)<.1)return null
 return [a,b]
}
function prepareBridges(){
 spansByItem.clear()
 for(const o of state.items){
  if(o.kind!=='Passerelle')continue
  const span=bridgeSpan(o)
  if(!span)continue
  const [a,b]=span
  for(const end of [a,b])if(end.q){
   const [u,v]=relativeTo(end.q,end.x,end.z)
   ;(end.q.landings??=[]).push([u,v,o.w])
  }
  spansByItem.set(o,[a,b])
 }
}
function atLanding(o,x,z){
 return o.landings?.some(([u,v,w])=>hypot(u-x,v-z)<.55+w*.5)
}
function footbridge(o,id){
 const span=spansByItem.get(o)
 if(!span)return
 const [a,b]=span
 const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz),dy=b.y-a.y
 if(len<.1)return
 const w=o.w,angle=-Math.atan2(dz,dx),count=Math.ceil(len/.21),tilt=Math.atan2(dy,len)
 origin(a.x,a.y,a.z,angle);owner=id
 if(typeof craft!=='undefined'){
  const arch=t=>dy*t+4*t*(1-t)*(o.camber??min(.28,len*.08))
  const run=len/count
  for(let j=0;j<count;j++){
   const x=(j+.5)*run,a=arch(j/count),b=arch((j+1)/count),y=(a+b)*.5
   const pitch=Math.atan2(b-a,run),size=hypot(run,b-a)+.022
   box(j%2?0xa66940:0xb77b50,x,y,0,size,.12,w+.11,pitch)
   for(const s of [-1,1]){
    for(const h of [-.14,.73])box(timber,x,y+h,s*w*.47,size,.108,.105,pitch)
    if(j%4===0||j===count-1)box(timber,x,y+.33,s*w*.47,.09,.91,.09)
   }
  }
 }else{
 for(let i=0;i<count;i++){
  const t=(i+.5)/count
  box(i%2?0xa66940:0xb77b50,t*len,t*dy,0,hypot(len,dy)/count+.008,.12,w+.11,tilt)
 }
 const bays=Math.ceil(len/.9)
 for(const s of [-1,1]){
  const z=s*w*.47
  for(const y of [-.14,.73])box(timber,len/2,dy/2+y,z,hypot(len,dy)+.23,y<0?.18:.09,.1,tilt)
  for(let j=0;j<=bays;j++){
   const t=j/bays
   box(timber,len*t,dy*t+.33,z,.093,.88,.093)
   if(j===bays)continue
   for(const k of [-1,1]){
    const rise=dy/bays+k*.54
    box(0x935837,len*(j+.5)/bays,dy*(j+.5)/bays+.38,z,hypot(len/bays,rise),.059,.063,Math.atan2(rise,len/bays))
   }
  }
 }
 }
 for(const [end,t] of [[a,0],[b,1]]){
  const u=len*t,y=dy*t
  if(end.q){
   const h=min(1.36,end.q.floor+end.q.h-end.y-.29)
   if(h>.34){
    const previous=base.clone(),width=clamp(w,.64,1.14)
    origin(end.x,end.y,end.z,end.angle);owner=id
    box(timber,0,h/2,.045,width+.18,h,.26)
    box(0x46635c,0,h/2,.20,width,h*.94,.072)
    block(trim,0,h,.065,width+.27,.12,.34)
    for(const s of [-1,1])box(trim,s*(width+.08)/2,h/2,.19,.095,h,.13)
    ball(0xd79c50,width*.31,h*.46,.26,.054,.054,.054)
    block(stone,0,-.045,.14,width+.24,.15,.66)
    base.copy(previous)
   }
  }else for(const s of [-1,1]){
   const h=end.y-height(end.x,end.z)+.28
   box(timber,u,y-h/2,s*w*.42,.16,h,.16)
  }
 }
}

// A small, editable example of the new construction tools.
function willowCourt(){
 fresh(false)
 const put=(kind,x,z,w,a=0,props={})=>state.items.push({kind,x,z,w,a,...props})
 for(let i=0;i<32;i++)brush(.85+.56*sin(i*.36),-10+i*.63,2.1,'Étang')
 put('Maison',-3.68,-1.4,6.52,.04,{arc:1.26,h:3.34,d:2.56,roof:0,age:.56,frame:true,balcony:true,extra:'Tour intégrée',chimney:-.29})
 put('Maison',4.24,-1.45,3.54,.18,{h:3.05,d:2.74,roof:1,style:'Littoral',age:.46,balcony:true,extra:'Aile',frame:true})
 put('Maison',-5.67,1.52,2.6,.33,{d:2.51,h:1.81,roof:0,age:.58,noChimney:true})
 state.items.push(
  {kind:'Passerelle',w:.82,points:[[-.92,-.09],[2.92,-1.84]]},
  {kind:'Chemin',w:.96,points:[[-3.72,-.23],[-3.28,1.95],[-1.88,3.36],[3.82,3.39],[4.07,1.6],[3.62,-.23]]},
  {kind:'Chemin',w:1.02,points:[[-3.28,1.95],[-2.65,5.51],[-5,11]]},
  {kind:'Mur',curved:true,h:1.06,points:[[-7.48,1.2],[-7.75,4.27],[-4.22,5.46],[-.65,5.32]]},
  {kind:'Escalier',wood:true,rise:1.74,w:.87,points:[[7.67,4.2],[6.25,-.11]]})
 for(const [x,z,w] of [[-8.75,.4,.92],[-6,-4,1.3],[-1,-5,1.17],[3,-5,1.28],[7,-3,1.45],[9.2,5.1,.86],[-7,6,.86],[9,.3,1.06]])put('Arbre',x,z,w)
 for(let i=0;i<10;i++)put('Roseaux',.85+.56*sin(i*.72)+.82,-4.2+i*.9,.52)
 for(const [x,z] of [[-4.1,3.33],[-1.13,4.61],[3.32,2.07],[5.3,1.65],[-4,1.25]])put('Fleurs',x,z,.88)
 put('Puits',-1.6,1.7,.67);put('Mouton',5.49,3.1,.94);put('Mouton',5.25,4.06,.79)
 put('Lanterne',-1.07,2.79,.88);put('Lanterne',2.45,2.89,.88)
 state.time=15.3
}
