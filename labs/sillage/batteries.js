// Geometry lives in the same dynamic vertex tail as the radiator cassette.
// Distinct spans let the bearing traverse without pitching the turret body.
export function batteries(kind,built,detail,{vertices,panel,loft,shell,steel,coal,silver,paint}){
 const mounts=[],dread=kind==='dread'
 const seats=kind==='kite'?[[.313,.481,.204]]:dread?(built?[[-.417,.705,.227],[.103,.529,.119]]:[[-.45,.61,.296],[.01,.489,.203]]):[[.317,.421,.15]]
 const tube=(x,y,z,end,r,color)=>loft(y,z,[[x,r,r],[end,r,r]],color,1)
 for(const side of [-1,1])for(const [x,width,floor] of seats){
  const y=width*side,z=floor+.105
  panel(x,y,floor+.022,.183,.09,.04,coal)
  // Sliding central sleeve keeps the raised cradle attached at full traverse.
  const start=vertices.length
  panel(x,y,floor+.015,.105,.052,.054,steel)
  loft(y,z-.027,[[x-.098,.071,.047],[x-.039,.103,.069],[x+.084,.091,.053]],steel)
  loft(y,z+.022,[[x-.101,.063,.029],[x-.041,.099,.051],[x+.094,.077,.037],[x+.115,.062,.025]],shell)
  panel(x-.041,y,z+.073,.053,.047,.005,paint)
  for(const s of [-1,1])panel(x+.015,y+s*.092,z,.084,.013,.028,coal)
  const barrels=vertices.length
  for(const s of [-1,1]){
   const w=y+.039*s
   tube(x+.042,w,z,x+.193,.029,steel)
   tube(x+.189,w,z,x+.219,.031,silver)
   tube(x+.211,w,z,x+.46,.018,coal)
   if(detail){
    tube(x+.387,w,z,x+.445,.022,steel)
    tube(x+.445,w,z,x+.462,.021,silver)
    tube(x+.461,w,z,x+.463,.014,coal)
   }
  }
  mounts.push({x,y,z,side,start,barrels,end:vertices.length})
 }
 return mounts
}

// Local signed bearing, elevation and time since last shot. Always rebuild
// from the bind pose, including normals whose length carries baked occlusion.
export function aimBatteries(mesh,command){
 const rig=mesh?.rig
 if(!rig?.mounts)return false
 const p=mesh.points,rest=rig.rest??=p.slice(rig.offset)
 let changed=false
 for(const m of rig.mounts){
  const {bearing=0,pitch=0,age=1}=command(m)
  const yaw=m.side*Math.min(2.78,Math.max(-.28,m.side*Math.atan2(Math.sin(bearing),Math.cos(bearing))))
  const lift=Math.min(1,Math.abs(yaw)*2.1)*.067
  const recoil=age>=0&&age<.24?.046*Math.sin(Math.min(1,age/.033)*Math.PI/2)*(1-age/.24)**2:0
  const tilt=Math.min(.59,Math.max(0,pitch))+.07*Math.abs(Math.sin(yaw))
  if(m.yaw===yaw&&m.tilt===tilt&&m.recoil===recoil)continue
  Object.assign(m,{yaw,tilt,recoil});changed=true
  if(!yaw&&!tilt&&!recoil){
   p.set(rest.subarray(m.start-rig.offset,m.end-rig.offset),m.start)
   continue
  }
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(tilt),b=Math.sin(tilt)
  for(let i=m.start;i<m.end;i+=10){
   const j=i-rig.offset,barrel=i>=m.barrels
   const x=rest[j]-m.x-(barrel?recoil:0),y=rest[j+1]-m.y,z=rest[j+2]-m.z
   const nx=rest[j+3],ny=rest[j+4],nz=rest[j+5]
   const u=barrel?a*x-b*z:x,n=barrel?a*nx-b*nz:nx
   p[i]=m.x+c*u-s*y;p[i+1]=m.y+s*u+c*y;p[i+2]=m.z+lift+(barrel?b*x+a*z:z)
   p[i+3]=c*n-s*ny;p[i+4]=s*n+c*ny;p[i+5]=barrel?b*nx+a*nz:nz
  }
 }
 if(changed)rig.version++
 return changed
}
