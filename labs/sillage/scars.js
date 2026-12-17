// Hull-local coordinates keep the fissures anchored through camera rotation.
export const scars=`
uniform vec2 impact;
float fractureMask(vec3 p,float damage){
 vec2 v=p.xy-impact;
 float r=length(v);
 float edge=r+.018*sin(p.x*92.)+.012*sin(p.y*127.);
 float mask=1.-smoothstep(.06,.32+.43*damage,edge);
 float vein=abs(sin(6.*atan(v.y,v.x+.00001)+r*7.+.31*sin(r*93.)+.13*cos(v.x*131.)));
 float crack=1.-smoothstep(.025,.11+fwidth(vein),vein);
 return mask*min(1.,damage*5.)*min(1.,.32+.81*crack+.58*(1.-smoothstep(.0,.17,r)));
}`
