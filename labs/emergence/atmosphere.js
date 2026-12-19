// Neighbouring Z slices share a texel lookup, with the next slice in green.
export function packSlices(data){
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)
  data[4*(x+y*256)+1]=data[4*(((x+37)&255)+((y+17)&255)*256)]
}

export const weather=`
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
  float trans=1.;
  vec3 sum=vec3(0.);
  for(int i=0;i<STEPS;i++){
   vec3 p=start-eye*((float(i)+.5)*ds);
   float height=(length(p)-1.012)/.051;
   vec3 q=wind(p);
   float field=coverage(q);
   if(field<.465)continue;
   float cap=smoothstep(.0,.27,height)*(1.-smoothstep(.48,1.,height));
   float density=smoothstep(.49,.74,field+.13*(volume(q*94.)-.5))*cap;
   float a=1.-exp(-density*ds*60.);
   float shade=smoothstep(.48,.78,coverage(q+lightDir*.029))*(1.-height);
   vec3 lit=mix(vec3(.43,.56,.73),vec3(1.,.99,.96),clamp(.65+.5*height-shade,0.,1.));
   sum+=trans*a*mix(vec3(.085,.14,.24),lit,daylight);
   trans*=1.-a;
   if(trans<.04)break;
  }
  float alpha=1.-trans;
  gl_FragColor=vec4(sum/max(alpha,.001),alpha*(1.-smoothstep(1.3,6.,zoom))*.91);
 }`
