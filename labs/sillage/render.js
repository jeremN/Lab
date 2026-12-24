import {nefs} from './nefs.js'
import {fittings} from './flottille.js'
import {carrier} from './habitat.js'
import {batteries} from './batteries.js'
import {flightHull} from './prototypes25.js'
import {flightData,capitalModel} from './capital.js'
import {capitalShip,colony} from './keels.js'
import {structures} from './structures.js'
import {cassette} from './mechanics.js'
import {atlasParts} from './orbital.js'
import {architecture,catalog,yards,exhibits} from './architecture.js'
import {shipyard} from './shipyard.js'
// Shared material shader. Local coordinates keep surface detail anchored to the model.
const wgsl=`
struct Out {
  @builtin(position) pos: vec4f,
  @location(0) color: vec3f,
  @location(1) normal: vec3f,
  @location(2) local: vec3f,
  @location(3) environment: vec4f
}
@vertex fn vert(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) c:vec4f,
 @location(3) base:vec4f,@location(4) rot:vec4f,@location(5) size:vec4f,@location(6) env:vec4f)->Out{
  let d=p.x*rot.y+p.y*rot.x;
  let ny=n.x*rot.y+n.y*rot.x;
  let normal=vec3f(n.x*rot.x-n.y*rot.y,ny*size.x-n.z*size.y,ny*size.y+n.z*size.x);
  let zone=floor(max(0.,-size.w));
  let burn=max(0.,-size.w)-zone;
  let center=vec2f(.1+1.02*zone*(5.-3.*zone)*.5,.22);
  let scar=1.-smoothstep(.0,.001+burn*.48,length(p.xy-center));
  let soot=mix(vec3f(1.),vec3f(.22,.13,.09),scar*min(1.,burn*12.));
  let clip=vec3f(base.x+base.z*(p.x*rot.x-p.y*rot.y),base.y-base.w*(d*rot.z-p.z*rot.w),
    size.z-base.w*(d*rot.w+p.z*rot.z)/6.);
  return Out(vec4f(clip,1.),c.xyz*soot*mix(vec3f(1.),vec3f(.7,1.45,2.1),max(0.,size.w)),normal*(1.-c.w),p,env);
}
fn hash(p:vec3f)->f32{
  var v=fract(p*.1031);
  v+=vec3f(dot(v,v.yzx+vec3f(33.33)));
  return fract((v.x+v.y)*v.z);
}
fn stoneNoise(p:vec3f)->f32{
  let b=floor(p);
  let u=fract(p);
  let v=u*u*(vec3f(3.)-2.*u);
  let x=vec3f(1.,0.,0.);
  let y=vec3f(0.,1.,0.);
  let z=vec3f(0.,0.,1.);
  return mix(mix(mix(hash(b),hash(b+x),v.x),mix(hash(b+y),hash(b+x+y),v.x),v.y),
             mix(mix(hash(b+z),hash(b+z+x),v.x),mix(hash(b+z+y),hash(b+z+x+y),v.x),v.y),v.z);
}
@fragment fn frag(input:Out)->@location(0) vec4f{
  let q=input.local;
  let c=input.color;
  let normal=input.normal;
  let pitch=vec3f(3.2,6.,6.);
  let uv=q*pitch+vec3f(.22*floor(q.y*6.),0.,0.);
  let dx=fwidth(uv);
  if(dot(normal,normal)<.001){return vec4f(c,1.);}
  let n=normalize(normal);
  let view=vec3f(0.,.54,.84);
  let key=normalize(vec3f(.49,-.62,.61));
  if(c.x<0.){
    if(input.environment.w<.76){
      return vec4f(abs(c)*(.125+1.67*max(0.,dot(n,key)))*(.74+.44*hash(floor(q*54.))),1.);
    }
    let crag=stoneNoise(q*7.);
    let strata=stoneNoise(q*21.+vec3f(crag*2.));
    let fleck=stoneNoise(q*51.);
    let fissure=abs(strata-.46);
    let chip=hash(floor(q*154.));
    let fade=clamp(1.1-dot(dx,vec3f(.43)),0.,1.);
    let scatter=vec3f(fleck-.5,crag-.5,chip-.5);
    let relief=normalize(n+scatter*fade*.57);
    let sun=max(0.,dot(relief,key));
    let graininess=.64+crag*.3+strata*.23+fade*(fleck*.32+chip*.21-.26);
    let shadow=.72+.28*smoothstep(.002,.074,fissure);
    let mineral=abs(c)*(vec3f(.068,.091,.145)+vec3f(1.93,1.83,1.74)*sun)*shadow*graininess;
    return vec4f(mineral,1.);
  }
  let env=input.environment;
  // The sector irradiance falls during an eclipse. Retain a cold sky fill.
  let solar=smoothstep(.04,.49,max(env.r,max(env.g,env.b)));
  let light=max(0.,dot(n,key))*(.16+.84*solar);
  let grazing=pow(max(0.,1.-dot(n,view)),3.);
  let spec=max(0.,dot(n,normalize(key+view)));
  let sky=reflect(-view,n);
  let sheen=pow(max(0.,sky.z),6.);
  let horizon=dot(sky,normalize(vec3f(-.92,.32,.11)));
  let fresnel=pow(1.-max(0.,dot(n,view)),2.);
  let rimlight=smoothstep(.15,.43,horizon);
  let reflected=env.xyz*(.08+rimlight*(.28+fresnel*.61));
  if(env.w<.76){
    return vec4f(c*(.17+light*1.23)+reflected*.54+vec3f(pow(spec,24.)*.37*solar),1.);
  }
  let grain=hash(floor(q*230.))-.5;
  let scuff=stoneNoise(q*vec3f(9.,164.,164.));
  let patina=stoneNoise(q*vec3f(12.,17.,21.));
  let tile=hash(floor(uv));
  let edge=abs(fract(uv)-vec3f(.5));
  let seam=smoothstep(vec3f(.477)-dx*.55,vec3f(.499)+dx*.55,edge)*clamp(vec3f(1.)-dx*2.,vec3f(0.),vec3f(1.));
  let cut=max(seam.x,max(seam.y,seam.z));
  let ao=clamp(length(normal),.23,1.);
  let albedo=c*(.83+tile*.068+grain*.075+patina*.15+scuff*.084)*(1.-cut*.24);
  let base=albedo*(vec3f(.084,.113,.163)+env.xyz*(.085+.26*max(0.,-n.x))+vec3f(1.64,1.51,1.36)*light);
  let shine=vec3f(1.,.92,.76)*(pow(spec,58.)*(.09+.4*scuff)+pow(spec,9.)*.09);
  let bounce=vec3f(.26,.65,.95)*(grazing*.58+sheen*.18+pow(max(0.,-sky.x),18.)*.32);
  let gloss=.28+.64*scuff;
  let rim=exp(-abs(horizon-.31)*48.);
  let glint=vec3f(1.,.97,.91)*pow(spec,128.)*.78;
  // GGX distribution with Schlick Fresnel and Smith visibility.
  let metal=1.-smoothstep(.44,.84,max(c.r,max(c.g,c.b)));
  let micro=.31+.23*patina+.08*grain;
  let alpha=micro*micro*micro*micro;
  let denom=spec*spec*(alpha-1.)+1.;
  let ndv=max(.001,dot(n,view));
  let geo=(micro+1.)*(micro+1.)*.125;
  let smith=(ndv*(1.-geo)+geo)*(light*(1.-geo)+geo);
  let f0=mix(vec3f(.04),albedo*.78,metal);
  let brdf=(f0+(vec3f(1.)-f0)*fresnel)*alpha*light/(12.566*denom*denom*smith+.0001);
  let finish=reflected*(.23+gloss)+glint*.35*solar+env.xyz*rim*gloss*.48+brdf*.59;
  let strips=pow(max(0.,1.-abs(sky.y+.19)*13.),3.);
  let glint2=vec3f(.63,.82,1.)*strips*gloss*smoothstep(.86,1.,env.w)*.36;
  if(env.w>1.5){
    let brush=stoneNoise(q*vec3f(32.,465.,479.));
    let scratches=pow(max(0.,1.-abs(brush-.59)*46.),2.)*.105;
    let mask=smoothstep(.22,.8,patina);
    let rough=.33+.106*mask+.044*grain;
    let glossy=pow(spec,3.+.98/(rough*rough*rough));
    let kicker=pow(max(0.,dot(n,normalize(vec3f(.28,-.85,.44)))),14.);
    let back=pow(max(0.,dot(n,normalize(vec3f(-.72,.38,.55)))),2.);
    let fill=albedo*(vec3f(.052,.085,.136)+vec3f(1.73,1.62,1.42)*light+vec3f(.18,.33,.51)*back);
    let scratched=vec3f(.94,.97,1.)*(glossy*.33+scratches*light+kicker*.54);
    let film=(fill+scratched+finish*.84+bounce*.27+glint2*.64)*ao;
    return vec4f(film/(vec3f(.84)+film*.27),1.);
  }
  return vec4f((base*.83+shine*solar+bounce*.33+finish+glint2)*ao,1.);
}`
// Translate the small shared expression set to GLSL ES 3 for the fallback.
const glFragment='#version 300 es\nprecision highp float; in vec3 tint,N,P; in vec4 environment; out vec4 pixel;\n'+
  wgsl.slice(wgsl.indexOf('fn hash')).replace('fn hash(p:vec3f)->f32','float hash(vec3 p)')
  .replace('fn stoneNoise(p:vec3f)->f32','float stoneNoise(vec3 p)')
  .replace('var v=', 'vec3 v=')
  .replace(/@fragment fn frag[^\n]+/,'void main(){')
  .replaceAll('input.environment','environment')
  .replace('let env=environment','vec4 env=environment')
  .replace('input.local','P').replace('input.color','tint').replace('input.normal','N')
  .replace(/let (\w+)=/g,(_,name)=>('crag strata fleck fissure chip fade sun patina scuff graininess shadow solar light grazing spec sheen grain tile cut ao horizon fresnel rimlight gloss rim strips brush scratches mask rough glossy kicker back metal micro alpha denom ndv geo smith'.split(' ').includes(name)?'float ':'vec3 ')+name+'=')
  .replaceAll('vec3f','vec3').replaceAll('vec4f','vec4')
  .replace(/return (vec4\([^;]+\));/g,'pixel=$1;return;')
