import {residence as housingDesign} from './habitat.js'
import {industrialPart} from './industrie.js?v=311'
import {kits as megaKits} from './megas.js'
import {works as projects} from './charter.js'
import {furnishings,frontage,vernacular} from './promenades.js'
import {walkers} from './pedestrians.js'
import {modelStream} from '../shared/stream.js'
import {horizonVisible} from '../shared/light.js'
import {streetTrees} from './street-trees.js'
import {circuit,trafficDistance} from './streets.js'
import {instanceLOD} from '../shared/instances.js'
import {lot,solarLot} from './blueprints.js'
import {nation} from './commonwealth.js'
import {portTraffic,prosperity} from './links.js'
import {metropolis,region} from './metropolis.js'
import {plan} from './fabric.js'
import {campus} from './skyline.js'
import {facade,roof,plate,curtain,pavement,asphalt,crops} from './materials.js'
import {architecture} from './architecture.js'
// Local east/south coordinates on the sphere. All districts share a handful
// of instance buffers, including roads, stepped roofs and night lighting.
export function districts(T,scene,vec,radius,random,small,temp,world,invalidate,qualityProfile){
 const {sin,cos,PI,max,min}=Math
 const group=new T.Group()
 scene.add(group)
 const material=new T.MeshStandardMaterial({roughness:.79})
 const lights=new T.MeshBasicMaterial()
 const nightGrid=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const limit=small?14:26
 const beacons=batch(new T.BoxGeometry(),220,nightGrid)
 function batch(shape,count,mat=material){
  const m=new T.InstancedMesh(shape,mat,count*limit)
  m.count=0;m.receiveShadow=m.castShadow=mat!==lights;m.frustumCulled=false;group.add(m);return m
 }
 // Keep moving vehicles in a separate buffer. Street layout only changes
 // when the camera travels or the simulation advances.
 const cars=new T.InstancedMesh(new T.BoxGeometry(),lights,320)
 const steam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({transparent:true,opacity:.27,depthWrite:false}),80)
 for(const m of [cars,steam]){scene.add(m);m.count=0;m.frustumCulled=false}
 const animators=[]
 let daylight=1
 function animate(time,day=1){
  daylight=day
  for(const mesh of assets.values())if(mesh?.material.userData.night)
   mesh.material.userData.night.value=1-day
  nightGrid.opacity=.08+.82*(1-day)
  trees.animate(time)
  for(const m of moving)m.count=0
  if(group.visible)for(const step of animators)step(time)
  for(const m of moving){
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 const block=batch(new T.BoxGeometry(),2050)
 const balconies=batch(new T.BoxGeometry(),900)
 const street=furnishings(T,batch)
 const road=batch(new T.BoxGeometry(),820,asphalt(T))
 const pad=batch(new T.BoxGeometry(),64,pavement(T))
 const field=batch(new T.BoxGeometry(),10,crops(T))
 const quay=batch(new T.BoxGeometry(),80)
 quay.harbor=true
 const walls=batch(new T.BoxGeometry(),600,facade(T))
 const pier=batch(new T.BoxGeometry(),5)
 const gables=batch(roof(T),300)
 const trees=streetTrees(T,batch,small),canopy=trees.shrub
 const round=batch(new T.CylinderGeometry(.5,.53,1,16),8)
 const dome=batch(new T.SphereGeometry(.5,14,7,0,2*PI,0,PI/2),2)
 const glow=batch(new T.BoxGeometry(),205,lights)
 const floor=plate(T)
 const glass=batch(floor,200,curtain(T)),trim=batch(floor,820)
 const arch=new T.CylinderGeometry(.5,.5,1,12,1,false,PI/2,PI).rotateX(PI/2)
 const ribs=batch(arch,155)
 const vault=batch(arch,30,new T.MeshStandardMaterial({roughness:.24,metalness:.22}))
 const parts={glass,trim,block,glow,canopy}
 const landmarks={}
 for(const [name,[vertices,faces,colors]] of Object.entries(architecture)){
  const shape=new T.BufferGeometry(),pts=[],rgb=[]
  for(const [i,v] of faces.entries()){
   pts.push(vertices[v*3]*.001,vertices[v*3+1]*.001-.5,vertices[v*3+2]*.001)
   rgb.push(...new T.Color(colors[Math.floor(i/3)]).toArray())
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.computeVertexNormals()
  landmarks[name]=batch(shape,name==='housing'?16:name==='villa'?24:name==='tower'?12:1,new T.MeshStandardMaterial({vertexColors:true,roughness:.64}))
 }
 // Allocate only the families visible on this camera pass. Every visible
 // variant shares one geometry across the selected city and its neighbours.
 const homesByCity=new Map(),pads=new Map(),sites=new Map(),assets=new Map()
 let dead=false
 function industry(id){
  if(!assets.has(id)){
   assets.set(id,null)
   industrialPart(T,id).then(({geo,mat})=>{
    if(dead){geo.dispose();mat.dispose();return}
    assets.set(id,batch(geo,id.includes('-')?6:1,mat));last=null;invalidate()
   }).catch(e=>console.warn('Modèle simplifié',id,e))
  }
  return assets.get(id)
 }
 const kits=new Map()
 let lod=0
 const towers3D=metropolis(T,batch,(key,build,mat)=>{
  if(!kits.has(key)){
   const levels=[build(0)]
   const kit=instanceLOD(T,levels,mat,20)
   kit.levels=levels
   const m=kit.mesh
   m.count=0;m.receiveShadow=m.castShadow=true;m.frustumCulled=false
   group.add(m);kits.set(key,kit)
  }
  const kit=kits.get(key)
  while(kit.levels.length<=lod)kit.levels.push(build(kit.levels.length))
  kit.setLevel(lod)
  return kit.mesh
 })
 const parked=batch(towers3D.airliner.geometry,1,towers3D.airliner.material)
 parked.harbor=true
 const stream=modelStream(T,{quality:qualityProfile,budgetMB:small?10:20,invalidate,
  enabled:typeof document!=='undefined'&&!globalThis.__EMERGENCE_STANDALONE__})
 const position=new T.Vector3(),viewer=new T.Vector3()
 function streamNearby(center,zoom,visible){
  viewer.copy(center).multiplyScalar(3)
  for(const name of ['works','thermal','fusion','research','arcology']){
   const mesh=towers3D[name]
   let near=false
   if(visible&&zoom>9)for(let i=0;i<mesh.count;i++){
    position.fromArray(mesh.instanceMatrix.array,16*i+12)
    if(position.distanceToSquared(center)<.032&&horizonVisible(position,viewer,1)){near=true;break}
   }
   stream.update(name,mesh,1/zoom,{near:1/18,far:1/10,visible:near})
  }
 }
 const rig=batch(new T.BoxGeometry(),18)
 const crowd=batch(new T.BoxGeometry(),21),heads=batch(new T.IcosahedronGeometry(.5,0),4)
 const beams=batch(new T.BoxGeometry(),small?48:120,new T.MeshBasicMaterial({transparent:true,opacity:.27,blending:T.AdditiveBlending,depthWrite:false}))
 const moving=[cars,steam,towers3D.taxi,beams,rig,crowd,heads,towers3D.jib,towers3D.freighter,towers3D.airliner,towers3D.harvester]
 for(const m of moving.slice(2)){m.harbor=true;m.castShadow=false}
 towers3D.oceanLab.harbor=towers3D.airport.harbor=true
 const model=new T.Object3D(),color=new T.Color()
 const east=new T.Vector3(),south=new T.Vector3(),basis=new T.Matrix4()
 const palette=[0xd6c6ab,0xe7dabc,0x9daeb4,0xe0ded6,0xb5b7a5,0xc6a385,0xd1cabb]
 function city(c,detail,motion,closeUp){
  const {axis,blocks,roads,point,spread,runway}=plan(c,random)
  const a=c.k%96*PI/48,b=((Math.floor(c.k/96)+.5)/48-.5)*PI
  const x0=cos(axis),y0=sin(axis),winter=temp(c.k)<0
  const r=c.region||{},culture=nation(c)
  const zoneId=region(c),modern=c.skill>=2&&detail
  const wealth=prosperity(c)
  const finish=wealth<48?0xc6b7a5:[0xe4f6ff,0xffdbac,0xb4e9ec,0xffede2,0xecdeff,0xd7ffc4][zoneId]
  const theme=zoneId%4,skin=[0x398da3,0x297363,0xad6d45,0x626888][theme]
  const roofs=[0x945441,0x8b4637,0x465864,0x647782,0xab7051,0x4c6069]
  const leaves=winter?[0x304d44,0x436258,0x94a08b]:[0x45704b,0x658442,0x728a4a,0x9ca449,0xb87a32]
  let plotRadius=0
  function add(m,x,y,base,w,height,d,tint,angle=0,slope=0){
   if(m.count>=m.instanceMatrix.count)return
   const lat=b+x*y0+y*x0,lon=a+(x*x0-y*y0)/cos(b)
   const n=vec(lon,lat),r=radius(lon/(2*PI),lat/PI+.5)
   if(r<1.00012&&m!==landmarks.quay&&m!==pier&&!m.harbor)return
   model.position.copy(n).multiplyScalar((plotRadius||r)+base+height*.5)
   east.set(cos(lon),0,-sin(lon))
   south.crossVectors(east,n)
   model.quaternion.setFromRotationMatrix(basis.makeBasis(east,n,south))
   model.rotateY(-axis-angle)
   if(slope)model.rotateZ(slope)
   model.scale.set(w,height,d);model.updateMatrix()
   m.setMatrixAt(m.count,model.matrix);m.setColorAt(m.count++,color.setHex(tint))
  }
  function tree(x,y,r,shade){
   if(c.region?.air&&x>runway-.004&&x<runway+.008&&Math.abs(y)<.016)return
   trees.tree(add,x,y,r,shade,closeUp?2:detail?1:0,winter)
  }
  const pick=(rand,items)=>items[Math.floor(rand()*items.length)]
  if(!c.pop){
   const rand=random(c.k*79)
   for(let j=0;j<(detail?24:7);j++){
    const [x,y]=point((rand()-.5)*.021,(rand()-.5)*.019)
    const h=.0005+rand()**3*.004,angle=rand()*.28
    add(block,x,y,-.00056,.0024,h,.0017,0x6a6858,angle)
    if(detail){
     add(block,x,y,h-.00061,.0027,.00023,.0018,0x969282,angle)
     tree(x+.0017,y,.00074,leaves[0])
    }
   }
   return
  }
  // The paving extends beneath each block. Curbs, lane markings and lights
  // are only submitted for towns close to the camera.
  function elevation(x,y){
   return radius((a+(x*x0-y*y0)/cos(b))/(2*PI),(b+x*y0+y*x0)/PI+.5)
  }
  const urban=c.urban,congestion=urban?.congestion||0
  for(const segment of roads){
   const {x,y,length,angle,avenue}=segment
   if(!detail&&!avenue)continue
   const w=avenue?.00148:.00091
   const dx=.5*length*cos(angle),dy=.5*length*sin(angle)
   const start=detail?elevation(x-dx,y-dy):0,end=detail?elevation(x+dx,y+dy):0
   const slope=Math.atan2(end-start,length)
   const lift=detail?(start+end)*.5-elevation(x,y):0
   const span=Math.hypot(length,end-start)
   add(road,x,y,lift-.00065,span+.00032,.00097,w,avenue?0x3c4650:0x53595b,angle,slope)
   if(avenue&&!detail){
    add(beacons,x,y,lift+.00046,span,.00024,.00046,0xffcc79,angle,slope)
   }
   if(avenue&&closeUp){
    street.crossing(add,segment,lift,slope,w)
    add(block,x,y,lift+.000329,span*.53,.000024,.000044,0xf5ddb3,angle,slope)
    for(const dir of [-1,1])add(block,x+dir*sin(angle)*w*.45,y-dir*cos(angle)*w*.45,lift+.000335,span,.000022,.000039,0xb7bdc2,angle,slope)
   }
   if(detail&&avenue){
    if(wealth>=73&&motion&&Math.sin(1273*x+791*y)>.27){
     const u=x+sin(angle)*w*.73,v=y-cos(angle)*w*.73
     add(block,u,v,.00029,.00151,.00018,.00041,0x568150,angle)
     tree(u,v,.00041,leaves[0])
    }
    if((Math.floor((x+y)*1400)&3)===0){
     const u=x-sin(angle)*w*.49,v=y+cos(angle)*w*.49
     add(block,u,v,.00018,.000068,.00022,.000068,0x42545b,angle)
     add(block,u,v,.00038,.000026,.00058,.000026,0x354652,angle)
     add(block,u+sin(angle)*.000093,v-cos(angle)*.000093,.00093,.000025,.000027,.000213,0x354652,angle)
     add(block,u+sin(angle)*.00019,v-cos(angle)*.00019,.000909,.000131,.000027,.000065,0x33444f,angle)
     add(glow,u+sin(angle)*.00019,v-cos(angle)*.00019,.000892,.000115,.000017,.000053,0xffdd85,angle)
    }
   }
  }
  if(motion){
   for(const side of [-1,1]){
    const loop=circuit({blocks,point},side)
    if(!loop)continue
    if(closeUp)animators.push(walkers(c,loop,side,small,add,crowd,heads))
    const transit=!!urban?.riders
    const freight=side===1&&c.depot?.blocks>=3&&closeUp
    if(freight)animators.push(time=>{
     for(let i=0;i<5;i++){
      const d=(time*.0032+loop.length-i*.00105)%loop.length
      const p=loop.sample(d),q=loop.sample(d+.00016)
      const yaw=Math.atan2(q.y-p.y,q.x-p.x)
      add(rig,p.x,p.y,.00039,.00096,.00041,.00038,i?0x187883:0xe98b36,yaw)
     }
    })
    const tram=urban?.mode==='Tramway'
    const count=Math.min(small?10:17,Math.floor(loop.length/.004),urban?2+Math.ceil(urban.vehicles/6):12)
    if(closeUp&&(transit||freight)){
     for(const stop of [0,.5]){
      const p=loop.sample(stop*loop.length+.0019),q=loop.sample(stop*loop.length+.0022)
      const yaw=Math.atan2(q.y-p.y,q.x-p.x)
      const x=p.x+sin(yaw)*.00072,y=p.y-cos(yaw)*.00072
      add(block,x,y,.00028,.00191,.00014,.00064,0xd1cbba,yaw)
      add(block,x,y,.00042,.00134,.00053,.00009,0x446a72,yaw)
      add(block,x,y,.00095,.00163,.00008,.00052,tram?0xeb7146:0x149e91,yaw)
      add(glow,x,y,.00071,.00061,.00008,.00013,0xffcf78,yaw)
     }
     if(tram||freight)for(let i=1;i<loop.points.length;i++){
      const p=loop.points[i-1],q=loop.points[i]
      const yaw=Math.atan2(q.y-p.y,q.x-p.x)
      for(const rail of [.00012,.00027])add(block,(p.x+q.x)/2+sin(yaw)*rail,(p.y+q.y)/2-cos(yaw)*rail,.00035,Math.hypot(p.x-q.x,p.y-q.y)+.00003,.000021,.000034,0xb8c3cc,yaw)
     }
    }
    animators.push(time=>{
     for(let i=0;i<count;i++){
      const direction=i%2?1:-1
      const d=trafficDistance(time,loop.length,i/count,direction,congestion,transit)
      const p=loop.sample(d),next=loop.sample(d+.00022)
      const yaw=Math.atan2(next.y-p.y,next.x-p.x)
      const a=p.x-sin(yaw)*direction*.000183,b=p.y+cos(yaw)*direction*.000183
      if(closeUp&&daylight<.64){
       const wet=Math.min(1,(world?.rain?.[c.k]||0)/80)
       const length=.00055+.00045*wet
       const offset=direction*(.00032+length*.5)
       add(beams,a+offset*cos(yaw),b+offset*sin(yaw),.00037,length,.000019,.00026+.00013*wet,0xa9d7ff,yaw)
       if(!small&&wet>.35)add(beams,a-offset*cos(yaw),b-offset*sin(yaw),.00037,length*.72,.000019,.00017,0xe84024,yaw)
      }
      if(i<2&&closeUp&&(i===1||transit)){
       const length=i===0?(tram?.00246:.00156):.00096
       add(rig,a,b,.00038,length,.00027,.00031,i===0?(tram?0xeb7146:0x32a6b0):0xff9f2d,yaw)
       add(rig,a,b,.00065,length*.92,.00015,.00032,0x263c48,yaw)
       add(rig,a,b,.0008,length*.89,.000057,.00033,0xe6e1d3,yaw)
       for(const end of [-1,1]){
        const shift=end*length*.5
        add(cars,a+shift*cos(yaw),b+shift*sin(yaw),.00047,.000065,.00011,.00028,end===direction?0xb7faff:0xff4626,yaw)
       }
       continue
      }
      add(cars,a,b,.0004,.00056,.00021,.00023,i%3===0?0xff962d:0xf2eed7,yaw)
      add(cars,a-direction*.00027*cos(yaw),b-direction*.00027*sin(yaw),.00041,.00007,.00018,.00021,0xf5421f,yaw)
      add(cars,a+direction*.00027*cos(yaw),b+direction*.00027*sin(yaw),.00041,.00009,.00022,.00024,0xb7faff,yaw)
     }
    })
   }
   if(!r.air&&c.skill>=3)animators.push(time=>{
    const t=time*.43+c.k
    const x=.033*cos(t),y=.028*sin(t)
    const z=.012+.003*sin(t*3)
    add(cars,x,y,z,.00174,.00039,.00041,0xe7f9ff,t+PI/2)
    add(cars,x,y,z,.00051,.00025,.00151,0x68c5e1,t+PI/2)
   })
  }
  if(detail&&r.air){
   // Section the runway so each slab follows the local terrain.
   for(let i=-6;i<=6;i++){
    const y=i*.0021
    add(quay,runway,y,-.00082,.0035,.00128,.00224,0x444c53)
    add(quay,runway,y,.00047,.00014,.00008,.0012,0xf6ebbe)
    for(const sign of [-1,1])add(glow,runway+.00162*sign,y,.00046,.00011,.00012,.00014,Math.abs(i)===6?0xff653b:0xb6fcff)
   }
   add(quay,runway+.004,0,-.00097,.005,.00138,.012,0x899190)
   const terminal=closeUp&&lod&&industry('aerogare')
   if(terminal){
    terminal.harbor=true
    add(terminal,runway+.004,0,.00042-.004,.009,.008,.005,0xffffff,PI/2)
   }else add(towers3D.airport,runway+.004,0,.00042,.009,.006,.007,0xffffff,PI/2)
   add(quay,runway+.004,.007,-.001,.005,.0015,.005,0x899190)
   add(parked,runway+.004,.007,.00052,.0035,.0035,.0035,0xffffff,PI/2)
   if(closeUp){
    // Gated cargo apron, a baggage tractor and a lit runway threshold.
    for(let i=0;i<6;i++)add(quay,runway+.0031+i*.00049,-.0046,.00042,.00043,.00051,.00069,i%2?0x378191:0xdf9560)
    for(const dir of [-1,1])for(let i=-3;i<=3;i++)
     add(quay,runway+i*.00038,dir*.012,.00048,.00019,.000052,.00076,0xeedfbf)
    animators.push(time=>{
     const y=.0047*sin(time*.8)
     for(let i=0;i<3;i++)add(rig,runway+.0021,y+.00086*i,.00045,.00047,i?.0003:.00051,.00077,i?0x416682:0xf4af44)
    })
   }
   if(motion)animators.push(time=>{
    const f=(time*(urban?.flights ? .076 : .043)+c.k*.31)%1
    const y=.082*f-.041
    const h=max(0,Math.abs(y)-.009)
    add(towers3D.airliner,runway,y,.00051+h*h*14,.005,.0046,.005,0xffffff,PI/2)
   })
  }
  const shore=c.port?.dist*PI/48
  if(c.port){
   if(detail&&r.sea){
    for(let i=0;i<min(3,r.sea);i++){
     const x=shore+.011+i*.007
     add(quay,x-.0035,-.009,.0001,.007,.00039,.00082,0xb7d2d7)
     add(towers3D.oceanLab,x,-.009,0,.0063,.005,.0063,0xffffff,i*.48)
    }
    add(quay,shore+.008,-.007,.00013,.001,.00039,.0045,0x7d8c96)
   }
   const {inbound,outbound}=portTraffic(world||{},c.k)
   const handling=inbound+outbound
   add(pier,shore-.001,0,-.00075,.007,.0015,.013,0x8d8377)
   for(let i=0;i<3;i++)add(pier,shore+.004,(i-1)*.005,-.00035,.010,.00096,.0016,0xb4a38c)
   if(detail){
    // Find the closest street endpoint and grade a service road to the apron.
    let start=null,dist=Infinity
    for(const segment of roads)for(const sign of [-1,1]){
     const x=segment.x+sign*cos(segment.angle)*segment.length/2
     const y=segment.y+sign*sin(segment.angle)*segment.length/2
     const d=Math.hypot(shore-.004-x,y)
     if(d<dist){dist=d;start=[x,y]}
    }
    if(start&&dist>.0005){
     const [x,y]=start,dx=shore-.004-x,steps=Math.ceil(dist/.0025)
     for(let i=0;i<steps;i++){
      const t=(i+.5)/steps
      add(road,x+dx*t,y*(1-t),-.0009,dist/steps+.00019,.00132,.00146,0x404c57,Math.atan2(-y,dx))
     }
    }
    for(const sign of [-1,1]){
     const y=sign*.005
     for(let i=0;i<6;i++){
      const x=shore-.003+i*.00138
      const color=[0xb45536,0x2e747e,0xd3983b,0x536880][(c.k+i+(sign+1))%4]
      add(quay,x,y,.00076,.00124,.00062,.00081,color)
      if(i<min(5,1+Math.ceil(handling/4))&&i%2===0)add(quay,x,y,.00138,.00124,.00061,.00081,0xd7d5bb)
     }
     // Piled jetties, mooring posts and a pair of navigation lights.
     for(let i=0;i<4;i++)for(const edge of [-1,1])
      add(quay,shore+.003+i*.0019,y+edge*.00073,-.00068,.0002,.00155,.00021,0x374b51)
     add(quay,shore+.0087,y,.00061,.00046,.00116,.00046,0xf2eee1)
     add(quay,shore+.0087,y,.00177,.0005,.00036,.0005,sign>0?0xc84329:0x148361)
    }
    // Supply launch moored between the central and outer jetty.
    if(modern&&!closeUp){
     const x=shore+.0058,y=-.0025
     add(quay,x,y,-.00024,.0042,.00068,.00132,0x243849)
     add(quay,x,y,.00044,.0041,.00014,.00128,0xf5dfb6)
     add(quay,x-.0012,y,.00058,.0011,.00052,.00103,0xfffcde)
     add(quay,x-.0012,y,.0011,.00122,.00018,.00113,0x44616d)
     add(quay,x-.0012,y,.00128,.000085,.00082,.000085,0x49535b)
     for(let i=0;i<3;i++)add(quay,x-.00017+i*.00082,y,.00058,.00073,.00043,.001,i===1?0x35848b:0xc85329)
    }
   }
   const dock=closeUp&&modern?towers3D.terminalHD:modern?towers3D['harbor'+(zoneId+c.k)%6]:landmarks.quay
   dock.harbor=true
   if(closeUp&&modern){
    const px=shore-.001+.27*.007,py=.225*.005
    animators.push(time=>{
     // One service cycle includes an inbound leg, quay dwell and the
     // departure. Seasonal exchanges determine the number of crane lifts.
     const units=1+min(4,Math.ceil(handling/5)),period=14+units*6
     const phase=(time+(c.k%11)*2)%period
     const loading=phase>=7&&phase<period-7
     const travel=loading?0:phase<7?1-phase/7:(phase-period+7)/7
     const offset=travel*travel*(3-2*travel)*.024
     const yaw=loading?(1-cos((phase-7)*PI/3))*.5:0
     const angle=.29+yaw*1.95
     const reach=.00415
     const drop=loading?.00135+.00138*cos((phase-7)*PI/3)**6:.0015
     const top=.0006+.596*.0065
     add(towers3D.jib,px,py,top,.007,.0065,.005,0xffffff,angle)
     const ex=px+reach*cos(angle),ey=py+reach*sin(angle)
     add(rig,ex,ey,top-drop,.000052,drop,.000052,0x30414d)
     const carrying=loading&&((phase-7)%6<3)===(inbound>=outbound)
     add(rig,ex,ey,top-drop-(carrying?.00042:.00013),.00095,carrying?.00042:.00013,.0005,carrying?0xe28238:0x313e48,angle)
     add(towers3D.freighter,shore+.0058+offset,.00252,-.00039+.000064*sin(time*1.35),.00595,.005,.00269,0xffffff)
     if(!loading){
      for(const sign of [-1,1])for(let i=0;i<5;i++){
       const tail=(i+time*3%1)*.00072
       const x=shore+.0058+offset+(phase<7?1:-1)*(.002+tail)
       add(rig,x,.00252+sign*(.00085+tail*.54),.00006,.00064,.00005,.00013,0xc0ebe5,sign*(phase<7?.47:-.47))
      }
     }
     if(handling>4){
      const offset=(time*.001+c.k*.00001)%.009
      add(rig,shore-.003+offset,-.00253,.00076,.00142,.00064,.00063,0x326b79)
      add(rig,shore-.00212+offset,-.00253,.00076,.00035,.00068,.00063,0xffdba8)
     }
    })
   }
   add(dock,shore-.001,0,.0006,.007,.0065,.005,0xffffff)
  }
  if(c.dam){
   const t=(c.spillway||0)-axis
   add(landmarks.dam,.037*cos(t),.037*sin(t),-.001,.014,.004,.009,0xffffff,t+PI/2)
  }
  // Civic square. Different towns have a covered market, clock tower or dome.
  add(round,0,0,-.001,.0087,.00145,.0071,0xc0ad8e)
  if(c.mega){
   for(let level=1;level<=c.mega.stage;level++){
    add(towers3D[megaKits[c.mega.kind]+level],0,0,.00048,.008,.016,.008,0xffffff)
   }
  }else if(c.pop>=16){
   if(closeUp&&world?.space?.elevator===c.k){
    add(towers3D.anchor,0,0,.00048,.007,.009,.006,finish)
    add(block,0,0,.0139,.00013,.19,.00013,0x94bbcf)
    // Counterweight and pressurised orbital interchange.
    for(const side of [-1,1]){
     add(block,.0014*side,0,.014,.00009,.19,.00009,0xb7d3e2)
     add(block,0,0,side<0?.014:.201,.0034,.0005,.00055,finish)
    }
    for(let n=0;n<8;n++){
     const angle=n*PI/4,x=.008*cos(angle),y=.008*sin(angle)
     add(block,x*.5,y*.5,.162,.008,.00054,.00044,0x899ca1,-angle)
     add(round,x,y,.161,.0018,.0032,.0018,n%2?0x458aa6:0xdbdfda)
     add(glow,x,y,.1643,.00043,.00033,.00043,0xffba57)
    }
    animators.push(time=>{
     for(const side of [-1,1])add(rig,side*.0014,0,.088+side*.073*cos(time*.65),.0014,.0023,.0014,side<0?0xffbb46:0x74ebff)
    })
   }else if(closeUp&&industry(lod?'forum-hd':'forum-lo')){
    add(assets.get(lod?'forum-hd':'forum-lo'),0,0,.00048-.004,.0076,.008,.0062,0xffffff)
   }else if(modern)add(towers3D['institute'+zoneId],0,0,.00048,.007,.008,.006,finish)
   else if(theme===1)add(landmarks.tower,0,0,.00043,.0036,.009,.0032,0xffffff)
   else if(theme===2)add(landmarks.lab,0,0,.00043,.0055,.0048,.005,0xffffff)
   else{
    add(round,0,0,.00043,.0054,.002,.0054,0xe7d2ab)
    add(round,0,0,.00243,.0057,.00033,.0057,0x3e585e)
    add(dome,0,0,.00161,.0048,.0042,.0048,skin)
    add(glow,0,0,.0057,.00013,.00145,.00013,0xffda73)
   }
  }else add(round,0,0,.0005,.0039,.00028,.0039,0x55a7aa)
  for(const sign of [-1,1])for(let i=-2;i<=2;i++)tree(i*.0014,sign*.003,.00054,leaves[1])

  const station=c.depot?.blocks>=3
  const types=new Map()
  function zone(type,score){
   let best=null,high=-Infinity
   for(const parcel of blocks){
    if(parcel.publicWork!=null||types.has(parcel)||parcel.phase||parcel.heritage||parcel.commerce)continue
    const n=score(parcel)
    if(n>high){best=parcel;high=n}
   }
   if(best)types.set(best,type)
  }

  if(detail&&(r.fire||!urban?.job&&(r.damage||r.works)))zone('rebuild',p=>p.score)
  if(c.pop>=22)zone('factory',p=>-p.i+.37*p.j)
  if(world?.orbit?.districts?.some(d=>d.base===c.k))zone('launch',p=>p.i-.28*p.j)
  if(detail&&c.pop>=24)zone('monument',p=>-p.score)
  if(c.power)zone('plant',p=>-p.i-.83*p.j)
  if(station)zone('terminal',p=>p.i-1.42*p.j)
  if(c.pop>=16&&theme!==2)zone('lab',p=>-p.score)
  const future=c.skill>=3
  const campuses=future?min(12,Math.floor(c.pop/6)):0
  for(let i=0;i<campuses;i++)zone('campus',p=>-p.score+.009*Math.sin(p.key*19+c.k))
  const housing=[]
  if(closeUp)homesByCity.set(c.k,housing)
  const terminals=[]
  let skyline=0,residence=0,towers=0,homes=0,villas=0
  for(const parcel of blocks){
   const {x,y,key,outskirts}=parcel
   const rand=random(c.k*839+key*137)
   const [u,v]=point(x,y),[ax,ay]=point(x+.002,y)
   const fit=closeUp?frontage(point,x,y):null
   const angle=fit?.angle??Math.atan2(ay-v,ax-u)
   const type=parcel.phase?'rebuild':types.get(parcel)
   const park=parcel.publicWork==null&&!type&&!parcel.heritage&&!parcel.commerce&&rand()<(outskirts?.16:.085)
   const base=park?0x76814b:pick(rand,wealth>=73?[0xc8beac,0xd3c6b5,0xa1b9b8,0xc5cbbc]:wealth<48?[0x766350,0x80634e,0x727069,0x736359]:[0xa19781,0xa9a08c,0x97907c,0xada694])
   // Ground the plot on a solid footing instead of stacking a block on a
   // raised plinth. The edge remains below the adjoining carriageway.
   const depth=fit?.depth??.0073*spread
   // Keep the entrances and shop furniture on one datum. On sloping lots
   // recess the uphill part of the footprint instead of exposing a tall base.
   plotRadius=0
   if(closeUp&&!parcel.phase&&!park){
    const floor=elevation(u,v)
    const low=min(...[-1,1].flatMap(sign=>[
     elevation(...point(x+sign*.0052,y)),elevation(...point(x,y+sign*.0044)),
     elevation(...point(x+.0052,y+sign*.0044)),elevation(...point(x-.0052,y+sign*.0044))
    ]))
    plotRadius=max(floor-.00079,min(floor+.00011,low+.000119))
    if(type==='launch'||type==='factory'){
     // Use the highest sampled corner for a level industrial foundation.
     plotRadius=max(floor,...[-1,1].flatMap(a=>[-1,1].map(b=>
      elevation(...point(x+a*.0043,y+b*.0035)))))
    }
   }
   add(pad,u,v,-.0028,(fit?.width??.0086)+.00049,.00301,depth+.00016,base,angle)
   if(parcel.publicWork!=null){
    add(towers3D[projects[parcel.publicWork]],u,v,.000206,fit?.width??.0086,.0077,depth,0xffffff,angle)
    continue
   }
   if(type==='launch'){
    pads.set(c.k,{lon:a+(u*x0-v*y0)/cos(b),lat:b+v*x0+u*y0,angle:axis+angle,
     width:fit?.width??.0086,depth,ground:plotRadius||elevation(u,v)})
    continue
   }
   if(closeUp&&!park){
    const design=housingDesign(c,parcel,type,wealth,blocks.indexOf(parcel))
    if(design){
     if(!type&&!parcel.commerce)housing.push({id:design,angle:axis+angle,
      lon:a+(u*x0-v*y0)/cos(b),lat:b+v*x0+u*y0})
     const high=lod>0&&Math.hypot(u,v)<(small?.034:.055)
     const kit=industry(design+(high?'-hd':'-lo'))||assets.get(design+'-lo')
     if(kit&&kit.count<kit.instanceMatrix.count){
      const size=min(fit.width,depth*1.23)
      const height=size*min(1.35,.86+(parcel.wealth??wealth)*.003+c.pop*.001)
      const tilt=angle+(key%2?PI:0)
      add(kit,u,v,.000225-height*.5,fit.width*.97,height,depth*.96,
       [0xfff8eb,0xe3f4ff,0xfffffd,0xe2fff6][key%4],tilt)
      if(lod)street.furniture(add,u,v,angle,fit.width,depth,parcel,skin)
      continue
     }
    }
   }
   const asset=type==='factory'?'raffinerie':type==='terminal'?'fret':
    type==='plant'&&c.power.fuel?'centrale':parcel.commerce&&wealth>=48&&!type?'arcades':
    !park&&!type&&!parcel.heritage&&!outskirts&&key%5===1&&c.pop>=32&&wealth>=46?'jardins':null
   if(asset){
    if(asset==='raffinerie')sites.set(c.k,{angle:axis+angle,lon:a+(u*x0-v*y0)/cos(b),lat:b+v*x0+u*y0})
    const part=closeUp&&lod&&industry(asset)
    if(part){
     const width=fit.width
     const height=asset==='arcades'||asset==='jardins'?width*min(1.6,wealth/65+c.pop/220):width
     add(part,u,v,.00023-height/2,width,height,depth,0xffffff,angle)
     if(asset==='fret'&&motion){
      const ground=plotRadius||elevation(u,v)
      animators.push(time=>{
       plotRadius=ground
       const travel=.14+.21*sin(time*.8),drop=.08+.21*Math.pow(sin(time*.8),6)
       const x=u+travel*width*cos(angle),y=v+travel*width*sin(angle),z=.00023+height*(.35-drop)
       add(rig,x,y,z,.00006,height*drop,.00006,0x354858)
       add(rig,x,y,z-.00026,.00061,.00026,.00032,0xc96a37,angle)
       plotRadius=0
      })
     }
     if(asset==='raffinerie'||asset==='centrale'){
      const axisX=cos(angle),axisY=sin(angle)
      for(const side of [-1,1]){
       for(let j=0;j<4;j++){
        const dx=(j-1.5)*width*.21,dy=side*depth*.44
        add(beacons,u+dx*axisX-dy*axisY,v+dx*axisY+dy*axisX,.00047,.00013,.00017,.00012,0xffbb60)
       }
      }
     }
     if(motion&&asset==='raffinerie'){
      const tx=u+.34*width*cos(angle)+.35*depth*sin(angle)
      const ty=v+.34*width*sin(angle)-.35*depth*cos(angle)
      const ground=plotRadius||elevation(u,v)
      animators.push(time=>{
       plotRadius=ground
       for(let i=0;i<9;i++){
        const f=(time*.32+i/9)%1,size=width*(.033+.14*f)
        add(steam,tx+f*f*width*.61,ty+.00023*sin(9*f),.00023+width*(.8+f*.64),size,size,size,0x776b5a)
       }
       plotRadius=0
      })
     }
     continue
    }
   }
   if(modern&&(type==='monument'||type==='factory'||(type==='campus'&&terminals.length<3))){
    const station=type==='factory'?'raffinerie':type==='monument'?(theme%2?'portique':'belvedere'):(key%2?'belvedere':'portique')
    const height=station==='raffinerie'?.009:station==='portique'?.016:.012
    add(towers3D[station],u,v,.00022,fit?.width??.0086,height,depth*.96,0xffffff,angle)
    terminals.push([u,v,height+.001,plotRadius||elevation(u,v)])
    continue
   }
   if(type==='monument'){
    add(towers3D['civic'+culture],u,v,.00022,.0085,r.metro?.014:.009,.0077*spread,0xffffff,angle)
    continue
   }
   if(type==='rebuild'){
    plotRadius=0
    for(let i=0;i<18;i++)add(block,u+rand()*.007-.0035,v+rand()*.005-.0025,.00023,.0012,rand()*.0016,.0012,rand()<.5?0x433d37:0x796351,rand()*3)
    if((parcel.phase||r.works)&&!r.fire){
     const dismantle=parcel.phase==='demolish'
     const progress=parcel.phase?(dismantle?1-parcel.stage:parcel.stage):.5
     const floors=Math.floor(progress*7)
     const shade=parcel.phase==='convert'?0x3ca69e:parcel.phase==='renew'?0x7094a1:0xaca295
     for(let i=0;i<floors;i++){
      const z=.00026+i*.00078
      add(block,u,v,z,.00485,.00016,.0046,0xcac6b9,angle)
      for(const x of [-1,1])for(const y of [-1,1]){
       add(block,u+.00194*(x*cos(angle)-y*sin(angle)),v+.00194*(y*cos(angle)+x*sin(angle)),z+.00016,.00019,.00062,.00019,shade,angle)
      }
      if(!dismantle&&i+2<floors)add(block,u,v,z+.00015,.00449,.00064,.00429,shade,angle)
     }
     const x=u-.0033*cos(angle),y=v-.0033*sin(angle),steel=0xf6b53a
     add(block,x,y,.0003,.00038,.007,.00038,steel,angle)
     for(let i=0;i<8;i++)add(block,x,y,.001+i*.00079,.00047,.000083,.00047,0x936a30,angle)
     add(block,x,y,.00664,.00069,.00061,.00067,0x374855,angle)
     const jib=time=>{
      const yaw=angle+sin(time*.53+key)*.64,dx=cos(yaw),dy=sin(yaw)
      const reach=.0033+.0017*cos(time*.97),drop=.0011+.003*(1-progress)*(.5+.5*cos(time*1.94))
      const m=motion?rig:block
      add(m,x+.002*dx,y+.002*dy,.0073,.008,.00023,.00027,steel,yaw)
      add(m,x-.00156*dx,y-.00156*dy,.00684,.00085,.00047,.00063,0x53626b,yaw)
      add(m,x+reach*dx,y+reach*dy,.0073-drop,.000051,drop,.000051,0x272d33)
      add(m,x+reach*dx,y+reach*dy,.007-drop,.00105,.00032,.00053,0xdf7448,yaw)
     }
     if(motion)animators.push(jib)
     else jib(0)
    }else if(motion&&r.fire)animators.push(time=>{
     for(let i=0;i<7;i++){
      const t=(time*.57+i/7)%1,z=.001+t*.006
      add(steam,u+t*.003,v,z,.0012,.0014,.0012,0x332a28)
      add(cars,u+sin(i)*.002,v+cos(i)*.002,.00065,.0006,.002*(1-t),.00062,0xff6822)
     }
    })
    continue
   }
   if(closeUp&&modern&&(type==='factory'||type==='lab'||type==='campus'&&skyline===0&&!parcel.heritage&&!parcel.commerce)){
    const kind=type==='factory'?'works':type==='lab'?'research':'arcology'
    if(type==='campus')skyline++
    add(towers3D[kind],u,v,.00021,.0086,type==='campus'?.008:.0056,depth*.94,finish,angle)
    continue
   }
   if(closeUp&&!park&&(!type||type==='campus')){
    const value=parcel.wealth??wealth
    let [family,i]=lot(c,key,outskirts,type==='campus',value)
    const local=vernacular(c,parcel)
    if(local)[family,i]=local
    else if(!modern)family=4
    else if(outskirts&&key%3===0)family=4
    else if(!type&&value<40)family=key%3?4:6
    // Floor heights vary between 3.2 and 3.7 metres irrespective of lot use.
    // Neighbouring lots share a palette. A refurbished block keeps its street.
    const sector=(parcel.i>=0?1:0)+(parcel.j>=0?2:0)
    const renewed=c.urban?.renewed?.includes(blocks.indexOf(parcel))
    const solar=modern&&!local&&solarLot(c,parcel,renewed)
    if(solar)[family,i]=solar
    const scale=(.0079+value*.000009)*(renewed?1.12:1)
    const paint=value<40?0xb2a693:parcel.heritage?0xffe6c6:
      [0xf3e7d3,0xe9f0f3,0xe3d2c3,0xe1e7eb,0xb9cacf,0xf5ebdd][(culture+sector+(key%5===0?1:0))%6]
    add(towers3D.avenue(family,i%(family<4?27:26)),u,v,.00018,fit.width,scale,depth*.92,paint,angle+(key%2?PI:0))
    if(lod>=1)street.furniture(add,u,v,angle,fit.width,depth,parcel,[0xd6e5ec,0xc26239,0x4788a7,0x21818c,0xcb4745,0xe3aa45][culture])
    // The trees are rooted in the margin between pavement and front door.
    for(const sign of [-1,1])for(const offset of [-1,1]){
     const px=sign*fit.width*.318,py=depth*.415*offset
     const tx=u+px*cos(angle)-py*sin(angle),ty=v+px*sin(angle)+py*cos(angle)
     if(Math.abs(elevation(tx,ty)-elevation(u,v))>.00044)continue
     add(block,tx,ty,.00015,.00074,.00013,.00048,0x597044,angle)
     tree(tx,ty,.00057+rand()*.00021,leaves[key%leaves.length])
    }
    continue
   }
   if(modern&&type==='campus'&&key%3!==0){
    const variant=(skyline++ + zoneId)%6,height=.006+rand()*.006
    add(towers3D['spire'+variant],u,v,.0002,.008,height,.0068*spread,finish,angle)
    if(closeUp)add(towers3D['crown'+variant],u,v,.0002,.008,height,.0068*spread,finish,angle)
    continue
   }
   if(motion&&type==='plant'&&c.power?.fuel)animators.push(time=>{
    for(let i=0;i<10;i++){
     const phase=(time*.24+i*.1)%1,r=.00029+.00062*phase
     add(steam,u+phase*phase*.004,v+sin(phase*9)*.00031,.0041+.006*phase,r,r,r,0xc0c1ba)
    }
   })
   if(modern&&type==='plant'){
    add(closeUp?towers3D[c.power.fuel?'thermal':'fusion']:towers3D['energy'+((c.power.fuel?3:0)+zoneId%3)],u,v,.0002,.008,.007,.0068*spread,finish,angle)
    continue
   }
   if(modern&&!type&&!park&&key%4!==0&&!(c.construction<2&&parcel===blocks.at(-1)&&outskirts)){
    const variant=(zoneId+residence++*5)%6
    const scale=.73+.38*wealth/100
    const renovation=wealth<48&&key%3===0
    add(towers3D[(closeUp&&!renovation?'court':'district')+variant],u,v,.00021,.009,(outskirts?.0058:.0084)*(.85+.28*rand())*scale,.0074*spread,finish,angle+(key%2?PI:0))
    if(renovation){
     // Hoarding and exposed scaffolding on distressed facades.
     const nx=sin(angle)*.0036*spread,ny=-cos(angle)*.0036*spread
     for(let q=-2;q<=2;q++)add(block,u+nx+cos(angle)*q*.00187,v+ny+sin(angle)*q*.00187,.00022,.00011,.0038,.00011,0x996949,angle)
     for(const z of [.0003,.0018,.0031])add(block,u+nx,v+ny,z,.0079,.00019,.00024,0xd4923f,angle)
    }else if(wealth>=73&&closeUp){
     const side=key%2?-1:1
     const a=u+sin(angle)*.00338*spread*side,b=v-cos(angle)*.00338*spread*side
     add(block,a,b,.00028,.00218,.00028,.00035,0x407980,angle)
     add(glow,a,b,.00056,.00218,.00008,.00036,0x8ffaff,angle)
    }
    continue
   }
   if(modern&&outskirts&&!type&&!park&&key%3===0){
    add(towers3D['garden'+(key+zoneId+parcel.i+6)%6],u,v,.0002,.008,.006,.0068*spread,finish,angle)
    continue
   }
   if(type==='campus'){
    campus(add,parts,u,v,angle,spread,(theme+key)%4,rand,skin,winter,detail,closeUp)
    continue
   }
   if(type){
    add(landmarks[type],u,v,.00016,.0073,type==='plant'?.0056:.0043,.0061*spread,0xffffff,angle)
    continue
   }
   if(!detail){
    if(!park){
     const height=outskirts?.0022:.0036+rand()*.005
     const w=outskirts?.0059:.0047
     add(block,u,v,-.00066,.007,.0013,.006*spread,0x596573,angle)
     add(block,u,v,.00064,w,height,.0046*spread,skin,angle)
     add(block,u,v,height+.00064,w+.00032,.00053,.00495*spread,finish,angle)
     if(!outskirts){
      add(block,u,v,height+.00117,w*.57,.0015,.0029*spread,0xc3cfda,angle)
      add(beacons,u,v,height+.0001,w+.0002,.00052,.0048*spread,key%3?0xffdfae:0x8be4ff,angle)
     }
    }
    continue
   }
   if(c.construction<2&&parcel===blocks.at(-1)&&outskirts){
    const h=c.construction===0?.0012:.0027
    add(walls,u,v,0,.0056,h,.004,0xa5adad,angle)
    add(block,u,v,h,.0059,.00025,.0043,0xe5b354,angle)
    add(block,u,v,-.00015,.00029,.006,.00032,0xed9b23)
    add(block,u,v,.00585,.007,.00024,.00025,0xffbb39,angle)
    continue
   }
   if(future&&!park&&outskirts&&rand()<.25){
    add(trim,u,v,-.0005,.0086,.00087,.0067*spread,0x606a6e,angle)
    for(const sign of [-1,1]){
     const [a,b]=point(x,y+.00165*sign)
     add(glass,a,b,.00037,.0072,.0014,.00245*spread,0x38848e,angle)
     add(trim,a,b,.00177,.0075,.00023,.00272*spread,0xdde1d6,angle)
     for(let k=-2;k<=2;k++)add(block,a+cos(angle)*k*.00132,b+sin(angle)*k*.00132,.002,.00121,.00014,.0019*spread,0x345577,angle)
    }
    continue
   }
   if(park){
    if(closeUp)for(let i=0;i<5;i++)trees.rock(add,u+rand()*.004-.002,v+rand()*.003-.0015,.00034+rand()*.0005)
    for(let i=0;i<12;i++){
     const [px,py]=point(x+(rand()-.5)*.0076,y+(rand()-.5)*.0058)
     tree(px,py,.00054+rand()*.00075,pick(rand,leaves))
    }
    continue
   }
   const columns=outskirts&&!future?3:rand()<.32?3:2
   const garden=outskirts&&rand()<.45
   const row=rand()<(future?.64:.32)
   const side=rand()<.5?-1:1
   for(let j=0;j<columns*2;j++){
    const dx=((j%columns+.5)/columns-.5)*.0087
    const dy=(j<columns?-1:1)*.00205
    const [px,py]=point(x+dx,y+dy)
    if(garden&&dy*side>0){
     for(let q=-1;q<2;q++)tree(px+q*.00086,py,.00054+rand()*.00027,pick(rand,leaves))
     continue
    }
    const [ex,ey]=point(x+dx+.001,y+dy)
    const theta=Math.atan2(ey-py,ex-px)
    const w=(.007+.0012*rand())/columns,d=(.00235+rand()*.00065)*spread
    const h=(outskirts?.0011+rand()*.0012:.0018+rand()**2*.0052)*(1+.045*c.skill)
    const paint=pick(rand,palette),tile=pick(rand,roofs)
    const high=!outskirts&&c.pop>=34&&towers<9&&rand()<.16
    if(future&&!row&&j%2===0){
     add(glass,px,py,-.00039,w,h+.00039,d,0x598b98,theta)
     for(let q=1;q<=3;q++)add(trim,px,py,h*q/3,w*1.04,.00017,d*1.06,0xd7d8c6,theta)
     add(trim,px,py,h+.00017,w*.78,.00011,d*.69,skin,theta)
    }else if(row&&(j!==0||future)){
     const step=h*(.51+rand()*.31)
     const dir=dy>0?1:-1
     const offset=dir*d*.17
     const ux=px-sin(theta)*offset,uy=py+cos(theta)*offset
     add(walls,px,py,-.00042,w,step+.00042,d,paint,theta)
     add(block,px,py,step,w*1.04,.00016,d*1.06,0xe6e1d6,theta)
     // Recessed side of the upper storeys faces the roof terrace.
     const reach=dir*d*.19
     const floors=min(small?2:4,Math.floor((h-step)/.00081))
     for(let level=1;level<=floors;level++){
      const z=step+.00018+(h-step)*level/(floors+1)
      const bx=ux-sin(theta)*(-dir*d*.32-reach*.45)
      const by=uy+cos(theta)*(-dir*d*.32-reach*.45)
      add(balconies,bx,by,z,w*.76,.00009,d*.21,0xe9e5d6,theta)
      add(balconies,bx+sin(theta)*reach*.46,by-cos(theta)*reach*.46,z+.00009,w*.76,.00011,.00008,j%2?0x487888:0x669442,theta)
     }
     add(walls,ux,uy,step+.00016,w*.88,h-step,d*.64,0x849ca4,theta)
     add(block,ux,uy,h+.00016,w*.93,.00015,d*.69,winter?0xdeebed:0xd9d8ca,theta)
     add(block,ux,uy,h+.00031,w*.68,.00008,d*.49,j%2?0x365873:0x709342,theta)
     add(block,px+cos(theta)*w*.36,py+sin(theta)*w*.36,0,w*.13,h+.00048,d*.56,skin,theta)
    }else if(high){
     towers++
     add(landmarks.tower,px,py,-.0005,w,.007+rand()*.0045,d,0xffffff,theta)
    }else if(outskirts&&j%3===0&&villas<24){
     villas++
     add(landmarks.villa,px,py,-.00048,w,h+.00078,d,0xffffff,theta)
    }else if(!outskirts&&j===0&&homes<16){
     homes++
     add(landmarks.housing,px,py,-.00034,w,h+.00066,d,0xffffff,theta)
    }else{
     add(walls,px,py,-.00065,w,h+.00065,d,paint,theta)
     if(!future&&(outskirts||j%3===1)){
      add(gables,px,py,h-.00002,w*1.1,.00085,d*1.1,winter?0xcbd6d6:tile,theta)
      if(j%2===0)add(block,px+w*.22,py,h,.00033,.00095,.00033,0x744f3d)
     }else{
      add(block,px,py,h,w*1.035,.00019,d*1.035,winter?0xc4d2d7:0x637079,theta)
      add(block,px,py,h+.00019,w*.45,.0004,d*.51,0xb7b5a6,theta)
     }
    }
   }
   for(let i=0;i<4;i++){
    const [px,py]=point(x+(i-1.5)*.0021,y)
    tree(px,py,.00042+rand()*.00035,pick(rand,leaves))
   }
  }
  plotRadius=0
  if(motion){
   // Clumps on the edge of town follow its outermost occupied parcels.
   const grove=random(c.k+674)
   for(let i=0;i<38;i++){
    const side=i%2?1:-1
    const y=(grove()-.5)*.084
    let x=.008
    for(const p of blocks)if(Math.abs(y-p.y)<.009)x=max(x,side*p.x+.009)
    if(c.port&&side===1&&Math.abs(y)<.009)continue
    for(let j=0;j<10;j++){
     const [a,b]=point(side*(x+grove()*.009),y+.005*(grove()-.5))
     tree(a,b,.00061+grove()**2*.00094,pick(grove,leaves.slice(0,4)))
    }
   }
  }
  // Patchwork fields beyond the last occupied lots.
  // Curving cul-de-sacs grow from the last built street in each quadrant.
  if(detail&&c.pop>=26)for(const side of [-1,1])for(const dir of [-1,1]){
   const rand=random(c.k+side*47+dir*173)
   const tip=blocks.reduce((a,b)=>a.x*dir+a.y*side>b.x*dir+b.y*side?a:b)
   let [x,y]=point(tip.x+.0052*dir,tip.y+.0044*side)
   let yaw=Math.atan2(side,dir)
   for(let i=0;i<min(9,Math.floor(c.pop/9));i++){
    yaw+=rand()*.84-.42
    const dx=cos(yaw),dy=sin(yaw)
    if(c.port&&x>shore-.007||r.air&&x<runway+.009&&Math.abs(y)<.016)break
    add(road,x+.0014*dx,y+.0014*dy,-.00055,.0031,.00085,.00059,0x73746e,yaw)
    x+=.0028*dx;y+=.0028*dy
    const sign=i%2?1:-1,u=x+dy*.0016*sign,v=y-dx*.0016*sign
    const h=.00061+rand()*.00027
    add(walls,u,v,-.00039,.00188,h+.00039,.00143,pick(rand,palette),yaw)
    add(gables,u,v,h,.00206,.00071,.0016,roofs[culture],yaw)
    tree(x-dy*.00135*sign,y+dx*.00135*sign,.00093,leaves[1])
   }
  }
  for(const side of [-1,1])for(let j=-2;j<=2;j++){
   const pickers=random(c.k*37+209+j*13+side*7)
   const x=j*.011
   let y=.0088
   for(const p of blocks)if(Math.abs(p.x-x)<.007)y=max(y,side*p.y+.010)
   const [u,v]=point(x,side*y),[ex,ey]=point(x+.001,side*y)
   const theta=Math.atan2(ey-v,ex-u)
   const crop=winter?0x8caaad:c.water<25?0xac8450:pick(pickers,[0x889656,0xc39a52,0xa6a96a,0x758640])
   const width=.008+pickers()*.002
   if(detail){
    const hedge=random(c.k*71+j*5+side)
    for(let i=0;i<(small?12:17);i++){
     const [a,b]=point(x+(hedge()-.5)*.0106,side*(y+.004+hedge()*.0017))
     tree(a,b,.00045+hedge()*.00062,pick(hedge,leaves))
    }
   }
   if(detail&&r.machines&&j===0&&side===1){
    add(towers3D.elevatorFarm,u,v,0,.008,.006,.008,0xffffff,theta)
    continue
   }
   if(motion&&j>=-2&&j<-2+r.machines&&side===-1){
    add(field,u,v,-.0008,width,.00115,.0071,crop,theta)
    animators.push(time=>{
     const phase=(time*.15+j+2+j*.21+1)%2
     const offset=(1-Math.abs(phase-1)-.5)*.0067
     add(towers3D.harvester,u+offset*cos(theta),v+offset*sin(theta),.00036,.0019,.0019,.0019,0xffffff,theta+(phase>1?PI:0))
    })
    continue
   }
   if(future&&pickers()<.48){
    add(pad,u,v,-.0008,width,.00121,.0072,0x445861,theta)
    for(let i=-1;i<=1;i++){
     const a=u+cos(theta)*width*i*.31,b=v+sin(theta)*width*i*.31
     add(vault,a,b,.0004,width*.28,.00195,.0066,0x399f90,theta)
     if(detail)for(let k=-2;k<=2;k++){
      add(ribs,a-sin(theta)*k*.00154,b+cos(theta)*k*.00154,.0004,width*.294,.00208,.00017,0xc3d1c9,theta)
     }
    }
    continue
   }
   if(detail&&pickers()<.35){
    for(let i=-2;i<=2;i++)for(let q=-2;q<=2;q++){
     const [a,b]=point(x+i*.00172,side*y+q*.00136)
     add(canopy,a,b,.0002,.00052,.00059,.00052,pick(pickers,leaves))
    }
    continue
   }
   add(field,u,v,-.00086,width,winter?.0018:.00112,.0071,crop,theta)
  }
  // Shuttle keeps the two roof datums on steep ground. Advance on a
  // smooth return arc, leaving time to dwell above each platform.
  if(motion&&terminals.length>=2){
   const count=min(terminals.length-1,small?1:2)
   for(let j=0;j<count;j++){
    const [x,y,z,base]=terminals[j],[X,Y,Z,top]=terminals[j+1]
    animators.push(time=>{
     const phase=time*.53+c.k+j*2
     const f=.5-.5*cos(phase)
     const climb=sin(phase)**2
     plotRadius=base+(top-base)*f
     add(towers3D.taxi,x+(X-x)*f,y+(Y-y)*f,z+(Z-z)*f+climb*(.011+j*.004),
         .0022,.0012,.0016,0xffffff,Math.atan2(Y-y,X-x)+(sin(phase)<0?PI:0))
     plotRadius=0
    })
   }
  }
 }
 let last=null,near=false,nearModels=false
 function layout(cities,center,zoom,visible,quality){
  group.visible=visible&&zoom>1.45
  if(!group.visible)return
  const close=zoom>6
  const highDetail=zoom>=(small?10:8)
  const detail=zoom>48?min(2,quality+1):zoom>22?min(1,quality):0
  if(detail!==lod){last=null;lod=detail}
  if(last&&nearModels===highDetail&&near===close&&last.distanceToSquared(center)<(highDetail?.00042:close?.005:.12))return
  last=center.clone();near=close;nearModels=highDetail
  const list=cities.filter(c=>c.pop||c.ruin&&close).map(c=>[c,center.dot(vec(c.k%96*PI/48,((Math.floor(c.k/96)+.5)/48-.5)*PI))])
  list.sort((a,b)=>b[1]-a[1])
  const local=list[0]?.[0]
  if(local){
   const climate={age:min(1,(world?.archive?.at(-1)?.turn||0)/500),
    wet:min(1,(world?.rain[local.k]||0)/80),salt:local.port?.67:.08}
   stream.climate(climate);street.climate(climate)
  }
  for(const m of group.children)m.count=0
  homesByCity.clear();pads.clear();sites.clear();animators.length=0
  for(const [i,[c,d]] of list.slice(0,limit).entries())if(d>(close ? .88:0))city(c,close&&d>.975,close&&i<4&&d>.986,highDetail&&i<(small?1:3)&&d>.986)
  for(const [key,kit] of kits){
   if(kits.size<=(small?42:82))break
   if(kit.mesh.count)continue
   group.remove(kit.mesh);kit.dispose();kits.delete(key)
  }
  for(const m of group.children){
   m.visible=m.count>0
   if(!m.visible)continue
   for(const attribute of [m.instanceMatrix,m.instanceColor]){
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,m.count*attribute.itemSize)
    attribute.needsUpdate=true
   }
  }
 }
 function draw(cities,center,zoom,visible,quality=2){
  layout(cities,center,zoom,visible,quality)
  streamNearby(center,zoom,visible)
 }
 return {homesByCity,pads,sites,draw,animate,refresh(){last=null},dispose(){dead=true;stream.dispose();trees.dispose();for(const kit of kits.values()){group.remove(kit.mesh);kit.dispose()}}}
}
