'use strict'
const forms=['Deux pans','Mansarde','Quatre pans','Terrasse','Cône']
let volumes=[],profile=forms[0],snap=true,finish=null
function collect(o,id,style){
 const part={...o,id,styleColors:style,order:volumes.length,c:cos(o.a),s:sin(o.a)}
 if(o.kind==='Maison'){
  if(o.arc)part.k=Math.sign(o.arc)*min(abs(o.arc)/o.w,.72/(o.d/2+1.15))
  part.h+=1.55*(o.levels||0)
  if(o.onTop)part.floor+=o.onTop
 }
 volumes.push(part)
}
function arcAt(q,u,v){
 if(!q.k)return [u,v]
 const a=q.k*u
 return [sin(a)*(1/q.k-v),v*cos(a)+(1-cos(a))/q.k]
}
function worldAt(q,u,v){
 const [a,b]=arcAt(q,u,v)
 return [q.x+a*q.c+b*q.s,q.z-a*q.s+b*q.c]
}
function relativeTo(q,x,z){
 const dx=x-q.x,dz=z-q.z
 const u=q.c*dx-q.s*dz,v=q.s*dx+q.c*dz
 if(!q.k)return [u,v]
 return [Math.atan2(q.k*u,1-q.k*v)/q.k,(1-hypot(q.k*u,1-q.k*v))/q.k]
}
function footprintAt(q,x,z,pad=0){
 const [u,v]=relativeTo(q,x,z)
 return q.kind==='Tour'?hypot(u,v)<q.w/2+pad:abs(u)<q.w/2+pad&&abs(v)<q.d/2+pad
}
function roofY(o,u,v){
 if(o.form==='Terrasse')return o.h+.08
 const r=o.d*.5,gradient=o.slope??1.08
 let extra=0
 if(typeof craft!=='undefined'){
  const x=clamp(2*u/o.w,-1,1),z=clamp(v/r,-1,1)
  const sag=o.sag??.067,twist=o.twist??.027,lean=o.lean||0
  extra=typeof district!=='undefined'&&district.geometry?.roof_offset?
   district.geometry.roof_offset(x,z,sag,twist,lean):sag*(x*x-1)*(1-.42*z*z)+twist*x*z+lean*x
 }
 let t=abs(v)/r
 if(o.form==='Quatre pans')t=max(t,1-(o.w/2-abs(u))/r)
 if(o.form==='Cône')t=hypot(u/(o.w*.5),v/r)/Math.SQRT2
 const slope=o.form==='Mansarde'?max(.43*t,1.81*t-.81):t
 const taper=o.seams?.includes(Math.sign(u))?clamp((o.w/2-abs(u))/.55,0,1):1
 extra*=taper
 // Taper the deformation as the roof reaches the wall plate.
 const rise=gradient*r*(1-slope+(o.bow||0)*taper*t*(1-t))
 return o.h+rise+extra*max(0,min(1,rise/.58))
}
function overlap(o,u,v,y,roof=false,cut=false){
 if(!o.near.length)return false
 const [x,z]=worldAt(o,u,v)
 for(const q of o.near){
  if(cut&&(o.ridgeMates?.includes(q.order)||q.ridgeMates?.includes(o.order)))continue
  if(q.floor>o.floor+y+.12||!footprintAt(q,x,z,roof?(q.eave??.32)-.07:.008))continue
  const [a,b]=relativeTo(q,x,z)
  const top=q.floor+(q.kind==='Tour'?q.h:roofY(q,a,b))
  if(top>o.floor+y+.015||abs(top-o.floor-y)<=.015&&q.order<o.order)return true
 }
 return false
}
function prepareVolumes(){
 volumes=[]
 state.items.forEach((o,i)=>{if(o.kind==='Tour'||o.kind==='Maison')manor(o,i)})
 annexes()
 for(const o of volumes){
  o.near=volumes.filter(q=>q!==o&&hypot(q.x-o.x,q.z-o.z)<hypot(q.w,q.d||q.w)*.5+hypot(o.w,o.d||o.w)*.5+1.6)
 }
 if(typeof craft!=='undefined'){craft.join();craft.adapt()}
 uniteRidges()
}
function shell(o,plaster,timber,stone){
 const {w,d,h,age=0}=o
 // Clipping narrow wall panels makes openings and joins independent of the order of drawing.
 for(let edge=0;edge<4;edge++){
  const side=edge%2,k=edge*PI/2,c=cos(k),s=sin(k),length=side?d:w,r=(side?w:d)*.5
  const n=Math.ceil(length/.29),step=length/n
  for(let i=0;i<n;i++){
   const t=(i+.5)*step-length/2,u=t*c+r*s,v=-t*s+r*c
   const [x,z]=worldAt(o,u,v)
   const bottom=o.lift||o.onTop?0:min(-.14,height(x,z)-o.floor-.19)
   const top=max(h,roofY(o,u,v))
   let start=bottom
   if(o.near.length)for(const q of o.near){
    if(q.floor>o.floor+.32||!footprintAt(q,x+s*.06*o.c+c*.06*o.s,z+c*.06*o.c-s*.06*o.s))continue
    const [a,b]=relativeTo(q,x,z)
    const cap=q.kind==='Tour'?q.h:roofY(q,a,b)
    start=max(start,q.floor+cap-o.floor)
   }
   const offset=t-(o.passage||0)*c
   if(o.arch&&!side&&abs(offset)<.66)start=max(start,.95+Math.sqrt(.66**2-offset*offset))
   if(start>=top-.01)continue
   const damage=(age-.72)*3.58
   const broken=damage>0&&sin(i*.75+edge*2)>.98-damage*.9
   const cap=broken?top*(1-damage*(.51+.17*sin(i*7))):top
   if(cap<=start)continue
   const face=finishes[o.faces?.[edge]]
   const swell=typeof craft!=='undefined'?(.014+.01*sin(4*t+edge))*(o.bulge??1):0
   box(face||plaster,u+s*swell,(start+cap)/2,v+c*swell,step+.005+swell*.26,cap-start,.115,0,k)
   if(face&&o.faces[edge]==='Pierre'&&!low){
    for(let y=start+.28;y<cap-.08;y+=.32)block(i%2?0xbcb2a0:0xc9beab,u,y,v,step-.008,.302,.145,0,k)
   }
   if(start<.31){
    if(start<0)footing(u,v,k,step,start)
    const high=min(cap,.31)
    block(stone,u,(high+start)/2,v,step+.016,high-start,.212,0,k)
    if(age>.38&&i%3===0)ball(0x718239,u,high,v,.17,age*.17,.18)
   }else if(o.arch&&!side&&abs(offset)<.66)block(0xe4caa2,u,start,v,step+.025,.18,.28,0,k)
   if(!broken&&h>start)box(timber,u,h-.095,v,step+.01,.15,.152,0,k)
  }
 }
 if(typeof district!=='undefined'){craft.stones(o,stone);craft.growth(o)}
 if(!o.arch)box(timber,0,.012,0,w,.065,d)
 if(o.levels)for(let l=0;l<o.levels;l++){
  const y=h-.9-1.55*l
  box(timber,0,y-.69,0,w+.12,.14,d+.12)
  if(!o.blind)for(const sign of [-1,1])for(let x=-w*.5+.7;x<w*.5-.38;x+=1.32){
   if(facadeBlocked(o,x,sign*d/2,y,.31))continue
   block(timber,x,y,sign*(d/2+.065),.56,.86,.14)
   box('lit',x,y,sign*(d/2+.14),.41,.63,.055)
   box(trim,x,y,sign*(d/2+.176),.039,.64,.04)
   if(!low){
    const face=sign*(d/2+.13)
    part('capstone',stone,x,y-.451,face,.72,.126,.31)
    box(timber,x,y+.062,face+sign*.044,.453,.039,.056)
    if(!o.frame&&y+.658<h){
     part('gable',timber,x,y+.51,face,.69,.21,.209)
     part('gable',trim,x,y+.499,face+sign*.105,.49,.136,.041)
    }
   }
  }
 }
}
function tiles(o,tint,snow){
 const age=o.age??.12,ruin=clamp((age-.72)*3.57,0,1),lip=o.eave??.32
 const w=o.w+2*lip,d=o.d+2*lip,n=Math.ceil(w/(low?.49:.27)),m=Math.ceil(d/.42)*2
 const dx=w/n,dz=d/m
 if(typeof craft!=='undefined'&&o.ridgeMates&&!ruin){
  // Continuous sarking beneath the staggered courses of a shared roof.
  for(const q of o.near)if(o.ridgeMates.includes(q.order)){
   const side=Math.sign(relativeTo(o,q.x,q.z)[0]),x=side*o.w/2
   const reach=o.d/2+min(lip,q.eave??.32)
   for(const s of [-1,1]){
    const y=roofY(o,x,0),end=roofY(o,x,s*reach)
    box(snow?0xfef5e7:tint,x,(y+end)/2-.056,s*reach/2,.32,.092,hypot(reach,y-end),0,0,s*Math.atan2(y-end,reach))
   }
  }
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  // Stagger courses and keep the two gable edges flush.
  const shift=j%2?.42:0
  const left=i?i+shift:0,right=i===n-1?n:i+1+shift
  const x=(left+right)*.5*dx-w/2,z=(j+.5)*dz-d/2
  const y=roofY(o,x,z)
  if(typeof district!=='undefined'&&!low&&!ruin){
   craft.tile(o,x,z,(right-left)*dx,dz,snow?0xfffaf3:tint,i,j)
   continue
  }
  if(overlap(o,x,z,y,true))continue
  if(o.near.length&&[[-dx,0],[dx,0],[0,dz],[0,-dz]].some(([u,v])=>overlap(o,x+u,z+v,roofY(o,x+u,z+v),true))){
   box(snow?0xfffaf3:tint,x,y-.08,z,(right-left)*dx+.09,.225,dz+.1)
  }
  const sy=(roofY(o,x,z+dz/2)-roofY(o,x,z-dz/2))/dz
  const sx=(roofY(o,x+dx/2,z)-roofY(o,x-dx/2,z))/dx
  const a=-Math.atan(sy),b=Math.atan(sx*cos(a))
  const lost=ruin>0&&sin(x*2+z)+cos(z*2.7-x)+rand()*.45>2.42-ruin*2.34
  if(lost&&i%3!==0&&j%6!==0)continue
  const c=color.set(lost?0x7d5238:snow?0xfff9f1:tint).multiplyScalar(.86+rand()*(.22+age*.24))
  if(!lost&&!snow)c.multiplyScalar(.94+.053*cos(4*x+z*3)+.052*sin(j*9))
  if(!snow&&sin(x*3+i*.13)+cos(j*1.49-x)>2.17-age*1.54)c.lerp(new T.Color(0x6d783f),age*.8)
  if(!low&&!snow&&!o.noIvy&&age>.34&&sin(x*2.7+z)+cos(j*.73-x)>2.35-1.42*age)
   ball(0x7d803b,x,y+.135,z,.133,.038,.105)
  part(low?'box':'block',c.getHex(),x,y+(lost?-.05:.055)+rand()*.023,z,(right-left)*dx/cos(b)+.008,.126,dz/cos(a)+.068,b,0,a*.88+(rand()-.5)*age*.1)
 }
 if((!o.form||o.form==='Deux pans')&&ruin<.15){
  for(const s of [-1,1]){
   const z=s*d/2,y=roofY(o,0,z)
   const steps=Math.ceil(w/.6)
   for(let j=0;j<steps;j++){
    const u=w*((j+.5)/steps-.5)
    if(overlap(o,u,z,y,true))continue
    box(0x653f33,u,y-.065,z,w/steps+.012,.145,.12)
    box(0xad7850,u,y-.13,z-s*.13,.09,.13,.34)
   }
  }
 }
 if(o.form==='Terrasse'){
  for(const s of [-1,1]){
   block(trim,0,o.h+.26,s*d/2,w,.28,.18)
   block(trim,s*w/2,o.h+.26,0,.18,.28,d)
  }
 }else if(o.form!=='Cône'){
  const len=o.form==='Quatre pans'?max(0,w-d):w
  const count=Math.ceil(len/.36)
  for(let i=0;i<count;i++){
   const x=len*((i+.5)/count-.5),y=roofY(o,x,0)
   if(!overlap(o,x,0,y,true)&&rand()>ruin*.5)block(snow?0xfffaf3:tint,x,y+.154,0,len/count,.193,.25)
  }
 }
}
function snapTo(o,index,enabled=snap){
 if(!enabled)return
 for(const q of state.items){
  if(q===o||q===state.items[index])continue
  if(o.kind==='Tour'&&q.kind==='Maison'){
   const core=volumes.find(v=>v.id===state.items.indexOf(q)&&!v.wing)
   if(!core)continue
   const [u,v]=relativeTo(core,o.x,o.z)
   if(abs(abs(u)-q.w/2)<.49&&abs(abs(v)-q.d/2)<.49){
    const x=Math.sign(u)*q.w/2,z=Math.sign(v)*q.d/2
    ;[o.x,o.z]=worldAt(core,x,z);return
   }
  }
  if(o.kind==='Tour'&&q.kind==='Mur')for(const [x,z] of [q.points[0],q.points.at(-1)]){
   if(hypot(o.x-x,o.z-z)<.46){o.x=x;o.z=z;return}
  }
  if(o.kind!=='Maison'||q.kind!=='Maison'||o.arc||q.arc||o.a!==q.a)continue
  if(q.a!==0){
   const frame={...q,c:cos(q.a),s:sin(q.a)}
   const [u,v]=relativeTo(frame,o.x,o.z),edge=(o.w+q.w)/2
   if(abs(abs(u)-edge)<.39&&abs(v)<.5){
    ;[o.x,o.z]=worldAt(frame,Math.sign(u)*edge,0)
    o.d=q.d;return
   }
   continue
  }
  for(const [a,b,w,d] of [['x','z','w','d'],['z','x','d','w']]){
   const edge=(q[w]+o[w])/2
   if(abs(q[b]-o[b])<(q[d]+o[d])/2&&abs(abs(q[a]-o[a])-edge)<.32){
    o[a]=q[a]+Math.sign(o[a]-q[a])*edge
    if(abs(o[b]-q[b])<.32)o[b]=q[b]
    return
   }
  }
 }
}

