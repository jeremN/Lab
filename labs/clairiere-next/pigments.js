'use strict'
{
 const paint=material.onBeforeCompile
 material.onBeforeCompile=shader=>{
  paint(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 p=pigment;
  vec3 original=diffuseColor.rgb;
  float wood=(1.-smoothstep(.20,.35,original.r))*smoothstep(.078,.16,original.r-original.b);
  float clay=smoothstep(.094,.23,original.r-original.g)*(1.-smoothstep(.29,.52,original.g));
  float plaster=smoothstep(.47,.81,original.r);
  float knot=sin(7.*p.x+sin(11.*p.z))+sin(3.*p.y+5.*p.z);
  float grain=sin(121.*p.y+18.*p.x+9.*p.z+3.4*knot);
  float vein=sin(dot(p,vec3(2.4,6.1,1.5))+.88*knot);
  float chalk=fract(52.982*fract(dot(floor(p*53.),vec3(.11,.047,.067))));
  float fade=1.-smoothstep(.6,2.,length(fwidth(p))*42.);
  diffuseColor.rgb*=1.+.037*vein+.025*knot+fade*(.135*grain*wood+.132*(chalk-.5)*plaster);
  float stain=clamp(.42*knot+.54*vein-.38,0.,1.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.143,.186,.064),.21*stain*clay);
  `)
 }
 material.needsUpdate=true
 const sway={value:new T.Vector3(100,100,0)}
 const prior=foliage.onBeforeCompile
 foliage.onBeforeCompile=shader=>{
  prior(shader)
  shader.uniforms.passage=sway
  shader.vertexShader='uniform vec3 passage;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec2 apart=instanceMatrix[3].xz-passage.xy;
   transformed.xz+=apart*max(0.,position.y)*(1.-smoothstep(.1,1.22,length(apart)))*passage.z;
   #include <project_vertex>`)
 }
 foliage.needsUpdate=true
 canvas.addEventListener('pointermove',e=>{
  if(!walking){const p=point(e);if(p)sway.value.set(p.x,p.z,1.25)}
 })
 const flakes=new Float32Array((low?280:1100)*3)
 for(let i=0;i<flakes.length;i++)flakes[i]=Math.random()*(i%3===1?10:32)-(i%3===1?0:16)
 const snow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(flakes,3)),
  new T.PointsMaterial({color:0xf5fbff,size:2,transparent:true,opacity:.84,depthWrite:false}))
 snow.frustumCulled=snow.visible=false;scene.add(snow)
 let prev=0
 const before=animate
 animate=function(t){
  if(walking)sway.value.set(walkX,walkZ,1.65)
  else sway.value.z*=.91
  snow.visible=state.weather===3
  const dt=Math.max(0,Math.min(.1,t-prev));prev=t
  if(snow.visible){
   for(let i=1;i<flakes.length;i+=3)flakes[i]=(flakes[i]+10-dt*(.86+.25*sin(i)))%10
   snow.geometry.attributes.position.needsUpdate=true
   const f=valley.front.value
   snow.scale.x=snow.scale.z=f.z?.46:1
   snow.position.x=sin(t*.72)*.75+f.x*f.z;snow.position.z=f.y*f.z
  }
  before(t)
 }
}
