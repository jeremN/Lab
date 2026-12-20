// Neighbouring Z slices share a texel lookup, with the next slice in green.
export function packSlices(data){
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)
  data[4*(x+y*256)+1]=data[4*(((x+37)&255)+((y+17)&255)*256)]
}

export const weather=`
 uniform vec4 fronts[2];
 // Two pressure systems share centers and radii with seasonal rainfall.
 float stormField(vec3 p){
  float total=0.;
  for(int j=0;j<2;j++){
   vec3 axis=fronts[j].xyz;
   vec3 d=p-axis;
   float radius=length(d);
   if(radius>.28)continue;
   vec3 right=normalize(cross(vec3(0.,1.,0.),axis));
   float angle=atan(dot(d,right),dot(d,cross(axis,right))+.00001);
   float spiral=.64+.36*sin(angle*3.+radius*68.-time*.56);
   float inner=mix(.72,spiral*smoothstep(.018,.056,radius),fronts[j].w);
   total+=inner*(1.-smoothstep(.06,.27,radius));
  }
  return total;
 }
 float volume(vec3 p){
  float z=floor(p.z);
  vec2 slice=texture2D(noiseMap,(p.xy+vec2(37.,17.)*z+.5)/256.,-8.).rg;
  return mix(slice.r,slice.g,smoothstep(0.,1.,fract(p.z)));
 }
 vec3 wind(vec3 p){
  return p+vec3(time*.00135,.018*sin(9.*p.x+5.*p.z+time*.018),time*.0004);
 }
 float coverage(vec3 p){
  return volume(p*8.)*.61+volume(p*19.)*.28+volume(p*43.)*.11;
 }
 float cloudShadow(vec3 p){
  vec3 q=wind(p+lightDir*.043);
  return smoothstep(.53,.71,coverage(q));
 }
`

// Integrate extinction through the outer atmosphere. The clipped chord is
// longer at grazing angles. A second sample towards the sun shades the bases.
export const vapour=`
 void main(){
  vec3 start=normalize(pos)*1.063;
  float along=dot(start,eye);
  float nearSide=along*along-(1.063*1.063-1.012*1.012);
  float span=min(.33,along-sqrt(max(0.,nearSide)));
  float ds=span/float(STEPS);
  float daylight=smoothstep(-.23,.54,dot(normalize(pos),lightDir));
  float storm=stormField(normalize(pos));
  float solar=dot(normalize(pos),lightDir);
  float dusk=exp(-8.*abs(solar));
  float forwardScatter=pow(max(0.,dot(eye,lightDir)),6.);
  float flash=storm*pow(max(0.,sin(time*2.7+pos.z*25.)),48.);
  float trans=1.;
  vec3 sum=vec3(0.);
  for(int i=0;i<STEPS;i++){
   vec3 p=start-eye*((float(i)+.5)*ds);
   float height=(length(p)-1.012)/.051;
   vec3 q=wind(p);
   float field=coverage(q)+storm*.31;
   #if STEPS > 6
    field+=.11*(volume(q*69.)-.5);
   #endif
   if(field<.465)continue;
   float cap=smoothstep(.0,.27,height)*(1.-smoothstep(.48,1.,height));
   float density=smoothstep(.49,.74,field+.13*(volume(q*94.)-.5))*cap;
   float a=1.-exp(-density*ds*60.);
   float shade=smoothstep(.48,.78,coverage(q+lightDir*.029))*(1.-height);
   vec3 lit=mix(vec3(.43,.56,.73),vec3(1.,.99,.96),clamp(.65+.5*height-shade,0.,1.));
   #if STEPS > 6
    float veil=smoothstep(.46,.79,coverage(q+lightDir*.014));
    lit*=1.-.29*veil*cap;
   #endif
   lit*=mix(vec3(1.),vec3(1.34,.68,.39),dusk);
   lit+=vec3(1.,.88,.67)*(.21+.54*forwardScatter)*(1.-density)*height;
   lit*=1.-.27*storm*(1.-height);
   sum+=trans*a*mix(vec3(.085,.14,.24),lit,daylight)+trans*a*vec3(.44,.62,1.)*flash;
   trans*=1.-a;
   if(trans<.04)break;
  }
  float alpha=1.-trans;
  gl_FragColor=vec4(sum/max(alpha,.001),alpha*(1.-smoothstep(1.3,6.,zoom))*.91);
 }`
