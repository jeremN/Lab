// Fixed capacity, in-place integration in world units. The vertical axis is Y.
function fragmentPool(limit){
 const pieces=Array.from({length:limit},()=>({life:0}))
 let head=0
 return {
  clear(){for(const q of pieces)q.life=0;head=0},
  burst(x,y,z,count,speed,lift,life,random=Math.random){
   for(let i=0;i<Math.min(limit,count);i++){
    const a=6.2831853*random(),v=speed*(.35+.65*random())
    this.emit(x,y,z,Math.cos(a)*v,lift*(.35+random()),Math.sin(a)*v,life*(.6+.4*random()),a)
   }
  },
  emit(x,y,z,vx,vy,vz,life,spin){
   Object.assign(pieces[head],{x,y,z,vx,vy,vz,life,spin,age:0})
   head=(head+1)%limit
  },
  step(dt,gravity,water,draw){
   for(const q of pieces){
    if(q.life<=0)continue
    q.age+=dt;q.life-=dt
    q.x+=dt*q.vx;q.z+=dt*q.vz
    q.y+=dt*(q.vy-.5*gravity*dt);q.vy-=gravity*dt
    if(water){
     const surface=water(q.x,q.z)
     if(q.y<surface){
      q.vy=Math.abs(q.vy)*.21
      q.y=surface;q.vx*=.91;q.vz*=.91
     }
    }
    if(q.life>0)draw(q)
   }
  }
 }
}