// Cut the displayed terrain only. Removing the passage restores its original relief.
let tunnelStamp=''
function excavate(){
 const cuts=state.items.filter(o=>o.kind==='Tunnel')
 const stamp=JSON.stringify(cuts)
 if(stamp===tunnelStamp)return
 tunnelStamp=stamp
 const pos=groundGeo.attributes.position
 for(let i=0;i<N*N;i++)pos.setY(i,state.outline?max(-.18,state.h[i]):state.h[i])
 for(const o of cuts){
  const [[x,z],[u,v]]=o.points,dx=u-x,dz=v-z
  for(let i=0;i<N*N;i++){
   const a=pos.getX(i)-x,b=pos.getZ(i)-z,f=clamp((a*dx+b*dz)/max(.001,dx*dx+dz*dz),0,1)
   if(hypot(a-f*dx,b-f*dz)<o.w*.5+.11)pos.setY(i,o.grade-.05)
  }
 }
 pos.needsUpdate=true;groundGeo.computeVertexNormals();groundGeo.computeBoundingSphere()
}

function roundWall(points){
 const out=[points[0]]
 for(let i=1;i<points.length-1;i++){
  const p=points[i],a=points[i-1],b=points[i+1]
  const reach=min(.42*hypot(p[0]-a[0],p[1]-a[1]),.42*hypot(p[0]-b[0],p[1]-b[1]),2)
  if(reach<.06){out.push(p);continue}
  const trim=q=>p.map((v,k)=>v+reach*(q[k]-v)/hypot(p[0]-q[0],p[1]-q[1]))
  const l=trim(a),r=trim(b),n=Math.ceil(reach/.15)
  for(let j=0;j<=n;j++){
   const t=j/n
   out.push(p.map((v,k)=>(1-t)**2*l[k]+2*(1-t)*t*v+t*t*r[k]))
  }
 }
 out.push(points.at(-1))
 return out
}
function cornerTowers(){
 state.items.forEach((o,id)=>{
  if(!o.fort||o.kind!=='Mur')return
  const p=o.points
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],a=p[max(0,i-2)],b=p[min(p.length-1,i+2)]
   if(i&&i<p.length-1&&(x-a[0])*(b[0]-x)+(z-a[1])*(b[1]-z)>.69*hypot(x-a[0],z-a[1])*hypot(b[0]-x,z-b[1]))continue
   if(volumes.some(q=>q.kind==='Tour'&&hypot(q.x-x,q.z-z)<1.9))continue
   const tower={kind:'Tour',x,z,w:1.55,h:o.h+1.04,a:0,roof:1,sides:8,floor:max(.09,height(x,z))}
   collect(tower,id,styles.Vallon);const q=volumes.at(-1);q.near=volumes.slice(0,-1).filter(v=>footprintAt(v,x,z,1));building(q,id,styles.Vallon)
  }
 })
}
function frontage(o,wood,roof){
 const {w,h,d}=o
 if(o.frame&&typeof craft!=='undefined')craft.framing(o,wood)
 else if(o.frame)for(const sign of [-1,1]){
  const n=Math.ceil(w/1.35),span=w/n,z=sign*(d/2+.102)
  for(let i=0;i<n;i++){
   const x=(i+.5)*span-w/2
   if(overlap(o,x,z,h-.36))continue
   box(wood,x,h-.63,z,span+.02,.08,.105)
   box(wood,x,h-.36,z,hypot(span,.51),.078,.104,Math.atan(.51/span)*(i%2?1:-1))
  }
 }
 if(!o.gallery&&!o.deck)return
 const reach=o.deck?2:1.2,n=Math.ceil(w/.21),y=o.gallery?min(h-.24,2.13):.76
 for(let i=0;i<n;i++)box(i%2?0xbb8052:0xb27548,(i+.5)*w/n-w/2,.095,d/2+reach/2,w/n-.009,.13,reach)
 for(const s of [-1,1]){
  const x=s*(w/2-.09)
  for(let i=0;i<3;i++)box(wood,x,.43,d/2+(i+.5)*reach/3,.09,.75,.09)
  box(wood,x,.8,d/2+reach/2,.14,.12,reach)
  box(wood,x,y/2-.29,d/2+reach-.1,.14,y+1,.14)
 }
 if(o.gallery){
  box(wood,0,y-.06,d/2+reach-.1,w,.14,.14)
  for(let j=0;j<5;j++)block(roof,0,y+.34-j*.075,d/2+(j+.5)*reach/5,w+.27,.14,reach/5+.13,0,0,.31)
 }
 for(let j=0;j<3;j++)box(wood,0,.08-j*.12,d/2+reach+.15+.29*j,min(w,1.46),.15,.33)
}

