'use strict'
const forms=['Deux pans','Mansarde','Quatre pans','Terrasse','Cône']
let volumes=[],profile=forms[0],snap=true,finish=null
function collect(o,id,style){
 const part={...o,id,styleColors:style,order:volumes.length,c:cos(o.a),s:sin(o.a)}
 if(o.kind==='Maison'){
  part.h+=1.55*(o.levels||0)
  if(o.onTop)part.floor+=o.onTop
 }
 volumes.push(part)
}
function relativeTo(q,x,z){
 const dx=x-q.x,dz=z-q.z
 return [q.c*dx-q.s*dz,q.s*dx+q.c*dz]
}
function footprintAt(q,x,z,pad=0){
 const [u,v]=relativeTo(q,x,z)
 return q.kind==='Tour'?hypot(u,v)<q.w/2+pad:abs(u)<q.w/2+pad&&abs(v)<q.d/2+pad
}
function roofY(o,u,v){
 if(o.form==='Terrasse')return o.h+.08
 const r=o.d*.5,gradient=o.slope??1.08
 let t=abs(v)/r
 if(o.form==='Quatre pans')t=max(t,1-(o.w/2-abs(u))/r)
 if(o.form==='Cône')t=hypot(u/(o.w*.5),v/r)/Math.SQRT2
 const slope=o.form==='Mansarde'?max(.43*t,1.81*t-.81):t
 return o.h+gradient*r*(1-slope+(o.bow||0)*t*(1-t))
}
function overlap(o,u,v,y,roof=false){
 if(!o.near.length)return false
 const x=o.x+u*o.c+v*o.s,z=o.z+v*o.c-u*o.s
 for(const q of o.near){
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
 for(const o of volumes){
  o.near=volumes.filter(q=>q!==o&&hypot(q.x-o.x,q.z-o.z)<hypot(q.w,q.d||q.w)*.5+hypot(o.w,o.d||o.w)*.5+1.6)
 }
}
function shell(o,plaster,timber,stone){
 const {w,d,h,age=0}=o
 // Clipping narrow wall panels makes openings and joins independent of the order of drawing.
 for(let edge=0;edge<4;edge++){
  const side=edge%2,k=edge*PI/2,c=cos(k),s=sin(k),length=side?d:w,r=(side?w:d)*.5
  const n=Math.ceil(length/.29),step=length/n
  for(let i=0;i<n;i++){
   const t=(i+.5)*step-length/2,u=t*c+r*s,v=-t*s+r*c
   const x=o.x+u*o.c+v*o.s,z=o.z-u*o.s+v*o.c
   const bottom=o.lift||o.onTop?0:min(-.14,height(x,z)-o.floor-.19)
   const top=max(h,roofY(o,u,v))
   let start=bottom
   if(o.near.length)for(const q of o.near){
    if(q.floor>o.floor+.32||!footprintAt(q,x+s*.06*o.c+c*.06*o.s,z+c*.06*o.c-s*.06*o.s))continue
    start=max(start,q.floor+q.h-o.floor)
   }
   if(o.arch&&!side&&abs(t)<.66)start=max(start,.95+Math.sqrt(.66**2-t*t))
   if(start>=top-.01)continue
   const damage=(age-.72)*3.58
   const broken=damage>0&&sin(i*.75+edge*2)>.98-damage*.9
   const cap=broken?top*(1-damage*(.51+.17*sin(i*7))):top
   if(cap<=start)continue
   box(plaster,u,(start+cap)/2,v,step+.003,cap-start,.115,0,k)
   if(start<.31){
    const high=min(cap,.31)
    block(stone,u,(high+start)/2,v,step+.016,high-start,.212,0,k)
    if(age>.38&&i%3===0)ball(0x718239,u,high,v,.17,age*.17,.18)
   }else if(o.arch&&!side&&abs(t)<.66)block(0xe4caa2,u,start,v,step+.025,.18,.28,0,k)
   if(!broken&&h>start)box(timber,u,h-.095,v,step+.01,.15,.152,0,k)
  }
 }
 if(!o.arch)box(timber,0,.012,0,w,.065,d)
 if(o.levels)for(let l=0;l<o.levels;l++){
  const y=h-.9-1.55*l
  box(timber,0,y-.69,0,w+.12,.14,d+.12)
  if(!o.blind)for(const sign of [-1,1])for(let x=-w*.5+.7;x<w*.5-.38;x+=1.32){
   if(overlap(o,x,sign*d/2,y))continue
   block(timber,x,y,sign*(d/2+.065),.56,.86,.14)
   box('lit',x,y,sign*(d/2+.14),.41,.63,.055)
   box(trim,x,y,sign*(d/2+.176),.039,.64,.04)
  }
 }
}
function tiles(o,tint,snow){
 const age=o.age??.12,ruin=clamp((age-.72)*3.57,0,1),lip=o.eave??.32
 const w=o.w+2*lip,d=o.d+2*lip,n=Math.ceil(w/(low?.49:.27)),m=Math.ceil(d/.42)*2
 const dx=w/n,dz=d/m
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const x=(i+.5)*dx-w/2,z=(j+.5)*dz-d/2
  const y=roofY(o,x,z)
  if(overlap(o,x,z,y,true))continue
  const sy=(roofY(o,x,z+dz/2)-roofY(o,x,z-dz/2))/dz
  const sx=(roofY(o,x+dx/2,z)-roofY(o,x-dx/2,z))/dx
  const a=-Math.atan(sy),b=Math.atan(sx*cos(a))
  const lost=ruin>0&&sin(x*2+z)+cos(z*2.7-x)+rand()*.45>2.42-ruin*2.34
  if(lost&&i%3!==0&&j%6!==0)continue
  const c=color.set(lost?0x7d5238:snow?0xfff9f1:tint).multiplyScalar(.86+rand()*(.22+age*.24))
  if(!snow&&sin(x*3+i*.13)+cos(j*1.49-x)>2.17-age*1.54)c.lerp(new T.Color(0x6d783f),age*.8)
  part(low?'box':'block',c.getHex(),x,y+(lost?-.05:.055)+rand()*.023,z,dx/cos(b)+.025,.146,dz/cos(a)+.045,b,0,a*.93+(rand()-.5)*age*.1)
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
function snapTo(o,index){
 if(!snap)return
 for(const q of state.items){
  if(q===o||q===state.items[index])continue
  if(o.kind==='Tour'&&q.kind==='Mur')for(const [x,z] of [q.points[0],q.points.at(-1)]){
   if(hypot(o.x-x,o.z-z)<.46){o.x=x;o.z=z;return}
  }
  if(o.kind!=='Maison'||q.kind!=='Maison'||o.a!==q.a||q.a!==0)continue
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
 for(let i=0;i<N*N;i++)pos.setY(i,state.h[i])
 for(const o of cuts){
  const [[x,z],[u,v]]=o.points,dx=u-x,dz=v-z
  for(let i=0;i<N*N;i++){
   const a=pos.getX(i)-x,b=pos.getZ(i)-z,f=clamp((a*dx+b*dz)/max(.001,dx*dx+dz*dz),0,1)
   if(hypot(a-f*dx,b-f*dz)<o.w*.5+.11)pos.setY(i,o.grade-.05)
  }
 }
 pos.needsUpdate=true;groundGeo.computeVertexNormals();groundGeo.computeBoundingSphere()
}
