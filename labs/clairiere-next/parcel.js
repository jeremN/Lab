'use strict'
const parcel=(()=>{
 const is=k=>k==='Contour fermé'||k==='Cour libre'
 const turn=([x,z],[a,b],[u,v])=>(a-x)*(v-z)-(b-z)*(u-x)
 function valid(p){
  if(p.length<3||p.length>64)return false
  let area=0
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   if(hypot(a[0]-b[0],a[1]-b[1])<.08)return false
   area+=a[0]*b[1]-b[0]*a[1]
   for(let j=i+2;j<p.length;j++){
    const c=p[j],d=p[(j+1)%p.length]
    if(d===a)continue
    if(turn(a,b,c)*turn(a,b,d)<=0&&turn(c,d,a)*turn(c,d,b)<=0&&
       [0,1].every(k=>max(min(a[k],b[k]),min(c[k],d[k]))<=min(max(a[k],b[k]),max(c[k],d[k]))))return false
   }
  }
  return abs(area)>2
 }
 function distance(p){
  const wasm=typeof district!=='undefined'&&district.geometry
  if(wasm?.inset){
   new Float64Array(wasm.memory.buffer,wasm.outline(),p.length*2).set(p.flat())
   return (x,z)=>wasm.inset(x,z,p.length)
  }
  return (x,z)=>{
   let r=100
   for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[u,v]=p[(i+1)%p.length],dx=u-a,dz=v-b
    const t=clamp(((x-a)*dx+(z-b)*dz)/max(.00001,dx*dx+dz*dz),0,1)
    r=min(r,hypot(x-a-dx*t,z-b-dz*t))
   }
   return polygon(p,x,z)?r:-r
  }
 }
 function trace(a,x,z,finish){
  const p=a.line,b=p.at(-1)
  if(hypot(x-b[0],z-b[1])>.38&&p.length<64)p.push([x,z])
  if(p.length>2){
   const [u,v,w]=p.slice(-3)
   if(abs(turn(u,v,w))<.105*hypot(w[0]-u[0],w[1]-u[1]))p.splice(-2,1)
  }
  if(finish&&p.length>2&&hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.43)p.pop()
  if(!finish){
   if(p.length>1){
    state.items[a.index]={kind:'Clôture',points:structuredClone(p),h:.38}
    a.changed=dirty=deferred=true
   }
   return
  }
  if(!valid(p)){
   state.items.splice(a.index,1);a.changed=false;rebuild()
   $('#hint').textContent='Dessine une forme plus large, sans croiser les côtés'
   return
  }
  state.items[a.index]={kind,points:p,h:2.55*size,w:1.55*size,roof,style:selectedStyle}
  a.changed=true
 }
 function draw(o,id){
  const p=o.points
  if(!valid(p))return
  const dist=distance(p),xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
  const baseY=max(.15,p.reduce((y,q)=>y+height(...q),0)/p.length)
  const [lime,wood,rock,trim]=styles[o.style]||styles.Vallon
  const court=o.kind==='Cour libre',top=baseY+o.h
  let longest=0,entry=0,passage=null
  const edges=p.map(([x,z],i)=>{
   const [u,v]=p[(i+1)%p.length],len=hypot(u-x,v-z)
   if(len>longest){longest=len;entry=i}
   return {x,z,len,angle:-Math.atan2(v-z,u-x)}
  })
  for(const [i,{x,z,len,angle}] of edges.entries()){
   origin(x,baseY,z,angle);owner=id
   const bays=Math.ceil(len/1.53),step=len/bays
   const bottom=min(-.32,height(x,z)-baseY-.25,height(...p[(i+1)%p.length])-baseY-.25)
   for(let j=0;j<bays;j++){
    const u=(j+.5)*step,door=i===entry&&j===Math.floor(bays/2)
    const gate=court&&door&&step>.66
    if(gate){
     const c=cos(angle),s=-sin(angle),cx=x+c*u,cz=z+s*u
     const inward=dist(cx-s*.04,cz+c*.04)>0?1:-1
     passage=(a,b)=>{
      const depth=((b-cz)*c-(a-cx)*s)*inward
      return depth>-.36&&depth<o.w+.55&&abs((a-cx)*c+(b-cz)*s)<step*.49
     }
     block(rock,u,min(1.72,o.h*.76)+.04,0,step+.08,.16,.32)
    }
    const start=gate?min(1.72,o.h*.76):bottom
    box(lime,u,(start+o.h)/2,0,step+.026,o.h-start,.17)
    box(wood,j*step,o.h*.5,0,.112,o.h+.09,.213)
    if(!gate)block(rock,u,(bottom+.21)*.5,0,step+.02,.21-bottom,.22)
    if(step>.55&&!gate){
     const y=door?min(.79,o.h*.36):o.h*.52,w=min(step*.69,door?.86:.56),h=door?y*2:min(.82,o.h*.52)
     block(trim,u,y,0,w+.12,h+.14,.237)
     box(door?wood:'lit',u,y,0,w,h,.256)
     if(!door)box(wood,u,y,0,.04,h,.27)
    }
    box(wood,u,o.h-.11,0,step+.04,.13,.255)
    box(wood,u,o.h-.34,0,hypot(step,.42),.074,.211,(j%2?1:-1)*Math.atan2(.42,step))
   }
  }
  // The roof height is the lower envelope of pitches from all eaves.
  const l=min(...xs)-.18,r=max(...xs)+.18,b=min(...zs)-.18,t=max(...zs)+.18
  const step=max(low?.35:.215,Math.sqrt((r-l)*(t-b)/2400))
  const relief=d=>min(2.4,court?min(d,o.w-d):d)*.86
  if(court){
   const tile=max(low?.57:.38,Math.sqrt((r-l)*(t-b)/600))
   owner=id
   for(let x=l+tile/2;x<r;x+=tile)for(let z=b+tile/2;z<t;z+=tile){
    const d=dist(x,z),gate=passage?.(x,z)
    if(!gate&&(d<o.w+.1||d>o.w+tile*2.35))continue
    if(height(x,z)<.27)continue
    paving(gate?0xe4caa2:sin(x*42+z*13)>0?0xc2b39c:0xd6c6ae,x,z,1,0,tile,tile)
   }
  }
  origin(0,top,0);owner=id
  for(let x=l;x<=r;x+=step)for(let z=b;z<=t;z+=step){
   const d=dist(x,z)
   if(d<-.17||court&&d>o.w+.12)continue
   const dx=(relief(dist(x+step*.5,z))-relief(dist(x-step*.5,z)))/step
   const dz=(relief(dist(x,z+step*.5))-relief(dist(x,z-step*.5)))/step
   const shade=color.set(state.season===3?0xfffcf1:roofs[o.roof]).multiplyScalar(.96+.076*sin(x*22+z*37)).getHex()
   box(shade,x,relief(d)+.09,z,step*hypot(1,dx)+.044,.18,step*hypot(1,dz)+.044,Math.atan(dx),0,-Math.atan(dz))
   if(court&&abs(d-o.w)<step*.57){
    const gap=passage?.(x,z)?min(1.72,o.h*.76):min(0,height(x,z)-baseY-.08)
    box(lime,x,(gap-o.h)*.5,z,step*1.4,o.h-gap+.15,step*1.4)
    if(gap<=0)block(rock,x,gap-o.h+.1,z,step*1.47,.24,step*1.47)
   }
  }
 }
 return {is,draw,trace,valid,distance}
})()
