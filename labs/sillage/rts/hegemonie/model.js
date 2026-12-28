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
 // Each course has its own pitch. Join wrapping fragments on the atlas
 // instead of clipping the final plate at the texture boundary.
 for(let y=0;y<s;){
  const h=Math.min(s-y,32+Math.floor(rnd()*6)*12)
  const offset=Math.floor(rnd()*s)
  for(let x=0;x<s;){
   const w=Math.min(s-x,32+Math.floor(rnd()*8)*24)
   ctx.save();ctx.translate(x+offset>=s?x+offset-s:x+offset,y);ctx.scale(1,h/64)
   const light=124+rnd()*18,slot=rnd(),access=rnd(),length=7+rnd()*13
   for(const at of [0,-s]){
    rect(at,0,w,64,96);rect(at+1,1,w-1,63,light)
    rect(at+1,1,w-1,1,160)
    if(slot<.28)rect(at+5,55,length,3,92)
    if(access<.19)rect(at+6,5,w*.55,42,light-12)
    if(slot<.55)for(let i=0;i<5;i++)rect(at+4+i*4,4,2,2,81)
   }
   ctx.restore();x+=w
  }
  y+=h
 }
 for(let i=0;i<45000;i++){
  ctx.globalAlpha=rnd()*.23
  const x=rnd()*s,y=rnd()*s,w=rnd()*3,h=2+rnd()**4*154,tone=rnd()<.6?55:234
  rect(x,y,w,h,tone)
  if(y+h>s)rect(x,y-s,w,h,tone)
  if(x+w>s)rect(x-s,y,w,h,tone)
 }
 const d=ctx.getImageData(0,0,s,s)
 // R = fabricated panels. G = seamless, multi-scale oxide. B = micrograin.
 const noise=new Float32Array(s*s)
 for(let cells=8,amp=50;cells<=512;cells*=2,amp*=.74){
  const grid=Float32Array.from({length:cells*cells},()=>rnd()*2-1)
  const mask=cells-1
  for(let y=0;y<s;y++){
   const h=y*cells/s,a=Math.floor(h),b=((a+1)&mask)*cells,row=a*cells
   const v=h-a,t=v*v*(3-2*v)
   for(let x=0;x<s;x++){
    const u=x*cells/s,j=Math.floor(u),k=(j+1)&mask,r=u-j,m=r*r*(3-2*r)
    noise[y*s+x]+=amp*((grid[row+j]*(1-m)+grid[row+k]*m)*(1-t)+(grid[b+j]*(1-m)+grid[b+k]*m)*t)
   }
  }
 }
 for(let i=0;i<noise.length;i++){
  d.data[4*i+1]=128+noise[i];d.data[4*i+2]=rnd()*256
 }
 ctx.putImageData(d,0,0)
 atlas=new T.CanvasTexture(c);atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.anisotropy=4
 return atlas
}
// Macro detail for interior walls. Red stores relief, green metal tones,
// blue emissive ports. The same atlas is shared across the four hulls.
let arcade
function portAtlas(){
 if(arcade)return arcade
 const c=document.createElement('canvas'),s=1024
 c.width=c.height=s
 const ctx=c.getContext('2d')
 let seed=873
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function strip(x,y,w,h,r,g,b=0){
  ctx.fillStyle='rgb('+r+','+g+','+b+')'
  ctx.fillRect(x,y,w,h)
 }
 strip(0,0,s,s,30,45)
 for(let row=0,y=0;y<s;row++){
  const h=Math.min(s-y,32+16*Math.floor(rnd()*5))
  const lit=rnd()*.8
  for(let col=0;col<s;){
  const width=Math.min(s-col,32*(2+Math.floor(rnd()*5)))
  ctx.save();ctx.translate(col,y);ctx.scale(width/128,h/64)
  const x=0,base=0
  const tone=80+Math.floor(rnd()*92)
  strip(x,base,126,60,98,tone)
  strip(x+4,base+4,118,48,31,34)
  ctx.beginPath();ctx.rect(4,4,118,46);ctx.clip()
  const span=8<<Math.floor(rnd()*3)
  for(let i=6;i<118;i+=span){
   const t=Math.floor(rnd()*80)
   strip(x+i,base+7,span-2,39,65+t,64+t)
   strip(x+i,base+8,2,37,158,174)
   if(rnd()<.42){
    for(let j=10;j<43;j+=5)strip(x+i+2,base+j,span-4,2,44,33)
   }else{
    strip(x+i+3,base+14,span-6,20,45,38)
    for(let j=5;j<span-4;j+=6)strip(x+i+j,base+24,4,3,155,98,rnd()<lit?225:0)
   }
  }
  ctx.restore();ctx.save();ctx.translate(col,y);ctx.scale(width/128,h/64)
  strip(x+1,base+51,126,3,181,172)
  strip(x+1,base+54,126,5,81,73)
  for(let i=5;i<117;i+=8)strip(x+i,base+56,4,2,182,154,rnd()<lit*.47?188:0)
  strip(x,base,3,59,228,113)
  if(rnd()>.5)strip(x+34,base,7,51,190,126)
  ctx.restore();col+=width
  }
  y+=h
 }
 arcade=new T.CanvasTexture(c);arcade.wrapS=arcade.wrapT=T.RepeatWrapping;arcade.anisotropy=4
 return arcade
}
const palette='393639 6f6159 b8aca0 292322 110f10 865938 fcb65a 44332a 716052 e0d4bd e9d8a1 393635'.split(' ').map(h=>new T.Color('#'+h))
export async function hull(k,low=false){
 const name=k+(low?'l':'')+'.bin'
 if(!cache.has(name))cache.set(name,(async()=>{
  const r=await fetch(new URL(name+'?v=231',import.meta.url))
  if(!r.ok)throw Error(name)
  const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const b=new DataView(data),n=b.getUint32(0,true),l=b.getUint32(4,true)
  const p=new Float32Array(3*n),a=new Int8Array(n*3),c=new Float32Array(3*n),op=new Int8Array(n),facade=new Uint8Array(n)
  let t=8
  for(let i=0;i<n;i++,t+=11){
   const id=b.getUint8(t+9)
   for(let j=0;j<3;j++){p[i*3+j]=b.getInt16(t+2*j,true)/30000;a[i*3+j]=b.getInt8(t+6+j)}
   palette[id].toArray(c,i*3)
   if(id===6||id===10)c[3*i]=3
   facade[i]=[3,4,5,7].includes(id)?1:0;op[i]=[0,1,-1][b.getUint8(t+10)]
  }
  const geo=new T.BufferGeometry()
  // One mapping direction per welded shell position, independent of
  // split shading normals. Keep independent moving parts separate.
  const groups=new Map(),dir=a.slice()
  for(let i=0;i<n;i++){
   if(facade[i]||op[i]||c[3*i]>1.5)continue
   const j=3*i,key=(Math.round(p[j]*30000)*65536+Math.round(p[j+1]*30000))*65536+Math.round(p[j+2]*30000)
   const first=groups.get(key)
   if(first===undefined){groups.set(key,j);continue}
   if(typeof first==='number')groups.set(key,[first,j])
   else first.push(j)
  }
  for(const g of groups.values()){
   if(typeof g==='number')continue
   let x=0,y=0,z=0
   for(const j of g){x+=a[j];y+=a[j+1];z+=a[j+2]}
   const len=Math.hypot(x,y,z)
   if(len<1)continue
   for(const j of g){dir[j]=Math.round(x*127/len);dir[j+1]=Math.round(y*127/len);dir[j+2]=Math.round(z*127/len)}
  }
  geo.setAttribute('mapping',new T.BufferAttribute(dir,3,true))
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('normal',new T.BufferAttribute(a,3,true))
  geo.setAttribute('color',new T.BufferAttribute(c,3))
  geo.setAttribute('facade',new T.BufferAttribute(facade,1))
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
  s.uniforms.port={value:portAtlas()};s.uniforms.sand={value:surface()};s.uniforms.deploy=mat.userData.aperture
  const head='varying vec3 localP,axis;varying float ao,inside;\n'
  s.vertexShader=head+'attribute vec3 mapping;attribute float leaf,visibility,facade;uniform float deploy;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   inside=facade;ao=visibility;localP=position;axis=mapping;transformed.y+=leaf*deploy;`)
  s.fragmentShader=head+'uniform sampler2D sand,port;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Continuous triplanar panels. A single hull fits inside one course
   // atlas. Use independent offsets and shear for the mineral layers.
   vec3 w=axis*axis;w*=w;w/=max(.00001,w.x+w.y+w.z);
   vec3 p=localP*vec3(1.,1.,-1.);
   vec3 q=p*vec3(.973,.941,.957)+vec3(.504,.512,.525);
   vec3 skin=texture2D(sand,q.yz).rgb*w.x+texture2D(sand,q.xz).rgb*w.y+texture2D(sand,q.xy).rgb*w.z;
   vec2 st=vec2(p.y+.57*p.x,p.z+.22*p.x);
   float runoff=texture2D(sand,st*vec2(.73,.391)+.353).g;
   float ore=texture2D(sand,vec2(p.y-.79*p.x,p.z)*vec2(4.17,.837)+.021*runoff).g;
   float pits=smoothstep(.57,.84,ore+.18*(skin.b-.5));
   float patina=(skin.r-.51)*2.65+(skin.b-.5)*.24+(runoff-.5)*.54;
   float oxide=smoothstep(.43,.81,skin.g*.47+ore*.33+runoff*.42);
   float ivory=step(.425,vColor.r);
   float trim=step(.20,vColor.r)*(1.-ivory);
   diffuseColor.rgb*=max(.25,1.+patina)*mix(.63,1.,ao);
   diffuseColor.rgb*=mix(vec3(1.09,1.08,1.1),vec3(.77,.58,.43),oxide);
   diffuseColor.rgb+=vec3(.055,.041,.026)*pits*(1.-ivory);
   // Warm light reflected from occupied galleries inside the shadowed shell.
   float bay=(1.-ao)*smoothstep(.0,.35,vColor.r*7.)*(1.-ivory);
   totalEmissiveRadiance+=vec3(.031,.012,.003)*bay*(.37+oxide);
   // Recesses have their own depth phase. Blend two independent pitches
   // over broad areas. Never branch on the largest normal component.
   vec3 deck=p*4.6;
   vec2 ax=deck.yz+vec2(.46,.13)*deck.x;
   vec2 ay=deck.xz+vec2(.39,.09)*deck.y;
   vec2 az=deck.xy+vec2(.18,.27)*deck.z;
   vec2 scale=vec2(1.372,1.193);
   float mixZone=smoothstep(.35,.68,runoff);
   vec3 facadeTex=mix(
    texture2D(port,ax).rgb*w.x+texture2D(port,ay).rgb*w.y+texture2D(port,az).rgb*w.z,
    texture2D(port,ax*scale+.32).rgb*w.x+texture2D(port,ay*scale+.21).rgb*w.y+texture2D(port,az*scale+.73).rgb*w.z,mixZone);
   vec2 footprint=fwidth(ax)*w.x+fwidth(ay)*w.y+fwidth(az)*w.z;
   float readable=1.-smoothstep(.007,.06,max(footprint.x,footprint.y));
   float reliefDetail=inside*readable;
   diffuseColor.rgb*=mix(1.,.17+facadeTex.g*2.35,reliefDetail);
   float wall=1.-smoothstep(.24,.68,abs(axis.z));
   float emission=inside*wall*facadeTex.b*(.28+1.34*readable);
   if(vColor.r>1.5){
    vec2 uv=(ax*w.x+ay*w.y+az*w.z)*vec2(31.,23.);
    vec2 edge=smoothstep(vec2(.07),vec2(.17),fract(uv));
    emission+=mix(1.,edge.x*edge.y,readable)*(1.+runoff);
    diffuseColor.rgb=vec3(.074,.042,.021);
   }
   totalEmissiveRadiance+=vec3(1.,.47,.15)*emission;
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=clamp(.47+ivory*.18-.11*trim+.14*oxide-.26*patina-.095*pits,.27,.87);`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  metalnessFactor=mix(.53+.22*trim,.065,ivory)*(1.-oxide*.39);`).replace('#include <aomap_fragment>',`#include <aomap_fragment>
   reflectedLight.indirectDiffuse*=ao;
   reflectedLight.indirectSpecular*=ao*ao;`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float relief=reliefDetail*facadeTex.r*.86+skin.r+.21*skin.g+.055*skin.b;
   // Surface gradient in view space, so highlights stay on the hull while orbiting.
   vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
   vec3 u=cross(dy,normal),v=cross(normal,dx);
   float det=dot(dx,u);
   vec3 slope=(dFdx(relief)*u+dFdy(relief)*v)*sign(det);
   normal=normalize(normal-.66*slope/max(abs(det)/max(length(dx),length(dy)),.0000001));`)
 }
 return mat
}
