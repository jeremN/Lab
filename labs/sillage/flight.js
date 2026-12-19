// Heights use the same units as the tactical map. The fleets sail in z=0.
const {sin,cos,hypot,min,max,abs,atan2,sqrt}=Math
export const distance3=(a,b)=>hypot(a.x-b.x,a.y-b.y,(a.z??0)-(b.z??0))

export function eject(m,side,phase){
 const pitch=m.swarm?.67*sin(phase):side*.4+.11
 const speed=9*cos(pitch)
 m.phase=phase
 m.z=(m.owner.z??0)+Math.sign(pitch||1)*m.owner.r*.31
 m.vz=(m.owner.vz||0)+9*sin(pitch)
 m.vx=m.owner.vx+speed*cos(m.a)
 m.vy=m.owner.vy+speed*sin(m.a)
 m.pitch=pitch
 m.radius=m.swarm?.105:.21
}

export function steer(m,dt){
 const b=m.target,age=(m.swarm?5.8:5)-m.life
 if(b.hp&&age>(m.swarm?m.delay:.14)){
  const lead=min(.85,distance3(m,b)/27)
  const dx=b.x+(b.vx||0)*lead-m.x,dy=b.y+(b.vy||0)*lead-m.y
  const dz=(b.z||0)+(b.vz||0)*lead-m.z
  // Bias thrust against transverse velocity so the round can arrest
  // its climb before reaching the target, including short-range shots.
  const lag=min(.48,hypot(dx,dy,dz)/24)
  const u=dx-lag*m.vx,v=dy-lag*m.vy,w=dz-lag*m.vz
  const turn=atan2(v,u)-m.a
  m.a+=max(-dt*3,min(dt*3,atan2(sin(turn),cos(turn))))
  const pitch=atan2(w,hypot(u,v))
  m.pitch+=max(-dt*3,min(dt*3,pitch-m.pitch))
 }
 const thrust=47*dt
 m.vx+=thrust*cos(m.pitch)*cos(m.a)
 m.vy+=thrust*cos(m.pitch)*sin(m.a)
 m.vz+=thrust*sin(m.pitch)
 const speed=hypot(m.vx,m.vy,m.vz)
 if(speed>27){m.vx*=27/speed;m.vy*=27/speed;m.vz*=27/speed}
}

// Sweep in the moving target's local frame. Return the first fraction of the
// step inside its ellipsoid, including initial overlap and tangential contact.
export function entry(a,b,q,padding=0,moving=false){
 const x0=moving?q.prevX??q.x:q.x,y0=moving?q.prevY??q.y:q.y
 const u=a.x-x0,v=a.y-y0,z=(a.z??0)-(q.z??0)
 const dx=b.x-q.x-u,dy=b.y-q.y-v,dz=(b.z??0)-(a.z??0)
 const round=q.stone||q.kind==='station',shield=q.shield>0
 const rx=(q.ark?9.9:round?q.r:q.r*1.35)+padding
 const ry=(q.ark?3:round?q.r:q.r*(shield?.94:.69))+padding
 const rz=(q.ark?2.45:round?q.r:q.r*(shield?.81:.51))+padding
 if(abs(z)>rz+abs(dz)||abs(u)>rx+abs(dx)||abs(v)>rx+abs(dy))return Infinity
 const angle=round||q.ark?0:q.a||0,c=cos(angle),s=sin(angle)
 const X=(u*c+v*s)/rx,Y=(v*c-u*s)/ry,Z=z/rz
 const U=(dx*c+dy*s)/rx,V=(dy*c-dx*s)/ry,W=dz/rz
 const C=X*X+Y*Y+Z*Z-1
 if(C<=0)return 0
 const A=U*U+V*V+W*W,B=X*U+Y*V+Z*W,D=B*B-A*C
 if(!A||B>=0||D<0)return Infinity
 const t=C/(-B+sqrt(D))
 return t<=1?t:Infinity
}
export function canIntercept(p,m,rocks){
 return distance3(m,p)<=12&&!rocks.some(q=>q.hp>0&&entry(p,m,q)<1)
}
export function sweep(m,dt,rocks,ships){
 const end={x:m.x+m.vx*dt,y:m.y+m.vy*dt,z:m.z+m.vz*dt}
 let first=Infinity,body=null
 for(const list of [rocks,ships])for(const q of list){
  if(!q.hp||(!q.stone&&(q.id>0)===(m.owner.id>0)))continue
  const at=entry(m,end,q,m.radius,true)
  if(at<first){first=at;body=q}
 }
 const travel=min(1,first)*dt
 m.x+=m.vx*travel;m.y+=m.vy*travel;m.z+=m.vz*travel
 return body
}
