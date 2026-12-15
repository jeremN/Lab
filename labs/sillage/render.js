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
  const mesh=[],stretch=.75+rng()*.32,phase=rng()*6
  function distort(p){
    const l=Math.hypot(...p),[x,y,z]=p.map(v=>v/l)
    const r=1+.13*Math.cos(x*7+y*4+phase)+.09*Math.sin(z*12+x*9-phase)+.06*Math.cos(y*29+x*25)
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
export function ship(accent,heavy=false){
  const mesh=[],coal=[32,47,63],steel=[87,108,124],silver=[163,177,177]
  const shell=heavy?[170,130,103]:[135,165,175]
  const paint=accent.map(v=>v*.65)
  const lamp=[...accent,1],warm=[255,190,97,1]
  // Successive octagonal frames describe the pressure hull, machinery and cladding.
  function loft(y,z,frames,color){
    let prev
    for(const [x,w,h,offset=0] of frames){
      const ring=[[-1,.35],[-.55,1],[.55,1],[1,.35],[1,-.38],[.53,-1],[-.53,-1],[-1,-.38]]
        .map(([u,v])=>[x,y+w*u,z+h*v+offset])
      for(let j=0;j<8;j++){
        const k=(j+1)%8
        if(prev)mesh.push([prev[j],ring[j],ring[k],color],[prev[j],ring[k],prev[k],color])
        else mesh.push([ring[k],ring[j],[x,y,z+offset],color])
      }
      prev=ring
    }
    const [x,,,offset=0]=frames.at(-1)
    for(let i=0;i<8;i++)mesh.push([prev[i],prev[(i+1)%8],[x,y,z+offset],color])
  }
  function panel(x,y,z,l,w,h,c,taper=1){
    loft(y,z,[[x-l/2,w,h],[x+l/2,w*taper,h]],c)
  }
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
    // Faceted engine bells, alternating compression bands and bright exhaust cores.
    loft(s*span,0,[[-1.64,.173,.173],[-1.52,.146,.146],[-1.4,.109,.109],[-1.23,.172,.172]],coal)
    for(let i=0;i<3;i++)panel(-1.58+i*.09,s*span,0,.03,.175-i*.02,.175-i*.02,steel)
    panel(-1.65,s*span,0,.025,.135,.135,lamp)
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
  panel(-1.59,0,.03,.044,.086,.084,lamp)
  panel(-.86,0,.323,.59,.117,.086,steel)
  panel(-.99,0,.415,.18,.078,.018,silver)
  loft(0,.333,[[-.54,.12,.064],[-.31,.187,.185],[.065,.16,.153],[.32,.093,.05]],coal)
  panel(-.15,0,.496,.32,.115,.045,silver,.68)
  for(const s of [-1,1])panel(.068,s*.074,.461,.072,.054,.022,warm)
  panel(-.44,0,.52,.064,.043,.115,steel)
  panel(-.44,0,.637,.04,.034,.02,lamp)
  for(let i=0;i<5;i++)panel(.4+i*.158,0,.322-.017*i,.119,.037,.018,i===0?lamp:steel)
  return mesh
}
// Orthographic camera tilted towards the playfield. Depth is measured along its axis.
export function model(mesh,x,y,angle,r,w,h){
  const co=Math.cos(angle),si=Math.sin(angle)
  for(const face of mesh){
    const [a,b,c,color]=face
    if(face.length===4){
      const u=b[0]-a[0],v=b[1]-a[1],t=b[2]-a[2],i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
      const nx=v*k-t*j,ny=t*i-u*k,nz=u*j-v*i
      const length=Math.hypot(nx,ny,nz)||1
      face.push(nx/length,ny/length,nz/length)
    }
    const X=face[4]*co-face[5]*si,Y=face[4]*si+face[5]*co,Z=face[6]
    const facing=Z*.84+Y*.54
    if(facing<=0)continue
    const light=Math.max(0,X*.57-Y*.69+Z*.45)
    const glint=Math.max(0,.4*X-.11*Y+.91*Z)**20
    const rim=(1-facing)**3
    const bright=color[3]
    const rr=(color[0]*(bright?1:.13+light*1.52)+glint*62+rim*12)/255
    const gg=(color[1]*(bright?1:.24+light*1.28)+glint*64+rim*27)/255
    const bb=(color[2]*(bright?1:.38+light*.98)+glint*61+rim*39)/255
    for(let index=0;index<3;index++){
      const p=face[index]
      const dy=p[0]*si+p[1]*co
      data[count++]=(x+r*(p[0]*co-p[1]*si))*2/w-1
      data[count++]=1-(y+r*(dy*.84-p[2]*.54))*2/h
      data[count++]=.6-(y*.54/.84+r*(dy*.54+p[2]*.84))/(h*3)
      data[count++]=rr
      data[count++]=gg
      data[count++]=bb
    }
  }
}
