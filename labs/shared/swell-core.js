// One dependency-free source for classic scripts, module imports and workers.
;(function(root){
 'use strict'
 const waves=Object.freeze([
  [.11,.63,1.14,.097],[-.32,1.28,1.62,.118],[1.33,1.41,2.1,.066],
  [-.49,2.4,2.69,.048],[3.77,1.38,3.3,.028]
 ].map(Object.freeze))
 const unit=x=>Math.max(0,Math.min(1,x))
 // Energy transport through a sheltered stretch with exponential damping.
 function propagate(power,distance,damping=.08,shelter=0){
  return Math.max(0,power)*(1-unit(shelter))*Math.exp(-Math.max(0,distance)*Math.max(0,damping))
 }
 function energy(height,depth=1,shelter=0){
  return unit(height*height*unit(depth*4)*(1-unit(shelter)))
 }
 function foam(previous,power,dt,decay=1.6){
  const next=Math.max(unit(power),propagate(unit(previous),dt,decay))
  return next<.001?0:next
 }
 // Project the wind drift onto the local shoreline tangent.
 function coastal(x,y,gx,gy,depth){
  const n=Math.hypot(gx,gy)
  if(n<1e-6)return [x,y]
  const loss=(x*gx+y*gy)/(n*n)*unit(1-depth)*unit(n*8)
  return [x-loss*gx,y-loss*gy]
 }
 // Differential loading, bounded by the local peak. Equal water levels
 // produce no bending moment even in a large, uniform swell.
 function shear(a,b,span=1){
  return Math.min(1,Math.abs(a-b)/Math.max(.25,span))
 }
 function shoal(column){return unit(1-column*2)}
 function level(x,z,time,swell=1,surge=0,wind=Math.PI/2){
  const dx=Math.cos(wind),dz=Math.sin(wind)
  const across=x*dz-z*dx,along=x*dx+z*dz
  let y=0
  for(let i=0;i<waves.length;i++){
   const w=waves[i]
   y+=w[3]*Math.sin(w[0]*across+w[1]*along-w[2]*time)
  }
  let h=(y+.52*y*y-.01)*swell
  if(surge){
   const d=along-time*3,front=d-40*Math.floor(d/40)-20
   h+=surge*Math.exp(-front*front*.33)
  }
  return h
 }
 function attitude(x,z,t,s,r,surge=0,wind=Math.PI/2){
  const left=level(x-r,z,t,s,surge,wind),right=level(x+r,z,t,s,surge,wind)
  const back=level(x,z-r,t,s,surge,wind),front=level(x,z+r,t,s,surge,wind)
  return [(left+right+front+back)*.25,Math.atan2(back-front,2*r),Math.atan2(right-left,2*r)]
 }
 // 24-second periodic forcing for height-field boundaries. Avoid discontinuity
 // when the simulation wraps its clock or resumes a previously saved beach.
 function boundary(t,amplitude,storm=0){
  return (amplitude+(.33+.11*Math.cos(t*Math.PI/6))*storm)*(.78*Math.sin(t*Math.PI/2)+.22*Math.sin(t*Math.PI/3))
 }
 const waveGLSL=`
 vec3 labWave(vec2 pos,float clockTime,float amount,vec2 flow,float surgeHeight){
  vec2 crossFlow=vec2(flow.y,-flow.x);
  float h=0.,angle;
  vec2 k,slope=vec2(0.);
  ${waves.map(([a,b,f,h])=>`
  k=crossFlow*${a}+flow*${b};
  angle=dot(k,pos)-clockTime*${f};
  h+=${h}*sin(angle);
  slope+=k*${h}*cos(angle);`).join('')}
  slope*=amount*(1.+1.04*h);
  h=amount*(h+.52*h*h-.01);
  if(surgeHeight!=0.){
   float d=mod(dot(pos,flow)-clockTime*3.,40.)-20.;
   float ridge=surgeHeight*exp(-d*d*.33);
   h+=ridge;
   slope-=flow*.66*d*ridge;
  }
  return vec3(h,slope);
 }`
 root.LabSwell=Object.freeze({shear,coastal,shoal,waves,level,attitude,boundary,energy,propagate,foam,waveGLSL})
})(globalThis)
