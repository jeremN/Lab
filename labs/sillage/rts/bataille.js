import {plume} from './panache.js'
const T=window.THREE
// Pooled fields. Camera-space rim plus a travelling pulse at the intercepted round.
export function theatre(scene){
 const bubbles=[],sphere=new T.SphereGeometry(65,32,20)
 const marker=new T.InstancedMesh(new T.ConeGeometry(.28,1,5),new T.MeshStandardMaterial({roughness:.48,emissive:0x20242d}),256)
 marker.geometry.rotateZ(-Math.PI/2)
 marker.frustumCulled=false
 scene.add(marker)
 const tmp=new T.Object3D(),color=new T.Color()
 const dust=new T.BufferGeometry(),coords=[]
 for(let i=1;i<=1800;i++)coords.push(550*Math.sin(14.13*i),3420+455*Math.cos(1.7*i),320*Math.cos(13.71*i))
 dust.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const grains=new T.Points(dust,new T.PointsMaterial({color:0xb6cff4,size:.39,transparent:true,opacity:.38,depthWrite:false}))
 scene.add(grains)
 const flashes=[0,1,2].map(()=>{const l=new T.PointLight(0xff964a,0,180,1.5);scene.add(l);return l})
 function shield(){
  const m=new T.Mesh(sphere,new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{tone:{value:new T.Color()},hit:{value:new T.Vector3()},age:{value:1},power:{value:1}},
   vertexShader:`varying vec3 n,v,local;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;local=normal;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec3 n,v,local;uniform vec3 tone,hit;uniform float age,power;
   float hex(vec2 p){
    vec2 k=vec2(1.,1.73205),a=mod(p,k)-k*.5,b=mod(p+k*.5,k)-k*.5;
    vec2 d=abs(dot(a,a)<dot(b,b)?a:b);
    float h=max(d.x,dot(d,vec2(.5,.866025)));
    return smoothstep(.44,.5,h);
   }
   void main(){
    vec3 p=normalize(local);float rim=pow(1.-abs(dot(normalize(n),normalize(v))),3.);
    float ring=exp(-9.*abs(length(p-hit)-age*1.65))*(1.-age);
    vec3 w=pow(abs(p),vec3(6.));w/=dot(w,vec3(1.));
    float grid=dot(w,vec3(hex(p.yz*11.),hex(p.zx*11.),hex(p.xy*11.)));
    gl_FragColor=vec4(tone,(.014+.21*rim+.023*grid)*power+ring*(.28+grid));}`
  }))
  scene.add(m);return m
 }
 const clouds=flashes.map(()=>plume(scene))
 function begin(g,visual,visible,camera,sub,lean){
  marker.count=0;grains.visible=!!g.line
  let i=0,k=0
  for(const q of g.ships){
   if(!q.hp||!q.dome||q.silent||!visible(q))continue
   const m=bubbles[i]??=shield(),u=m.material.uniforms,p=visual(q)
   i++;m.visible=true;m.position.set(p.x,-p.y,p.z)
   u.tone.value.setHex(q.team?0xff7840:0x53bcff)
   u.power.value=.3+.7*q.dome/(g.line?240:95)
   u.age.value=1
   for(let j=g.events.length-1;j>=0;j--){
    const e=g.events[j]
    if(e.id!==q.id||e.type!=='Égide')continue
    u.hit.value.set(e.x,-e.y,e.z).sub(m.position).normalize()
    u.age.value=Math.min(1,(g.time-e.time)/8);break
   }
  }
  for(;i<bubbles.length;i++)bubbles[i].visible=false
  for(const e of g.events){
   if(k===(lean?1:3))break
   if(!['Rupture','Explosion du réacteur'].includes(e.type))continue
   clouds[k](e,camera,g.time+sub)
   const l=flashes[k++];l.position.set(e.x,-e.y,e.z);l.intensity=11*(1-(g.time-e.time)/14)
  }
  for(;k<3;k++){flashes[k].intensity=0;clouds[k](null)}
 }
 function far(q,v,size){
  tmp.position.copy(v);tmp.rotation.set(0,-q.pitch,-q.a,'ZYX');tmp.scale.setScalar(size);tmp.updateMatrix()
  marker.setMatrixAt(marker.count,tmp.matrix)
  marker.setColorAt(marker.count++,color.setHex(q.team?0xff7048:0x65dcff))
 }
 function end(){
  marker.instanceMatrix.needsUpdate=true
  if(marker.instanceColor)marker.instanceColor.needsUpdate=true
 }
 return {begin,far,end}
}
