// Surface detail stays in body coordinates while illumination remains in world space.
export function companion(material,field){
 material.flatShading=false
 material.onBeforeCompile=s=>{
   s.uniforms.grain=field
   const common=`uniform highp sampler3D grain;
     varying vec3 local;
     float landform(vec3 p){
       return .61*texture(grain,p*.051).r+.25*texture(grain,.139*p).r+.14*texture(grain,p*.43).r;
     }
   `
   s.vertexShader=common+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     local=position;
     transformed*=1.+.22*max(0.,landform(position)-.50);
   `)
   s.fragmentShader=common+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 q=normalize(local);
     float h=landform(q)+.044*(texture(grain,q*1.3).r-.5);
     vec3 sea=mix(vec3(.006,.029,.092),vec3(.02,.42,.49),smoothstep(.34,.52,h));
     vec3 soil=mix(vec3(.69,.46,.24),diffuseColor.rgb,smoothstep(.51,.57,h));
     vec3 c=mix(sea,soil,smoothstep(.49,.51,h));
     float snow=smoothstep(.72,.86,abs(q.y)+.94*(h-.55));
     c=mix(c,vec3(.89,.94,1.),snow);
     float cloud=texture(grain,q*.121+.57).r+.28*texture(grain,q*.314).r;
     diffuseColor.rgb=mix(c,vec3(.95,.97,1.),.78*smoothstep(.79,1.,cloud));
   `)
 }
}
