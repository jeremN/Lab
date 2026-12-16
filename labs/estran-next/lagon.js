'use strict'
// Project the caustic web along the sun and advect the lace on the
// leading edge of each breaker with the local velocity.
{
 const mat=water.material
 mat.fragmentShader=mat.fragmentShader
 .replace('net=tier>2.5?',`
  pool+=solar.xz*min(path,.93)*.42+tilt*.062;
  net=tier>2.5?`)
 .replace('c+=vec3(.08,.11,.08)*net;',`
  if(tier>1.5){
   vec2 ripple=pool*vec2(14.,21.);
   float focus=sin(ripple.x+sin(ripple.y+t*.63)-t*1.17)
              +sin(ripple.y+1.6*cos(ripple.x*.75+t*.51));
   vec2 warp=pool*3.1+vec2(swell,crossWave)*.14;
   float beam=exp(-6.*abs(focus))+.55*caustics(warp+vec2(.14*t,-.09*t));
   net=net*1.27+.54*beam*light*sunlit*sunDepth;
  }
  c+=vec3(.11,.18,.13)*net;`)
 .replace('foam*=mix',`
  if(tier>1.5){
   float compression=smoothstep(.002,.041,flow)*(1.-smoothstep(.09,.49,path));
   float filaments=1.-smoothstep(.01,.15,abs(.58*wake+.42*grain-.54));
   float cascade=smoothstep(.04,.19,flow)*smoothstep(.07,.39,length(tilt));
   foam=clamp(foam+cascade*(.32+.54*grain)+.44*compression*filaments+.19*trail*filaments,0.,1.);
  }
  foam*=mix`)
 .replace('vec3 bed=texture2D(bedView,st-delta).rgb;',`
  // Refract the view ray at an air-water interface and trace it to the bed.
  vec3 transmitted=refract(-ray,norm,.752);
  vec2 hitShift=depth*(transmitted.xz/max(.24,-transmitted.y)+ray.xz/max(.24,ray.y));
  vec2 offset=(mat3(viewMatrix)*vec3(hitShift.x,0.,hitShift.y)).xy;
  delta=mix(delta,-clamp(offset,vec2(-.52),vec2(.52))*vec2(pixelSize.x/pixelSize.y,1.)*.071,.66);
  // Soften the displacement beside a shallow lip and near the screen edge.
  vec2 edgeDist=min(st,1.-st);
  delta*=smoothstep(.0,.026,min(edgeDist.x,edgeDist.y))*smoothstep(.01,.16,depth);
  vec2 rippleOffset=vec2(swell,crossWave)*.0015*sunDepth;
  vec3 bed=texture2D(bedView,st-delta+rippleOffset).rgb;
  bed=mix(bed,texture2D(bedView,st-delta*.76-rippleOffset).rgb,.28*sunDepth);`)
 mat.fragmentShader=mat.fragmentShader.replace('float wake=foamNoise;',`
  vec2 turn=vec2(-drift.y,drift.x);
  float whorl=sin(8.*dot(p,turn)+sin(7.*p.x+t)+t*1.21);
  uv+=turn*.073*whorl*surf;
  float wake=foamNoise;`)
 mat.fragmentShader=mat.fragmentShader.replace('linearColor=mix(bed,linearColor,opacity);',`
  float offshore=tidal*smoothstep(6.7,7.77,max(abs(p.x),abs(p.y)));
  linearColor=mix(bed,linearColor,mix(opacity,1.,offshore));`)
 mat.needsUpdate=true
}
// A single instanced draw for the paired wings above the island plants.
{
 const wings=new T.InstancedMesh(new T.CircleGeometry(1,6),new T.MeshLambertMaterial({side:T.DoubleSide}),16)
 const pose=new T.Object3D(),prior=animateLife
 wings.frustumCulled=wings.visible=false
 for(let k=0;k<16;k++)wings.setColorAt(k,new T.Color([0xffae38,0x6adceb,0xfff3bb][(k>>1)%3]))
 scene.add(wings)
 animateLife=function(t,dt){
  prior(t,dt)
  wings.visible=wildlifeToggle.checked&&!board&&graphics.level>0&&decor.length>0&&$('#hour').valueAsNumber>300&&$('#hour').valueAsNumber<1200
  if(!wings.visible)return
  wings.count=graphics.level===1?6:16
  for(let k=0;k<wings.count;k++){
   const j=k>>1,origin=decor[j%decor.length].position,side=k%2?1:-1
   const angle=t*.93+j*3.7,flap=.86*sin(t*24+j)
   pose.position.set(origin.x+cos(angle)*.68+side*.045,origin.y+.68+.18*sin(2*angle),origin.z+sin(angle)*.63)
   pose.scale.set(.052,.073,1);pose.rotation.set(-1.25,side*flap,.25*side);pose.updateMatrix()
   wings.setMatrixAt(k,pose.matrix)
  }
  wings.instanceMatrix.needsUpdate=true
 }
}
