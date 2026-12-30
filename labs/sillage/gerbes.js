// Fixed GPU budget. Each hot shard is a ballistic streak with a fading tail.
export function gerbes(T,scene){
 const V=T.Vector3,cap=matchMedia('(pointer:coarse)').matches?144:300
 const geometry=new T.BufferGeometry(),color=new T.Color()
 const point=new T.BufferAttribute(new Float32Array(cap*6),3)
 const tint=new T.BufferAttribute(new Float32Array(cap*6),3)
 geometry.setAttribute('position',point);geometry.setAttribute('color',tint)
 const streaks=new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 streaks.frustumCulled=false;scene.add(streaks)
 const glow=new T.PointLight(0xff9b54,0,13);scene.add(glow)
 const texture=document.createElement('canvas');texture.width=texture.height=128
 const ctx=texture.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [k,v] of [[0,'#fffefa'],[.11,'#ffec96'],[.31,'#ff8134a0'],[.6,'#ff39142c'],[1,'#ff240000']])g.addColorStop(k,v)
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(texture)
 const flashes=Array.from({length:6},()=>{
  const f=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  f.visible=false;scene.add(f);return f
 })
 const sparks=Array.from({length:cap},()=>({p:new V(),v:new V(),trail:new V(),life:0}))
 let head=0,index=0,focus=null,cool=0
 function hit(p,ship,heavy,cinema){
  const u=ship.userData,n=p.clone().sub(ship.position).normalize()
  const f=flashes[index++%flashes.length]
  f.visible=true;f.position.copy(p);f.userData={v:u.velocity.clone(),age:0,size:heavy?12:5}
  for(let i=0;i<(heavy?80:26);i++){
   const k=sparks[head++%cap]
   k.p.copy(p);k.trail.randomDirection().addScaledVector(n,.55).normalize().multiplyScalar(3+Math.random()*(heavy?19:11))
   k.v.copy(u.velocity).add(k.trail);k.life=k.duration=.21+Math.random()*(heavy?1.18:.64)
  }
  if(cinema&&cool<=0){
   const side=new V().crossVectors(n,new V(0,0,1))
   if(side.lengthSq()<.01)side.set(1,0,0)
   focus={ship,n,side:side.normalize(),age:0};cool=3
  }
 }
 function update(dt){
  cool-=dt;let count=0,max=0
  for(const k of sparks)if(k.life>0&&(k.life-=dt)>0){
   k.p.addScaledVector(k.v,dt)
   const {x,y,z}=k.p,t=k.life/k.duration,s=.075*t
   color.setRGB(t*1.7,t*t*1.02,t**4*.62)
   point.setXYZ(count,x,y,z);tint.setXYZ(count++,color.r,color.g,color.b)
   point.setXYZ(count,x-s*k.trail.x,y-s*k.trail.y,z-s*k.trail.z);tint.setXYZ(count++,0,0,0)
  }
  geometry.setDrawRange(0,count);point.needsUpdate=tint.needsUpdate=true
  for(const f of flashes)if(f.visible){
   const d=f.userData;d.age+=dt
   f.position.addScaledVector(d.v,dt)
   f.scale.setScalar(d.size*(.4+1.6*d.age))
   f.material.opacity=Math.exp(-d.age*6.8)
   f.visible=d.age<.78
   const power=f.material.opacity*d.size
   if(power>max){max=power;glow.position.copy(f.position)}
  }
  glow.intensity=max*2.7
 }
 function view(camera,dt){
  if(!focus)return
  const {ship,n,side}=focus
  focus.age+=dt
  const t=focus.age/1.1
  if(t>=1){focus=null;return}
  const blend=Math.min(1,t*6,(1-t)*5)
  const p=ship.position.clone().addScaledVector(n,10).addScaledVector(side,(9+t*5)/Math.min(1,camera.aspect))
  p.z+=4
  const q=camera.quaternion.clone(),start=camera.position.clone()
  camera.position.copy(p);camera.lookAt(ship.position)
  camera.quaternion.slerp(q,1-blend);camera.position.lerp(start,1-blend)
 }
 function reset(){focus=null;cool=0;for(const k of sparks)k.life=0;for(const f of flashes)f.visible=false;update(0)}
 return {hit,view,update,reset}
}
