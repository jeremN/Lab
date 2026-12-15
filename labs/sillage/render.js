// Shared material shader. Local coordinates keep surface detail anchored to the model.
const wgsl=`
struct Out {
  @builtin(position) pos: vec4f,
  @location(0) color: vec3f,
  @location(1) normal: vec3f,
  @location(2) local: vec3f
}
@vertex fn vert(@location(0) p:vec3f,@location(1) c:vec3f,@location(2) n:vec3f,@location(3) q:vec3f)->Out{
  return Out(vec4f(p,1.),c,n,q);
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
  let pitch=vec3f(6.,12.,11.);
  let uv=q*pitch;
  let dx=fwidth(uv);
  if(dot(normal,normal)<.001){return vec4f(c,1.);}
  let n=normalize(normal);
  let view=vec3f(0.,.54,.84);
  let key=normalize(vec3f(.49,-.62,.61));
  if(c.x<0.){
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
    let mineral=abs(c)*(vec3f(.105,.18,.31)+vec3f(1.95,1.73,1.44)*sun)*shadow*graininess;
    return vec4f(mineral,1.);
  }
  let light=max(0.,dot(n,key));
  let grazing=pow(max(0.,1.-dot(n,view)),3.);
  let spec=max(0.,dot(n,normalize(key+view)));
  let sky=reflect(-view,n);
  let sheen=pow(max(0.,sky.z),6.);
  let grain=hash(floor(q*230.))-.5;
  let scuff=stoneNoise(q*vec3f(9.,164.,164.));
  let patina=stoneNoise(q*vec3f(12.,17.,21.));
  let tile=hash(floor(uv));
  let edge=abs(fract(uv)-vec3f(.5));
  let seam=smoothstep(vec3f(.477)-dx*.55,vec3f(.499)+dx*.55,edge)*clamp(vec3f(1.)-dx*2.,vec3f(0.),vec3f(1.));
  let cut=max(seam.x,max(seam.y,seam.z));
  let ao=clamp(length(normal),.23,1.);
  let albedo=c*(.72+tile*.13+grain*.11+patina*.21+scuff*.18)*(1.-cut*.38);
  let base=albedo*(vec3f(.21,.32,.49)+vec3f(1.14,1.06,.92)*light);
  let shine=vec3f(1.,.92,.76)*(pow(spec,58.)*(.09+.4*scuff)+pow(spec,9.)*.09);
  let bounce=vec3f(.26,.65,.95)*(grazing*.58+sheen*.18+pow(max(0.,-sky.x),18.)*.32);
  return vec4f((base+shine+bounce)*ao,1.);
}`
// Translate the small shared expression set to GLSL ES 3 for the fallback.
const glFragment='#version 300 es\nprecision highp float; in vec3 tint,N,P; out vec4 pixel;\n'+
  wgsl.slice(wgsl.indexOf('fn hash')).replace('fn hash(p:vec3f)->f32','float hash(vec3 p)')
  .replace('fn stoneNoise(p:vec3f)->f32','float stoneNoise(vec3 p)')
  .replace('return vec4f(mineral,1.);','pixel=vec4f(mineral,1.);return;')
  .replace('var v=', 'vec3 v=')
  .replace(/@fragment fn frag[^\n]+/,'void main(){')
  .replace('input.local','P').replace('input.color','tint').replace('input.normal','N')
  .replace(/let (\w+)=/g,(_,name)=>('crag strata fleck fissure chip fade sun patina scuff graininess shadow light grazing spec sheen grain tile cut ao'.split(' ').includes(name)?'float ':'vec3 ')+name+'=')
  .replaceAll('vec3f','vec3').replaceAll('vec4f','vec4')
  .replace('return vec4(c,1.);','pixel=vec4(c,1.);return;').replace('return vec4(','pixel=vec4(')
// Both backends consume the same triangle stream (position, colour, normal, hull coordinates).
// Enough for both ships, the moon, 22 asteroids and their fragment clouds.
const data=new Float32Array(80000*3*12)
let count=0
export async function renderer(canvas, fallback, forceGL=false){
  if(!forceGL&&navigator.gpu) try{
    const adapter=await navigator.gpu.requestAdapter()
    if(adapter){
      const device=await adapter.requestDevice()
      device.lost.then(()=>{
        const recover=()=>{if(canvas.isConnected)fallback()}
        if(document.hidden)document.addEventListener('visibilitychange',recover,{once:true})
        else recover()
      })
      device.onuncapturederror=e=>console.warn(e.error.message)
      canvas.gpu=adapter;const ctx=canvas.getContext('webgpu'), format=navigator.gpu.getPreferredCanvasFormat()
      const module=device.createShaderModule({code:wgsl})
      const pipeline=device.createRenderPipeline({layout:'auto',
        vertex:{module,entryPoint:'vert',buffers:[{arrayStride:48,attributes:[0,1,2,3].map(i=>({shaderLocation:i,offset:12*i,format:'float32x3'}))}]},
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
        pass.setPipeline(pipeline);pass.setVertexBuffer(0,buffer);pass.draw(count/12);pass.end()
        device.queue.submit([encoder.finish()]); count=0
      }
    }
  }catch(error){console.warn(error)}
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)throw Error('WebGPU ou WebGL 2 requis')
  const program=gl.createProgram()
  const vertex=`#version 300 es
    in vec3 p,c,n,q;
    out vec3 tint,N,P;
    void main(){gl_Position=vec4(p,1.);tint=c;N=n;P=q;}`
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,glFragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  for(const [i,name] of ['p','c','n','q'].entries()){
    const loc=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,48,i*12)
  }
  return function draw(){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count),gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.TRIANGLES,0,count/12);count=0
  }
}