// Retain indexed geometry on the device. Only transformation and lighting
// records change each frame, grouped by shared mesh.
const batches=new Map(),instances=new Float32Array(1024*16)
export function discardFrame(){batches.clear()}
let capture
export function recordModels(transform){capture=transform}
export function model(mesh,x,y,angle,r,w,h,tilt=.57,ice=false,damage=0,fault=null){
  if(capture){capture(mesh,x,y,angle,r);return}
  if(x<-3*r||x>w+3*r||y<-3*r||y>h+3*r)return
  let group=batches.get(mesh)
  if(!group){
    group={data:new Float32Array(16),count:0}
    batches.set(mesh,group)
  }
  const i=group.count++*16
  if(i>=group.data.length){
    const grown=new Float32Array(i*2)
    grown.set(group.data);group.data=grown
  }
  const a=group.data
  a[i]=x*2/w-1;a[i+1]=1-y*2/h;a[i+2]=2*r/w;a[i+3]=2*r/h
  a[i+4]=Math.cos(angle);a[i+5]=Math.sin(angle);a[i+6]=Math.cos(tilt);a[i+7]=Math.sin(tilt)
  a[i+8]=Math.cos(tilt-.57);a[i+9]=Math.sin(tilt-.57);a[i+10]=mesh.layer??(.6-y*.54/.84/(3*h));a[i+11]=damage>0?-(Math.min(.99,damage)+(fault==="bow"?1:fault==="engine"?2:0)):+ice
}
function pack(light,quality){
  let base=0
  for(const [mesh,g] of batches){
    if(!g.count){batches.delete(mesh);continue}
    g.first=base
    for(let i=0;i<g.count*16;i+=16){
      const a=g.data
      const strength=1-.23*a[i]
      let flare=0
      if(light.flares?.length)for(const b of light.flares){
        const dx=(b.x-a[i])/b.rx,dy=(b.y-a[i+1])/b.ry
        flare+=b.power/(1+dx*dx+dy*dy)
      }
      a[i+12]=light[0]*strength+flare;a[i+13]=light[1]*strength+flare*.45;a[i+14]=light[2]*strength+flare*.13;a[i+15]=quality
    }
    instances.set(g.data.subarray(0,g.count*16),base*16)
    base+=g.count
  }
  return base*16
}
export async function renderer(canvas, fallback, forceGL=false){
  let claimed=false
  if(!forceGL&&navigator.gpu) try{
    const adapter=await navigator.gpu.requestAdapter()
    if(adapter){
      const device=await adapter.requestDevice()
      device.onuncapturederror=e=>console.warn(e.error.message)
      canvas.gpu=adapter;const ctx=canvas.getContext('webgpu'), format=navigator.gpu.getPreferredCanvasFormat()
      claimed=!!ctx
      const module=device.createShaderModule({code:wgsl})
      const pipeline=device.createRenderPipeline({layout:'auto',
        vertex:{module,entryPoint:'vert',buffers:[
          {arrayStride:40,attributes:[0,1,2].map(i=>({shaderLocation:i,offset:12*i,format:i===2?'float32x4':'float32x3'}))},
          {arrayStride:64,stepMode:'instance',attributes:[0,1,2,3].map(i=>({shaderLocation:i+3,offset:16*i,format:'float32x4'}))}]},
        primitive:{frontFace:'cw',cullMode:'back'},
        fragment:{module,entryPoint:'frag',targets:[{format}]},
        depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}})
      const resources=new WeakMap()
      function upload(array,usage){
        const buffer=device.createBuffer({size:array.byteLength,usage:usage|GPUBufferUsage.COPY_DST})
        device.queue.writeBuffer(buffer,0,array)
        return buffer
      }
      const buffer=device.createBuffer({size:instances.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
      ctx.configure({device,format,alphaMode:'premultiplied'})
      if(fallback)device.lost.then(()=>{
        const recover=()=>fallback(canvas)
        if(document.hidden)document.addEventListener('visibilitychange',recover,{once:true})
        else recover()
      })
      let depth
      return function draw(light,quality){
        if(depth?.width!==canvas.width||depth?.height!==canvas.height){
          depth?.destroy()
          depth=device.createTexture({size:[canvas.width,canvas.height],format:'depth24plus',usage:GPUTextureUsage.RENDER_ATTACHMENT})
        }
        device.queue.writeBuffer(buffer,0,instances,0,pack(light,quality))
        const encoder=device.createCommandEncoder()
        const pass=encoder.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}],
          depthStencilAttachment:{view:depth.createView(),depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'discard'}})
        pass.setPipeline(pipeline);pass.setVertexBuffer(1,buffer)
        for(const [mesh,g] of batches){
          if(!resources.has(mesh))resources.set(mesh,[upload(mesh.points,GPUBufferUsage.VERTEX),upload(mesh.faces,GPUBufferUsage.INDEX)])
          const [vertices,indices]=resources.get(mesh)
          if(mesh.rig&&g.pose!==mesh.rig.version){
            const k=mesh.rig.offset
            device.queue.writeBuffer(vertices,4*k,mesh.points.subarray(k))
            g.pose=mesh.rig.version
          }
          pass.setVertexBuffer(0,vertices);pass.setIndexBuffer(indices,'uint32')
          pass.drawIndexed(mesh.faces.length,g.count,0,0,g.first)
          g.count=0
        }
        pass.end();device.queue.submit([encoder.finish()])
      }
    }
  }catch(error){
    console.warn(error)
    // A canvas that acquired WebGPU cannot also acquire a WebGL context.
    if(claimed&&fallback)return fallback(canvas)
  }
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)throw Error('WebGPU ou WebGL 2 requis')
  const program=gl.createProgram()
  const vertex=`#version 300 es
    layout(location=0) in vec3 p;
    layout(location=1) in vec3 n;
    layout(location=2) in vec4 c;
    layout(location=3) in vec4 base;
    layout(location=4) in vec4 rot;
    layout(location=5) in vec4 size;
    layout(location=6) in vec4 env;
    out vec3 tint,N,P;
    out vec4 environment;
    void main(){
      float d=p.x*rot.y+p.y*rot.x,ny=n.x*rot.y+n.y*rot.x;
      N=vec3(n.x*rot.x-n.y*rot.y,ny*size.x-n.z*size.y,ny*size.y+n.z*size.x)*(1.-c.w);
      gl_Position=vec4(base.x+base.z*(p.x*rot.x-p.y*rot.y),base.y-base.w*(d*rot.z-p.z*rot.w),
        size.z-base.w*(d*rot.w+p.z*rot.z)/6.,1.);
      float zone=floor(max(0.,-size.w));
      float burn=max(0.,-size.w)-zone;
      vec2 center=vec2(.1+1.02*zone*(5.-3.*zone)*.5,.22);
      float scar=1.-smoothstep(.0,.001+burn*.48,length(p.xy-center));
      vec3 soot=mix(vec3(1.),vec3(.22,.13,.09),scar*min(1.,burn*12.));
      tint=c.xyz*soot*mix(vec3(1.),vec3(.7,1.45,2.1),max(0.,size.w));
      P=p;environment=env;
    }`
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,glFragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(program))
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW)
  const resources=new WeakMap(),stream=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,stream)
  gl.bufferData(gl.ARRAY_BUFFER,instances.byteLength,gl.DYNAMIC_DRAW)
  function upload(mesh){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    const positions=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,positions)
    gl.bufferData(gl.ARRAY_BUFFER,mesh.points,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.faces,gl.STATIC_DRAW)
    for(let i=0;i<7;i++){
      gl.enableVertexAttribArray(i)
      if(i<3)gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,12*i)
      else gl.vertexAttribDivisor(i,1)
    }
    resources.set(mesh,{vao,positions})
    return resources.get(mesh)
  }
  return function draw(light,quality){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.bindBuffer(gl.ARRAY_BUFFER,stream)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,instances,0,pack(light,quality))
    for(const [mesh,g] of batches){
      const {vao,positions}=resources.get(mesh)||upload(mesh)
      gl.bindVertexArray(vao)
      if(mesh.rig&&g.pose!==mesh.rig.version){
        const k=mesh.rig.offset
        gl.bindBuffer(gl.ARRAY_BUFFER,positions)
        gl.bufferSubData(gl.ARRAY_BUFFER,k*4,mesh.points.subarray(k))
        g.pose=mesh.rig.version
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,stream)
      for(let i=0;i<4;i++)gl.vertexAttribPointer(i+3,4,gl.FLOAT,false,64,g.first*64+i*16)
      gl.drawElementsInstanced(gl.TRIANGLES,mesh.faces.length,gl.UNSIGNED_INT,0,g.count)
      g.count=0
    }
  }
}

