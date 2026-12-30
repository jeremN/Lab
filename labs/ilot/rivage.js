// Les deux matières partagent les mêmes coordonnées, y compris au bord d'un chenal.
const washes=`
float hash(vec2 p){
 vec3 p3=fract(p.xyx*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float wash(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}`
export function meadow(shader){
 shader.vertexShader='varying vec3 ground;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ground=position;')
 shader.fragmentShader='varying vec3 ground;\n'+washes+'\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 if(ground.y<-.45)discard;
 vec2 p=ground.xz;
 float fleck=wash(p*45.),patches=wash(p*3.);
 float h=ground.y+.055*(fleck-.5)+.095*(patches-.5);
 vec3 beach=mix(vec3(.64,.44,.28),vec3(.99,.84,.64),smoothstep(.0,.13,h));
 float grass=smoothstep(.22,.31,h);
 diffuseColor.rgb=mix(beach,diffuseColor.rgb,grass)*(.74+.26*patches+.19*fleck);
 `)
}
export const tide=`
varying vec2 p;uniform sampler2D levels;uniform vec3 lagoon;uniform float time,outline,dusk;
${washes}
void main(){
 float r=length(p);
 vec2 uv=clamp((p*6.+48.5)/97.,0.,1.);
 float h=texture2D(levels,uv).r*(1.-smoothstep(7.5,8.,r));
 float t=time*.36;
 float swell=wash(p*1.6+vec2(t,-t*.43));
 float ripple=wash(p*vec2(4.,14.)+vec2(swell,t*3.));
 float lace=wash(27.*p+vec2(t,-t)+swell);
 float shallows=smoothstep(.01,.53,h+.15*(swell-.5));
 vec3 deep=mix(vec3(.041,.225,.34),lagoon,.24+.26*swell);
 vec3 c=mix(deep,lagoon,.57*exp(-.10*max(0.,r-5.))+.16*ripple);
 c=mix(c,vec3(.53,.86,.72),shallows*.86);
 float edge=h+.04*ripple+.055*lace+.022*sin(4.*t+6.*swell);
 float foam=smoothstep(.505,.571,edge)+.42*(1.-smoothstep(.0,.022,abs(edge-.433)))*smoothstep(.32,.68,lace);
 c=mix(c,vec3(1.,.98,.89),clamp(foam,0.,1.));
 c+=.55*smoothstep(.838,.99,ripple)*smoothstep(.36,.6,swell);
 if(outline>.5)c=mix(c,vec3(.94,.85,.7),smoothstep(6.7,8.,r+.26*lace));
 else c=mix(c,vec3(.61,.78,.85),smoothstep(9.,39.,r));
 if(dusk>.5)c=c*vec3(.22,.15,.29)+vec3(.46,.19,.076)*exp(-abs(p.x+.51*p.y+2.+swell)*.56)*ripple;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
