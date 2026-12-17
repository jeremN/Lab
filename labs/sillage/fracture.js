// Split by triangle centroid. Keep normals, ambient occlusion and material data.
export function split(mesh,test){
 const kept=[],removed=[],p=mesh.points
 let x=0,y=0,z=0
 for(let i=0;i<mesh.faces.length;i+=3){
  const a=mesh.faces[i],b=mesh.faces[i+1],c=mesh.faces[i+2]
  const mean=k=>(p[10*a+k]+p[10*b+k]+p[10*c+k])/3
  const u=mean(0),v=mean(1),w=mean(2)
  if(test(u,v,w,a)){removed.push(a,b,c);x+=u;y+=v;z+=w}
  else kept.push(a,b,c)
 }
 if(!removed.length)return {body:mesh}
 const count=removed.length/3
 x/=count;y/=count;z/=count
 const points=new Float32Array(10*removed.length)
 removed.forEach((v,i)=>{
  points.set(p.subarray(v*10,v*10+10),i*10)
  points[i*10]-=x;points[i*10+1]-=y;points[i*10+2]-=z
 })
 return {body:{armor:mesh.armor,rig:mesh.rig,points:p,faces:new Uint32Array(kept)},x,y,
  debris:{points,faces:Uint32Array.from(removed,(_,i)=>i)}}
}
export function fracture(mesh,event){
 const side=event.side
 if(event.type==='engine')return split(mesh,(x,y)=>x< -1.35&&side*y>0)
 const center=event.axial*.95
 if(mesh.armor?.length){
  const plate=mesh.armor.filter(p=>p.side===side).sort((a,b)=>Math.abs(a.x-center)-Math.abs(b.x-center))[0]
  if(plate&&Math.abs(plate.x-center)<.52){
   const cut=split(mesh,(_x,_y,_z,i)=>i>=plate.start&&i<plate.end)
   cut.body.armor=mesh.armor.filter(p=>p!==plate)
   return cut
  }
 }
 return split(mesh,(x,y,z)=>side*y>.06&&(x-center)**2+(.26-z)**2<.109+.033*Math.sin(x*63+z*48+event.born))
}
