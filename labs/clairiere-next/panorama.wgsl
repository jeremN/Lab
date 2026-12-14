// Orthographic diorama. Matrices come from the editor, with clip depth
// converted from [-1,1] to [0,1] before rasterisation.
struct Frame {
 view:mat4x4f, inverseView:mat4x4f, sun:mat4x4f,
 direction:vec4f, lens:vec4f, ambient:vec4f
}
@group(0) @binding(0) var<uniform> frame:Frame;
@group(0) @binding(1) var shadows:texture_depth_2d;
@group(0) @binding(2) var compare:sampler_comparison;
@group(0) @binding(3) var irradiance:texture_2d<f32>;
@group(0) @binding(4) var smoothTex:sampler;
@group(0) @binding(5) var photo:texture_2d<f32>;
@group(0) @binding(6) var depthTex:texture_depth_2d;
@group(0) @binding(7) var mirror:texture_2d<f32>;
@group(0) @binding(8) var contacts:texture_2d<f32>;
struct Input {
 @location(0) p:vec3f,@location(1) n:vec3f,@location(2) rgb:vec3f,
 @location(3) uv:vec2f,@location(4) a:vec4f,@location(5) b:vec4f,
 @location(6) c:vec4f,@location(7) d:vec4f,@location(8) tint:vec4f
}
struct Surface {
 @builtin(position) clip:vec4f,@location(0) world:vec3f,
 @location(1) normal:vec3f,@location(2) color:vec4f,@location(3) uv:vec2f
}
fn vertexOf(i:Input,mode:u32)->Surface{
 var o:Surface;
 let model=mat4x4f(i.a,i.b,i.c,i.d);
 var p=model*vec4f(i.p,1.);
 if i.tint.a==1.||i.tint.a==2.{
  let gust=sin(frame.lens.x*1.3+p.x*.72+p.z*.46);
  p.x+=gust*select(.041,.032*i.p.y,i.tint.a==2.);
 }
 o.world=p.xyz;
 o.normal=normalize(i.a.xyz*(i.n.x/max(1e-8,dot(i.a.xyz,i.a.xyz)))+
                    i.b.xyz*(i.n.y/max(1e-8,dot(i.b.xyz,i.b.xyz)))+
                    i.c.xyz*(i.n.z/max(1e-8,dot(i.c.xyz,i.c.xyz))));
 o.color=vec4f(i.rgb*i.tint.rgb,i.tint.a);o.uv=i.uv;
 if mode==1u{p.y= -p.y;}
 if mode==2u{o.clip=frame.sun*p;}else{o.clip=frame.view*p;}
 o.clip.z=.5*(o.clip.z+o.clip.w);
 return o;
}
@vertex fn scene(i:Input)->Surface{return vertexOf(i,0u);}
@vertex fn reflected(i:Input)->Surface{return vertexOf(i,1u);}
@vertex fn shadow(i:Input)->Surface{return vertexOf(i,2u);}
fn uvOf(p:vec2f)->vec2f{return p*vec2f(.5,-.5)+.5;}
fn shade(i:Surface)->vec4f{
 let sp=frame.sun*vec4f(i.world+i.normal*.034,1.);
 let uv=uvOf(sp.xy);
 var lit=0.;
 for(var x= -1;x<=1;x++){for(var y= -1;y<=1;y++){
  lit+=textureSampleCompareLevel(shadows,compare,uv+vec2f(f32(x),f32(y))*.00066,sp.z*.5+.49934)/9.;
 }}
 let site=i.world.xz/36.+.5;
 let bounce=textureSampleLevel(irradiance,smoothTex,site,0.).rgb-.502;
 let detail=textureSampleLevel(contacts,smoothTex,site,0.).rgb;
 let sun=frame.direction;
 let direct=max(0.,dot(i.normal,sun.xyz))*lit*sun.w;
 let ambient=frame.ambient.rgb*(.78+.22*i.normal.y)+bounce*.75*(1.-smoothstep(.2,3.8,i.world.y));
 let hash=fract(52.982*fract(dot(floor(i.world*21.),vec3(.06711,.005837,.097))));
 var base=i.color.rgb*(.95+.10*hash);
 if i.color.w==1.&&length(i.uv-.5)>.49{discard;}
 if i.color.w==3.{
  base=mix(base,vec3f(.64,.42,.217),smoothstep(.15,.83,detail.b)*.89);
  base*=.67+.33*detail.r;
 }
 if i.color.w==4.{return vec4f(mix(vec3f(1.,.61,.14),vec3f(.13,.21,.23),smoothstep(.1,.8,sun.w)),1.);}
 if i.color.w==5.{base=vec3f(.12,.48,.51);}
 let c=base*(max(ambient,vec3f(.05))+vec3f(1.05,.82,.59)*direct);
 return vec4f(c,1.);
}
@fragment fn paint(i:Surface)->@location(0) vec4f{return shade(i);}
@fragment fn reflection(i:Surface)->@location(0) vec4f{
 if i.world.y<.0{discard;}
 return shade(i);
}
@vertex fn fullscreen(@builtin(vertex_index) n:u32)->@builtin(position) vec4f{
 return vec4f(f32((n<<1u)&2u)*2.-1.,f32(n&2u)*2.-1.,0.,1.);
}
fn depth(p:vec2f)->f32{
 let sz=vec2i(textureDimensions(depthTex));
 return textureLoad(depthTex,clamp(vec2i(p),vec2i(0),sz-1),0);
}
@fragment fn compose(@builtin(position) pixel:vec4f)->@location(0) vec4f{
 let size=vec2f(textureDimensions(photo));
 let st=pixel.xy/size;
 let z=depth(pixel.xy);
 let ndc=(st-.5)*vec2f(2.,-2.);
 let world=(frame.inverseView*vec4f(ndc,2.*z-1.,1.)).xyz;
 var col=textureLoad(photo,vec2i(pixel.xy),0).rgb;
 let focus=abs(z*179.9+.1-frame.lens.y);
 let radius=frame.lens.z*smoothstep(3.,11.,focus);
 var sum=vec3f(0.);var weight=0.;var ao=0.;var beams=0.;
 var axis=vec2f(1.,0.);
 for(var j=0;j<12;j++){
  let f=(f32(j)+.5)/12.;
  let q=pixel.xy+axis*(.7+radius*sqrt(f)*7.);
  let c=textureSampleLevel(photo,smoothTex,q/size,0.).rgb;
  let w=(1.+dot(c,c))*(.2+.8*smoothstep(-.004,.003,depth(q)-z));
  sum+=c*w;weight+=w;
  let delta=(z-depth(pixel.xy+axis*(1.4+f*6.)))*179.9;
  ao+=smoothstep(.035,.22,delta)*(1.-smoothstep(.26,1.35,delta));
  beams+=smoothstep(.0,.012,depth(pixel.xy+vec2f(-.087,.17)*f*size)-z)*(1.-f);
  axis=vec2f(-.737*axis.x-.675*axis.y,.675*axis.x-.737*axis.y);
 }
 col=mix(col,sum/max(.01,weight),clamp(.19+radius,.0,.98))*(1.-ao*.043);
 if world.y<0.&&z<.9999{
  let wave=sin(17.*world.x+4.*world.z+frame.lens.x*1.8);
  let ray=(frame.inverseView*vec4f(0.,0.,1.,0.)).xyz;
  let hit=world-ray*(world.y/ray.y);
  let uv=uvOf((frame.view*vec4f(hit,1.)).xy);
  let image=textureSampleLevel(mirror,smoothTex,uv+vec2f(.003,.008)*wave,0.).rgb;
  col=mix(col,vec3f(.029,.34,.33),smoothstep(0.,.65,-world.y));
  col=mix(col,image,.34)+vec3f(.021*wave);
 }
 col+=beams*frame.lens.w*vec3f(.024,.017,.007);
 col*=1.07-.38*dot(st-.5,st-.5);
 return vec4f(pow(max(col,vec3f(0.)),vec3f(.4545)),1.);
}