export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const rng=random(729)
// Indexed displaced spheres with shared normals across all octants.
// Negative red selects the mineral shader. The moon uses the same surface.
export function rock(detail,moon=false){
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
  return {points,faces,projected:new Float32Array(points.length/10*6)}
}
export function ship(accent,heavy=false,detail=false,kind="frigate"){
  const coal=[32,47,63],steel=[87,108,124],silver=[163,177,177]
  const shell=heavy?[170,130,103]:[135,165,175]
  const paint=accent.map(v=>v*.65)
  const lamp=[...accent,1],warm=[255,190,97,1]
  // Tangents around and along each superellipse produce a continuous normal
  // on the curved plating. End caps have separate vertices for crisp seams.
  const vertices=[],indices=[]
  function vertex(x,y,z,nx,ny,nz,color){
    const len=Math.hypot(nx,ny,nz)||1
    vertices.push(x,y,z,nx/len,ny/len,nz/len,color[0]/255,color[1]/255,color[2]/255,color[3]||0)
    return vertices.length/10-1
  }
  function loft(y,z,frames,color,shape=.58){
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
    loft(y,0,[[-1.64,r,r],[-1.37,r*.71,r*.71],[-1.19,r,r]],steel,1)
    panel(-1.65,y,0,.03,r*.83,r*.83,lamp)
    for(let i=0;i<3;i++)panel(-1.57+i*.135,y,0,.042,r,r,coal)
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
          if(detail)for(let i=0;i<3;i++)panel(x,s*(.42+.105*i),.414-Math.abs(i-1)*.019,.72,.014,.017,i===1?[189,104,50]:steel)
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
      // Engine bells, alternating compression bands and bright exhaust cores.
      loft(s*span,0,[[-1.64,.173,.173],[-1.52,.146,.146],[-1.4,.109,.109],[-1.23,.172,.172]],coal,1)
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
      // A painted two-digit deck number on a recessed graphite identification plate.
      panel(-.15,0,.547,.222,.087,.009,coal)
      const numerals=heavy?['111101101101111','111001111100111']:['111101101101111','111001010010010']
      for(let j=0;j<2;j++)for(let i=0;i<15;i++){
        if(numerals[j][i]==='1')panel(-.214+j*.084+(i%3)*.022,-.048+Math.floor(i/3)*.024,.557,.022,.012,.001,ceramic)
      }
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
  }
  const builders={station,frigate,tanker,corvette,flagship,drone}
  builders[kind]()
  const points=new Float32Array(vertices),faces=new Uint32Array(indices)
  occlusion(points,faces)
  return {points,faces,projected:new Float32Array(points.length/10*6)}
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

export function model(mesh,x,y,angle,r,w,h,tilt=.57,ice=false){
  const {points:p,faces,projected:v}=mesh
  const ca=Math.cos(tilt-.57),sa=Math.sin(tilt-.57)
  const c=Math.cos(angle),s=Math.sin(angle),up=Math.cos(tilt),forward=Math.sin(tilt)
  for(let k=0,j=0;k<p.length;k+=10,j+=6){
    const dy=p[k]*s+p[k+1]*c
    v[j]=(x+r*(p[k]*c-p[k+1]*s))*2/w-1
    v[j+1]=1-(y+r*(dy*up-p[k+2]*forward))*2/h
    v[j+2]=.6-(y*.54/.84+r*(dy*forward+p[k+2]*up))/(h*3)
    const ny=p[k+3]*s+p[k+4]*c
    v[j+3]=p[k+3]*c-p[k+4]*s
    v[j+4]=ny*ca-p[k+5]*sa
    v[j+5]=ny*sa+p[k+5]*ca
  }
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i]*6,b=faces[i+1]*6,d=faces[i+2]*6
    if((v[b]-v[a])*(v[d+1]-v[a+1])>=(v[d]-v[a])*(v[b+1]-v[a+1]))continue
    for(let j=i;j<i+3;j++){
      const k=faces[j]*10,m=faces[j]*6
      data[count++]=v[m];data[count++]=v[m+1];data[count++]=v[m+2]
      data[count++]=p[k+6]*(ice?.65:1);data[count++]=p[k+7]*(ice?1.55:1);data[count++]=p[k+8]*(ice?2.45:1)
      const lit=p[k+9]?0:1
      data[count++]=v[m+3]*lit;data[count++]=v[m+4]*lit;data[count++]=v[m+5]*lit
      data[count++]=p[k];data[count++]=p[k+1];data[count++]=p[k+2]
    }
  }
}
