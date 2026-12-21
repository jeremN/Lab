'use strict'
// Tiles share the bathymetry grid so neighbouring islands can merge at low tide.
function tropics(T,scene,rand,small){
 const stone=new T.DodecahedronGeometry(1,0),leaf=new T.MeshLambertMaterial()
 const ground=new T.MeshLambertMaterial({vertexColors:true}),obj=new T.Object3D(),color=new T.Color()
 const step=small?4:3,size=step*32
 for(let u=0;u<W;u+=size)for(let v=0;v<H;v+=size){
  if(!isles.some(([x,z,r,s])=>x+r*1.6>=u&&x-r*1.6<=u+size&&z+s*1.6>=v&&z-s*1.6<=v+size))continue
  const pos=[],rgb=[],faces=[],plants=[]
  function part(c,x,y,z,w,h,d,a=0,b=0){
   obj.position.set(x,y,z);obj.rotation.set(0,-a,b,'YXZ')
   obj.scale.set(w,h,d);obj.updateMatrix()
   plants.push([obj.matrix.clone(),c])
  }
  for(let j=0;j<=32;j++)for(let i=0;i<=32;i++){
   const x=u+step*i,z=v+step*j,k=j*33+i,h=bed[idx(x,z)]
   const cliff=x>1200&&Math.abs(x-1240)>36
   const rise=cliff?max(0,min(1,(h-.24)*4)):0
   const base=h*6.5+rise*(10+4*cos(x*.17)+3*sin(z*.13)),y=riverBed(x,z,base)
   pos.push(x,y,z)
   color.set(h<-.08?0x96b996:h<.24?0xefd599:rise>0&&rise<.86?0x8c785d:0x7d983e)
   rgb.push(...color.multiplyScalar(.83+rand()*.21).toArray())
   if(i&&j&&max(y,pos[(k-1)*3+1],pos[(k-33)*3+1],pos[(k-34)*3+1])>-3)
    faces.push(k-34,k-1,k,k-34,k,k-33)
   if(y!==base||i===32||j===32||h<-.48||h<.04&&Math.abs(x-1420)<13)continue
   if(trip.ports.some(([a,b])=>Math.abs(a-x)<36&&z>b-65&&z<b+10))continue
   if(h<.24){
    if(rand()<.088){
     const r=.7+rand()*1.7
     part(h<-.16?0xdf916b:0x89765c,x,y-.6,z,r,r*.75,r*1.25,rand()*6)
    }
    continue
   }
   if(rand()>(small?.57:.36))continue
   const r=2+rand()*4,a=rand()*6.28
   if(rise>.05&&rise<.82){part(0x736856,x,y-2,z,r,r+3,r*.88,a);continue}
   part(0x463624,x,y+2,z,.63,4,.65,a,.14)
   if(rand()<.12){
    for(let n=0;n<7;n++){
     const angle=a+n*.9
     part(n%2?0x7dad32:0x438433,x+3*cos(angle),y+6,z+3*sin(angle),4,.52,1.26,angle,rand()*.6-.4)
    }
   }else{
    part(0x184932,x,y+3,z,r,r*.86,r,a)
    part(rand()<.5?0x51842b:0x307443,x+1,y+4+r*.36,z-1,r*.91,r*.84,r*.9,a)
    part(rand()<.5?0x95ac36:0x649739,x+2,y+4+r*.94,z-1,r*.63,r*.48,r*.6,a)
   }
  }
  if(!faces.length)continue
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  const land=new T.Mesh(geo,ground)
  land.receiveShadow=true;scene.add(land)
  if(!plants.length)continue
  const grove=new T.InstancedMesh(stone,leaf,plants.length)
  plants.forEach(([m,c],i)=>{grove.setMatrixAt(i,m);grove.setColorAt(i,color.set(c))})
  grove.castShadow=grove.receiveShadow=true;scene.add(grove)
 }
}

function breakers(T){
 const data=new Uint8Array(128*128),map=new T.DataTexture(data,128,128,T.RedFormat)
 map.magFilter=map.minFilter=T.LinearFilter
 function dab(x,z,r,intensity){
  x+=64-p.x;z+=64-p.y
  for(let j=max(0,floor(z-r));j<=min(127,z+r);j++)
   for(let i=max(0,floor(x-r));i<=min(127,x+r);i++){
    const k=j*128+i
    data[k]=max(data[k],intensity*max(0,1-((x-i)**2+(z-j)**2)/(r*r)))
   }
 }
 function update(){
  data.fill(0)
  for(const q of trail){
   const f=t-q.t,r=4+f*7+sin(f*4+q.t*9),power=LabSwell.foam(LabSwell.energy(q.v/21,depth(q.x,q.y)),0,f,.32)*max(0,1-f/6)
   dab(q.x+cos(q.a)*r,q.y+sin(q.a)*r,2+f,245*power)
   dab(q.x,q.y,5+f,155*power)
  }
  for(let i=-10;i<16;i++)for(const side of [-1,1]){
   const x=i*rigs[rig].length,z=side*(7-max(0,i-5)*.49)*rigs[rig].width
   dab(p.x+x*cos(p.a)-z*sin(p.a),p.y+x*sin(p.a)+z*cos(p.a),3,255*min(1,p.v/18))
  }
  for(const ship of fleet.ships){
   if(ship.hidden||ship.away>t||ship.base&&!lineBattle&&!trip.log.raids||hypot(ship.x-p.x,ship.y-p.y)>82)continue
   const c=cos(ship.a),s=sin(ship.a)
   for(let j=0;j<12;j++)for(const side of [-1,1]){
    const len=8+j*2,w=3+j*.52
    dab(ship.x-c*len+s*side*w,ship.y-s*len-c*side*w,2+j*.24,172-j*12)
   }
  }
  map.needsUpdate=true
 }
 return {map,update}
}