export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const rng=random(729)
// Indexed displaced spheres with shared normals across all octants.
// Negative red selects the mineral shader. The moon uses the same surface.
export function rock(detail,moon=false,comet=false){
  const n=moon?48:2**(detail+1),phase=rng()*60
  const points=new Float32Array((n+1)*n*2*10),faces=new Uint32Array((n-1)*n*12)
  const stretch=moon?1:.75+rng()*.26
  const craters=Array.from({length:moon?68:9},()=>{
    const a=rng()*6.283,z=rng()*2-1,w=Math.sqrt(1-z*z)
    return [w*Math.sin(a),w*Math.cos(a),z,.05+.25*rng()**2]
  })
  function elevation(x,y,z){
    let h=1
    if(!moon){
      h+=.11*Math.sin(3*x+2*y+phase)*Math.cos(3*z+phase)
      h+=.08*Math.sin(5*y-3*z+phase)+.055*Math.cos(8*x+5*y-z)
    }
    const rough=moon?.012:.051
    h+=rough*(Math.sin(x*11+phase+4*z)*Math.cos(y*13+z*9)+.52*Math.cos(21*z-25*y+12*x)+.3*Math.sin(37*x+phase-28*z))
    for(const [a,b,c,r] of craters){
      const d=((a-x)**2+(b-y)**2+(c-z)**2)/(r*r)
      if(d<1.6)h+=r*(.09*Math.exp(-15*(d-.9)**2)-.27*Math.max(0,1-d))
    }
    if(comet)h*=.71+.36*Math.abs(x)+.09*Math.sin(x*6+z*2)
    return h
  }
  let f=0
  for(let j=0;j<=n;j++){
    const latitude=Math.PI*j/n,sz=Math.sin(latitude),z=Math.cos(latitude)
    for(let i=0;i<2*n;i++){
      const angle=Math.PI*i/n,x=Math.cos(angle)*sz,y=Math.sin(angle)*sz
      const radius=elevation(x,y,z)
      const id=j*2*n+i,k=id*10
      points[k]=x*radius;points[k+1]=y*radius*stretch;points[k+2]=z*radius
      const tone=Math.max(.56,Math.min(1.13,.91+(radius-1)*(moon?5:1.55)))
      points[k+6]=-(moon?.35:.54)*tone
      points[k+7]=.49*tone
      points[k+8]=(moon?.64:.44)*tone
      if(comet){
        const ice=Math.max(0,Math.sin(9*x+6*z)*Math.cos(8*y-5*x)+.22*Math.sin(21*z)-.43)
        points[k+6]=-(.19+ice*.63)*tone
        points[k+7]=(.205+ice*.92)*tone
        points[k+8]=(.235+ice)*tone
      }
      if(j===0)continue
      const next=j*2*n+(i+1)%(2*n)
      if(j<n){faces[f++]=id-2*n;faces[f++]=id;faces[f++]=next}
      if(j>1){faces[f++]=id-2*n;faces[f++]=next;faces[f++]=next-2*n}
    }
  }
  for(let i=0;i<f;i+=3){
    const a=10*faces[i],b=10*faces[i+1],c=10*faces[i+2]
    const x=points[b]-points[a],y=points[b+1]-points[a+1],z=points[b+2]-points[a+2]
    const u=points[c]-points[a],v=points[c+1]-points[a+1],w=points[c+2]-points[a+2]
    for(const k of [a,b,c]){
      points[k+3]+=y*w-z*v;points[k+4]+=z*u-x*w;points[k+5]+=x*v-y*u
    }
  }
  for(let k=0;k<points.length;k+=10){
    const magnitude=Math.hypot(points[k+3],points[k+4],points[k+5])
    if(k<20*n||k>=points.length-20*n){
      points[k+3]=points[k+4]=0;points[k+5]=Math.sign(points[k+2])
    }else for(let i=3;i<6;i++)points[k+i]/=magnitude
  }
  return {points,faces}
}
export function ship(accent,heavy=false,detail=false,kind="frigate",cinema=false,livery="plain",yard=exhibits[kind]?.[2]){
  const coal=[32,47,63],steel=[87,108,124],silver=[163,177,177]
  const tint=n=>[n>>16,(n>>8)&255,n&255]
  const factory=yards[yard]
  const shell=heavy?[170,130,103]:factory?tint(factory[2]):cinema?[112,126,133]:[135,165,175]
  const paint=livery!=='plain'?accent:factory?tint(factory[3]):cinema?[188,72,29]:accent.map(v=>v*.65)
  const lamp=[...accent,1],warm=[255,190,97,1]
  const vertices=[],indices=[]
  function vertex(x,y,z,nx,ny,nz,color){
    const len=Math.hypot(nx,ny,nz)||1
    vertices.push(x,y,z,nx/len,ny/len,nz/len,color[0]/255,color[1]/255,color[2]/255,color[3]||0)
    return vertices.length/10-1
  }
  // Hard edges need separate normals on either side of the crease.
  function face(points,color){
    const [a,b,c]=points
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
    const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
    const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x
    const start=vertices.length/10
    for(const p of points)vertex(p[0],p[1],p[2],nx,ny,nz,color)
    for(let i=2;i<points.length;i++)indices.push(start,start+i-1,start+i)
  }
  function skin(a,b,color){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      face([a[i],b[i],b[j],a[j]],color)
    }
  }
  if(kind==='palan'||kind==='vesper'){
    const data=flightData(kind)
    flightHull(kind,detail,accent,data,face)
    const cargo=kind==='palan'
    const ribs=3+Object.keys(yards).indexOf(yard)
    for(let i=0;i<ribs;i++){
      panel((cargo?1.13:-.39)+i*.26/ribs,0,cargo?.28:.32,.014,.032,.009,i===0?lamp:paint)
    }
    const rig=cassette(kind,{vertices,panel,steel,shell,coal,paint,lamp,silver,detail,authored:true})
    return {points:new Float32Array(vertices),faces:new Uint32Array(indices),armor:[],rig,authored:detail&&data?kind:null}
  }
  if(Object.hasOwn(atlasParts,kind)){
    // Flat normals on the six sides. One indexed batch per moving assembly.
    atlasParts[kind]((x,y,z,w,h,d,color,angle=0,lit=false)=>{
      const c=Math.cos(angle),s=Math.sin(angle),rgb=tint(color)
      if(lit)rgb.push(1)
      const corners=Array.from({length:8},(_,i)=>{
        const u=(i&1?w:-w)*.5,v=(i&2?h:-h)*.5
        return [(x+u*c-v*s)/300,(y+u*s+v*c)/300,(z+(i&4?d:-d)*.5)/300]
      })
      const bottom=[0,2,3,1].map(i=>corners[i]),top=[4,6,7,5].map(i=>corners[i])
      face(bottom,rgb);skin(bottom,top,rgb);face(top.reverse(),rgb)
    },!detail)
    // The orbital plane sits below the player's flight corridor.
    return {points:new Float32Array(vertices),faces:new Uint32Array(indices),layer:kind==='wheel'?.797:.76}
  }
  function hardLoft(y,z,frames,color){
    const [x0,w0,h0]=frames[0],last=frames.at(-1)
    const cut=frames.length>2?.38:.16
    const thin=color[3]||frames.some(f=>Math.min(f[1],f[2])<.015)
    function section([x,w,h,d=0],shift=0,inset=0){
      const k=1-cut
      const ring=thin?
        [[-1,1],[1,1],[1,-1],[-1,-1]]:
        [[-k,1],[k,1],[1,k],[1,-k],[k,-1],[-k,-1],[-1,-k],[-1,k]]
      return ring.map(([a,b])=>[x+shift,y+a*(w-inset),z+d+b*(h-inset)])
    }
    const rings=frames.map(f=>section(f))
    const bevel=Math.min(.012,w0*.12,h0*.14,last[1]*.12,last[2]*.14,(frames[1][0]-x0)*.18,(last[0]-frames.at(-2)[0])*.18)
    if(detail&&bevel>.0025){
      rings[0]=section(frames[0],bevel)
      rings[rings.length-1]=section(last,-bevel)
      rings.unshift(section(frames[0],0,bevel))
      rings.push(section(last,0,bevel))
    }
    for(let i=1;i<rings.length;i++)skin(rings[i-1],rings[i],color)
    face(rings[0],color);face(rings.at(-1).reverse(),color)
  }
  // Polygonal deck modules. The raised lip surrounds a recessed centre.
  function plate(side,outline,z,h,color){
    const path=outline.map(([x,y])=>[x,side*y])
    if(side>0)path.reverse()
    const mid=path.reduce(([x,y],p)=>[x+p[0]/path.length,y+p[1]/path.length],[0,0])
    const level=(f,t)=>path.map(([x,y])=>[mid[0]+f*(x-mid[0]),mid[1]+f*(y-mid[1]),z+h*t])
    const a=level(.88,0),b=level(1,.27),c=level(1,.79),d=level(.93,1)
    face(a,coal);skin(a,b,steel);skin(b,c,color);skin(c,d,silver)
    if(detail){
      const e=level(.79,1),f=level(.76,.93)
      skin(d,e,color);skin(e,f,coal);face(f.reverse(),color)
    }else face(d.reverse(),color)
  }
  // Raised shoulder plates surround a recessed service channel. Coordinates
  // follow the upper surface of the corresponding bevelled hull section.
  function serviceBay(s,x,y,z,l,w){
    const dark=[23,35,47]
    const strip=(a,b,c,u,v,h,t)=>panel(x+a*l,s*(y+b*w),z+c,u*l,v*w,h,t)
    strip(0,0,.002,1,.85,.009,dark)
    for(const edge of [-1,1]){
      const v=y+edge*w*.76
      plate(s,[[x-l*.64,v-w*.31],[x+l*.42,v-w*.31],[x+l*.68,v-w*.05],
        [x+l*.32,v+w*.31],[x-l*.48,v+w*.31]],z-.016,.055,shell)
      strip(-.34,edge*.74,.041,.14,.21,.005,paint)
    }
    strip(-.43,0,.017,.14,.48,.023,steel)
    strip(.42,0,.021,.17,.48,.032,silver)
    strip(.45,0,.039,.036,.25,.005,lamp)
    for(let i=0;i<(cinema?9:4);i++){
      const n=cinema?9:4
      strip(-.31+i*.6/(n-1),0,.012,.34/n,.34,.012,i%3?steel:silver)
    }
  }
  function facets(){
    for(const s of [-1,1]){
      if(detail||cinema){
        if(kind==='corvette')serviceBay(s,.59,.131,.225,.31,.053)
        if(kind==='tanker')serviceBay(s,-1.19,.57,.254,.29,.145)
        if(kind==='frigate')serviceBay(s,-.09,.425,.227,.28,.074)
        if(kind==='flagship'){
          serviceBay(s,-.69,.477,.252,.49,.092)
          serviceBay(s,1.04,.788,.17,.28,.064)
        }
      }
      if(kind==='corvette'){
        plate(s,[[-1.17,.54],[-.81,.58],[.25,.25],[.38,.29],[-.71,.78],[-1.04,.8]],-.042,.149,shell)
        plate(s,[[.25,.05],[1.04,.03],[.84,.175],[.37,.246],[.22,.19]],.128,.104,steel)
        panel(-.91,s*.73,.115,.118,.025,.01,paint)
      }else if(kind==='tanker'){
        plate(s,[[.94,.25],[1.41,.2],[1.56,.41],[1.28,.738],[1.04,.78]],.13,.14,steel)
        plate(s,[[-1.44,.36],[-1.27,.26],[-.98,.33],[-.96,.79],[-1.14,.96],[-1.43,.78]],.13,.132,shell)
        panel(-1.19,s*.855,.273,.13,.024,.016,paint)
      }else if(kind==='flagship'){
        plate(s,[[-1.16,.33],[-.56,.31],[.05,.44],[-.33,.64],[-.95,.62]],.09,.171,steel)
        plate(s,[[.4,.15],[1.32,.079],[1.13,.303],[.63,.465],[.38,.37]],.057,.144,shell)
        plate(s,[[.76,.68],[1.25,.66],[1.47,.72],[1.16,.88],[.72,.92]],.04,.136,steel)
      }else if(kind==='frigate'){
        plate(s,[[.16,.165],[.54,.136],[1.31,.151],[1.02,.285],[.32,.394],[.108,.313]],.039,.146,steel)
        plate(s,[[-.38,.36],[-.182,.291],[.112,.304],[.215,.43],[-.13,.578],[-.32,.535]],.073,.161,shell)
        panel(-.09,s*.464,.244,.13,.032,.011,copper)
      }
    }
  }
  function loft(y,z,frames,color,shape=.58){
    if(shape!==1)return hardLoft(y,z,frames,color)
    const [x0,w0,h0]=frames[0],last=frames.at(-1),length=last[0]-x0
    const major=Math.max(w0,h0,last[1],last[2])
    const sides=detail?(major>.09?32:major>.033?16:8):(major>.08?12:8)
    const bevel=Math.min(length*.16,major*.13,.022)
    const rounded=detail&&major>.022&&length>.019
    const inset=([x,w,h,d])=>[x,w*.91,h*.91,d]
    const profile=rounded?[inset(frames[0]),[x0+bevel,w0,h0,frames[0][3]],...frames.slice(1,-1),
      [last[0]-bevel,...last.slice(1)],inset(last)]:frames
    const power=v=>Math.sign(v)*Math.pow(Math.abs(v),shape)
    const base=vertices.length/10
    for(const [j,[x,w,h,offset=0]] of profile.entries()){
      const a=profile[Math.max(0,j-1)],b=profile[Math.min(j+1,profile.length-1)]
      const dx=b[0]-a[0]
      for(let i=0;i<sides;i++){
        const angle=i*Math.PI*2/sides
        const u=power(Math.sin(angle)),v=power(Math.cos(angle))
        const ny=Math.sign(u)*Math.abs(u)**(2/shape-1)/w
        const nz=Math.sign(v)*Math.abs(v)**(2/shape-1)/h
        const nx=-(ny*u*(b[1]-a[1])+nz*(v*(b[2]-a[2])+(b[3]||0)-(a[3]||0)))/dx
        const id=vertex(x,y+w*u,z+h*v+offset,nx,ny,nz,color)
        if(j){
          const k=id+(i===sides-1?1-sides:1)
          indices.push(id-sides,id,k,id-sides,k,k-sides)
        }
      }
    }
    for(const sign of [-1,1]){
      const row=base+(sign<0?0:profile.length-1)*sides
      const start=vertices.length/10
      for(let i=0;i<sides;i++){
        const k=(row+i)*10
        vertex(vertices[k],vertices[k+1],vertices[k+2],sign,0,0,color)
        if(i>1)indices.push(start,start+i-(sign>0?1:0),start+i-(sign>0?0:1))
      }
    }
  }
  function panel(x,y,z,l,w,h,c,taper=1){
    loft(y,z,[[x-l/2,w,h],[x+l/2,w*taper,h]],c)
  }
  function drive(y,r){
    const count=cinema?48:detail?28:12
    const ring=(x,k)=>Array.from({length:count},(_,i)=>{
      const a=i*Math.PI*2/count
      return [x,y+r*k*Math.sin(a),r*k*Math.cos(a)]
    })
    let last=ring(-1.19,1)
    for(const [x,k,c] of [[-1.33,.81,steel],[-1.47,.76,carbon],[-1.65,1,steel],[-1.676,.96,silver],
        [-1.676,.868,steel],[-1.624,.81,carbon],[-1.55,.65,[44,69,87]],[-1.49,.51,[73,145,185,1]]]){
      const next=ring(x,k)
      for(let j=0;j<count;j++){
        const i=(j+1)%count
        face([last[j],last[i],next[i],next[j]],x===-1.65&&j%3===0?coal:c)
      }
      last=next
    }
    face(last,[185,239,255,1])
    if(detail)for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      const u=y+Math.sin(a)*r*.9,v=Math.cos(a)*r*.9
      loft(u,v,[[-1.59,.01,.01],[-1.27,.016,.016]],i%3?steel:copper,1)
    }
  }
  function bridge(x,z,width){
    panel(x,0,z,.47,width,.115,steel,.8)
    panel(x+.06,0,z+.102,.34,width,.06,coal,.75)
    for(let i=-3;i<=3;i++)panel(x+.229,i*width*.17,z+.105,.024,width*.066,.019,i%2?lamp:warm)
    panel(x+.04,0,z+.174,.345,width,.026,shell,.74)
    panel(x-.08,0,z+.255,.026,.016,.088,steel)
    panel(x-.08,0,z+.346,.024,.016,.012,warm)
  }
  function corvette(){
    loft(0,0,[[-1.42,.19,.16],[-.81,.32,.24],[.24,.29,.27],[1.22,.155,.13],[1.69,.024,.045]],silver)
    loft(0,.214,[[-.76,.11,.08],[-.28,.197,.193],[.25,.148,.118],[.69,.041,.018]],coal)
    panel(-.13,0,.388,.33,.111,.022,paint,.41)
    for(const s of [-1,1]){
      drive(.48*s,.16)
      panel(-.62,.28*s,0,1.14,.24,.085,steel,.21)
      loft(.48*s,0,[[-1.31,.182,.203],[-.91,.197,.177],[-.26,.109,.133],[.58,.021,.036]],shell)
      panel(-.95,s*.48,.187,.241,.141,.029,paint)
      panel(-.76,s*.634,.02,.99,.053,.13,coal,.12)
      panel(-1.12,s*.648,.164,.13,.024,.022,lamp)
      panel(.83,s*.172,.129,.89,.063,.032,paint,.16)
      panel(.18,s*.143,.291,.16,.031,.023,lamp,.51)
      if(detail)for(let i=0;i<10;i++){
        panel(-.68+i*.061,s*.49,.161-i*.005,.036,.087,.013,steel)
        panel(-.87+i*.097,s*.237,.171,.066,.023,.022,i%3?coal:silver)
      }
    }
  }
  function tanker(){
    panel(0,0,0,2.96,.29,.246,steel)
    panel(-1.15,0,0,.46,.88,.253,coal)
    panel(1.235,0,0,.57,.72,.289,shell,.73)
    bridge(1.166,.35,.37)
    for(const s of [-1,1]){
      drive(s*.54,.251)
      const y=s*.53
      for(const x of [-.47,.5]){
        const tank=[[-.48,.13],[-.442,.225],[-.36,.32],[-.264,.35],[.264,.35],[.36,.32],[.442,.225],[.48,.13]]
        loft(y,.06,tank.map(([d,r])=>[x+d,r,r]),[206,191,150],1)
        for(const v of [-1,1]){
          const band=x+v*.251
          loft(y,.06,[[band-.042,.359,.359],[band+.042,.359,.359]],v>0?paint:steel,1)
        }
        panel(x+.027,y,.413,.18,.088,.028,coal)
        panel(x+.027,y,.444,.12,.068,.015,paint)
      }
      panel(-1.143,y,.282,.28,.284,.071,shell)
      panel(1.421,s*.44,.214,.108,.103,.052,warm)
      if(detail)for(let i=0;i<9;i++)panel(-1.27+.036*i,y,.355,.021,.16,.025,steel)
    }
    for(let i=0;i<12;i++)panel(-.944+.159*i,0,.31,.141,.153,.061,i%4===0?paint:coal)
    for(const s of [-1,1])panel(-.05,s*.12,.391,2,.014,.015,silver)
  }
  function flagship(){
    loft(0,0,[[-1.44,.45,.27],[-.65,.53,.33],[.4,.4,.32],[1.57,.14,.118]],steel)
    panel(-.29,0,.31,1.82,.322,.111,shell,.51)
    bridge(-.48,.456,.275)
    for(const s of [-1,1]){
      drive(.63*s,.235)
      drive(.23*s,.167)
      panel(-.53,s*.54,0,1.62,.37,.11,coal,.79)
      const y=s*.747
      loft(y,0,[[-1.34,.213,.241],[-.77,.265,.285],[.81,.202,.191],[1.32,.081,.11]],shell)
      panel(-.01,y,.243,2.27,.13,.048,coal,.64)
      for(const side of [-1,1]){
        panel(-.04,y+side*.111,.294,2.21,.021,.013,paint)
        panel(.01,y+side*.078,.294,2.09,.009,.009,lamp)
      }
      for(let i=0;i<7;i++){
        const x=-1.05+i*.282
        panel(x,y+s*.19,.07,.224,.082,.135,i%3?steel:paint)
        panel(x,y,.294,.023,.05,.007,warm)
        if(detail)for(let j=0;j<4;j++)panel(x-.076+j*.049,y+s*.198,.206,.014,.064,.012,silver)
      }
      for(let i=0;i<5;i++){
        panel(.24+i*.23,s*.236,.28-i*.031,.204,.128,.071,i===1?paint:shell,.73)
      }
      panel(-1.01,s*.21,.41,.38,.077,.07,coal)
      panel(-1.17,s*.21,.53,.032,.022,.152,silver)
    }
  }
  function drone(){
    panel(0,0,0,1.8,.47,.29,silver,.21)
    for(const s of [-1,1]){
      panel(-.46,.46*s,0,1.15,.185,.16,paint,.3)
      panel(-1.05,.46*s,0,.084,.144,.151,lamp)
    }
  }
  function frigate(){
    const span=heavy?.51:.38
    loft(0,0,[[-1.42,.24,.18],[-1.1,.37,.31],[-.47,.45,.36],[.36,.35,.29],[1.27,.18,.17],[1.63,.085,.1]],coal)
    // Armoured bow with a recessed centre seam and an elevated observation deck.
    for(const s of [-1,1]){
      loft(.094*s,.045,[[.28,.181,.235],[.5,.197,.26],[1.18,.129,.19],[1.55,.069,.121],[1.63,.04,.07]],shell)
      panel(.72,s*.208,.212,.48,.035,.038,paint,.4)
      panel(1.34,s*.13,.196,.16,.026,.014,lamp,.62)
      panel(-.46,s*.29,0,1.56,span*.7,.19,steel,.53)
      panel(-.42,s*.38,.112,1.36,.18,.12,coal,.5)
      loft(s*span,.01,[[-1.39,.14,.14],[-1.19,.224,.24],[-.65,.23,.26],[-.22,.18,.18],[heavy?.53:.23,.071,.084]],shell)
      panel(-.79,s*span,.264,.51,.125,.02,coal)
      for(let i=0;i<6;i++)panel(-.99+i*.079,s*span,.29,.031,.102,.017,steel)
      panel(-1.105,s*span,.254,.123,.14,.016,paint)
      panel(-.4,s*span,.231,.14,.091,.017,paint)
      panel(-.63,s*(span+.225),.02,.98,.035,.048,steel,.38)
      panel(-.97,s*(span+.241),.072,.09,.028,.018,lamp)
      drive(s*span,.173)
      for(let i=0;i<(heavy?4:3);i++){
        const x=-.86+i*.324
        panel(x,s*.177,.292,.294,.13,.091,i===1?paint:silver,.88)
        panel(x,s*.205,.39,.17,.052,.014,steel)
      }
      // External conduits and maintenance covers along the recessed flanks.
      for(let i=0;i<5;i++){
        const x=-1.1+i*.192
        panel(x,s*(span+.197-i*.012),.023,.166,.028,.098,i===2?paint:steel)
        panel(x,s*(span+.218-i*.012),.029,.078,.018,.036,coal)
      }
      for(const z of [.085,.145])panel(-.76,s*(span+.19),z,.82,.014,.017,silver,.75)
      for(let i=0;i<4;i++){
        const x=.52+i*.237
        panel(x,s*(.286-.022*i),.08,.205,.034,.082,i===1?paint:steel,.77)
        panel(x,s*(.301-.022*i),.112,.065,.019,.016,i===2?warm:coal)
      }
      if(heavy){
        panel(-.8,s*.72,.025,.92,.106,.114,coal,.62)
        for(let i=0;i<4;i++)panel(-1.1+.215*i,s*.727,.11,.176,.088,.07,shell)
        panel(-.51,s*.727,.187,.055,.05,.016,warm)
      }
    }
    loft(0,.026,[[-1.58,.105,.115],[-1.31,.085,.085],[-.91,.145,.16]],steel)
    loft(0,.03,[[-1.612,.086,.084],[-1.568,.086,.084]],lamp,1)
    panel(-.86,0,.323,.59,.117,.086,steel)
    panel(-.99,0,.415,.18,.078,.018,silver)
    loft(0,.333,[[-.54,.12,.064],[-.31,.187,.185],[.065,.16,.153],[.32,.093,.05]],coal)
    panel(-.15,0,.496,.32,.115,.045,silver,.68)
    for(const s of [-1,1])panel(.068,s*.074,.461,.072,.054,.022,warm)
    panel(-.44,0,.52,.064,.043,.115,steel)
    panel(-.44,0,.637,.04,.034,.02,lamp)
    for(let i=0;i<5;i++)panel(.4+i*.158,0,.322-.017*i,.119,.037,.018,i===0?lamp:steel)
    if(detail){
      const copper=[182,108,58],ceramic=[211,214,209],glass=[14,44,61]
      for(const s of [-1,1]){
        // Reinforced heat shields and the annular engine manifold.
        for(let j=0;j<20;j++){
          const a=j*Math.PI/10,u=Math.cos(a),v=Math.sin(a)
          panel(-1.48,s*span+.154*u,.154*v,.266,.009,.009,j%5?steel:copper,.74)
        }
        for(let j=0;j<3;j++){
          const y=s*(span+.096-.036*j)
          panel(-.685,y,.286,.86,.009,.009,j===1?copper:steel)
          for(let i=0;i<5;i++)panel(-1.012+i*.157,y,.296,.022,.015,.013,silver)
        }
        // Individual side service modules and thin ceramic armour scales.
        for(let j=0;j<5;j++){
          const x=-1.095+j*.178,y=s*(span+.112-.013*j)
          panel(x,y,.206,.163,.061,.025,j===1?paint:shell,.91)
          panel(x-.035,y,.232,.053,.029,.006,coal)
          for(const v of [-1,1])panel(x+.05,y+v*.031,.232,.014,.006,.007,silver)
        }
        // The service spine is set into individually removable, sloping plates.
        for(let j=0;j<5;j++){
          const x=.526+j*.146,y=s*(.098-.007*j),z=.312-.014*j
          loft(y,z,[[x-.071,.079,.011],[x+.07,.072,.011,-.014]],j===1?paint:j===0?steel:shell)
          if(j===0||j===3){
            panel(x-.012,y,z+.01,.081,.034,.005,coal)
            for(let k=0;k<4;k++)panel(x-.038+.017*k,y,z+.017,.009,.027,.003,steel)
          }
          for(const v of [-1,1])panel(x-.05,y+v*.056,z+.013,.009,.004,.003,ceramic)
        }
        // Fine silver markings on the upper radiator housings.
        for(let i=0;i<6;i++)panel(-.334+.016*i,s*span,.222-i*.004,.009,.051,.003,i%3?steel:ceramic)
        for(let i=0;i<3;i++)panel(-1.16+i*.028,s*span,.278,.012,.08,.005,ceramic)
        for(let j=0;j<3;j++){
          const x=-.85+j*.324
          for(let i=0;i<3;i++)panel(x-.089,s*(.092+.021*i),.388,.085-i*.012,.004,.003,coal)
        }
        for(let j=0;j<10;j++){
          const x=-1.02+j*.104
          panel(x,s*.305,.284,.064,.022,.026,j%3===0?copper:coal)
        }
        for(let j=0;j<6;j++){
          const x=-.35+j*.067
          panel(x,s*.15,.424,.059,.02,.035,glass)
          panel(x,s*.17,.431,.041,.004,.012,j===1||j===3?warm:lamp)
        }
        panel(-.77,s*.065,.413,.48,.015,.012,copper)
        panel(-.77,s*.032,.413,.48,.01,.012,steel)
        for(let j=0;j<4;j++){
          panel(-.94+j*.114,s*.059,.425,.014,.04,.008,silver)
        }
        for(let j=0;j<3;j++){
          panel(.74+j*.039,s*.296,.12,.02,.012,.039,warm)
        }
        // Narrow handrails stand proud of the inspection walkway.
        for(let j=0;j<7;j++){
          panel(-1.06+j*.126,s*.274,.407,.012,.006,.034,steel)
        }
        panel(-.685,s*.274,.441,.78,.006,.006,silver)
        panel(1.47,s*.122,.098,.47,.008,.008,steel,.48)
        panel(1.698,s*.122,.098,.022,.009,.01,lamp)
      }
      // Optical head and protective brow.
      panel(-.15,0,.547,.222,.087,.009,coal)
      for(let j=0;j<4;j++)panel(-.22+j*.044,0,.56,.028,.065,.008,steel)
      panel(-.47,0,.563,.082,.043,.015,silver)
      panel(-.47,0,.635,.014,.009,.091,steel)
      panel(-.47,0,.727,.017,.012,.01,warm)
    }
  }
  function station(){
    loft(0,0,[[-1.85,.22,.21],[-1.6,.41,.42],[1.6,.41,.42],[1.85,.22,.21]],steel)
    for(const side of [-1,1]){
      panel(side*1.3,0,.1,.32,.49,.43,silver)
      for(const row of [-1,1]){
        panel(side*1.3,row*.78,0,.12,.43,.09,steel)
        for(let i=0;i<5;i++){
          panel(side*1.3,row*(.73+i*.19),0,.76,.089,.045,[37,75,126])
          panel(side*1.3,row*(.73+i*.19),.05,.74,.009,.01,silver)
        }
        panel(side*1.3,row*1.65,0,.78,.024,.05,warm)
      }
    }
    for(let i=-4;i<=4;i++){
      panel(i*.24,0,.34,.19,.3,.11,i%2?silver:coal)
      panel(i*.24,0,.46,.12,.16,.02,lamp)
    }
    panel(0,0,.6,.51,.28,.14,steel)
    panel(0,0,.75,.44,.23,.024,warm)
    // Telescoping collars and a recessed, illuminated pressure hatch at each end.
    for(const s of [-1,1]){
      const sleeve=(a,b,r,t,color)=>loft(0,0,[[a*s,r,r],[b*s,t,t]].sort((u,v)=>u[0]-v[0]),color,1)
      sleeve(1.63,1.81,.39,.328,coal)
      sleeve(1.81,1.92,.337,.343,copper)
      sleeve(1.92,1.99,.313,.309,steel)
      sleeve(1.99,2.01,.26,.26,carbon)
      sleeve(2.01,2.021,.18,.18,silver)
      for(const d of [-1,1]){
        panel(s*1.84,.32*d,0,.29,.036,.058,ivory)
        panel(s*1.99,.32*d,0,.026,.032,.043,lamp)
      }
    }
    // Berthing arms, service galleries, cargo pods and radiator fins.
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const a=s*(.25+j*.135)
        panel(a,-.42,.09,.11,.21,.17,j%3?steel:copper)
        panel(a,-.59,.231,.094,.038,.038,ivory)
        panel(a,.405,.16,.083,.05,.035,j%3?warm:lamp)
      }
      for(const row of [.73,.91]){
        panel(s*row,.91,.01,.055,.69,.059,coal)
        for(let j=0;j<8;j++){
          panel(s*row,.49+j*.144,.06,.076,.02,.061,j%3?silver:copper)
        }
      }
      panel(s*.82,1.51,.05,.34,.123,.119,steel)
      panel(s*.82,1.61,.156,.23,.033,.031,warm)
      panel(s*.47,0,.53,.06,.037,.27,carbon)
      panel(s*.47,0,.823,.055,.043,.027,lamp)
      for(let j=0;j<10;j++)panel(s*1.3,-1.16+j*.093,.061,.017,.041,.009,steel)
    }
  }
  // Service rails, umbilicals and segmented thermal panels. Narrow rails
  // use low-sided sections even in the inspection mesh.
  const copper=[167,79,41],ivory=[214,209,187],carbon=[21,29,39]
  function rail(x,y,z,length,r,color){
    loft(y,z,[[x-length*.5,r,r],[x+length*.5,r,r]],color,1)
  }
  function radiator(x,y,z,length,width){
    panel(x,y,z,length,width,.028,carbon)
    const n=detail?13:5
    for(let i=0;i<n;i++)panel(x-length*.43+i*length*.86/(n-1),y,z+.038,length*.49/n,width*.92,.012,i%5?steel:copper)
  }
  function outfit(){
    for(const side of [-1,1]){
      const flank=kind==='corvette'?.48:kind==='flagship'?.63:kind==='tanker'?.54:heavy?.51:.38
      const r=kind==='corvette'?.16:kind==='tanker'?.251:kind==='flagship'?.235:.173
      const y=flank*side
      for(let j=0;j<(detail?12:4);j++){
        const a=j*Math.PI*2/(detail?12:4)
        rail(-1.41,y+Math.cos(a)*r*.92,Math.sin(a)*r*.92,.31,.012,j%3?steel:copper)
      }
      if(detail){
        for(let i=0;i<5;i++){
          const x=-1.60+i*.032
          loft(y,0,[[x,r*.98,r*.98],[x+.014,r*.98,r*.98]],i===2?copper:steel,1)
        }
        for(const z of [-1,1]){
          rail(-1.06,y+.06*side,z*r*.95,.52,.014,copper)
          rail(-1.06,y+.10*side,z*r*.93,.53,.012,ivory)
        }
      }
      if(kind==='tanker'){
        for(const tank of [-.47,.5]){
          for(let i=0;i<3;i++){
            rail(tank,side*(.42+.105*i),.414-Math.abs(i-1)*.019,.72,.014,i===1?copper:steel)
          }
          rail(tank,side*.886,.045,.58,.025,steel)
          for(const j of [-1,1])panel(tank+j*.228,side*.883,.045,.07,.042,.08,ivory)
          if(detail)for(let k=0;k<8;k++)panel(tank-.18+k*.051,side*.873,.19,.021,.022,.021,k%2?carbon:copper)
        }
        radiator(1.21,side*.495,.294,.376,.111)
      }else if(kind==='flagship'){
        for(let j=0;j<4;j++){
          const x=-.94+j*.48
          panel(x,side*.985,-.047,.375,.047,.093,carbon)
          panel(x,side*1.029,-.05,.289,.014,.028,steel)
          for(const sign of [-1,1])panel(x+sign*.168,side*1.037,-.05,.029,.017,.068,warm)
          if(detail)for(let k=0;k<5;k++)panel(x-.11+k*.055,side*1.046,-.05,.019,.01,.031,k===0?lamp:coal)
        }
        radiator(-1,side*.365,.354,.47,.073)
      }else if(kind==='corvette'){
        radiator(-.335,side*.237,.224,.49,.038)
        rail(.92,side*.153,.167,.59,.011,ivory)
        if(detail)for(let i=0;i<5;i++)panel(-.38+i*.073,side*.113,.354,.055,.04,.019,i%3?steel:carbon)
      }else{
        radiator(-.79,side*.52,.24,.55,.084)
        panel(.64,side*.23,.08,.51,.039,.096,carbon,.58)
        rail(.64,side*.264,.134,.53,.013,copper)
        if(detail)for(let i=0;i<8;i++){
          panel(.42+i*.06,side*.265,.071,.036,.014,.042,i===2?warm:steel)
        }
      }
      if(detail){
        const x=kind==='tanker'?1.31:kind==='flagship'?-.39:kind==='corvette'?-.15:-.35
        const z=kind==='tanker'?.555:kind==='flagship'?.644:kind==='corvette'?.42:.56
        for(let i=0;i<3;i++)panel(x+i*.042,side*.064,z,.024,.016,.018,i===0?warm:steel)
      }
    }
  }
  function wreck(){
    const oxide=[113,57,38]
    panel(-.28,0,0,2.38,.34,.22,carbon)
    loft(0,0,[[-1.69,.46,.39],[-1.51,.65,.49],[-.96,.6,.44]],steel)
    for(const s of [-1,1]){
      const y=s*.43
      loft(y,0,[[-1.86,.22,.22],[-1.52,.14,.14]],coal,1)
      for(let j=0;j<7;j++){
        const x=-1.24+.391*j
        panel(x,y,.06,.073,.27,.39,steel)
        if((j+s)%3){
          panel(x+.17,y,.01,.301,.22,.32,j%2?oxide:[86,82,70])
          for(let k=0;k<4;k++)panel(x+.06+.065*k,y,.35,.024,.185,.021,coal)
        }
      }
      for(let j=0;j<3;j++)rail(-.18,y+s*.184,.14*j,2.79+.16*j,.022,steel)
      panel(-1.26,y,.512,.41,.13,.025,oxide)
      panel(1.38,y,.18,.51,.025,.032,steel)
      panel(.37,y,.452,.14,.043,.018,warm)
    }
    for(let j=0;j<9;j++)panel(-.95+.231*j,0,.261,.192,.208,.107,j%4?steel:oxide)
  }
  // Inspection-scale mechanical assemblies. Mount points follow the
  // individual hull sections instead of a uniform scatter.
  function precision(){
    const ceramic=[195,185,159],rubber=[19,26,34],warning=[218,92,42]
    const seal=(x,y,z,l,r,c)=>loft(y,z,[[x-l/2,r,r],[x+l/2,r,r]],c,1)
    function hatch(x,y,z,length,width){
      panel(x,y,z,length,width,.011,rubber,.89)
      panel(x,y,z+.012,length*.9,width*.83,.009,steel,.89)
      panel(x+.023,y,z+.024,length*.48,width*.53,.004,carbon,.86)
      for(const side of [-1,1]){
        panel(x-.025,y+side*width*.73,z+.025,.076,.006,.007,ceramic)
        for(const a of [-1,1])panel(x+a*length*.39,y+side*.59*width,z+.026,.011,.006,.005,silver)
      }
    }
    for(const s of [-1,1]){
      const [y,r]=kind==='corvette'?[.48,.16]:kind==='tanker'?[.54,.251]:kind==='flagship'?[.63,.235]:[heavy?.51:.38,.173]
      // Concentric ceramic liner, cooling loop and turbogenerator housings.
      for(let j=0;j<20;j++){
        const a=j*Math.PI/10,dy=Math.cos(a)*r,dz=Math.sin(a)*r
        seal(-1.634,y*s+dy, dz,.054,.009,j%4?steel:ceramic)
        if(j%2===0){
          seal(-1.44,y*s+dy*1.04,dz*1.04,.26,.009,copper)
          seal(-1.36,y*s+dy*1.04,dz*1.04,.04,.018,rubber)
        }
      }
      if(kind==='tanker'){
        for(const x of [-.47,.5]){
          hatch(x,s*.53,.464,.186,.079)
          for(const d of [-1,1]){
            for(let j=0;j<18;j++){
              const a=j*Math.PI/9
              seal(x+d*.25,s*.53+Math.cos(a)*.361,.06+Math.sin(a)*.361,.033,.012,ceramic)
            }
            seal(x,s*.84,d*.138+.06,.74,.012,d===1?warning:steel)
          }
        }
        hatch(-1.14,s*.29,.344,.22,.059)
      }else if(kind==='corvette'){
        hatch(-.965,s*.48,.218,.221,.1)
        for(let i=0;i<9;i++){
          const x=-1.05+i*.078
          panel(x,s*.636,.127,.039,.037,.014,i%4?steel:warning)
        }
        seal(.89,s*.144,.195,.592,.009,coal)
      }else if(kind==='flagship'){
        for(let j=0;j<7;j++){
          const x=-1.04+j*.282
          hatch(x,s*.946,.21,.16,.064)
          panel(x,s*1.04,.149,.106,.017,.024,j%2?warning:ceramic)
        }
        for(let i=0;i<16;i++)panel(-.14+i*.045,s*.29,.379,.014,.026,.008,i%4?lamp:carbon)
      }else{
        hatch(.409,s*.237,.191,.204,.053)
        hatch(-.14,s*.388,.238,.179,.056)
        for(let j=0;j<10;j++){
          const x=-1.14+j*.095
          panel(x,s*(y+.192),-.056,.072,.036,.088,j%4?steel:warning)
          panel(x,s*(y+.229),-.056,.047,.006,.041,rubber)
          panel(x,s*(y+.238),-.056,.027,.005,.006,j%3?ceramic:lamp)
        }
        for(const i of [0,1,2])seal(.77,s*(.184+.021*i),.207-.019*i,.61,.009,i===1?copper:carbon)
      }
    }
  }
  function courier(){
    hardLoft(0,0,[[-1.42,.25,.18],[-.65,.43,.27],[.49,.21,.16],[1.84,.045,.055]],silver)
    hardLoft(0,.19,[[-.56,.18,.1],[-.19,.17,.21],[.98,.036,.012]],coal)
    for(const s of [-1,1]){
      drive(.31*s,.17)
      plate(s,[[-1.35,.2],[-1.29,.91],[-1.12,.96],[.67,.17]],-.07,.145,shell)
      plate(s,[[-1.18,.79],[-1.34,.72],[-1.31,.84],[-1.06,.87],[.04,.34]],.08,.04,paint)
      rail(.84,s*.13,.09,1.08,.025,copper)
      panel(-.13,s*.145,.298,.36,.027,.014,lamp,.34)
    }
  }
  function salvager(){
    hardLoft(0,0,[[-1.38,.69,.22],[-.83,.78,.41],[-.28,.65,.38],[.32,.42,.23]],steel)
    bridge(-.45,.42,.29)
    for(const s of [-1,1]){
      drive(.58*s,.26)
      hardLoft(s*.58,0,[[-1.31,.27,.25],[-.48,.24,.31],[1.26,.14,.12],[1.55,.18,.23]],shell)
      panel(1.47,s*.49,.02,.28,.22,.21,paint)
      rail(.65,s*.52,.24,1.39,.057,copper)
      for(let j=0;j<6;j++)panel(.2+j*.2,s*.64,.211,.09,.13,.024,j%2?coal:warm)
      radiator(-.8,s*.51,.398,.58,.135)
    }
  }
  function survey(){
    hardLoft(0,0,[[-1.45,.26,.24],[-.71,.33,.31],[.05,.17,.15],[.93,.19,.16],[1.21,.36,.29],[1.47,.31,.23]],shell)
    bridge(-.64,.32,.195)
    loft(0,0,[[1.49,.34,.34],[1.59,.38,.38]],copper,1)
    loft(0,0,[[1.59,.33,.33],[1.62,.29,.29]],coal,1)
    for(const s of [-1,1]){
      drive(.29*s,.148)
      panel(.21,s*.71,0,.094,.69,.056,silver)
      for(let i=0;i<3;i++){
        const y=s*(.52+i*.373)
        panel(.22,y,.048,.88,.173,.035,copper)
        for(let j=0;j<6;j++)panel(-.118+j*.135,y,.092,.122,.151,.014,[38,72,109])
      }
      panel(.21,s*1.44,.05,.09,.027,.04,lamp)
    }
  }
  function seams(){
    for(const s of [-1,1]){
      const n=cinema?26:10
      const w=kind==='salvager'?.61:kind==='courier'?.26:.18
      for(let j=0;j<n;j++){
        const x=-1.24+j*.84/n
        panel(x,w*s,.24,.61/n,.064,.03,j%4?steel:paint)
        if(cinema)rail(x,w*s,.275,.48/n,.012,j%7?silver:lamp)
      }
    }
  }
  function modular(mine){
    panel(.12,0,0,2.88,.46,.32,steel)
    // Load-bearing motor cradle, separated from the cargo rails.
    loft(0,0,[[-1.42,.65,.29],[-1.29,.89,.395],[-.98,.97,.4],[-.79,.76,.32]],coal)
    panel(-1.07,0,.397,.47,.21,.057,shell)
    for(const s of [-1,1]){
      loft(.55*s,0,[[-1.37,.273,.284],[-1.16,.33,.442],[-.84,.269,.412]],steel)
      radiator(-1.09,s*.56,.439,.41,.19)
      rail(-1.126,s*.34,.441,.52,.021,copper)
    }
    bridge(1.08,.41,.42)
    for(const s of [-1,1]){
      drive(s*(mine?.51:.42),.27)
      panel(.09,s*.6,-.04,2.31,.21,.23,steel)
      const count=mine?3:4
      for(let j=0;j<count;j++){
        const x=-.56+j*.431,y=s*.627
        const hue=mine?[179,112,42]:[ivory,steel,paint,ivory][j]
        // Bolted cassettes on the spine, with separate thermal panels and latches.
        panel(x,y,.017,.399,.412,.398,coal)
        panel(x,y,.19,.38,.393,.261,hue)
        panel(x,y,.456,.291,.316,.012,carbon)
        panel(x,y,.471,.262,.297,.009,hue)
        for(const v of [-1,1]){
          panel(x+v*.176,y,.447,.035,.416,.038,steel)
          panel(x+v*.16,y+s*.407,.073,.032,.016,.334,silver)
          if(detail)for(const d of [-1,1])panel(x+v*.157,y+d*.344,.49,.032,.032,.01,ivory)
        }
        if(detail){
          for(let k=0;k<8;k++)panel(x,y+(k-3.5)*.064,.48,.246,.008,.009,steel)
          panel(x,y+s*.242,.495,.123,.051,.009,ivory)
          for(let k=0;k<4;k++)panel(x-.038+k*.027,y+s*.242,.506,.012,.034,.002,carbon)
        }
      }
      const len=count*.431
      panel(-.77+len/2,.165*s,.301,len,.045,.086,steel)
      for(let i=0;i<3;i++)rail(-.77+len/2,(.032+.046*i)*s,.393,len,.014,i===1?copper:carbon)
      if(mine){
        panel(1.12,s*.6,0,1.2,.165,.184,steel)
        for(const sign of [-1,1]){
          rail(1.11,s*.6+sign*.141,.204,1.23,.035,silver)
          rail(1.11,s*.6+sign*.168,-.16,1.23,.03,copper)
        }
        for(let i=0;i<5;i++){
          panel(.62+i*.23,s*.6,0,.079,.218,.246,paint)
          panel(.62+i*.23,s*.6,.246,.057,.12,.021,carbon)
        }
        for(let i=0;i<5;i++)panel(1.65+i*.075,s*.6,0,.055,.47-i*.068,.47-i*.068,i%2?steel:coal)
      }else panel(1.21,s*.41,.18,.49,.42,.44,shell)
      panel(-1.1,s*.82,.253,.18,.012,.015,warm)
    }
  }
  function shard(){
    plate(1,[[-.8,-.25],[-.64,.32],[.55,.18],[.81,-.15]],0,.12,shell)
    panel(-.34,.04,.13,.5,.06,.02,warm)
  }
  function modulePod(){
    loft(0,0,[[-.97,.23,.23],[-.78,.41,.41],[.78,.41,.41],[.97,.23,.23]],paint)
    for(const x of [-.64,.64])panel(x,0,0,.104,.445,.445,steel)
    panel(0,0,.42,.81,.21,.03,coal)
    for(const x of [-.27,0,.27])panel(x,0,.46,.18,.13,.02,lamp)
  }
  function generation(){
    const science=kind==='lab',supply=kind==='tender'
    const span=({destroyer:.43,tender:.56,lab:.36})[kind]
    const beam=.29,r=supply?.29:.24
    loft(0,0,[[-1.42,.19,.17],[-1.15,beam,.27],[.57,beam*.81,.24],[1.51,beam*.41,.144]],coal)
    for(const s of [-1,1]){
      const y=s*span
      drive(y,r*.84)
      panel(-1,y*.5,0,.52,span*.59,.16,steel)
      loft(y,0,[[-1.35,r*.77,r*.77],[-1.17,r,r],[-.65,r,r],[-.36,r*.58,r*.56]],shell)
      for(const x of [-1.25,-.73])loft(y,0,[[x,r,r],[x+.053,r,r]],paint,1)
      if(science){
        panel(.36,y,0,.18,.54,.072,steel)
        for(let j=0;j<3;j++){
          const v=s*(.64+.35*j)
          panel(.36,v,.09,.91,.16,.031,silver)
          for(let k=-2;k<=2;k++)panel(.36+k*.17,v,.129,.15,.142,.012,[38,72,108])
        }
        loft(.18*s,.17,[[.68,.04,.04],[1.55,.032,.032]],bronze9,1)
      }else if(supply){
        for(let j=0;j<3;j++){
          const x=-.23+j*.568
          panel(x,y/2,0,.23,.33,.13,steel)
          loft(y,0,[[x-.264,.108,.11],[x-.2,.257,.26],[x+.2,.257,.26],[x+.264,.108,.11]],shell,1)
          for(const k of [-1,1])panel(x+k*.145,y,0,.041,.262,.264,paint)
        }
        panel(.29,y,.274,1.91,.042,.044,bronze9)
        panel(.52,s*.91,0,.17,.42,.074,steel)
        panel(.52,s*1.28,0,.29,.07,.131,shell)
      }else{
        const n=3
        for(let j=0;j<n;j++){
          const x=-.65+j*1.78/n,b=.52-.054*j
          plate(s,[[x,.06],[x+1.68/n,.08],[x+1.68/n,b-.09],[x+.11,b],[x,b-.03]],-.21,.49-j*.025,j===1?paint:shell)
          panel(x+.15,s*(b-.14),.29-j*.025,.145,.096,.043,coal)
          if(detail)for(let k=-1;k<=1;k++)panel(x+.15+k*.037,s*(b-.14),.34-j*.025,.019,.069,.012,silver)
        }
        const v=.176
        loft(s*v,0,[[.25,.134,.152],[1.21,.102,.136],[1.67,.074,.061]],steel)
        panel(-.5,s*v,.324,.23,.105,.094,steel)
        for(const k of [-1,1])loft(s*v+k*.05,.396,[[-.5,.027,.027],[-.11,.022,.022]],coal,1)
      }
      if(detail)for(let j=0;j<6;j++){
        panel(-1.22+j*.081,y+s*r,.04,.039,.037,.081,j===2?lamp:steel)
        panel(-1.24+j*.075,y-s*r*.67,.214,.038,.03,.042,bronze9)
      }
    }
    if(science)loft(0,0,[[.92,.17,.18],[1.2,.27,.25],[1.49,.18,.17],[1.63,.042,.04]],shell,1)
    panel(-.28,0,.282,.59,.19,.103,shell)
    panel(.01,0,.33,.042,.164,.038,lamp)
  }
  function shipWorks(){
    // Paired slipway gantries frame a clear passage along the thrust axis.
    for(const s of [-1,1]){
      panel(0,s*.71,0,2.1,.135,.15,steel)
      for(let j=-1;j<=1;j++){
        panel(j*.91,s*.68,.31,.16,.17,.34,shell)
        panel(j*.91,s*.45,.68,.18,.39,.065,paint)
        panel(j*.91,s*.11,.61,.09,.08,.096,lamp)
      }
    }
    panel(0,0,-.17,1.81,.82,.055,coal)
  }
  function battery(){
    loft(0,0,[[-.62,.28,.21],[-.34,.62,.34],[.48,.61,.27]],steel)
    for(const s of [-1,1])for(const y of [.15,.42]){
      loft(y*s,.21,[[-.43,.106,.12],[.72,.106,.12],[1.21,.074,.074]],shell,1)
      panel(.53,y*s,.335,.167,.094,.035,paint)
    }
  }
  function refinery(){
    for(const s of [-1,0,1]){
      loft(s*.49,0,[[-.83,.08,.08],[-.67,.22,.22],[.66,.22,.22],[.83,.08,.08]],shell,1)
      for(const x of [-.54,.54])panel(x,s*.49,.22,.111,.23,.041,paint)
    }
    panel(0,0,-.23,1.22,.7,.069,coal)
  }
  const bronze9=[196,132,67]
  function capital(){
    const tug=kind==='hauler',span=tug?.64:.76
    const end=tug?.29:1.67
    loft(0,0,[[-1.42,.25,.23],[-1.16,.52,.33],[end-.42,.39,.31],[end,.19,.16]],shell)
    for(const s of [-1,1]){
      const y=s*span
      drive(y,.253)
      loft(y,0,[[-1.34,.235,.235],[-1.18,.32,.32],[-.65,.3,.28],[-.29,.17,.18]],steel)
      panel(-.94,y*.52,0,.68,.424,.19,coal)
      for(let j=0;j<3;j++){
        const x=-1.24+j*.16
        loft(y,0,[[x,.325,.325],[x+.041,.325,.325]],j===1?paint:silver,1)
      }
      if(tug){
        panel(.51,y,0,2.1,.124,.159,coal)
        for(let j=0;j<6;j++){
          const x=-.37+j*.334
          panel(x,y,0,.112,.187,.203,j%2?paint:shell)
          for(const d of [-1,1])loft(y+d*.103,.163,[[x,.026,.026],[x+.34,.026,.026]],copper,1)
        }
        panel(1.42,y*.86,0,.31,.267,.25,paint)
        for(const z of [-.16,.16])panel(1.49,y*.49,z,.26,.154,.075,silver)
        loft(.264*s,.046,[[.06,.213,.217],[.25,.211,.218],[.37,.11,.12]],steel,1)
      }else{
        panel(.26,y*.52,0,1.98,.134,.184,steel)
        for(const z of [-.19,.19]){
          panel(.24,y,z,2.33,.327,.072,coal)
          for(let j=0;j<6;j++){
            const x=-.69+.38*j
            panel(x,y,z*1.41,.335,.318,.041,j%3?steel:paint)
            panel(x,y+s*.29,z*1.65,.243,.018,.012,lamp)
            panel(x-.172,y,0,.043,.353,.229,shell)
          }
        }
        for(let j=0;j<6;j++){
          const x=-.69+.38*j
          panel(x,y,0,.085,.272,.052,silver)
          panel(x,y-.07*s,0,.277,.076,.032,paint)
        }
      }
      if(detail)for(let j=0;j<22;j++){
        const x=-1.06+j*.093
        if(tug&&j>11)break
        panel(x,s*.251,.316,.079,.065,.028,j%4?steel:paint)
        panel(x,s*.253,.352,.045,.02,.009,j%3?coal:warm)
      }
    }
    bridge(-.44,.36,.19)
  }
  if(kind==='drone'&&detail&&capitalModel(kind,yard,{vertex,vertices,indices,uv:[],shell,paint})){
    return {points:new Float32Array(vertices),faces:new Uint32Array(indices),authored:kind}
  }
  const fitting=fittings[kind]
  if((kind==='hangarship'||fitting)&&detail&&!heavy){
    const api={vertex,vertices,indices,uv:[],shell,paint,livery}
    const sections=capitalModel(kind,yard,api)
    if(sections){
      if(kind==='vigie-c')drive(0,fitting.radius)
      else if(kind!=='vigie-a')for(const s of [-1,1])drive(s*(fitting?.span??.76),fitting?.radius??.253)
      const rig=cassette(kind,{vertices,panel,plate,steel,shell,coal,paint,lamp,silver,detail,drive,authored:true},fitting?.anchor)
      rig.cassetteOffset=rig.offset
      rig.offset=sections[0].start*10
      if(fitting)Object.assign(rig,{fitting,sections})
      else rig.bays=sections
      const points=new Float32Array(vertices),faces=new Uint32Array(indices)
      occlusion(points,faces)
      return {points,faces,authored:kind,rig,armor:kind==='dard'?sections:undefined,uv:new Float32Array(api.uv)}
    }
  }
  if(kind==='vigie-a'||kind==='vigie-c')return ship(accent,heavy,false,'frigate',cinema,livery,yard)
  if(kind==='halo'){
    const api={vertex,vertices,indices,uv:[],shell,paint}
    const built=detail&&capitalModel(kind,yard,api)
    const habitat=built||carrier({loft,skin,shell,steel,paint,panel,vertices})
    const points=new Float32Array(vertices),faces=new Uint32Array(indices)
    occlusion(points,faces)
    return {points,faces,authored:built?kind:null,uv:new Float32Array(api.uv),
      rig:{offset:habitat[0].start*10,version:0,habitat}}
  }
  if(kind==='hive'||kind==='larva'){
    const api={vertex,vertices,indices,uv:[]}
    const petals=detail&&kind==='hive'&&capitalModel(kind,yard,api)
    if(!petals)colony({loft,skin,face,detail,cinema,larva:kind==='larva'})
    const points=new Float32Array(vertices),faces=new Uint32Array(indices)
    occlusion(points,faces)
    if(petals)return {points,faces,authored:kind,uv:new Float32Array(api.uv),
      rig:{offset:petals[0].start*10,version:0,petals}}
    return {points,faces}
  }
  if(nefs[kind]){
    const {span,deck}=nefs[kind]
    const api={face,vertex,uv:[],indices,loft,panel,plate,drive,shell,paint,steel,coal,silver,detail,cinema,vertices,livery}
    const armor=detail&&capitalModel(kind,yard,api)
    for(const s of [-1,1]){
      if(!armor){
        if(kind==='bastide'){
          loft(span*s,0,[[-1.28,.27,.25],[-.55,.29,.34],[-.47,.07,.17],[.53,.07,.17],[.68,.22,.33],[1.61,.13,.28]],shell)
          panel(1.11,0,.26,.99,.54,.07,silver)
          if(s<0)panel(-.84,-.35,.49,.21,.17,.16,steel)
        }else loft(span*s,0,[[-1.28,.19,.16],[-.65,.3,deck],[.6,.18,deck*.68],[1.61,.12,.08]],shell)
        if(kind==='cathedrale'&&s>0){
          loft(0,.37,[[-1.15,.13,.15],[-.84,.17,.28],[.22,.13,.12],[.92,.1,.047]],steel)
          for(let j=0;j<5;j++)panel(.61-.37*j,0,.46+.047*j,.037,.13,.12+.058*j,paint)
        }
        panel(0,s*.19,-.18,2.52,.38,.045,steel)
      }
      const ribs=3+Object.keys(yards).indexOf(yard)
      for(let j=0;j<ribs;j++)panel(-.68+.54*j/ribs,(kind==='mante'?span:.33)*s,kind==='mante'?-deck*.72:-.2,.031,.18,.057,silver)
    }
    if(kind!=='mante'){
      // Ventral radiator hinges are carried by a beam under the transit lane.
      panel(-.65,0,-.309,.39,.118,.098,coal)
      for(const s of [-1,1])panel(-.65,s*.085,-.37,.381,.021,.043,steel)
    }
    const rig=cassette(kind,{...api,lamp})
    if(armor){
      rig.cassetteOffset=rig.offset
      rig.offset=Math.min(...armor.map(p=>p.start))*10
    }
    const points=new Float32Array(vertices),faces=new Uint32Array(indices)
    occlusion(points,faces)
    return {points,faces,rig,armor:armor||[],uv:new Float32Array(api.uv),authored:armor?kind:null}
  }
  if(kind==='dard'||kind==='orque'){
    const wide=kind==='orque',span=wide?.57:.39
    const api={face,vertex,uv:[],indices,loft,panel,plate,drive,shell,paint,steel,coal,silver,detail,cinema,vertices,livery}
    const armor=detail&&capitalModel(kind,yard,api)
    if(!armor&&wide){
      loft(0,0,[[-1.32,.26,.12],[-.65,.59,.26],[.31,.65,.29],[1.22,.36,.19],[1.61,.084,.085]],coal)
      loft(0,.34,[[-1.24,.018,.32],[-.84,.06,.22],[.06,.08,.04]],coal)
      for(const s of [-1,1])face([[-1.25,1.26*s,-.17],[.34,.4*s,0],[-.56,.43*s,0]],steel)
    }else if(!armor)loft(0,0,[[-1.32,.19,.12],[-.65,span,.26],[.18,.18,.12]],steel)
    for(const s of [-1,1]){
      if(!armor&&!wide){
        loft(span*s,0,[[-1.36,.18,.16],[-.78,.24,.21],[.08,.15,.13],[wide?1.49:1.77,.04,.055]],shell)
        panel(-.44,span*s,.21,.38,.16,.045,paint)
      }
      if(wide){
        panel(-.65,s*.081,-.328,.387,.024,.083,steel)
        panel(-.89,s*.63,.216,.315,.094,.069,coal)
      }
      drive(span*s,wide?.24:.182)
      const ribs=3+Object.keys(yards).indexOf(yard)
      for(let j=0;j<ribs;j++)panel(-.64+.48*j/ribs,span*s,-.19,.032,.17,.052,silver)
    }
    const rig=cassette(kind,{...api,lamp})
    const points=new Float32Array(vertices),faces=new Uint32Array(indices)
    occlusion(points,faces)
    return {points,faces,rig,armor:armor||[],uv:new Float32Array(api.uv),authored:armor?kind:(wide?null:undefined)}
  }
  if(kind==='kite'){
    const api={face,vertex,uv:[],indices,loft,panel,plate,drive,shell,paint,steel,coal,silver,detail,cinema,vertices,livery}
    const doors=detail&&capitalModel(kind,yard,api)
    if(!doors){
      loft(0,0,[[-1.38,.33,.15],[-.65,.96,.22],[.36,.71,.18],[1.68,.14,.08]],steel)
      for(const s of [-1,1]){
        loft(s*.68,0,[[-1.37,.25,.24],[-.92,.31,.266],[-.31,.26,.159]],shell)
        plate(s,[[-1.21,.93],[-.32,.27],[1.64,.09],[1.3,.46],[-.7,1.15]],.07,.113,shell)
      }
    }
    const ribs=3+Object.keys(yards).indexOf(yard)
    for(const s of [-1,1]){
      drive(.68*s,.25)
      for(let j=0;j<ribs;j++)panel(-.36+j*.59/ribs,.37*s,-.175,.028,.1,.036,paint)
    }
    const rig=cassette(kind,{...api,lamp})
    rig.mounts=batteries(kind,doors,detail,api)
    if(doors){
      rig.cassetteOffset=rig.offset
      rig.offset=doors[0].start*10
      rig.doors=doors
    }
    const points=new Float32Array(vertices),faces=new Uint32Array(indices)
    occlusion(points,faces)
    return {points,faces,rig,uv:new Float32Array(api.uv),authored:doors?kind:null}
  }
  if(kind==='cruiser'||kind==='dread'){
    const api={face,vertex,uv:[],indices,loft,panel,plate,drive,shell,paint,steel,coal,silver,detail,cinema,vertices,livery}
    const built=detail&&capitalModel(kind,yard,api)
    const armor=built||capitalShip(kind,yard,api)
    const rig=cassette(kind,{vertices,panel,plate,steel,shell,coal,paint,lamp,silver,detail,drive})
    rig.mounts=batteries(kind,built,detail,api)
    const points=new Float32Array(vertices),faces=new Uint32Array(indices)
    occlusion(points,faces)
    return {points,faces,rig,armor,uv:new Float32Array(api.uv),authored:built?kind:null}
  }
  const builders={hauler:capital,hangarship:capital,shipWorks,battery,refinery,destroyer:generation,tender:generation,lab:generation,modulePod,shard,miner:()=>modular(true),supply:()=>modular(false),courier,salvager,survey,wreck,station,frigate,tanker,corvette,flagship,drone}
  const industrial=['fork','cistern','carrier'].includes(kind)
  if(!industrial)builders[kind]()
  // Pressure cells and alternating service conduits behind the outer plating.
  if(catalog[kind]&&kind!=='fork'){
    for(const sign of [-1,1]){
      for(let j=0;j<4;j++){
        const x=-.68+.362*j
        panel(x,sign*.109,0,.331,.074,.095,carbon)
        panel(x,sign*.153,.062,.27,.016,.035,j===1?copper:steel)
        panel(x-.094,sign*.158,.098,.048,.019,.016,warm)
      }
    }
  }
  if(detail&&catalog[kind]){
    // Braced aerial and paired feeder lines, anchored above the aft spine.
    for(const side of [-1,1]){
      panel(-.77,side*.11,.306,.16,.056,.127,steel)
      panel(-.77,side*.11,.464,.092,.044,.05,paint)
      panel(-.77,side*.11,.585,.018,.012,.104,silver)
      panel(-.77,side*.11,.695,.031,.023,.013,lamp)
      for(const k of [-1,1]){
        loft(side*.11+k*.022,.413,[[-.829,.009,.009],[-.74,.009,.009,.087],[-.65,.009,.009,-.092]],k<0?copper:coal,1)
      }
    }
  }
  if(industrial||kind==='frigate'&&!heavy)
    structures(kind,detail,cinema,{panel,skin,loft,drive,shell,paint,steel,coal,silver,lamp})
  if(livery==='mantle'&&['frigate','flagship','corvette'].includes(kind)){
    for(const s of [-1,1]){
      const z=kind==='corvette'?.19:.25
      for(let j=0;j<3;j++){
        const x=-1.24+j*.53,b=.68-j*.135
        plate(s,[[x,b*.48],[x+.48,b*.42],[x+.74,b*.68],[x+.26,b],[x-.08,b*.95]],z-j*.025,.069,j===1?paint:shell)
        if(detail)panel(x+.24,s*b*.67,z-j*.025+.071,.19,.014,.008,lamp)
      }
    }
  }
  if(livery!=="plain"){
    const stripe=accent.map(v=>v*.84)
    const [x,span,z]=({
      fork:[.62,.59,.131],carrier:[.11,.69,.261],cistern:[.12,.49,.336],
      frigate:[-.12,.39,.272],flagship:[-.69,.5,.298],tanker:[-1.18,.63,.296],
      corvette:[.57,.14,.266],miner:[-.65,.59,.48],supply:[-.65,.59,.48],
      courier:[-1.04,.61,.116],survey:[1.21,.13,.286],salvager:[-.94,.31,.405]
    })[kind]||[0,.18,.2]
    for(const s of [-1,1]){
      const n=livery==='race'?3:1
      for(let j=0;j<n;j++){
        const a=x+j*.058
        plate(s,[[a-.12,span-.054],[a-.05,span-.054],[a+.07,span+.052],[a,span+.052]],z,.012,j===1?silver:stripe)
      }
    }
  }
  facets()
  if(['flagship','corvette','tanker','frigate'].includes(kind))outfit()
  if(['courier','salvager','survey'].includes(kind)){
    if(detail||cinema)seams()
  }else if(cinema&&['flagship','corvette','tanker','frigate'].includes(kind))precision()
  shipyard(kind,detail,cinema,heavy,{face,skin,loft,panel})
  if(!heavy)architecture(kind,yard,detail,cinema,{panel,loft,face,plate})
  const rig=!heavy&&cassette(kind,{vertices,panel,steel,shell,coal,paint,lamp,silver,detail,drive})
  const points=new Float32Array(vertices),faces=new Uint32Array(indices)
  occlusion(points,faces)
  return {points,faces,rig}
}

