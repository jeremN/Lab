'use strict'
const venelles=(()=>{
 const materials=['Calcaire','Brique','Ardoise'],beds=['Sans bordure','Lavande','Rosiers','Buis']
 const palette=[[0xc3b29a,0xe0c9aa,0xd4b89c],[0xac563c,0xcc7655,0xd98b66],[0x596477,0x737e88,0x889396]]
 const defaults={stonework:0,border:0}
 function options(o,list){
  for(const [key,label,values] of [['stonework','Pavage',materials],['border','Bordure',beds]]){
   list(label,values,values[(o||defaults)[key]||0],value=>{
    const i=values.indexOf(value)
    if(!o){defaults[key]=i;return}
    const before=copy();o[key]=i;record(before);rebuild()
   })
  }
 }
 // Index the road corridors once per rebuild. Test exact segment distance
 // at each planting site, including the other arms of a hairpin.
 const cells=new Map(),placed=new Map(),doors=[]
 function door(o,x,z,side){
  if(o.onTop)return
  const [u,v]=worldAt(o,x,z+side*.69)
  doors.push([u,v,o.id,side,x])
 }
 const key=(x,z)=>Math.floor(x)*256+Math.floor(z)
 function prepare(roads){
  cells.clear();placed.clear();doors.length=0
  if(!roads.some(o=>o.kind==='Pavés'&&o.border))return
  for(const o of roads)eachEdge(o,(x,z,c,s,len)=>{
   const edge={x,z,c,s,len,r:o.w*.5+.15}
   const r=edge.r
   for(let i=Math.floor(min(x,x+c*len)-r);i<=max(x,x+c*len)+r;i++)
    for(let j=Math.floor(min(z,z+s*len)-r);j<=max(z,z+s*len)+r;j++){
     const k=key(i,j)
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(edge)
    }
  })
 }
 function free(x,z){
  for(const e of cells.get(key(x,z))||[]){
   const dx=x-e.x,dz=z-e.z,u=clamp(e.c*dx+e.s*dz,0,e.len)
   if(hypot(dx-u*e.c,dz-u*e.s)<e.r)return false
  }
  if(doors.some(([u,v])=>hypot(x-u,z-v)<.84))return false
  if(volumes.some(q=>footprintAt(q,x,z,.45)))return false
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   for(const p of placed.get(key(x+i,z+j))||[])if(hypot(x-p.x,z-p.z)<.27)return false
  }
  return true
 }
 function border(o,id){
  const step=low?.54:o.border===3?.31:.37
  let next=step*.5
  eachEdge(o,(x,z,c,s,len)=>{
   for(;next<len;next+=step)for(const side of [-1,1]){
    const off=side*(o.w*.5+.29),u=x+c*next-s*off,v=z+s*next+c*off
    const h=height(u,v)
    if(h<.31||height(x+c*next,z+s*next)<.27||!free(u,v))continue
    const k=key(u,v)
    if(!placed.has(k))placed.set(k,[])
    placed.get(k).push({x:u,z:v})
    origin(u,h,v,-Math.atan2(s,c));owner=id
    const a=sin(23*u+11*v),winter=state.season===3,autumn=state.season===2
    const hedge=o.border===3,rose=o.border===2
    const tall=(hedge?.47:rose?.34:.24)+a*.037
    const leaf=hedge?0x476637:winter?0x707050:autumn?0x998539:rose?0x537936:0x719055
    block(0x876343,0,-.045,0,step+.011,.18,.39)
    block(o.stonework===2?0x697882:0xc2a481,0,.043,side*.226,step-.015,.145,.083)
    ball(leaf,0,tall*.44,0,step*.68,tall*.58,.219)
    if(winter||hedge){
     ball(winter?0xfffaf0:0x759442,0,tall*.91,0,step*.56,.10,.176)
    }else for(let i=0;i<(low?2:4);i++){
     const b=i*2.39+a,x=.122*cos(b),z=.113*sin(b),y=tall+.059*cos(b*2)
     if(rose){
      const tint=autumn?0xc64e21:state.season===0?0xffb5ba:i%2?0xc73553:0xf97978
      ball(tint,x,y,z,.082,.08,.08)
      if(!low&&!autumn)ball(0xffdfae,x,y+.057,z,.043,.039,.043)
     }else{
      const tint=autumn?0xbd8644:state.season===0?0xa9a5d6:i%2?0x8660be:0xbb91da
      ball(tint,x,y+.05,z,.048,.122,.043,-x*2)
     }
    }
   }
   next-=len
  })
 }
 return {defaults,options,prepare,door,doors,border,free,palette}
})()
