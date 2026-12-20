import {colony} from './moon.js'
import {peoples,missions} from './commonwealth.js'
import {colors} from './systems.js'
const $=id=>document.getElementById(id)
const shader=`
@vertex fn vertex(@builtin(vertex_index) n:u32)->@builtin(position) vec4f {
 let uv=vec2f(f32((n<<1u)&2u),f32(n&2u));
 return vec4f(uv*2.-1.,0.,1.);
}
fn hash(p:vec2f)->f32{
 let a=fract(vec3f(p.xyx)*vec3f(.1031,.103,.0973));
 let b=a+dot(a,a.yzx+33.33);
 return fract((b.x+b.y)*b.z);
}
fn noise(p:vec2f)->f32{
 let i=floor(p);
 let t=smoothstep(vec2f(0.),vec2f(1.),fract(p));
 return mix(mix(hash(i),hash(i+vec2f(1.,0.)),t.x),mix(hash(i+vec2f(0.,1.)),hash(i+1.),t.x),t.y);
}
@fragment fn sky(@builtin(position) pixel:vec4f)->@location(0) vec4f {
 let p=pixel.xy/vec2f(960.,480.);
 var dust=0.;
 for(var i=1.;i<64.;i*=2.){dust+=noise(p*6.*i)/i;}
 var color=vec3f(.008,.015,.045)+vec3f(.14,.23,.44)*pow(dust*.68,4.);
 color+=pow(hash(floor(pixel.xy/2.)),240.)*vec3f(.78,.89,1.);
 let xy=(p-vec2f(.55,.41))*vec2f(2.,1.)/.168;
 let d=dot(xy,xy);
 if(d<1.){
  let normal=vec3f(xy,sqrt(1.-d));
  let light=max(.06,dot(normal,normalize(vec3f(-1.,-.51,.33))));
  let rock=noise(xy*6.)*.24+noise(xy*23.)*.18+noise(xy*55.)*.13;
  color=vec3f(.82,.86,.96)*light*(.67+rock);
 }
 return vec4f(color,1.);
}`
async function backdrop(){
 if(!navigator.gpu)throw Error('WebGPU indisponible')
 const adapter=await navigator.gpu.requestAdapter()
 if(!adapter)throw Error('Pas de carte compatible')
 const device=await adapter.requestDevice()
 const format='rgba8unorm'
 const size={width:960,height:480}
 const buffer=device.createBuffer({size:960*480*4,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
 const surface=device.createTexture({size,format,usage:GPUTextureUsage.COPY_SRC|GPUTextureUsage.RENDER_ATTACHMENT})
 try{

  const module=device.createShaderModule({code:shader})
  const pipeline=await device.createRenderPipelineAsync({
   layout:'auto',vertex:{module,entryPoint:'vertex'},fragment:{module,entryPoint:'sky',targets:[{format}]}
  })
  const commands=device.createCommandEncoder()
  const pass=commands.beginRenderPass({colorAttachments:[{view:surface.createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}]})
  pass.setPipeline(pipeline);pass.draw(3);pass.end()
  commands.copyTextureToBuffer({texture:surface},{buffer,bytesPerRow:960*4},size)
  device.queue.submit([commands.finish()])
  await buffer.mapAsync(GPUMapMode.READ)
  const pixels=new Uint8ClampedArray(buffer.getMappedRange())
  if(pixels[3]!==255||pixels[0]>245)throw Error('Image non disponible')
  $('stars').getContext('2d').putImageData(new ImageData(pixels,960,480),0,0)
  buffer.unmap()
 }finally{surface.destroy();buffer.destroy();device.destroy()}
}
function orb(ctx,x,y,r,base){
 const gradient=ctx.createRadialGradient(x-.58*r,y-.5*r,r*.12,x,y,r)
 gradient.addColorStop(0,'#e7ebff');gradient.addColorStop(.38,base);gradient.addColorStop(1,'#0c172d')
 ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
}
export function spaceView(w,stop){
 const dialog=$('spaceDialog')
 const canvas=$('flights'),background=$('stars')
 canvas.width=background.width=960;canvas.height=background.height=480
 const ctx=canvas.getContext('2d'),sky=background.getContext('2d')
 sky.fillStyle='#061227';sky.fillRect(0,0,960,480)
 for(let i=1;i<960;i++){
  sky.fillStyle=i%4?'#99cbf970':'#dfefff'
  sky.fillRect(i,240+238*Math.sin(i*i*54),2,2)
 }
 orb(sky,528,197,81,'#a8b5c6')
 $('gpuStatus').textContent='Fond lunaire · Canvas'
 $('gpu').disabled=!navigator.gpu
 $('gpu').onclick=async()=>{
  $('gpu').disabled=true
  try{await backdrop();$('gpuStatus').textContent='Fond lunaire · WebGPU'}
  catch{$('gpuStatus').textContent='WebGPU indisponible · fond Canvas conservé'}
 }
 let release,summary
 const moon=$('moonView')
 function closeMoon(){
  release?.();release=null;moon.textContent='Relief lunaire 3D'
  $('missionList').textContent=summary
 }
 dialog.onclose=closeMoon
 moon.onclick=()=>{
  if(release){closeMoon();return}
  const surface=document.createElement('canvas')
  surface.style.touchAction='none';$('solarView').append(surface)
  try{
   release=colony(surface,w.globe.space,$('missionList'))
   moon.textContent='Retour au système'
  }catch{
   surface.remove();$('missionList').textContent='Relief 3D indisponible sur cet appareil.'
  }
 }
 $('deepSpace').onclick=()=>{
  stop()
  const s=w.globe.space||{missions:[],bases:[],returns:0}
  const text=s.missions.map(m=>peoples[m.id]+' · '+missions[m.kind]+' · '+(m.due-w.turn)+' saisons')
  $('missionList').textContent=['G'+w.turn+' · '+s.bases.length+' bases · '+s.returns+' minerais rapportés',...text,
   !text.length?'La propulsion orbitale, un satellite et des réserves de vivres et d’acier permettent le départ.':''].filter(Boolean).join('\n')
  ctx.clearRect(0,0,960,480)
  orb(ctx,130,287,100,'#2389bb')
  for(let i=0;i<82;i++)orb(ctx,824+Math.sin(i*37)*64,50+i*4.6,3+i%9,'#817768')
  ctx.font='600 25px system-ui';ctx.textAlign='center'
  for(const [text,x,y] of [['Monde',132,428],['Lune',528,322],['Ceinture',824,462]]){
   ctx.fillStyle='#e2f4ff';ctx.fillText(text,x,y)
  }
  for(const id of s.bases){
   const angle=id*Math.PI/3
   ctx.fillStyle=colors[id];ctx.fillRect(520+Math.cos(angle)*62,188+Math.sin(angle)*62,16,16)
  }
  for(const m of s.missions){
   const belt=m.kind===2,t=(w.turn-m.start)/(m.due-m.start)
   const position=f=>[130+(belt?690:398)*f,287-(belt?32:90)*f-(100+m.id*17)*Math.sin(f*Math.PI)]
   ctx.beginPath();ctx.strokeStyle=colors[m.id];ctx.lineWidth=2
   for(let j=0;j<=32;j++)ctx.lineTo(...position(j/32))
   ctx.stroke();ctx.fillStyle=colors[m.id]
   ctx.beginPath();ctx.arc(...position(t),8,0,Math.PI*2);ctx.fill()
  }
  summary=$('missionList').textContent
  dialog.showModal()
 }
}
