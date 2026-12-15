// Both backends consume the same triangle stream (clip coordinates + RGB).
const data=new Float32Array(900000)
let count=0
export async function renderer(canvas, fallback, forceGL=false){
  if(!forceGL&&navigator.gpu) try{
    const adapter=await navigator.gpu.requestAdapter()
    if(adapter){
      const device=await adapter.requestDevice()
      device.lost.then(fallback);device.onuncapturederror=e=>console.warn(e.error.message)
      canvas.gpu=adapter;const ctx=canvas.getContext('webgpu'), format=navigator.gpu.getPreferredCanvasFormat()
      const module=device.createShaderModule({code:`
        struct Out { @builtin(position) pos: vec4f, @location(0) color: vec3f }
        @vertex fn vert(@location(0) p:vec3f,@location(1) c:vec3f)->Out{
          return Out(vec4f(p,1.),c);
        }
        @fragment fn frag(in:Out)->@location(0) vec4f{return vec4f(in.color,1.);}
      `})
      const pipeline=device.createRenderPipeline({layout:'auto',
        vertex:{module,entryPoint:'vert',buffers:[{arrayStride:24,attributes:[0,1].map(i=>({shaderLocation:i,offset:12*i,format:'float32x3'}))}]},
        fragment:{module,entryPoint:'frag',targets:[{format}]},
        depthStencil:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}})
      const buffer=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
      ctx.configure({device,format,alphaMode:'premultiplied'})
      let depth
      return function draw(){
        if(depth?.width!==canvas.width||depth?.height!==canvas.height){
          depth?.destroy()
          depth=device.createTexture({size:[canvas.width,canvas.height],format:'depth24plus',usage:GPUTextureUsage.RENDER_ATTACHMENT})
        }
        device.queue.writeBuffer(buffer,0,data,0,count)
        const encoder=device.createCommandEncoder()
        const pass=encoder.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}],
          depthStencilAttachment:{view:depth.createView(),depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'discard'}})
        pass.setPipeline(pipeline);pass.setVertexBuffer(0,buffer);pass.draw(count/6);pass.end()
        device.queue.submit([encoder.finish()]); count=0
      }
    }
  }catch(error){console.warn(error)}
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)throw Error('WebGPU ou WebGL 2 requis')
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,'attribute vec3 p,c; varying vec3 v; void main(){gl_Position=vec4(p,1.);v=c;}'],
    [gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 v; void main(){gl_FragColor=vec4(v,1.);}']]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader)
  }
  gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  for(const [i,name] of ['p','c'].entries()){
    const loc=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,i*12)
  }
  return function draw(){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count),gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.TRIANGLES,0,count/6);count=0
  }
}

export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const rng=random(729)
const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
export function rock(detail){
  const mesh=[],stretch=.7+rng()*.4
  function distort(p){
    const l=Math.hypot(...p),[x,y,z]=p.map(v=>v/l)
    const r=1+.13*Math.cos(x*7+y*4)+.09*Math.sin(z*12+x*9)+.06*Math.cos(y*29+x*25)
    return [x*r,y*r*stretch,z*r*.78]
  }
  function split(a,b,c,n){
    if(!n){mesh.push([distort(a),distort(b),distort(c),[125,121,118].map(v=>v*(.94+.12*rng()))]);return}
    const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a)
    split(a,ab,ca,n-1);split(ab,b,bc,n-1);split(ca,bc,c,n-1);split(ab,bc,ca,n-1)
  }
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const a=[x,0,0],b=[0,y,0],c=[0,0,z]
    split(a,x*y*z>0?b:c,x*y*z>0?c:b,detail)
  }
  return mesh
}
export function ship(accent){
  const mesh=[],metal=[150,178,198],dark=[50,72,97],white=[214,224,220]
  function hull(x,y,z,length,width,height,color,taper=.65){
    const ring=(x,w)=>[[-w,.2],[-w*.65,1],[w*.65,1],[w,.2],[w,-1],[-w,-1]].map(([dy,h])=>[x,y+dy,z+h*height])
    const a=ring(x-length/2,width),b=ring(x+length/2,width*taper)
    for(let i=0;i<6;i++){
      const j=(i+1)%6
      mesh.push([a[i],b[i],b[j],color],[a[i],b[j],a[j],color],[a[j],a[i],[x-length/2,y,z],color],[b[i],b[j],[x+length/2,y,z],color])
    }
  }
  hull(0,0,0,2.4,.42,.21,dark)
  hull(.4,0,.16,2.2,.39,.19,white,.16)
  hull(-.26,0,.39,.91,.23,.14,dark)
  hull(-.12,0,.52,.56,.14,.06,accent)
  for(const s of [-1,1]){
    hull(-.54,s*.5,0,1.24,.32,.11,dark,.24)
    hull(-.81,s*.57,.13,1.13,.22,.16,metal)
    hull(-1.28,s*.57,.15,.38,.16,.12,dark,1)
    hull(-.9,s*.57,.3,.2,.2,.025,accent,1)
    hull(-.12,s*.37,.21,1.1,.1,.085,metal)
    hull(.68,s*.17,.32,.64,.06,.02,accent)
    hull(-1,s*.78,.1,.77,.07,.17,white)
  }
  return mesh
}
// Orthographic camera tilted towards the playfield. Depth is measured along its axis.
export function model(mesh,x,y,angle,r,w,h){
  const co=Math.cos(angle),si=Math.sin(angle)
  for(const [a,b,c,color] of mesh){
    const u=b[0]-a[0],v=b[1]-a[1],t=b[2]-a[2],i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
    const nx=v*k-t*j,ny=t*i-u*k,nz=u*j-v*i
    const Y=nx*si+ny*co
    if(nz*.84+Y*.54<=0)continue
    const light=Math.max(0,((nx*co-ny*si)*.49-Y*.59+nz*.63)/Math.hypot(nx,ny,nz))
    const bright=color[1]===255
    for(const p of [a,b,c]){
      const dy=p[0]*si+p[1]*co
      data[count++]=(x+r*(p[0]*co-p[1]*si))*2/w-1
      data[count++]=1-(y+r*(dy*.84-p[2]*.54))*2/h
      data[count++]=.6-(y*.54/.84+r*(dy*.54+p[2]*.84))/(h*3)
      data[count++]=color[0]*(bright?1:.14+light*1.65)/255
      data[count++]=color[1]*(bright?1:.23+light*1.34)/255
      data[count++]=color[2]*(bright?1:.38+light*.98)/255
    }
  }
}
