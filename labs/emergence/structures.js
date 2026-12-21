import {grade} from './streets.js'
import {linePath,shuttle} from './links.js'
import {lineId} from './industry.js'

// Keep the static guideway independent from the rolling stock. All instances
// use the same local X (forward), Y (up), Z (right) convention.
export function structures(T,scene,g,vec,radius,small,random){
 const {max,min,sin,PI}=Math
 const base=new T.BoxGeometry()
 function batch(cap,material){
  const b=new T.InstancedMesh(base,material,cap)
  b.count=0;b.frustumCulled=false;b.receiveShadow=true;scene.add(b)
  return b
 }
 const lit=new T.MeshLambertMaterial()
 const ground=batch(small?7600:18500,lit)
 ground.castShadow=true
 const rolling=batch(small?510:1100,lit),windows=batch(small?240:530,new T.MeshBasicMaterial())
 const m=new T.Object3D(),color=new T.Color(),basis=new T.Matrix4()
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),mid=new T.Vector3()
 function frame(a,b,t=.5){
  mid.lerpVectors(a,b,t)
  x.subVectors(b,a)
  const len=x.length()
  x.normalize();z.crossVectors(x,mid).normalize();y.crossVectors(z,x)
  m.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
  return len
 }
 function box(length,height,width,lift,side,shade,offset=0,b=ground){
  if(b.count>=b.instanceMatrix.count)return
  m.position.copy(mid).addScaledVector(y,lift).addScaledVector(z,side).addScaledVector(x,offset)
  m.scale.set(length,height,width)
  m.updateMatrix()
  b.setMatrixAt(b.count,m.matrix)
  b.setColorAt(b.count++,color.setHex(shade))
 }
 function upload(b){
  b.visible=b.count>0
  if(!b.visible)return
  for(const a of [b.instanceColor,b.instanceMatrix]){
   a.clearUpdateRanges();a.addUpdateRange(0,b.count*a.itemSize);a.needsUpdate=true
  }
 }
 let cache,lines,traffic,last,priority
 function prepare(){
  const towns=new Map(g.cities.map(c=>[c.k,c]))
  const exits=new Map()
  const trips=new Set([...(g.freight||[]),...(g.routes||[])].map(([a,b])=>lineId(a,b)))
  const loads=new Map((g.haul||[]).map(load=>[lineId(load.from,load.to),load]))
  const moves=new Map((g.displacements||[]).map(([a,b,n])=>[lineId(a,b),n]))
  cache=new Map()
  for(const l of Object.values(g.roads||{})){
   if(!l.level||l.kind==='mer')continue
   const id=lineId(l.a,l.b)
   const path=linePath(l,towns,random,exits)
   if(!path.length)continue
   let length=0,previous
   const heights=path.map(({lon,lat})=>radius(lon/(2*PI),lat/PI+.5))
   const profile=grade(heights)
   const points=path.map(({lon,lat},i)=>{
    const normal=vec(lon,lat),r=heights[i]
    const {deck,tunnel,viaduct}=profile[i]
    const approach=min(i,path.length-1-i,3)/3
    const lift=.00024+approach*.00038
    const p=normal.multiplyScalar(max(1+.0017*approach,deck+lift))
    if(previous)length+=previous.distanceTo(p)
    previous=p
    return {p,length,bridge:r<1.0017||viaduct,depth:deck-r,tunnel}
   })
   const congestion=max(towns.get(l.a)?.urban?.congestion||0,towns.get(l.b)?.urban?.congestion||0)
   cache.set(id,{id,l,points,length,active:trips.has(id)||loads.has(id),load:loads.get(id),migrants:moves.get(id),congestion})
  }
  lines=Array.from(cache.values())
 }
 function locate(line,distance){
  const {points}=line
  let lo=0,hi=points.length-1
  while(hi-lo>1){
   const i=(hi+lo)>>1
   if(points[i].length<distance)lo=i
   else hi=i
  }
  const a=points[lo],b=points[hi]
  frame(a.p,b.p,max(0,min(1,(distance-a.length)/(b.length-a.length||1))))
 }
 function interchange(line,sign){
  // The ramps start on the local street, sweep around both sides of the
  // viaduct and join its upper deck. The through lanes continue underneath.
  const extent=min(.019,line.length*.37)
  if(extent<.007)return
  for(const side of [-1,1]){
   let previous
   for(let j=0;j<=14;j++){
    const t=j/14
    const d=extent*(t+.14*sin(2*PI*t))
    locate(line,sign>0?d:line.length-d)
    const a=mid.clone().addScaledVector(z,side*min(.0058,extent*.32)*sin(PI*t)**2)
     .addScaledVector(y,.00016+.00205*t)
    if(previous){
     const length=frame(previous,a)
     box(length+.00022,.00031,.00096,0,0,0x596570)
     box(length+.00019,.00013,.000085,.00018,side*.000444,0xffcf77)
     if(j%4===0)box(.00032,.0025,.00045,-.00132,0,0x9ca5a1)
    }
    previous=a
   }
  }
  locate(line,sign>0?extent*.5:line.length-extent*.5)
  const a=mid.clone().addScaledVector(z,-.0052),b=mid.clone().addScaledVector(z,.0052)
  frame(a,b)
  box(.0104,.00051,.00123,.00009,0,0x535f64)
  box(.0104,.00005,.000076,.00037,0,0xffefbd)
 }
 function station(line,sign){
  if(line.length<.012)return
  const side=sign
  const length=min(.012,line.length*.31)
  locate(line,sign===1?length*.53:line.length-length*.53)
  box(length,.00054,.00174,.00232,side*.00166,0xe6d6ae)
  box(length,.00009,.00017,.002613,side*.000914,0xffbd3d)
  box(length*.76,.00016,.00185,.00476,side*.00188,0xe2ece9)
  box(length*.69,.00013,.00131,.00492,side*.00194,0x32677e)
  box(length*.39,.00234,.00132,.00106,side*.00244,0x65818e)
  if(line.load||line.l.flow>=42){
   // Freight siding and a travelling gantry separate from the passenger roof.
   box(length,.00025,.00162,.0023,side*.00491,0x636e76)
   for(const edge of [-1,1]){
    box(length,.00006,.000082,.00245,side*.00491+edge*.00041,0xadb5bc)
    box(.00019,.00235,.00016,.0036,side*.00491+edge*.00077,0xeb9941)
   }
   box(.00026,.00018,.00231,.00483,side*.00491,0xffb93c)
   const crates=min(line.load?.n||1,4)
   for(let j=0;j<crates;j++)box(.0014,.00051,.00076,.00276,side*.00491,j%2?0xd36937:0x148b8a,(j-1.5)*.00167)
  }
  for(const offset of [-.32,-.1,.1,.32]){
   box(.00018,.00441,.00018,.00244,side*.00221,0x96afa6,offset*length)
   box(.00071,.00045,.00035,.0029,side*.00194,0xd58036,offset*length)
  }
  for(let i=0;i<6;i++)box(.00068,.0004,.0012,.00226-.00037*i,side*.00345,0xc0ad89,sign*i*.00057)
 }
 function build(line,near){
  const {points,l}=line,rail=l.level===3
  const width=l.level===1?.00153:.00238
  for(let i=1;i<points.length;i++){
   const {p,bridge,length:d,tunnel,depth}=points[i]
   const length=frame(points[i-1].p,p)+.00013
   box(length,.00066,width,-.00015,0,0x495862)
   if(bridge){
    const support=max(.003,depth+.0015)
    box(.00086,support,.00165,-support/2-.00028,0,0xaab3b7)
    if(near){
     box(.00134,.00042,width,-.00066,0,0xd1cdc0)
     for(const side of [-1,1]){
      box(length,.00011,.00009,.00054,side*width*.49,0xebb75f)
      box(.00009,.00042,.00009,.00038,side*width*.49,0x45596b)
     }
    }
   }
   if(near&&points[i-1].tunnel!==tunnel){
    const gate=tunnel?-.5:.5
    for(const side of [-1,1]){
     box(.00126,.00182,.00034,.00065,side*width*.56,0xafaca4,gate*length)
     box(.00135,.00016,.00036,.0006,side*width*.56,0xee792e,gate*length)
    }
    box(.00136,.00038,width+.00065,.00153,0,0xc0c7ca,gate*length)
    box(.00143,.00013,width*.87,.00129,0,0xffcb76,gate*length)
   }
   if(near){
    box(length*.62,.000054,.000092,.000197,0,0xffdda1)
    for(const side of [-1,1])box(length,.00012,.00012,.00022,side*(width*.5-.00006),0xd2c7af)
   }
   if(l.level>=2){
    box(length,.00038,.00174,.00204,0,rail?0x586776:0x465159)
    if(i%2||bridge)box(.00051,.00187,.00072,.00104,0,0xa6b8bf)
    if(near){
     if(rail){
      for(const side of [-1,1])box(length,.00013,.000132,.00234,side*.00048,0xe4eadf)
      for(let j=-1;j<=1;j++)box(.00016,.00008,.00128,.00226,0,0x262d31,j*length*.31)
     }else box(length*.64,.00008,.00008,.00227,0,0xffdc94)
    }
   }
   if(l.pipe)box(length,.00054,.00054,.00039,.00159,0xd67f3a)
   if(l.grid){
    box(length,.0001,.0001,.00379,-.0031,0xb9dbdb)
    if(i%3===0)box(.00027,.00456,.00027,.00158,-.0031,0x596571)
   }
   if(l.metro&&!bridge&&i%3===1&&min(d,line.length-d)>.022){
    const height=.0016+(i*17%7)*.00024,side=i%2?-1:1
    const site=mid.clone().addScaledVector(z,side*.0045)
    const r=radius(Math.atan2(site.x,site.z)/(2*PI),.5-Math.asin(site.y/site.length())/PI)
    if(r>1.0017){
     const foot=r-site.length()
     box(.003,height+.00073,.0026,foot+height*.5-.000365,side*.0045,0xd4c19b)
     if(near){
      box(.0031,.00052,.0027,foot+height-.00032,side*.0045,0x346378)
      box(.0033,.00024,.0029,foot+height+.00011,side*.0045,0xe7dcbf)
      box(.0024,.00014,.00154,foot+height+.00029,side*.0045,0x3c6171)
     }
    }
   }
  }
  if(near&&l.level>=2)for(const sign of [-1,1]){
   interchange(line,sign)
   if(rail)station(line,sign)
  }
 }
 function travel(time){
  rolling.count=windows.count=0
  for(const line of traffic){
   const {id,l,active,length}=line
   if(l.level===3&&length>.005){
    const {cars,direction,distance,spacing}=shuttle(length,id,time,active)
    for(let i=0;i<cars;i++){
     locate(line,distance+(i-(cars-1)/2)*spacing)
     const end=i===0||i===cars-1
     const freight=active&&!end&&(line.load||i%2===0)
     box(.00219,.00026,.00104,.00257,0,0x243241,0,rolling)
     box(.00211,.00078,.00103,.00304,0,freight?(line.load?0x159e9e:0xd85e2a):0xe6edf2,0,rolling)
     box(.0019,.00014,.00091,.00349,0,end?0xdf7439:0x417b91,0,rolling)
     if(freight){
      for(const rib of [-1,0,1])box(.000075,.00079,.00106,.00304,0,0x374957,rib*.00074,rolling)
     }
     if(!freight)box(.00186,.00031,.00105,.00311,0,0x1b4159,0,rolling)
     if(end){
      const sign=i===0?-1:1
      box(.00012,.00032,.00089,.00313,0,0x153844,sign*.00102,rolling)
      box(.000064,.00014,.00075,.00281,0,direction===sign?0xffffba:0xff5d34,sign*.0011,windows)
     }
    }
   }
   if(line.load&&l.level!==3){
    const sign=line.load.from===l.a?1:-1
    const t=(line.load.elapsed+(time*.08+id*.135)%1)/line.load.duration
    locate(line,length*(sign>0?t:1-t))
    const lane=sign*(l.level>1?.00058:.00034)
    box(.00182,.00048,.00051,.00052,lane,0x159e9e,0,rolling)
    box(.00055,.00047,.00051,.00051,lane,0xffba57,sign*.00121,rolling)
    box(.00007,.00018,.00045,.00063,lane,0x263646,sign*.00149,rolling)
   }
   if(line.migrants){
    locate(line,length*((time*.021+id*.135)%1))
    box(.0021,.00052,.00048,.00051,.00037,0xf1c15f,0,rolling)
    box(.00181,.00021,.0005,.00057,.00037,0x283642,0,rolling)
   }
   const n=min((active?9:5)+Math.floor(line.congestion/20),Math.ceil(length/.012))
   for(let i=0;i<n;i++){
    const sign=i%2?-1:1
    const u=((time*(.008+sign*.00042)*(1-line.congestion*.007)/length+id*.135+i*.618)%1)
    locate(line,length*(sign>0?u:1-u))
    const lane=i%3===2&&l.level===2?.00227:.00019
    const side=sign*(l.level>1?.00058:.00034)
    box(.00094,.00039,.00041,lane+.00022,side,i%3===0?0xd87637:0xcee0e6,0,rolling)
    box(.00014,.00021,.00041,lane+.00017,side,0xffefae,sign*.00047,windows)
   }
  }
  upload(rolling);upload(windows)
 }
 function follow(id,time){
  if(!cache)prepare()
  const line=cache.get(id)
  if(!line)return null
  const travel=shuttle(line.length,id,time,line.active)
  locate(line,travel.distance)
  return {lon:Math.atan2(mid.x,mid.z),lat:-Math.asin(mid.y/mid.length())}
 }
 return {refresh(){last=null;cache=null},follow,draw(center,visible,time,tracked){
  if(!visible){ground.visible=rolling.visible=windows.visible=false;return}
  ground.visible=ground.count>0
  if(!cache)prepare()
  if(!last||priority!==tracked||last.distanceToSquared(center)>.0017){
   last=center.clone();priority=tracked;ground.count=0;traffic=[]
   // Rank by the nearest point, so centering the camera on a long route
   // doesn't cull it merely because both stations are off-screen.
   for(const line of lines){
    line.proximity=0
    for(const {p} of line.points)line.proximity=max(line.proximity,p.dot(center)/p.length())
   }
   lines.sort((a,b)=>Number(b.id===tracked)-Number(a.id===tracked)||b.proximity-a.proximity)
   for(const line of lines){
    if(line.proximity<.889&&line.id!==tracked)break
    const near=line.proximity>.988&&traffic.length<(small?6:14)
    // Reserve room for the entire line, falling back to a lighter mesh
    // instead of cutting the route off halfway through a bridge.
    const room=ground.instanceMatrix.count-ground.count
    const detail=near&&room>line.points.length*16+160
    if(!detail&&room<line.points.length*8)continue
    build(line,detail)
    if(near)traffic.push(line)
   }
   upload(ground)
  }
  travel(time)
 }}
}
