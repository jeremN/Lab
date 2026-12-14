'use strict'
// Stamp local wakes once per layout change, not once per pixel per pier.
// Red holds the pier wake, green the wheel, blue the downstream phase.
const disturbances=new T.DataTexture(new Uint8Array(256*256*4),256,256)
disturbances.magFilter=disturbances.minFilter=T.LinearFilter
function markCurrent(x,z,dx,dz,size,wheel=false){
 const data=disturbances.image.data,k=256/36,r=Math.ceil(1.7*size*k)
 const u=(x+18)*k,v=(z+18)*k
 for(let j=max(0,Math.floor(v-r));j<=min(255,v+r);j++)
 for(let i=max(0,Math.floor(u-r));i<=min(255,u+r);i++){
  const a=(i+.5-u)/(size*k),b=(j+.5-v)/(size*k)
  const along=a*dx+b*dz,across=b*dx-a*dz
  const distance=hypot(along*.82,across)
  const wave=clamp(1-distance/(wheel?1.32:.81),0,1)
  const pos=(j*256+i)*4
  if(wave*255<=data[pos]+data[pos+1])continue
  data[pos]=wheel?0:wave*255;data[pos+1]=wheel?wave*255:0
  data[pos+2]=clamp(.24+along*.32+.32*abs(across),0,1)*255
 }
}
shapes.rill=shapes.box
const streamSurface=new T.MeshLambertMaterial({transparent:true,opacity:.88})
streamSurface.onBeforeCompile=shader=>{
 shader.uniforms.flowTime=rippleTime
 shader.vertexShader='varying vec2 channel;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  channel=vec2(instanceColor.x+(position.x+.5)*instanceColor.y,position.z);
 `)
 shader.fragmentShader='varying vec2 channel;uniform float flowTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  float edge=abs(channel.y),s=channel.x*10.-flowTime*3.1;
  float rip=sin(s+.63*sin(channel.y*15.+s*.23))+.47*cos(s*2.4-channel.y*19.);
  diffuseColor.rgb=mix(vec3(.048,.293,.313),vec3(.29,.57,.46),smoothstep(.06,.5,edge));
  diffuseColor.rgb+=.038*rip+.26*smoothstep(.86,1.42,rip)*smoothstep(.23,.48,edge);
 `)
}
