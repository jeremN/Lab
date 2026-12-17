// Pivots match the gill roots and stingers in models/sillage/chrysalide.py.
const hinges=[[-.74,.35],[-.26,.4],[.22,.32],[.7,.145],[-.54,.72],[.27,.53]]
export function openHive({rig,points},amount,age){
 const recoil=age>=0&&age<.4?Math.sin(Math.PI*age/.4):0
 if(amount===rig.open&&recoil===rig.recoil)return false
 rig.rest??=points.slice(rig.offset)
 rig.open=amount;rig.recoil=recoil
 for(const {id,start,end,side} of rig.petals){
  const n=Math.abs(id)-1,[x,y]=hinges[n],sting=n>=4
  const angle=side*amount*(sting?.63:-.35+.032*n)
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let i=start*10;i<end*10;i+=10){
   const j=i-rig.offset,p=rig.rest
   const dx=p[j]-x-(sting?.08*recoil:0),dy=p[j+1]-side*y
   points[i]=x+c*dx-s*dy
   points[i+1]=side*y+s*dx+c*dy
   points[i+2]=p[j+2]+(sting?0:Math.sign(p[j+2])*.044*amount)
   points[i+3]=c*p[j+3]-s*p[j+4]
   points[i+4]=s*p[j+3]+c*p[j+4]
  }
 }
 rig.version++
 return true
}

// Three diverging paths. The two side chambers clear the spines first.
export function launchPath(index,seconds){
 const t=(seconds-.84-.24*index)/2.05
 if(t<=0||t>=1)return null
 const side=[1,-1,0][index],s=t*t
 return {
  x:(side?-.47:.12)+.52*t+2.55*s,
  y:side*(.56+.95*t+.52*s),
  z:side?.04+.17*t:.18+.55*t+.14*s,
  yaw:Math.atan2(side*(.95+1.04*t),.52+5.1*t),
  pitch:Math.atan2(side?.17:.55+.28*t,.52+5.1*t),
  scale:.115*Math.min(1,t*7,(1-t)*6)
 }
}

export function broodDisplay(T,body,makeLarva){
 const group=new T.Group()
 body.add(group)
 const larvae=[],lights=[]
 for(const side of [-1,1]){
  const lamp=new T.PointLight(0xff721d,0,1.05,2)
  group.add(lamp);lights.push(lamp)
  lamp.position.set(-.6,.81*side,.025)
 }
 const geometry=makeLarva()
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.36,roughness:.36})
 for(let i=0;i<3;i++){
  const mesh=new T.Mesh(geometry,material)
  mesh.receiveShadow=true
  group.add(mesh);larvae.push(mesh)
 }
 return (seconds,opening)=>{
  group.visible=opening>0
  let count=0
  for(const lamp of lights){
   lamp.position.x=-.73+1.65*Math.min(1,seconds/2.5)
   lamp.intensity=.084*opening
  }
  larvae.forEach((mesh,i)=>{
   const p=launchPath(i,seconds)
   mesh.visible=!!p
   if(!p)return
   count++
   mesh.position.set(p.x,p.y,p.z)
   mesh.rotation.set(-p.yaw*.45,-p.pitch,p.yaw,'ZYX')
   mesh.scale.setScalar(p.scale)
  })
  return count
 }
}
