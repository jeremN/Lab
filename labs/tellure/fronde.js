import {aim,shot,clearance} from './fronde.mjs'
const T=THREE,V=T.Vector3
const names={sun:'Soleil',home:'Tellure',moon:'Lune',world:'Planète',star:'Étoile'}
export function sling(scene,camera,stone){
 const group=new T.Group()
 scene.add(group)
 function line(color,opacity){
   const o=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color,opacity,transparent:true,depthTest:false}))
   o.frustumCulled=false;o.renderOrder=10;group.add(o)
   return data=>{
     const g=o.geometry
     if(!g.attributes.position)g.setAttribute('position',new T.BufferAttribute(new Float32Array(1800),3))
     g.attributes.position.array.set(data);g.attributes.position.needsUpdate=true
     g.setDrawRange(0,data.length/3)
   }
 }
 const guide=line(0x7aeaff,.62),band=line(0xffaa44,1),trail=line(0xffdc77,1)
 const gap=line(0x95ffe1,.58)
 const target=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:0x95ffe1,side:T.DoubleSide,depthTest:false,transparent:true}))
 target.renderOrder=11;group.add(target)
 const marker=new T.Mesh(stone,new T.MeshBasicMaterial({color:0xffba57}))
 group.add(marker)
 let start,rock,track,min,time,last,info,index=1
 const sizes=[.08,.24,.63]
 function clear(){
   gap([]);target.visible=false
   start=rock=null;group.visible=false;guide([]);band([]);trail([])
 }
 clear()
 function point(e,y){
   const ray=new T.Raycaster()
   ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera)
   return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-y),new V())
 }
 function begin(e,list){
   clear()
   if(list.length>=16)return '16 corps · Annule une pose'
   const p=point(e,list[1].y)
   if(!p||list.some(o=>p.distanceTo(o)<o.r+sizes[index]))return 'Choisis un point dans le vide'
   start=p;marker.visible=group.visible=true;last=-Infinity
   marker.position.copy(p);marker.scale.setScalar(Math.max(.34,sizes[index]))
   return info='Tire en arrière puis relâche'
 }
 function drag(e,list,release=false){
   if(!start)return
   const p=point(e,start.y)
   if(!p||start.distanceTo(p)<.5){
     guide([]);band([]);gap([]);target.visible=false
     if(release)clear()
     return
   }
   band([...start.toArray(),...p.toArray()])
   const b=shot(list[0],start,p,sizes[index])
   if(!release&&performance.now()-last<65)return info
   last=performance.now()
   const f=aim(list,b)
   guide(f.path)
   target.visible=!release&&(!f.contact||f.contact==='home')
   target.position.fromArray(f.closest);target.quaternion.copy(camera.quaternion)
   gap(target.visible?f.closest:[])
   info=f.contact?'Impact prévu · '+(names[f.contact]||'Fragment'):'Survol · '+f.min.toFixed(2)+' rayons de Tellure'
   if(!release)return info
   band([]);start=null;rock=b;time=0;min=Infinity;track=[b.x,b.y,b.z]
   return b
 }
 function step(dt,list){
   if(!rock)return
   time+=dt
   marker.position.copy(rock)
   min=Math.min(min,clearance(rock,list[1]))
   if(time*12>=track.length/3||!list.includes(rock)){
     track.push(rock.x,rock.y,rock.z);trail(track)
   }
   if(!list.includes(rock)||time>=24){
     const miss=list.includes(rock)
     rock=null;marker.visible=false
     if(miss)return 'Fin du suivi · Tellure à '+min.toFixed(2)+' rayons au plus près'
   }
 }
 return {begin,drag,clear,step,cancel(){if(start)clear()},
   hit(a,b){if(b===rock)return (names[a.kind]||'Fragment')+' touché'+(['world','moon','home','star'].includes(a.kind)?'e':'')},
   cycle(){index=(index+1)%sizes.length},get size(){return ['Petit','Moyen','Géant'][index]},
   get active(){return !!start},get flying(){return !!rock}}
}
