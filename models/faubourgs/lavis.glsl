float seedInk(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float wash(vec2 p){
 vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(seedInk(a),seedInk(a+vec2(1,0)),f.x),mix(seedInk(a+vec2(0,1)),seedInk(a+1.),f.x),f.y);
}