// Snap a copy so passing near a wall never adds a kink to a freehand stroke.
function joinWall(points,index,fence=false,enabled=snap){
 if(!enabled)return points
 const last=points.length-1,joined=points.slice()
 const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 for(const k of [0,last]){
  const p=points[k],adjacent=points[k===0?1:last-1]
  let tip,side,tipGap=.45,sideGap=.45
  function consider(q){
   const gap=distance(p,q)
   if(gap<tipGap){tip=q;tipGap=gap}
  }
  for(const tower of volumes){
   if(tower.kind==='Tour'&&tower.id!==index)consider([tower.x,tower.z])
  }
  if(!fence)for(let i=0;i<state.items.length;i++){
   const wall=state.items[i]
   if(i===index||wall.kind!=='Mur')continue
   consider(wall.points[0]);consider(wall.points.at(-1))
   const path=wall.curved?{points:roundWall(wall.points)}:wall
   eachEdge(path,(x,z,c,s,len)=>{
    // A nearby parallel segment should not pull a whole wall sideways.
    const dx=p[0]-adjacent[0],dz=p[1]-adjacent[1]
    if(abs(c*dz-s*dx)<.4*hypot(dx,dz))return
    const t=clamp((p[0]-x)*c+(p[1]-z)*s,0,len)
    const q=[x+c*t,z+s*t],gap=distance(p,q)
    if(gap<sideGap){side=q;sideGap=gap}
   })
  }
  const target=tip||side
  if(target)joined[k]=target.slice()
 }
 if(last===1&&distance(joined[0],joined[1])<.1)return points
 if(!fence&&last>=4&&distance(joined[0],joined[last])<.45&&points.some(p=>distance(p,joined[0])>1)){
  joined[last]=joined[0].slice()
 }
 return joined
}

