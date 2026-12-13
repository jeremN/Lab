'use strict'
const plaster=0xffe6b5,timber=0x774537,stone=0xcbb99e,trim=0xf9dfac
const roofs=[0xbd4e34,0x405978,0xc18a39,0x468478]
function wallBase(o){
 return max(height(o.x,o.z),.09)
}
function building(o,id){
 const {x,z,w,h,a}=o,d=o.d||w,y=wallBase(o),roof=roofs[o.roof],snow=state.season===3
 origin(x,y,z,a);owner=id
 if(o.kind==='Tour'){
  const r=w/2
  part('post',stone,0,h/2-.65,0,r,h+1.3,r)
  for(const yy of [.18,h-.34,h-.1])part('post',trim,0,yy,0,r+.075,.16,r+.075)
  for(let i=0;i<32;i++){
   const k=(Math.floor(rand()*16)+.5)*tau/16
   box(i%2?0xb7a58d:0xdbcdb3,sin(k)*r,rand()*(h-1.6)+.14,cos(k)*r,.23,.13,.035,0,k)
  }
  for(let i=0;i<8;i++){
   const k=i*PI/4
   if(!o.blind)box('lit',sin(k)*r,h-.98,cos(k)*r,.22,.59,.056,0,k)
   box(timber,sin(k)*r,h-.36,cos(k)*r,.16,.51,.28,0,k)
  }
  for(let i=0;i<4;i++){
   const s=(r+.28)*(1-i*.25)
   part('cone',snow&&i>0?0xffffff:roof,0,h+w*(.59+.14*i),0,s,w*(1.22-.28*i),s)
  }
  const top=h+w*1.24
  part('post',timber,0,top+.22,0,.033,.85,.033)
  ball(0xebaf47,0,top+.65,0,.097,.097,.097)
  box(0xe55034,.39,top+.4,0,.78,.34,.05,-.09)
  return
 }
 box(plaster,0,h/2-.67,0,w,h+1.34,d)
 box(stone,0,-.57,0,w+.12,1.77,d+.12)
 for(const sign of [-1,1]){
  for(const side of [-1,1])box(timber,sign*w/2,h/2,side*d/2,.145,h+.04,.145)
  box(timber,0,h-.09,sign*d/2,w+.1,.17,.13)
  box(timber,sign*w/2,h-.09,0,.13,.17,d)
  const n=max(1,Math.floor(w/1.26))
  for(let i=0;i<n;i++){
   const xx=w*((i+.5)/n-.5),front=sign*(d/2+.065)
   if(i)box(timber,xx-w/(2*n),h/2,sign*d/2,.095,h,.1)
   const detail=o.openings?.[sign+','+i]
   const door=detail?detail==='Porte':sign===1&&i===Math.floor(n/2)&&!o.closed
   if(door){
    box(timber,xx,.68,front,.77,1.55,.14)
    box(0x43665e,xx,.65,front+sign*.075,.59,1.32,.08)
    ball(0xffc64a,xx+.17,.67,front+sign*.145,.056,.055,.05)
    box(stone,xx,.08,front+sign*.18,1,.21,.45)
   }else if(detail?detail==='Fenêtre':!o.blind){
    const yy=min(h-.68,1.17)
    box(timber,xx,yy,front,.69,.94,.13)
    box('lit',xx,yy,front+sign*.076,.48,.68,.054)
    box(timber,xx,yy,front+sign*.113,.046,.74,.05)
    box(timber,xx,yy+.07,front+sign*.113,.54,.054,.04)
    box(trim,xx,yy-.48,front,.83,.09,.38)
    for(const s of [-1,1])box(0x558272,xx+s*.45,yy,front,.21,.8,.125)
   }
  }
  const rise=d*.54
  for(let i=0;i<12;i++){
   const b=d*(1-i/12)
   box(plaster,sign*w/2,h+rise*(i+.48)/12,0,.04,rise/11,b)
  }
  box(timber,sign*(w/2+.03),h+rise*.5,0,.12,rise,.11)
  if(!o.blind)box('lit',sign*(w/2+.04),h*.55,0,.12,.76,.45)
  const run=d/2+.32,slope=Math.atan(1.08),length=run/cos(slope)
  const count=Math.ceil(length/.32)
  for(let i=0;i<count;i++){
   const t=(i+.5)/count
   box(snow?0xfff8ef:roof,0,h+rise-run*t*1.08+.085,sign*run*t,w+.58,.14,length/count+.083,0,0,sign*(slope-.13))
  }
  box(timber,0,h-.33,sign*run,w+.63,.15,.17)
  for(const s of [-1,1])box(trim,s*(w/2+.28),h+rise-run*.54,sign*run/2,.14,.18,length+.11,0,0,sign*slope)
 }
 box(roof,0,h+d*.54+.13,0,w+.74,.19,.23)
 if(w>3&&d>2){
  // A projecting timber dormer with its own little roof.
  const u=w*.14,v=d*.36,yy=h+d*.29
  box(plaster,u,yy-.24,v,.85,.96,.74)
  box(timber,u,yy-.21,v+.38,.58,.65,.08)
  box('lit',u,yy-.21,v+.425,.44,.49,.032)
  box(trim,u,yy-.21,v+.45,.047,.51,.04)
  for(const s of [-1,1]){
   box(snow?0xffffff:roof,u+s*.29,yy+.24,v-.08,.84,.12,1.25,-s*.65)
   box(trim,u+s*.29,yy+.24,v+.54,.84,.13,.09,-s*.65)
  }
 }
 if(!o.noChimney){
  const u=w*(o.leftChimney?-.29:.23),v=-d*.19,top=h+d*.54+.58
  box(0xb87557,u,top-1.08,v,.47,2.14,.47)
  box(trim,u,top,v,.58,.21,.58)
  box(timber,u,top+.115,v,.36,.04,.36)
  smoke.push(new T.Vector3(u,top+.17,v).applyMatrix4(base))
 }
 if(!o.noIvy)for(let i=0;i<42;i++){
  const t=rand()
  ball(i%3?0x618439:0x91aa43,-w/2+rand()*.36+t*t*w*.25,(h-.55)*t,d/2+.12,.14,.17,.13)
 }
}
function eachEdge(o,fn){
 for(let i=1;i<o.points.length;i++){
  const [x,z]=o.points[i-1],[u,v]=o.points[i],len=hypot(u-x,v-z)
  if(len>.01)fn(x,z,(u-x)/len,(v-z)/len,len)
 }
}
function path(o,id){
 eachEdge(o,(x,z,c,s,len)=>{
  const n=Math.ceil(len/.21),step=len/n
  for(let i=0;i<n;i++){
   const t=(i+.5)*step,u=x+c*t,v=z+s*t,y=height(u,v),bridge=y<.27||o.kind==='Pont'
   origin(u,bridge?max(.28,y+.1):y,v,-Math.atan2(s,c));owner=id
   if(bridge){
    box(i%2?0xa4623a:0xbf8656,0,.025,0,step+.008,.12,o.w+.13)
    for(const sign of [-1,1]){
     box(timber,0,.51,sign*o.w*.5,step+.02,.08,.08)
     if(i%5===0)box(timber,0,-.55,sign*o.w*.5,.12,2.32,.12)
    }
   }else{
    box(0xe5bd82,0,-.14,0,step+.13,.36,o.w)
    if(i%2===0)ball(0xf1d398,0,.046,(rand()-.5)*o.w,.12,.025,.085)
   }
  }
  for(const t of [0,len]){
   const u=x+c*t,v=z+s*t,h=height(u,v)
   if(h>.27&&o.kind!=='Pont'){
    origin(u,h,v);owner=id
    part('post',0xe5bd82,0,-.074,0,o.w/2,.22,o.w/2)
   }
  }
 })
}
// Locate crossings in world space so the opening also spans adjoining wall sections.
function rampart(o,id,roads){
 const gates=[]
 eachEdge(o,(x,z,c,s,len)=>{
  for(const road of roads)eachEdge(road,(u,v,a,b,l)=>{
   const det=c*b-s*a
   if(abs(det)<.05)return
   const t=((u-x)*b-(v-z)*a)/det,j=((u-x)*s-(v-z)*c)/det
   if(t>=0&&t<=len&&j>=0&&j<=l)gates.push([x+c*t,z+s*t,road.w*.55+.21])
  })
 })
 eachEdge(o,(x,z,c,s,len)=>{
  const n=Math.ceil(len/.28)
  for(let i=0;i<n;i++){
   const t=(i+.5)*len/n,u=x+c*t,v=z+s*t,y=max(height(u,v),0)
   origin(u,y,v,-Math.atan2(s,c));owner=id
   let bottom=-1.05,top=o.h
   for(const [gx,gz,r] of gates){
    const d=hypot(u-gx,v-gz)
    if(d<r+1)top=max(top,2.22-min(1,max(0,d-r))*.85)
    if(d<r)bottom=max(bottom,1.13+.73*Math.sqrt(1-(d/r)**2))
   }
   box(i%3?stone:0xc2aa92,0,(bottom+top)/2,0,len/n+.034,top-bottom,.41)
   box(trim,0,top,0,len/n+.05,.14,.5)
   if(i%3===0)box(stone,0,top+.18,0,.34,.34,.44)
   if(bottom>0)box(0xf7dfb4,0,bottom,0,len/n+.03,.17,.51)
   else if(i%2)box(0xaf967d,0,rand()*o.h*.8,0,.22,.12,.44)
  }
 })
}
function fence(o,id){
 eachEdge(o,(x,z,c,s,len)=>{
  const n=Math.ceil(len/1.26)
  for(let i=0;i<n;i++){
   const l=len/n,u=x+c*l*i,v=z+s*l*i,h=height(u,v),dy=height(u+c*l,v+s*l)-h
   origin(u,h,v,-Math.atan2(s,c));owner=id
   for(const t of [0,1])box(timber,t*l,t*dy+.41*o.h,0,.115,.96*o.h,.115)
   for(const y of [.23,.61])box(0xba7a44,l/2,y*o.h+dy/2,.055,hypot(l,dy),.1,.09,Math.atan2(dy,l))
  }
 })
}
function rebuild(){
 for(const g of Object.values(groups))g.mesh.count=0
 smoke.length=0;targets.length=0
 border()
 const roads=state.items.filter(o=>['Chemin','Pont'].includes(o.kind))
 state.items.forEach((o,i)=>{
  seed=1+Math.floor(abs((o.x??0)*35643+(o.z??0)*79873))%2000000
  if(o.kind==='Clôture')fence(o,i)
  else if(o.kind==='Rocher'){
   origin(o.x,height(o.x,o.z),o.z);owner=i
   ball(0x928986,0,0,0,o.w*.75,o.w*.72,o.w*.56,rand())
   ball(0xaba197,.62*o.w,0,.18*o.w,o.w*.47,o.w*.34,o.w*.35)
  }
  else if(o.kind==='Mur')rampart(o,i,roads)
  else if(o.points)path(o,i)
  else if(o.kind==='Maison'||o.kind==='Tour')building(o,i)
  else if(o.kind==='Mouton')return
  else{
   const before=Object.values(groups).map(g=>[g,g.mesh.count])
   if(o.kind==='Fleurs')flowers(o.x,o.z,o.w)
   else tree(o.x,o.z,o.w,o.kind==='Sapin')
   for(const [g,k] of before)g.ids.fill(i,k,g.mesh.count)
  }
 })
 for(const g of Object.values(groups)){
  g.mesh.instanceMatrix.needsUpdate=g.mesh.instanceColor.needsUpdate=true
  g.mesh.boundingSphere=null
  targets.push(g.mesh)
 }
 renderer.shadowMap.needsUpdate=true;dirty=true
}
