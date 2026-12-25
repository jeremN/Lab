'use strict'
const plaster=0xffe6b5,timber=0x774537,stone=0xcbb99e,trim=0xf9dfac
const roofs=[0xa54a35,0x465f76,0xc18a39,0x468478]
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
   if(!o.blind&&!atLanding(o,sin(k)*r,cos(k)*r)&&!overlap(o,sin(k)*r,cos(k)*r,h-.98)){
    const c=cos(k),s=sin(k)
    block(trim,s*r,h-.98,c*r,.41,.83,.112,0,k)
    box('lit',s*(r+.062),h-.98,c*(r+.062),.245,.61,.038,0,k)
    block(trim,s*r,h-1.38,c*r,.49,.09,.26,0,k)
    box(timber,s*(r+.09),h-.94,c*(r+.09),.26,.043,.027,0,k)
   }
   box(timber,sin(k)*r,h-.36,cos(k)*r,.16,.51,.28,0,k)
  }
  belfry(o,r,n,stone,timber,trim)
  // Layer the eaves in progressively smaller rings.
  if(o.sides&&low)part('spire'+n,snow?0xfffaf4:roof,0,h,0,r+.39,w*1.22,r+.39)
  else if(o.sides){
   for(let j=0;j<9;j++){
    const scale=(r+.39)*(1-j/9)
    const shade=color.set(roof).multiplyScalar(.84+.19*sin(j*9)).getHex()
    part('spire'+n+'row'+j,snow?0xfffaf4:shade,0,h+w*1.22*(j+.5)/9,0,scale,w*1.22/9+.014,scale)
   }
  }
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
  for(let i=0;i<6;i++){
   const k=i/5
   box(i===1?0xffce73:0xc8533e,.071+i*.13,top+.4-.08*k,.066*sin(k*5),.145,.34-.16*k,.036,-.1,-.38*cos(k*5))
  }
  return
 }
 timber=[timber,0x583a29,0x52685c,0x38465d,0x923f38][o.beams]??timber
 if(o.masonry&&!o.arch&&!o.curve){
  for(const side of [-1,1])for(let row=0;row<2;row++){
   const n=Math.ceil(w/.6)+row
   for(let i=0;i<n;i++)block(i%3?stone:0xb8a991,(i+.5)*w/n-w/2,.095+row*.19,side*d/2,w/n-.018,.18,.09)
   block(stone,side*w/2,.19,0,.085,.38,d)
  }
 }
 details(o)
 frontage(o,timber,roof)
 shell(o,plaster,timber,stone)
 houseTrim(o,timber,stone,trim)
 for(const sign of [-1,1]){
  for(const side of [-1,1])if(!overlap(o,sign*w/2,side*d/2,h*.5))box(timber,sign*w/2,h/2,side*d/2,.145,h+.04,.145)
  const n=max(1,Math.floor(w/1.26)),entry=entrance(o,sign)
  const doorSlot=entry==null?Math.floor(n/2):clamp(Math.floor((entry/w+.5)*n),0,n-1)
  let previous
  for(let i=0;i<n;i++){
   const slot=sign+','+i,placement=o.placements?.[slot]
   let xx=clamp(placement?placement.u*w:w*((i+.5)/n-.5),-w/2+.45,w/2-.45),front=sign*(d/2+.065)
   if(i&&(!o.arch||abs(w*(i/n-.5)-(o.passage||0))>.73))box(timber,w*(i/n-.5),h/2,sign*d/2,.095,h,.1)
   const detail=o.openings?.[sign+','+i]
   const door=detail?detail==='Porte':(entry!=null||sign===1)&&i===doorSlot&&!o.closed
   const centerY=door?.91:clamp(placement?placement.v*(h-1.55*(o.levels||0)):1.17,.54,h-.55)
   xx=bayCenter(o,xx,front,centerY,i,n,door)
   if(xx==null||o.arch&&abs(xx-(o.passage||0))<1.02)continue
   if(door){
    if(typeof venelles!=='undefined')venelles.door(o,xx,front,sign)
    portal(o,xx,front,sign,stone,trim)
    box(timber,xx,.68,front,.74,1.45,.14)
    for(let j=-2;j<=2;j++)box(j%2?0x476865:0x50736e,xx+j*.117,.65,front+sign*.075,.11,1.32,.08)
    for(const t of [.4,1.05])box(0x58372d,xx-.19,t,front+sign*.13,.24,.055,.04)
    ball(0xffc64a,xx+.17,.67,front+sign*.145,.056,.055,.05)
    box(stone,xx,.08,front+sign*.18,1,.21,.45)
   }else if(detail?detail==='Fenêtre':!o.blind){
    let yy=centerY
    if(detail==='Fenêtre'){
     if(previous?.index===i-1&&abs(previous.y-yy)<.45){
      yy=previous.y
      box(timber,(xx+previous.x)/2,yy+.47,front,abs(xx-previous.x)+.91,.115,.23)
     }
     previous={index:i,x:xx,y:yy}
    }
    box(timber,xx,yy,front,.69,.94,.13)
    box(['lit',0x3a484f,0x78adb8,0xce894c][o.glass]??'lit',xx,yy,front+sign*.076,.48,.68,.054)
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
    block(trim,xx,yy+.49,front,.84,.098,.218)
    for(const s of [-1,1]){
     box(o.style==='Alpes'?0x885136:0x507774,xx+s*.455,yy,front,.2,.79,.125)
     if(!low)for(const y of [-.23,.23])box(0x37423c,xx+s*.455,yy+y,front+sign*.075,.194,.037,.026)
    }
   }
  }
  if(!o.blind&&!atLanding(o,sign*w/2,0)&&!overlap(o,sign*w/2,0,h*.55)){
   block(timber,sign*(w/2+.035),h*.55,0,.117,.88,.57)
   box('lit',sign*(w/2+.074),h*.55,0,.12,.71,.42)
   box(trim,sign*(w/2+.14),h*.55,0,.044,.76,.044)
   box(trim,sign*(w/2+.14),h*.55+.08,0,.044,.044,.46)
   block(trim,sign*(w/2+.11),h*.55-.45,0,.34,.11,.73)
  }
 }
 tiles(o,roof,snow)
 flashRoof(o,snow)
 if(w>3&&d>2&&age<.85&&(!o.form||o.form==='Deux pans')&&dormerFits(o)){
  // A projecting timber dormer with its own little roof.
  const u=w*(o.dormer??.14),v=d*.36,yy=h+d*gradient*.27
  box(plaster,u,yy-.24,v,.85,.96,.74)
  box(timber,u,yy-.21,v+.38,.58,.65,.08)
  box('lit',u,yy-.21,v+.425,.44,.49,.032)
  box(trim,u,yy-.21,v+.45,.047,.51,.04)
  for(const s of [-1,1]){
   box(snow?0xffffff:roof,u+s*.29,yy+.24,v-.08,.84,.12,1.25,-s*.65)
   box(trim,u+s*.29,yy+.24,v+.54,.84,.13,.09,-s*.65)
  }
 }
 const site=!o.noChimney&&age<.94&&stackSite(o)
 if(site){
  const {u,v,top}=site
  if(o.style==="Alpes"&&!low){
   for(const s of [-1,1])box(trim,u+s*.22,top+.41,v,.067,.58,.41)
   box(snow?0xf9fcff:roof,u,top+.72,v,.72,.093,.65)
  }
  box(0xb87557,u,top-1.08,v,.47,2.14,.47)
  for(let i=0;i<5;i++)block(i%2?0xb07755:0xd08b64,u,top-.17-i*.157,v,.495,.149,.495)
  block(trim,u,top,v,.58,.21,.58)
  for(const s of [-1,1]){
   part('post',0x965139,u+s*.128,top+.237,v,.109,.31,.109)
   part('post',0xdb8959,u+s*.128,top+.373,v,.131,.086,.131)
   part('post',0x43332e,u+s*.128,top+.423,v,.085,.016,.085)
  }
  const [sx,sz]=arcAt(o,u,v)
  smoke.push(new T.Vector3(sx,top+.43,sz).applyMatrix4(base))
 }
 const ivy=o.ivy??age
 if(!o.noIvy&&ivy>.3)for(const side of [-1,1])for(let i=0;i<38;i++){
  const t=i/38,u=side*(w/2+.088),v=clamp(-d*.36+t*.54*d+sin(11*t)*.17,-d/2,d/2)
  if(!overlap(o,u,v,h*t))ball(i%2?0x658449:0x91ad52,u,h*t*ivy,v,.09,.13,.115)
 }
 wallGarden(o)
}
function eachEdge(o,fn){
 for(let i=1;i<o.points.length;i++){
  const [x,z]=o.points[i-1],[u,v]=o.points[i],len=hypot(u-x,v-z)
  if(len>.01)fn(x,z,(u-x)/len,(v-z)/len,len)
 }
}
// Sample both axes in the local paving frame, including cross-slopes.
function paving(tint,x,z,c,s,w,d,layer=0){
 const y=height(x,z)
 const rise=height(x+c*w/2,z+s*w/2)-height(x-c*w/2,z-s*w/2)
 const bank=height(x-s*d/2,z+c*d/2)-height(x+s*d/2,z-c*d/2)
 const id=owner
 origin(x,y,z,-Math.atan2(s,c));owner=id
 block(tint,0,-.021+.006*layer,0,hypot(w,rise)*.985,.15,hypot(d,bank)*.985,Math.atan2(rise,w),0,-Math.atan2(bank,d))
}
function path(o,id){
 eachEdge(o,(x,z,c,s,len)=>{
  const n=Math.ceil(len/.21),step=len/n
  for(let i=0;i<n;i++){
   const t=(i+.5)*step,u=x+c*t,v=z+s*t,y=height(u,v),brookSpan=(o.kind==="Chemin"||o.kind==="Pavés")&&window.islets?.crossing(u,v),bridge=brookSpan||y<.27||o.kind==='Pont'||o.kind==='Pont couvert'
   origin(u,bridge?max(.28,y+(brookSpan?.21:.1)):y,v,-Math.atan2(s,c));owner=id
   if(o.kind==='Pont couvert'){
    for(const sign of [-1,1]){
     box(roofs[1],0,1.83,sign*o.w*.32,step+.047,.11,o.w*.8,0,0,sign*.59)
     if(i%5===0)box(timber,0,.83,sign*o.w*.5,.11,1.72,.11)
    }
   }
   if(o.kind==='Tunnel'){
    const baseY=o.grade
    origin(u,baseY,v,-Math.atan2(s,c));owner=id
    box(stone,0,-.045,0,step+.05,.13,o.w)
    if(y>baseY+1.15+o.w*.55)box(state.season===3?0xf9f8ef:0x96b557,0,y-baseY-.1,0,step+.04,.22,o.w+.52)
    for(const sign of [-1,1])box(stone,0,.49,sign*o.w*.5,step+.05,1.24,.19)
    for(let k=0;k<8;k++){
     const a=PI*(k+.5)/8
     block(stone,0,1.03+sin(a)*o.w*.52,cos(a)*o.w*.52,step+.04,.2,o.w*.24,0,0,a-PI/2)
    }
    continue
   }
   if(bridge){
    box(i%2?0xa4623a:0xbf8656,0,.025,0,step+.008,.12,o.w+.13)
    for(const sign of [-1,1]){
     box(timber,0,.51,sign*o.w*.5,step+.02,.08,.08)
     if(i%5===0){
      box(timber,0,-.55,sign*o.w*.5,.12,2.32,.12)
      if(y<.08)markCurrent(u-s*sign*o.w*.5,v+c*sign*o.w*.5,-s,c,.78)
     }
    }
   }else if(o.kind==='Pavés'){
    const set=typeof venelles!=='undefined'&&venelles.palette[o.stonework]
    const rows=low?2:o.stonework===1?6:o.stonework===2?3:4,d=o.w/rows
    for(let j=0;j<rows;j++){
     const off=(j+.5-rows*.5)*d
     const shift=o.stonework===1&&j%2?step*.5:0
     const tint=(set||[0xc3b29a,0xe0c9aa,0xd4b89c])[(i+j)%3]
     if(shift&&!i)paving(tint,x+c*shift/2-s*off,z+s*shift/2+c*off,c,s,shift,d,o.stonework)
     const end=i===n-1?shift:0,delta=shift-end/2
     paving(tint,u+c*delta-s*off,v+s*delta+c*off,c,s,step-end,d,o.stonework)
    }
   }else{
    part('track',0xffffff,0,-.14,0,step+.13,.36,o.w)
    if(i%2===0){
     const off=(rand()-.5)*o.w
     part('rock',i%4?0xd4b68e:0xe9d2ad,0,height(u-s*off,v+c*off)-y+.004,off,.105,.024,.062)
    }
   }
  }
  for(const t of [0,len]){
   const u=x+c*t,v=z+s*t,h=height(u,v)
   if(h>.27&&o.kind==='Pavés'){
    origin(u,h,v);owner=id
    const r=o.w/2
    const rise=height(u+r,v)-height(u-r,v),bank=height(u,v+r)-height(u,v-r)
    part('post',o.stonework===1?0xab6142:o.stonework===2?0x576777:0xb3a38b,0,-.081,0,hypot(r,rise/2),.22,hypot(r,bank/2),Math.atan2(rise,o.w),0,-Math.atan2(bank,o.w))
   }
  }
 })
}
// Locate crossings in world space so the opening also spans adjoining wall sections.
function rampart(o,id,roads){
 const gates=[]
 if(o.curved)o={...o,points:roundWall(o.points)}
 let distance=0,nextMerlon=.14
 eachEdge(o,(x,z,c,s,len)=>{
  for(const road of roads)eachEdge(road,(u,v,a,b,l)=>{
   const det=c*b-s*a
   if(abs(det)<.05)return
   const t=((u-x)*b-(v-z)*a)/det,j=((u-x)*s-(v-z)*c)/det
   if(t>=0&&t<=len&&j>=0&&j<=l&&!gates.some(([gx,gz])=>hypot(gx-x-c*t,gz-z-s*t)<.15))
    gates.push([x+c*t,z+s*t,road.w*.55+.21,c,s])
  })
 })
 for(const [x,z,r,c,s] of gates){
  origin(x,max(0,height(x,z)),z,-Math.atan2(s,c));owner=id
  for(let i=0;i<13;i++){
   const a=PI*(i+.5)/13,key=i===6
   const dy=.73*r*cos(a),dx=-r*sin(a)
   block(key?trim:0xdbc7a8,r*cos(a),1.13+.73*r*sin(a),0,hypot(dx,dy)*PI/13+.012,key?.36:.25,.62,Math.atan2(dy,dx))
  }
  for(const sign of [-1,1])for(let i=0;i<5;i++)
   block(i===4?trim:stone,sign*(r+.09),.11+i*.224,0,i===4?.36:.24,.218,.58)
 }
 eachEdge(o,(x,z,c,s,len)=>{
  const n=Math.ceil(len/.28)
  for(let i=0;i<n;i++){
   const t=(i+.5)*len/n,u=x+c*t,v=z+s*t,y=max(height(u,v),0)
   distance+=len/n
   if(volumes.some(q=>q.kind==='Tour'&&footprintAt(q,u,v,-.07)))continue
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
    const tint=color.set(stone).multiplyScalar(.79+rand()*.38).getHex()
    const stagger=i>0&&i<n-1&&j%2?.085:0
    if(!low&&j===rows-1&&bottom<0&&state.season!==3&&sin(12*u+4*v)>.32)
     ball(0x798243,.02,.08,.23,.17,.1,.064)
    block(tint,stagger,top-(j+.5)*step,0,len/n-.006,step-.015,.415+rand()*.051,.026*sin(j*9+i*3))
   }
   if(bottom<0&&state.season!==3&&y>.09&&sin(4*u+v*1.8)>.38){
    const side=cos(2*u-v)>0?1:-1
    for(let k=0;k<3;k++)ball(k%2?0x698b39:0x507e4d,.11*sin(k*7),.12,.34*side+.12*cos(k*8),.16,.19+.11*sin(k+u),.19)
    if(!low&&i%2===0)foxglove(.09,.03,.48*side,.63+.24*cos(u*18),i)
   }
   block(trim,0,top,0,len/n+.02,.14,.5)
   if(distance>=nextMerlon){block(stone,0,top+.18,0,.34,.34,.44);nextMerlon+=clamp(o.h*.48,.6,1.02)}
   if(bottom<0&&i%2)box(0xaf967d,0,rand()*o.h*.8,0,.22,.12,.44)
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
 disturbances.image.data.fill(0)
 resetPlants()
 deferred=false
 for(const g of Object.values(groups))g.mesh.count=0
 smoke.length=0;targets.length=0
 border()
 millParts.length=laundry.length=0
 window.islets?.index();excavate();prepareVolumes();cornerTowers();prepareBridges()
 const roads=roadsNow=state.items.filter(o=>['Chemin','Pont','Pavés','Escalier','Pont couvert','Tunnel'].includes(o.kind))
 if(typeof venelles!=='undefined')venelles.prepare(roads)
 state.items.forEach((o,i)=>{
  seed=1+Math.floor(abs((o.x??0)*35643+(o.z??0)*79873))%2000000
  if(typeof parcel!=='undefined'&&parcel.is(o.kind))parcel.draw(o,i)
  else if(extras.includes(o.kind))prop(o,i)
  else if(greens.includes(o.kind))garden(o,i)
  else if(o.kind==='Passerelle')footbridge(o,i)
  else if(o.kind==='Escalier')stair(o,i)
  else if(o.kind==='Clôture')fence(o,i)
  else if(o.kind==='Rocher'){
   origin(o.x,height(o.x,o.z),o.z);owner=i
   ball(0x928986,0,0,0,o.w*.75,o.w*.72,o.w*.56,rand())
   ball(0xaba197,.62*o.w,0,.18*o.w,o.w*.47,o.w*.34,o.w*.35)
  }
  else if(o.kind==='Mur')rampart(o,i,roads)
  else if(o.kind==='Ruisseau')brook(o,i)
  else if(['Souche','Roseaux','Nénuphar'].includes(o.kind))shorePlant(o,i)
  else if(['Poule','Cheval'].includes(o.kind))return
  else if(o.points){path(o,i);verge(o,i)}
  else if(o.kind==='Maison'||o.kind==='Tour'){drawHouse(o,i,volumes.filter(q=>q.id===i))}
  else if(o.kind==='Mouton')return
  else{
   const before=Object.values(groups).map(g=>[g,g.mesh.count])
   if(o.kind==='Fleurs')flowers(o.x,o.z,o.w,o.petal,o.density)
   else tree(o.x,o.z,o.w,o.kind==='Sapin')
   for(const [g,k] of before)g.ids.fill(i,k,g.mesh.count)
  }
 })
 if(typeof venelles!=='undefined')state.items.forEach((o,id)=>{
  if(o.kind==='Pavés'&&o.border)venelles.border(o,id)
 })
 disturbances.needsUpdate=true
 windowsAtDusk();lights();contacts();habitat()
 for(const g of Object.values(groups)){
  g.mesh.instanceMatrix.needsUpdate=g.mesh.instanceColor.needsUpdate=true
  g.mesh.boundingSphere=null
  if(g!==groups.blossom&&g!==groups.tuft&&g!==groups.leaves&&g!==groups.crown)targets.push(g.mesh)
 }
 renderer.shadowMap.needsUpdate=true;dirty=true
}
