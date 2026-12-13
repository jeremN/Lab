'use strict'
const plaster=0xffe6b5,timber=0x774537,stone=0xcbb99e,trim=0xf9dfac
const roofs=[0xb95236,0x4d637d,0xc18a39,0x468478]
const block=(...args)=>part('block',...args)
function wallBase(o){
 return max(height(o.x,o.z),.09)
}
function building(o,id,[plaster,timber,stone,trim]){
 const age=o.age??.12,gradient=o.slope??1.08
 const {x,z,w,h,a}=o,d=o.d||w,y=o.floor,roof=roofs[o.roof],snow=state.season===3
 origin(x,y,z,a);owner=id
 if(o.kind==='Tour'){
  const r=w/2,n=o.sides||8,shaft=o.sides?'shaft'+n:'post',apothem=o.sides?r*cos(PI/n):r
  part(shaft,stone,0,h/2-.65,0,r,h+1.3,r)
  for(const yy of [.18,h-.34,h-.1])part(shaft,trim,0,yy,0,r+.075,.16,r+.075)
  for(let i=0;i<(o.sides?0:32);i++){
   const k=(Math.floor(rand()*16)+.5)*tau/16
   box(i%2?0xb7a58d:0xdbcdb3,sin(k)*r,rand()*(h-1.6)+.14,cos(k)*r,.23,.13,.035,0,k)
  }
  for(let i=0;i<n;i++){
   const k=i*tau/n,r=apothem
   if(!o.blind){
    const c=cos(k),s=sin(k)
    block(trim,s*r,h-.98,c*r,.41,.83,.112,0,k)
    box('lit',s*(r+.062),h-.98,c*(r+.062),.245,.61,.038,0,k)
    block(trim,s*r,h-1.38,c*r,.49,.09,.26,0,k)
    box(timber,s*(r+.09),h-.94,c*(r+.09),.26,.043,.027,0,k)
   }
   box(timber,sin(k)*r,h-.36,cos(k)*r,.16,.51,.28,0,k)
  }
  // Layer the eaves in progressively smaller rings.
  if(o.sides)part('spire'+n,snow?0xfffaf4:roof,0,h+w*.61,0,r+.39,w*1.22,r+.39)
  else for(let i=0;i<10;i++){
   const s=(r+.35)*(1-i*.1)
   const height=w*.122
   const shade=color.set(roof).multiplyScalar(.82+.21*sin(i*23)).getHex()
   part('slate'+i,snow?0xfffaf4:shade,0,h+height*i+height/2,0,s,height+.015,s)
   part('post',snow?0xf9f7ef:shade,0,h+w*.122*i,0,s+.023,.064,s+.023)
  }
  const top=h+w*1.24
  part('post',timber,0,top+.22,0,.033,.85,.033)
  ball(0xebaf47,0,top+.65,0,.097,.097,.097)
  box(0xe55034,.39,top+.4,0,.78,.34,.05,-.09)
  return
 }
 details(o)
 const foundation=o.lift?.05:1.34
 box(plaster,0,(h-foundation)/2,0,w,h+foundation,d)
 block(stone,0,(.315-foundation)/2,0,w+.12,.315+foundation,d+.12)
 for(let row=0;row<2;row++){
  const n=Math.ceil(w/.46),step=w/n
  for(let i=0;i<n;i++)for(const side of [-1,1]){
   const u=-w*.5+(i+.5)*step+row*.07
   block(i%3?0xc6ad91:0xdec9ae,u,.09+row*.15,side*(d/2+.065),step-.009,.144,.084)
  }
 }
 for(const sign of [-1,1]){
  for(const side of [-1,1])box(timber,sign*w/2,h/2,side*d/2,.145,h+.04,.145)
  box(timber,0,h-.09,sign*d/2,w+.1,.17,.13)
  box(timber,sign*w/2,h-.09,0,.13,.17,d)
  const n=max(1,Math.floor(w/1.26)),entry=entrance(o,sign)
  const doorSlot=entry==null?Math.floor(n/2):clamp(Math.floor((entry/w+.5)*n),0,n-1)
  for(let i=0;i<n;i++){
   const slot=sign+','+i,placement=o.placements?.[slot]
   const xx=clamp(placement?placement.u*w:w*((i+.5)/n-.5),-w/2+.45,w/2-.45),front=sign*(d/2+.065)
   if(i)box(timber,w*(i/n-.5),h/2,sign*d/2,.095,h,.1)
   const detail=o.openings?.[sign+','+i]
   const door=detail?detail==='Porte':(entry!=null||sign===1)&&i===doorSlot&&!o.closed
   if(door){
    box(timber,xx,.68,front,.77,1.55,.14)
    for(let j=-2;j<=2;j++)box(j%2?0x476865:0x50736e,xx+j*.117,.65,front+sign*.075,.11,1.32,.08)
    for(const t of [.4,1.05])box(0x58372d,xx-.19,t,front+sign*.13,.24,.055,.04)
    ball(0xffc64a,xx+.17,.67,front+sign*.145,.056,.055,.05)
    box(stone,xx,.08,front+sign*.18,1,.21,.45)
   }else if(detail?detail==='Fenêtre':!o.blind){
    const yy=clamp(placement?placement.v*h:1.17,.54,h-.55)
    box(timber,xx,yy,front,.69,.94,.13)
    box('lit',xx,yy,front+sign*.076,.48,.68,.054)
    box(timber,xx,yy,front+sign*.113,.046,.74,.05)
    box(timber,xx,yy+.07,front+sign*.113,.54,.054,.04)
    block(trim,xx,yy-.48,front,.83,.09,.38)
    if(!o.noIvy&&sign===1){
     block(0xa8593e,xx,yy-.44,front+.18,.72,.155,.19)
     for(let j=0;j<10;j++){
      const u=xx-.3+j*.067
      ball(0x588047,u,yy-.34+sin(j)*.04,front+.24,.086,.093,.092)
      if(j%2)ball(j%3?0xff9689:0xffe6b2,u,yy-.26+sin(j)*.04,front+.25,.061,.064,.061)
     }
    }
    for(const s of [-1,1])box(0x558272,xx+s*.45,yy,front,.21,.8,.125)
   }
  }
  const rise=d*gradient/2
  for(let i=0;i<12;i++){
   const b=d*(1-i/12)
   box(plaster,sign*w/2,h+rise*(i+.48)/12,0,.04,rise/11,b)
  }
  box(timber,sign*(w/2+.03),h+rise*.5,0,.12,rise,.11)
  if(!o.blind){
   block(timber,sign*(w/2+.035),h*.55,0,.117,.88,.57)
   box('lit',sign*(w/2+.074),h*.55,0,.12,.71,.42)
   box(trim,sign*(w/2+.14),h*.55,0,.044,.76,.044)
   box(trim,sign*(w/2+.14),h*.55+.08,0,.044,.044,.46)
   block(trim,sign*(w/2+.11),h*.55-.45,0,.34,.11,.73)
  }
  const run=d/2+.32,slope=Math.atan(gradient),length=run/cos(slope)
  const count=Math.ceil(length/.32)
  for(let i=0;i<count;i++){
   const t=(i+.5)/count
   const y=h+rise-run*t*gradient+.085
   box(snow?0xfff8ef:roof,0,y-.045,sign*run*t,w+.58,.12,length/count+.083,0,0,sign*slope)
   const cols=Math.ceil((w+.58)/.27),step=(w+.58)/cols
   for(let j=0;j<cols;j++){
    const u=(j+.5-cols/2)*step
    const light=1+(rand()-.5)*(.17+.71*age)
    const tile=color.set(snow?0xfaf7ec:roof).multiplyScalar(light)
    if(!snow&&sin(u*3+i*.63)+cos(i*1.49-u)>2.17-age*1.54)tile.lerp(new T.Color(0x687638),age*.85)
    const wobble=rand()
    if(!low||j%2===0)part(low?'box':'block',tile.getHex(),u+(low&&j+1<cols?step*.5:0),y+wobble*(.012+age*.056),sign*run*t,step*(low&&j+1<cols?2:1)+.003,.108,length/count+.052,0,0,sign*(slope-.16)+age*(wobble-.5)*.11)
   }
  }
  box(timber,0,h-.32*gradient,sign*run,w+.63,.15,.17)
  for(const s of [-1,1])box(trim,s*(w/2+.28),h+rise-run*gradient/2,sign*run/2,.14,.18,length+.11,0,0,sign*slope)
 }
 const ridges=Math.ceil(w/.36),step=(w+.74)/ridges
 for(let j=0;j<ridges;j++)block(snow?0xfffaf3:roof,(j+.5-ridges/2)*step,h+d*gradient/2+.155,0,step-.005,.205,.28)
 if(w>3&&d>2){
  // A projecting timber dormer with its own little roof.
  const u=w*.14,v=d*.36,yy=h+d*gradient*.27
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
  const u=w*(o.leftChimney?-.29:.23),v=-d*.19,top=h+d*gradient/2+.58
  box(0xb87557,u,top-1.08,v,.47,2.14,.47)
  for(let i=0;i<5;i++)block(i%2?0xb07755:0xd08b64,u,top-.17-i*.157,v,.495,.149,.495)
  block(trim,u,top,v,.58,.21,.58)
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
   }else if(o.kind==='Pavés'){
    box(0xa19781,0,-.115,0,step+.1,.28,o.w)
    for(let j=0;j<4;j++)block([0xc3b29a,0xe0c9aa,0xd4b89c][(i+j)%3],0,.04,(j-1.5)*o.w/4,step*.97,.072,o.w*.24)
   }else{
    box(0xe5bd82,0,-.14,0,step+.13,.36,o.w*(.97+.08*rand()))
    if(i%2===0)ball(0xf1d398,0,.046,(rand()-.5)*o.w,.12,.025,.085)
   }
  }
  for(const t of [0,len]){
   const u=x+c*t,v=z+s*t,h=height(u,v)
   if(h>.27&&o.kind!=='Pont'){
    origin(u,h,v);owner=id
    part('post',o.kind==='Pavés'?0xb3a38b:0xe5bd82,0,-.074,0,o.w/2,.22,o.w/2)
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
   box(0xb49b82,0,(bottom+top)/2,0,len/n+.034,top-bottom,.36)
   const rows=Math.ceil((top-max(bottom,-.25))/.235)
   const step=(top-max(bottom,-.25))/rows
   for(let j=0;j<rows;j++){
    const tint=color.set(stone).multiplyScalar(.88+rand()*.23).getHex()
    block(tint,0,top-(j+.5)*step,0,len/n+.013,step-.006,.406+rand()*.028)
   }
   block(trim,0,top,0,len/n+.05,.14,.5)
   if(i%3===0)block(stone,0,top+.18,0,.34,.34,.44)
   if(bottom>0)block(0xf7dfb4,0,bottom,0,len/n+.03,.21,.56)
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
 deferred=false
 for(const g of Object.values(groups))g.mesh.count=0
 smoke.length=0;targets.length=0
 border()
 millParts.length=0
 const roads=roadsNow=state.items.filter(o=>['Chemin','Pont','Pavés','Escalier'].includes(o.kind))
 state.items.forEach((o,i)=>{
  seed=1+Math.floor(abs((o.x??0)*35643+(o.z??0)*79873))%2000000
  if(extras.includes(o.kind))prop(o,i)
  else if(greens.includes(o.kind))garden(o,i)
  else if(o.kind==='Escalier')stair(o,i)
  else if(o.kind==='Clôture')fence(o,i)
  else if(o.kind==='Rocher'){
   origin(o.x,height(o.x,o.z),o.z);owner=i
   ball(0x928986,0,0,0,o.w*.75,o.w*.72,o.w*.56,rand())
   ball(0xaba197,.62*o.w,0,.18*o.w,o.w*.47,o.w*.34,o.w*.35)
  }
  else if(o.kind==='Mur')rampart(o,i,roads)
  else if(o.points)path(o,i)
  else if(o.kind==='Maison'||o.kind==='Tour')manor(o,i)
  else if(o.kind==='Mouton')return
  else{
   const before=Object.values(groups).map(g=>[g,g.mesh.count])
   if(o.kind==='Fleurs')flowers(o.x,o.z,o.w,o.petal,o.density)
   else tree(o.x,o.z,o.w,o.kind==='Sapin')
   for(const [g,k] of before)g.ids.fill(i,k,g.mesh.count)
  }
 })
 windowsAtDusk();contacts()
 for(const g of Object.values(groups)){
  g.mesh.instanceMatrix.needsUpdate=g.mesh.instanceColor.needsUpdate=true
  g.mesh.boundingSphere=null
  if(g!==groups.tuft&&g!==groups.leaves&&g!==groups.crown)targets.push(g.mesh)
 }
 renderer.shadowMap.needsUpdate=true;dirty=true
}
