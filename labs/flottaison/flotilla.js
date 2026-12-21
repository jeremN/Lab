import {attitude} from './sea.js'
import {animateBuilding} from './shipyard.js'

// Naval positions use the same four bearings as the tactical panel.
export function flotilla(T,scene,models){
 const group=new T.Group()
 scene.add(group)
 const raiders=Array.from({length:4},()=>models.raider.clone())
 const visitor=models.ark.clone()
 group.add(visitor)
 const ark=models.ark.clone(),tug=models.tug.clone()
 const shell=new T.Mesh(new T.SphereGeometry(.09,7,5),new T.MeshBasicMaterial({color:0xffe684}))
 const volley=Array.from({length:10},()=>shell.clone())
 const flashes=volley.map(()=>new T.Mesh(new T.IcosahedronGeometry(.42),new T.MeshBasicMaterial({color:0xff691f,transparent:true})))
 group.add(...raiders,ark,tug,...volley,...flashes)
 const target=new T.Vector3(),vec=new T.Vector3()
 let last,start
 function bearing(out,v,r){
  const a=v.side*Math.PI*.5+Math.PI-.17
  return out.set(Math.cos(a)*(r+1.6*v.range),0,Math.sin(a)*(r+1.6*v.range))
 }
 function afloat(mesh,t,u){
  const {x,z}=mesh.position
  const [y,rx,rz]=attitude(x,z,t,u.swell.value,.8,u.surge.value,u.wind.value,u.front.value)
  mesh.position.y=y;mesh.rotation.x=rx;mesh.rotation.z=rz
  animateBuilding(mesh,t)
 }
 return (g,objects,r,t,u,still,hidden)=>{
  group.visible=!hidden
  if(hidden)return []
  const {colonies,skirmish,firing}=g.world
  const neighbor=g.society.cities.find(q=>q.id===g.sea.id)
  visitor.visible=!!neighbor
  if(neighbor){
   visitor.position.set(.84*r,0,-.96*r)
   visitor.rotation.y=-.63
   visitor.scale.setScalar(.85+neighbor.people/250)
   afloat(visitor,t,u)
  }
  const c=colonies.find(c=>c.id===g.sea.id)
  ark.visible=!!c
  if(c){
   ark.scale.setScalar(.85+.2*c.level);ark.position.set(-r*.76,0,-r*.91)
   afloat(ark,t,u)
  }
  tug.visible=!!c&&g.ocean.ships.some(v=>!v.kind)
  if(tug.visible){
   tug.position.copy(ark.position).multiplyScalar(.7+Math.sin(t*.43)*.13)
   tug.rotation.y=-.87+(Math.cos(t*.43)>0?Math.PI:0);afloat(tug,t,u)
  }
  for(const [side,mesh] of raiders.entries()){
   const v=skirmish?.raiders.find(q=>q.side===side)
   mesh.visible=!!v
   if(!v)continue
   bearing(mesh.position,v,r)
   mesh.rotation.y=-side*Math.PI*.5+.17
   afloat(mesh,t,u)
  }
  if(firing!==last){last=firing;start=t}
  for(let i=0;i<volley.length;i++){
   const m=volley[i],f=flashes[i],shot=firing?.shots[i]
   const phase=still?.62:(t-start-i*.095)*.85
   f.visible=m.visible=false
   if(!shot||phase<0||phase>1.45)continue
   bearing(target,shot,r)
   vec.copy(objects.get(shot.from)?.deck.position||objects.get(1).deck.position)
   vec.y+=1.38
   if(phase<=1){
    m.visible=true
    m.position.lerpVectors(vec,target,phase);m.position.y+=5*phase*(1-phase)
   }else{
    f.visible=true;f.position.copy(target);f.position.y=.4
    f.scale.setScalar(1+3*(phase-1));f.material.opacity=1-(phase-1)/.45
   }
  }
  return [...raiders,tug].filter(m=>m.visible)
 }
}
