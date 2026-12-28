const T=THREE,cache=new Map()
let atlas
function surface(){
 if(atlas)return atlas
 const c=document.createElement('canvas'),s=2048
 c.width=c.height=s
 const ctx=c.getContext('2d')
 let seed=97
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const rect=(x,y,w,h,v)=>{ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(x,y,w,h)}
 rect(0,0,s,s,130)
 for(let y=0;y<s;y+=64)for(let x=0;x<s;){
  const w=(1+Math.floor(rnd()*5))*32
  rect(x,y,w,64,80);rect(x+1,y+1,w-1,63,125+rnd()*24)
  rect(x+1,y+1,w-1,1,160)
  if(rnd()<.48)rect(x+5,y+55,8+rnd()*12,3,92)
  if(rnd()<.21)rect(x+6,y+5,w*.55,42,110+rnd()*45)
  for(let i=0;i<5;i++)rect(x+4+i*4,y+4,2,2,81)
  x+=w
 }
 for(let i=0;i<45000;i++){
  ctx.globalAlpha=rnd()*.23
  rect(rnd()*s,rnd()*s,rnd()*3,2+rnd()**4*154,rnd()<.6?55:234)
 }
 const d=ctx.getImageData(0,0,s,s)
 for(let i=0;i<d.data.length;i+=4)d.data[i+2]=rnd()*256
 ctx.putImageData(d,0,0)
 atlas=new T.CanvasTexture(c);atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.anisotropy=4
 return atlas
}
const palette='48464a 877567 b5a894 241e1b 100f10 8f6440 fcb65a 44332a 988269 e0d4bd e9d8a1 393635'.split(' ').map(h=>new T.Color('#'+h))
export async function hull(k,low=false){
 const name=k+(low?'l':'')+'.bin'
 if(!cache.has(name))cache.set(name,(async()=>{
  const r=await fetch(new URL(name,import.meta.url))
  if(!r.ok)throw Error(name)
  const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const b=new DataView(data),n=b.getUint32(0,true),l=b.getUint32(4,true)
  const p=new Float32Array(3*n),a=new Int8Array(n*3),c=new Float32Array(3*n),op=new Int8Array(n)
  let t=8
  for(let i=0;i<n;i++,t+=11){
   const id=b.getUint8(t+9)
   for(let j=0;j<3;j++){p[i*3+j]=b.getInt16(t+2*j,true)/30000;a[i*3+j]=b.getInt8(t+6+j)}
   palette[id].toArray(c,i*3)
   if(id===6||id===10)c[3*i]=3
   op[i]=[0,1,-1][b.getUint8(t+10)]
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('normal',new T.BufferAttribute(a,3,true))
  geo.setAttribute('color',new T.BufferAttribute(c,3))
  geo.setAttribute('leaf',new T.BufferAttribute(op,1))
  const idx=new Uint32Array(data.slice(t,t+4*l))
  geo.setAttribute('visibility',new T.BufferAttribute(new Uint8Array(data,t+4*l,n),1,true))
  geo.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(idx):idx,1))
  geo.computeBoundingBox();geo.computeBoundingSphere()
  return geo
 })())
 return cache.get(name)
}
export function alloy(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.27,side:T.DoubleSide})
 mat.userData.aperture={value:0}
 mat.onBeforeCompile=s=>{
  s.uniforms.sand={value:surface()};s.uniforms.deploy=mat.userData.aperture
  const head='varying vec3 localP,axis;varying float ao;\n'
  s.vertexShader=head+'attribute float leaf,visibility;uniform float deploy;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   ao=visibility;localP=position;axis=normal;transformed.y+=leaf*deploy;`)
  s.fragmentShader=head+'uniform sampler2D sand;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 w=pow(abs(axis),vec3(6.));w/=max(.001,w.x+w.y+w.z);
   vec3 p=localP*vec3(1.,1.,-1.);
   vec3 skin=texture2D(sand,p.yz*1.6).rgb*w.x+texture2D(sand,p.xz*1.6).rgb*w.y+texture2D(sand,p.xy*1.6).rgb*w.z;
   vec2 st=vec2(p.y+.57*p.x,p.z+.22*p.x);
   float strata=texture2D(sand,st*vec2(.39,.066)).r;
   float patina=(skin.r-.51)*3.35+(skin.b-.5)*.24+(strata-.51)*2.6;
   float scuffs=texture2D(sand,st*vec2(.64,.094)).b;
   patina+=max(0.,scuffs-.57)*.94;
   diffuseColor.rgb*=max(.18,1.+patina)*mix(.48,1.,ao);
   if(vColor.r>1.5)totalEmissiveRadiance+=vec3(3.,1.24,.32);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=clamp((vColor.r>.42?.7:.46)-patina*.62,.29,.88);`).replace('#include <aomap_fragment>',`#include <aomap_fragment>
   reflectedLight.indirectDiffuse*=ao;
   reflectedLight.indirectSpecular*=ao*ao;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+vec3(dFdx(skin.r),dFdy(skin.r),0.)*.56);`)
 }
 return mat
}