// Snap compatible ridges in render space. Saved floors and pitches are
// untouched, and separating the buildings restores the individual roofs.
function uniteRidges(){
 for(const o of volumes){
  if(o.kind!=='Maison'||o.k||o.form&&o.form!=='Deux pans')continue
  for(const q of o.near){
   if(q.kind!=='Maison'||q.order>=o.order||q.k||q.form&&q.form!=='Deux pans')continue
   if(abs(sin(q.a-o.a))>.015||abs(q.d-o.d)>.12||abs((q.slope??1.08)-(o.slope??1.08))>.07)continue
   const [u,v]=relativeTo(o,q.x,q.z)
   if(abs(v)>.04||abs(abs(u)-(o.w+q.w)/2)>.15||abs(q.floor+q.h-o.floor-o.h)>.26)continue
   if(o.seams?.includes(Math.sign(u)))continue
   if(o.seams?.length){
    // A second join must not invalidate an already matched ridge.
    if(abs(o.floor+o.h-q.floor-q.h)>.012||abs(o.d-q.d)>.012||abs((o.slope??1.08)-(q.slope??1.08))>.01)continue
   }else{
    o.h=q.floor+q.h-o.floor
    o.d=q.d;o.slope=q.slope
   }
   ;(q.ridgeMates??=[]).push(o.order)
   ;(o.seams??=[]).push(Math.sign(u))
   ;(q.seams??=[]).push(-Math.sign(u)*Math.sign(cos(q.a-o.a)))
   if(o.seams.length===2)break
  }
 }
}