// Bake ambient visibility from orthographic depth maps once per hull.
// Visibility is packed in the normal length for interpolation in the shader.
function occlusion(points,faces){
  const n=points.length/10,res=320,screen=new Float32Array(n*3)
  const depth=new Float32Array(res*res),sum=new Float32Array(n),blocked=new Float32Array(n)
  for(let pass=0;pass<14;pass++){
    const a=pass*2.4,s=Math.sin(a),c=Math.cos(a),e=(pass+.5)/7-1,t=Math.sqrt(1-e*e)
    depth.fill(-10)
    for(let i=0;i<n;i++){
      const k=i*10,x=points[k],y=points[k+1],z=points[k+2],u=x*c+y*s
      screen[i*3]=160+80*(y*c-x*s)
      screen[i*3+1]=160+80*(z*t-u*e)
      screen[i*3+2]=u*t+z*e
    }
    for(let i=0;i<faces.length;i+=3){
      const j=3*faces[i],k=3*faces[i+1],l=3*faces[i+2]
      const x=screen[j],y=screen[j+1],z=screen[j+2]
      const u=screen[k]-x,v=screen[k+1]-y,r=screen[l]-x,b=screen[l+1]-y
      const det=u*b-v*r
      if(det<.001)continue
      const x1=Math.ceil(x+Math.min(0,u,r)),x2=x+Math.max(0,u,r)
      const y1=Math.ceil(y+Math.min(0,v,b)),y2=y+Math.max(0,v,b)
      for(let py=y1;py<=y2;py++)for(let px=x1;px<=x2;px++){
        const m=((px-x)*b-(py-y)*r)/det,p=((py-y)*u-(px-x)*v)/det
        if(m<0||p<0||m+p>1)continue
        const idx=py*res+px
        depth[idx]=Math.max(depth[idx],z+m*(screen[k+2]-z)+p*(screen[l+2]-z))
      }
    }
    for(let i=0;i<n;i++){
      const k=i*10,w=Math.max(0,(points[k+3]*c+points[k+4]*s)*t+points[k+5]*e)
      const z=depth[Math.round(screen[3*i+1])*res+Math.round(screen[3*i])]
      sum[i]+=w
      if(z>screen[3*i+2]+.013/Math.max(.15,w))blocked[i]+=w
    }
  }
  for(let i=0;i<n;i++){
    const shade=1-.76*blocked[i]/Math.max(.01,sum[i])
    for(let j=3;j<=5;j++)points[i*10+j]*=shade
  }
}
