'use strict'
// A native WebGPU view of the current editor geometry. Static instance
// ranges are uploaded once, the orbit and lighting use a uniform buffer.
const gpuView=(()=>{
 const panel=$('#nativeView'),screen=$('#gpuCanvas'),status=$('#gpuState')
 let current=null
 if(!navigator.gpu||new URLSearchParams(location.search).get('gpu')==='0'){
  $('#openGPU').disabled=true;$('#openGPU').textContent='Vue WebGPU indisponible'
 }
 $('#openGPU').onclick=async()=>{
  if(current)return
  $('#book').close()
  panel.showModal()
  status.textContent='Préparation de la vue…'
  const session=current={}
  try{
   const adapter=await navigator.gpu?.requestAdapter()
   if(!adapter)throw Error('WebGPU indisponible sur cet appareil.')
   const device=await adapter.requestDevice()
   if(current!==session){device.destroy();return}
   session.device=device
   device.lost.then(()=>{if(current===session)status.textContent='Vue interrompue. Ferme et rouvre la vue.'})
   device.addEventListener('uncapturederror',e=>{status.textContent='Rendu interrompu';console.warn(e.error.message)})
   // Some software adapters expose WebGPU but cannot present a swap
   // chain. Keep rasterisation on WebGPU and read the finished image.
   const copy=adapter.info?.isFallbackAdapter||/swiftshader|software|llvmpipe/i.test([adapter.info?.architecture,adapter.info?.description,adapter.info?.device].join(' '))||location.search.includes('present=copy')
   const context=screen.getContext(copy?'2d':'webgpu'),format=copy?'rgba8unorm':navigator.gpu.getPreferredCanvasFormat()
   session.copy=copy
   const code=await (await fetch('panorama.wgsl')).text()
   if(current!==session)return
   const module=device.createShaderModule({code})
   const buffers=[
    {arrayStride:44,attributes:[0,12,24,36].map((offset,i)=>({offset,shaderLocation:i,format:i===3?'float32x2':'float32x3'}))},
    {arrayStride:80,stepMode:'instance',attributes:[0,16,32,48,64].map((offset,i)=>({offset,shaderLocation:i+4,format:'float32x4'}))}
   ]
   const pipeline=(entryPoint,pixel,output='rgba8unorm')=>device.createRenderPipelineAsync({
    layout:'auto',vertex:{module,entryPoint,buffers:entryPoint==='fullscreen'?[]:buffers},
    fragment:pixel?{module,entryPoint:pixel,targets:[{format:output}]}:undefined,
    depthStencil:entryPoint==='fullscreen'?undefined:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'}
   })
   const [shadow,main,mirror,finish]=await Promise.all([pipeline('shadow'),pipeline('scene','paint'),
    pipeline('reflected','reflection'),pipeline('fullscreen','compose',format)])
   if(current!==session)return
   if(!copy)context.configure({device,format,alphaMode:'opaque'})
   if(!copy)session.context=context
   const B=GPUBufferUsage,U=GPUTextureUsage
   const buffer=(values,usage)=>{
    const b=device.createBuffer({size:values.byteLength,usage:usage|B.COPY_DST})
    device.queue.writeBuffer(b,0,values)
    return b
   }
   function texture(w,h,depth=false){
    return device.createTexture({size:[w,h],format:depth?'depth24plus':'rgba8unorm',
     usage:U.TEXTURE_BINDING|U.RENDER_ATTACHMENT|(depth?0:U.COPY_DST)})
   }
   const batches=[]
   function upload(geo,instances,colors,num,tag){
    if(!num||!geo)return
    const {position,normal,color,uv}=geo.attributes,verts=new Float32Array(position.count*11)
    for(let i=0;i<position.count;i++){
     const j=i*11
     verts.set([position.getX(i),position.getY(i),position.getZ(i),normal?.getX(i)??0,normal?.getY(i)??1,normal?.getZ(i)??0,
      color?.getX(i)??1,color?.getY(i)??1,color?.getZ(i)??1,uv?.getX(i)??0,uv?.getY(i)??0],j)
    }
    const packed=new Float32Array(num*20)
    for(let i=0;i<num;i++){
     packed.set(instances.subarray(i*16,i*16+16),20*i)
     packed.set(colors.subarray(i*3,i*3+3),20*i+16);packed[20*i+19]=tag
    }
    const ids=geo.index?new Uint32Array(geo.index.array):Uint32Array.from({length:position.count},(_,i)=>i)
    batches.push({vertices:buffer(verts,B.VERTEX),items:buffer(packed,B.VERTEX),ids:buffer(ids,B.INDEX),count:ids.length,num,tag})
   }
   const identity=new Float32Array(new T.Matrix4().elements)
   upload(groundGeo,identity,new Float32Array([1,1,1]),1,3)
   for(const [key,{mesh}] of Object.entries(groups)){
    if(!mesh.visible||key==='track')continue
    const plants=plantSets.find(p=>p.mesh===mesh)
    const matrices=plants?.matrices||mesh.instanceMatrix.array
    upload(mesh.geometry,matrices,plants?.colors||mesh.instanceColor.array,plants?matrices.length/16:mesh.count,
     ({leaves:1,crown:1,tuft:2,windows:4,rill:5})[key]||0)
   }
   const stateData=new Float32Array(60),uniform=buffer(stateData,B.UNIFORM)
   const light=texture(copy?768:1536,copy?768:1536,true),diffuse=texture(144,144),paths=texture(512,512)
   device.queue.writeTexture({texture:diffuse},bounce.data,{bytesPerRow:576},[144,144])
   device.queue.writeTexture({texture:paths},shadeCanvas.getContext("2d").getImageData(0,0,512,512).data,{bytesPerRow:2048},[512,512])
   const cmp=device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'})
   const filter=device.createSampler({minFilter:'linear',magFilter:'linear'})
   const bind=(pipeline,entries)=>device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
    entries:Object.entries(entries).map(([binding,resource])=>({binding:+binding,resource}))})
   const source={0:{buffer:uniform},1:light.createView(),2:cmp,3:diffuse.createView(),4:filter,8:paths.createView()}
   const shadowBind=bind(shadow,{0:source[0]}),mainBind=bind(main,source),mirrorBind=bind(mirror,source)
   const view=camera.clone(),sunView=new T.OrthographicCamera(-24,24,24,-24,.1,120)
   const dir=sun.position.clone().normalize(),pv=new T.Matrix4()
   sunView.position.copy(dir).multiplyScalar(59);sunView.lookAt(0,0,0);sunView.updateMatrixWorld()
   stateData.set(pv.multiplyMatrices(sunView.projectionMatrix,sunView.matrixWorldInverse).elements,32)
   stateData.set([dir.x,dir.y,dir.z,Math.min(1.05,sun.intensity*.35)],48)
   stateData.set([.48,.526,.58,1],56)
   let output,readback,stride,image
   let turn=yaw,angle=pitch,span=camera.top,drag=null,views=[],post,shade=true,last=0
   function resizeView(){
    const ratio=min(1.5,devicePixelRatio,Math.sqrt((copy?450000:2300000)/(innerWidth*innerHeight)))
    screen.width=Math.max(1,Math.floor(innerWidth*ratio));screen.height=Math.max(1,Math.floor(innerHeight*ratio))
    const w=screen.width,h=screen.height
    for(const v of views)v.destroy()
    if(copy){
     output?.destroy();readback?.destroy()
     stride=Math.ceil(w/64)*256
     output=device.createTexture({size:[w,h],format,usage:U.RENDER_ATTACHMENT|U.COPY_SRC})
     readback=device.createBuffer({size:stride*h,usage:B.COPY_DST|B.MAP_READ})
     image=new ImageData(w,h)
    }
    views=[texture(w,h),texture(w,h,true),texture(Math.ceil(w/2),Math.ceil(h/2)),texture(Math.ceil(w/2),Math.ceil(h/2),true)]
    post=bind(finish,{0:source[0],4:filter,5:views[0].createView(),6:views[1].createView(),7:views[2].createView()})
   }
   resizeView()
   const pointers=new Map()
   const pinch=()=>{const [a,b]=pointers.values();return hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
   screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);drag=e}
   screen.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    if(pointers.size===2){
     const length=pinch()
     pointers.set(e.pointerId,e)
     span=clamp(span*max(length,4)/max(pinch(),4),2,30)
     return
    }
    pointers.set(e.pointerId,e)
    if(drag?.pointerId!==e.pointerId)return
    turn-=(e.clientX-drag.clientX)*.009;angle=clamp(angle+(e.clientY-drag.clientY)*.008,.24,1.35);drag=e
   }
   screen.onlostpointercapture=e=>{pointers.delete(e.pointerId);drag=pointers.values().next().value}
   screen.onwheel=e=>{e.preventDefault();span=clamp(span*Math.exp(e.deltaY*.0012),2,30)}
   $('#closer').onclick=()=>span=max(2,span*.82)
   $('#farther').onclick=()=>span=min(30,span*1.22)
   const draw=now=>renderFrame(now).catch(e=>{
    if(current===session){status.textContent='Vue interrompue';console.warn(e.message)}
   })
   const renderFrame=async (now=performance.now())=>{
    if(current!==session)return
    if(now-last<33||document.hidden){session.id=requestAnimationFrame(draw);return}
    last=now
    if(abs(screen.width/screen.height-innerWidth/innerHeight)>.01)resizeView()
    const aspect=screen.width/screen.height
    Object.assign(view,{left:-span*aspect,right:span*aspect,top:span,bottom:-span})
    view.position.set(cx+46*sin(turn)*cos(angle),1.2+46*sin(angle),cz+46*cos(turn)*cos(angle))
    view.lookAt(cx,1.2,cz);view.updateProjectionMatrix();view.updateMatrixWorld()
    stateData.set(pv.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).elements)
    stateData.set(pv.invert().elements,16)
    stateData.set([still.matches?0:now*.001,46+Number($('#focus').value),Number($('#blur').value),max(.15,abs(state.time-12)/7)],52)
    device.queue.writeBuffer(uniform,0,stateData)
    const cmd=device.createCommandEncoder()
    const colorTarget=v=>({view:v.createView(),loadOp:'clear',storeOp:'store',clearValue:[.87,.82,.62,1]})
    function render(pipe,resources,rgb,depth){
     const pass=cmd.beginRenderPass({colorAttachments:rgb?[colorTarget(rgb)]:[],
      depthStencilAttachment:{view:depth.createView(),depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'store'}})
     pass.setPipeline(pipe);pass.setBindGroup(0,resources)
     for(const b of batches){
      if(pipe!==main&&b.tag===2)continue
      pass.setVertexBuffer(0,b.vertices);pass.setVertexBuffer(1,b.items)
      pass.setIndexBuffer(b.ids,'uint32');pass.drawIndexed(b.count,b.num)
     }
     pass.end()
    }
    if(shade){render(shadow,shadowBind,null,light);shade=false}
    render(mirror,mirrorBind,views[2],views[3])
    render(main,mainBind,views[0],views[1])
    const pass=cmd.beginRenderPass({colorAttachments:[colorTarget(copy?output:context.getCurrentTexture())]})
    pass.setPipeline(finish);pass.setBindGroup(0,post);pass.draw(3);pass.end()
    if(copy)cmd.copyTextureToBuffer({texture:output},{buffer:readback,bytesPerRow:stride},[screen.width,screen.height])
    device.queue.submit([cmd.finish()])
    if(copy){
     await readback.mapAsync(GPUMapMode.READ)
     if(current!==session)return
     const bytes=new Uint8ClampedArray(readback.getMappedRange())
     for(let j=0;j<screen.height;j++)image.data.set(bytes.subarray(j*stride,j*stride+screen.width*4),j*screen.width*4)
     readback.unmap()
     context.putImageData(image,0,0)
    }else await device.queue.onSubmittedWorkDone()
    if(current!==session)return
    if(!session.ready){status.textContent='WebGPU · Glisse pour tourner';session.ready=true}
    session.id=requestAnimationFrame(draw)
   }
   session.id=requestAnimationFrame(draw)
  }catch(e){if(current===session){console.warn(e.message);status.textContent='Vue indisponible · Retour au village'}}
 }
 panel.onclose=()=>{
  const session=current;current=null
  if(session){
   cancelAnimationFrame(session.id);session.context?.unconfigure();session.device?.destroy()
   screen.onpointerdown=screen.onpointermove=screen.onlostpointercapture=screen.onwheel=null
   $('#closer').onclick=$('#farther').onclick=null
   dirty=true
  }
 }
 return {get active(){return !!current}}
})()
