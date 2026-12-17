'use strict'
function navigationLights(T,scene,hull,traffic,sun,ambient,small){
 const phase={value:new T.Vector3()},light=new T.PointLight(0xff9d42,0,38,1.3)
 light.position.set(-11,13,0);hull.add(light)
 const pixels=document.createElement('canvas')
 pixels.width=pixels.height=64
 const c=pixels.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 for(const [at,color] of [[0,'#ffffe8'],[.09,'#ffec98'],[.2,'#ffac49b0'],[.5,'#ff772e44'],[1,'#ff772e00']])g.addColorStop(at,color)
 c.fillStyle=g;c.fillRect(0,0,64,64)
 const mat=new T.SpriteMaterial({map:new T.CanvasTexture(pixels),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 function lamp(parent,x,y,z,size){
  const m=new T.Sprite(mat)
  m.scale.set(size,size,1);m.position.set(x,y,z);m.renderOrder=7;parent.add(m)
 }
 for(const s of [-1,1])lamp(hull,-16.4,10,s*4,11)
 lamp(hull,1,29,0,8)
 for(const [x,z] of trip.ports){
  for(const s of [-1,1])lamp(scene,x+s*5,5,z-5,13)
  lamp(scene,x,14,z-43,17)
 }
 traffic.forEach(m=>lamp(m,-8,6,0,9))
 const glow=new T.Color(0xff7936),noon=new T.Color(0xffedd0),moon=new T.Color(0x719bff)
 function update(storm){
  const hour=skyHour(),angle=(hour-6)*Math.PI/12,elev=sin(angle)
  const day=max(0,min(1,(elev+.21)*2.65)),twilight=max(0,1-Math.abs(elev-.056)*3.2)
  phase.value.set(day,twilight,cos(angle))
  sun.color.copy(moon).lerp(noon,day).lerp(glow,twilight*.91)
  sun.intensity=(.75+day*1.52)*(1-.55*storm)
  sun.position.set(p.x+180*cos(angle),55+147*Math.abs(elev),p.y-104)
  ambient.color.set(0x7487cb).lerp(noon,day).lerp(glow,twilight*.43)
  ambient.intensity=.46+day*1.24-.37*twilight
  mat.opacity=min(1,1-day+twilight*.75+storm*.5)
  mat.visible=mat.opacity>.03
  light.intensity=small?0:mat.opacity*15
 }
 return {phase,update}
}
