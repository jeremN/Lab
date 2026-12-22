import {metres} from './distances.js'
import {casing,roundScale} from './ordnance.js'
// Reuse geometry across the timeline, including when seeking backwards.
export function rushes(T,scene,flare){
 const radius=roundScale({swarm:true},metres)
 const pool={},body=new T.CylinderGeometry(.048,.051,.46,10),dart=casing(T,false)
 const streak=new T.CylinderGeometry(.018,.04,1,7)
 const alloy=new T.MeshStandardMaterial({vertexColors:true,metalness:.36,roughness:.43,side:T.DoubleSide})
 const fire=new T.MeshBasicMaterial({color:0xff9a32}),ice=new T.MeshBasicMaterial({color:0x68edff})
 const exhaust=new T.CylinderGeometry(.038,.088,1,16,1,true)
 const booster=new T.MeshStandardMaterial({color:0x565866,metalness:.52,roughness:.48})
 const plume=color=>new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{tint:{value:new T.Color(color)}},
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 tint; varying vec2 v;
   void main(){
    float core=smoothstep(.57,1.,v.y);
    float wave=.7+.3*cos(v.y*34.+.26*sin(v.x*37.7));
    gl_FragColor=vec4(mix(tint,vec3(1.),core*.85),v.y*wave*.84);
   }`
 })
 const amber=plume(0xff5609),blue=plume(0x219eff)
 let n
 function item(sprite){
  const key=sprite?'light':'solid'
  const k=n[key]++
  const list=pool[key]??=[]
  if(!list[k]){
   const o=sprite?new T.Sprite(flare.clone()):new T.Mesh(body,alloy)
   scene.add(o);list.push(o)
  }
  return list[k]
 }
 return frame=>{
  n={solid:0,light:0}
  if(frame){
   const {p,shots,flashes}=frame
   for(const m of shots){
    const c=Math.cos(m.a),s=Math.sin(m.a),x=m.x-p.x,z=m.y-p.y
    function piece(geo,mat,offset,len){
     const o=item(false)
     o.geometry=geo;o.material=mat;o.position.set(x+c*offset,0,z+s*offset)
     o.rotation.set(0,-m.a,-Math.PI/2,'YXZ')
     const width=m.type==='swarm'?radius/.36:1
     o.scale.set(width,len,width)
    }
    const hot=m.type==='swarm'?m.boost:m.type==='gun'
    if(m.type==='swarm'){
     const missile=item(false)
     missile.geometry=dart;missile.material=alloy
     missile.position.set(x,0,z);missile.scale.setScalar(radius)
     missile.rotation.set(frame.time*2,-m.a,0,'YXZ')
     if(m.boost)piece(body,booster,-1.23*radius,radius)
    }
    const l=m.length??(m.type==='rail'?3.4:m.type==='swarm'?radius*3:.4)
    const end=m.type==='swarm'?radius*(m.boost?1.46:1):0
    if(m.type==='swarm')piece(exhaust,hot?amber:blue,-end-l/2,l)
    else piece(streak,hot?fire:ice,-end-l/2,l)
    if(m.path)for(let i=0;i<m.path.length;i++){
     const a=m.path[i],t=(i+1)/m.path.length
     const o=item(true)
     o.position.set(a.x-p.x,0,a.y-p.y);o.scale.setScalar(.086-.052*t)
     o.material.color.setHex(0x779dcc);o.material.opacity=t*.36
    }
    const lamp=item(true)
    lamp.position.set(x-c*end,0,z-s*end);lamp.scale.setScalar(m.type==='swarm'?.09:.52)
    lamp.material.color.copy((hot?fire:ice).color);lamp.material.opacity=1
   }
   for(const f of flashes){
    const o=item(true)
    o.position.set(f.x-p.x,.1,f.y-p.y);o.scale.setScalar(f.r*(.65+f.age))
    o.material.color.setHex(0xff912e);o.material.opacity=Math.max(0,1-f.age/.85)
   }
  }
  for(const key in n)pool[key]?.forEach((o,i)=>o.visible=i<n[key])
 }
}
