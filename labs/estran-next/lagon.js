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
   float beam=exp(-6.*abs(focus));
   net=net*1.27+.54*beam*light*sunlit*sunDepth;
  }
  c+=vec3(.11,.18,.13)*net;`)
 .replace('foam*=mix',`
  if(tier>1.5){
   float compression=smoothstep(.002,.041,flow)*(1.-smoothstep(.09,.49,path));
   float filaments=1.-smoothstep(.01,.15,abs(.58*wake+.42*grain-.54));
   foam=clamp(foam+.44*compression*filaments+.19*trail*filaments,0.,1.);
  }
  foam*=mix`)
 .replace('vec3 bed=texture2D(bedView,st-delta).rgb;',`
  // Soften the displacement beside a shallow lip and near the screen edge.
  vec2 edgeDist=min(st,1.-st);
  delta*=smoothstep(.0,.026,min(edgeDist.x,edgeDist.y))*smoothstep(.01,.16,depth);
  vec2 rippleOffset=vec2(swell,crossWave)*.0015*sunDepth;
  vec3 bed=texture2D(bedView,st-delta+rippleOffset).rgb;
  bed=mix(bed,texture2D(bedView,st-delta*.76-rippleOffset).rgb,.28*sunDepth);`)
 mat.needsUpdate=true
}
