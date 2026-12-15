'use strict'
// A native WebGPU view of the current editor geometry. Static instance
// ranges are uploaded once, the orbit and lighting use a uniform buffer.
const gpuView=(()=>{
 const beach=storagePrefix.startsWith('estran')
 const {abs,min,max}=Math
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const sceneCenter=()=>beach?[centerX,centerZ]:[cx,cz]
 const panel=$('#nativeView'),screen=$('#gpuCanvas'),status=$('#gpuState')
 let current=null
 if(!navigator.gpu||new URLSearchParams(location.search).get('gpu')==='0'){
  $('#openGPU').disabled=true;$('#openGPU').textContent='Vue WebGPU indisponible'
 }
 $('#openGPU').onclick=async()=>{
  if(current)return
  $(beach?'#help':'#book').close()
  panel.showModal()
  status.textContent='Préparation de la vue…'
  const session=current={}
  try{
   const adapter=await navigator.gpu?.requestAdapter()
   if(!adapter)throw Error('WebGPU indisponible sur cet appareil.')
   const device=await adapter.requestDevice()
   if(current!==session){device.destroy();return}
   session.device=device
   device.lost.then(()=>{session.failed=true;if(current===session)status.textContent='Vue interrompue. Ferme et rouvre la vue.'})
   device.addEventListener('uncapturederror',e=>{session.failed=true;if(current===session)status.textContent='Rendu interrompu';console.warn(e.error.message)})
   // Some software adapters expose WebGPU but cannot present a swap
   // chain. Keep rasterisation on WebGPU and read the finished image.
   const copy=adapter.info?.isFallbackAdapter||/swiftshader|software|llvmpipe/i.test([adapter.info?.architecture,adapter.info?.description,adapter.info?.device].join(' '))||location.search.includes('present=copy')
   const context=screen.getContext(copy?'2d':'webgpu'),format=copy?'rgba8unorm':navigator.gpu.getPreferredCanvasFormat()
   session.copy=copy
   const code=await (await fetch('../clairiere-next/panorama.wgsl')).text()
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
   let lastTick=-1,lastBatch,lastVault,lastCount
   const pixels=beach?new Uint8Array(N*N*4):null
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
    batches.push({terrain:tag===6?verts:null,vertices:buffer(verts,B.VERTEX),items:buffer(packed,B.VERTEX),ids:buffer(ids,B.INDEX),count:ids.length,num,tag})
   }
   const identity=new Float32Array(new T.Matrix4().elements)
   let moving=[],revise=true
   const tint=m=>beach&&m.userData.cast?m.color.clone().multiply(dry):m.color
   function populate(){
    for(const b of batches){b.vertices.destroy();b.items.destroy();b.ids.destroy()}
    batches.length=0;moving=[]
    const collected=new Map()
    const collect=part=>{
     if(!part.isMesh||part.isInstancedMesh||!part.material.color||part.material.opacity<.65)return
     if(!collected.has(part.geometry))collected.set(part.geometry,[])
     collected.get(part.geometry).push(part)
    }
    const pack=(mesh,tag=0)=>{
     if(!mesh?.count||!mesh.visible)return
     const colors=new Float32Array(mesh.count*3)
     for(let i=0;i<mesh.count;i++)tint(mesh.material).toArray(colors,3*i)
     upload(mesh.geometry,mesh.instanceMatrix.array,colors,mesh.count,tag)
     const b=batches.at(-1)
     b.mesh=mesh;b.transforms=new Float32Array(mesh.count*20)
     for(let i=0;i<mesh.count;i++)b.transforms.set(colors.subarray(i*3,i*3+3),20*i+16)
    }
    if(beach){
     lastBatch=beachBatches()[0];lastVault=archSand.mesh;lastCount=archSand.revision
     const surface=groundGeom.clone()
     surface.setIndex(new T.BufferAttribute(groundGeom.index.array.slice(groundGeom.drawRange.start,groundGeom.drawRange.start+groundGeom.drawRange.count),1))
     upload(surface,identity,new Float32Array([1,1,1]),1,6)
     surface.dispose()
     for(const b of beachBatches())pack(b.mesh)
     if(archSand.mesh)collect(archSand.mesh)
     for(const group of [...decor,structures,...birds.map(a=>a.g),...crabs.map(a=>a.g)])group.traverseVisible(collect)
    }else{
   upload(groundGeo,identity,new Float32Array([1,1,1]),1,3)
   for(const [key,{mesh}] of Object.entries(groups)){
    if(!mesh.visible||key==='track'||!mesh.count)continue
    const plants=plantSets.find(p=>p.mesh===mesh)
    const matrices=plants?.matrices||mesh.instanceMatrix.array
    upload(mesh.geometry,matrices,plants?.colors||mesh.instanceColor.array,plants?matrices.length/16:mesh.count,
     ({leaves:1,crown:1,tuft:2,windows:4,rill:5})[key]||0)
    if(key==='rill'||key==='box'&&millParts.length){
     const b=batches.at(-1)
     b.live=mesh;b.transforms=new Float32Array(mesh.count*20)
    }
   }
     life.traverseVisible(collect)
     for(const animal of [...cats,...ducks,...farm,...flock])animal.traverseVisible(collect)
    }

    for(const [geo,parts] of collected){
     if(!geo.attributes.position.count)continue
     const matrices=new Float32Array(parts.length*16),colors=new Float32Array(parts.length*3)
     for(const [i,part] of parts.entries()){
      part.matrixWorld.toArray(matrices,i*16);tint(part.material).toArray(colors,i*3)
     }
     upload(geo,matrices,colors,parts.length,7)
     const data=new Float32Array(parts.length*20)
     moving.push({data,parts,buffer:batches.at(-1).items})
    }
   }
   function beachBatches(){return window.beachBatches()}
   const stateData=new Float32Array(64),uniform=buffer(stateData,B.UNIFORM)
   const shadowDepth=texture(copy?768:1536,copy?768:1536,true),diffuse=texture(144,144),paths=texture(512,512)
   let lastBake=-1
   function lightMaps(){
    if(beach){
     lastTick=ticks
     for(let i=0;i<N*N;i++){
      pixels[i*4]=Math.min(255,sea.depth[i]*140)
      pixels[i*4+3]=clamp((heights[i]+sea.depth[i]+1)*60,0,255)
      pixels[i*4+1]=Math.min(255,froth.array[i]*255)
      pixels[i*4+2]=Math.min(255,Math.hypot(sea.east[i],sea.south[i])*2200)
     }
     device.queue.writeTexture({texture:paths},pixels,{bytesPerRow:N*4},[N,N])
     if(!session.ready)device.queue.writeTexture({texture:diffuse},new Uint8Array(144*144*4).fill(128),{bytesPerRow:576},[144,144])
     return
    }
    lastBake=bounce.bakes
    device.queue.writeTexture({texture:diffuse},bounce.data,{bytesPerRow:576},[144,144])
   device.queue.writeTexture({texture:paths},shadeCanvas.getContext("2d").getImageData(0,0,512,512).data,{bytesPerRow:2048},[512,512])
   }
   const cmp=device.createSampler({compare:'less-equal',minFilter:'linear',magFilter:'linear'})
   const filter=device.createSampler({minFilter:'linear',magFilter:'linear'})
   const bind=(pipeline,entries)=>device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
    entries:Object.entries(entries).map(([binding,resource])=>({binding:+binding,resource}))})
   const source={0:{buffer:uniform},1:shadowDepth.createView(),2:cmp,3:diffuse.createView(),4:filter,8:paths.createView()}
   const shadowBind=bind(shadow,{0:source[0]}),mainBind=bind(main,source),mirrorBind=bind(mirror,source)
   const view=new T.OrthographicCamera(-1,1,1,-1,.1,180),sunView=new T.OrthographicCamera(-24,24,24,-24,.1,120)
   const dir=sun.position.clone().normalize(),pv=new T.Matrix4()
   function illuminate(){
   dir.copy(sun.position).normalize()
   sunView.position.copy(dir).multiplyScalar(59);sunView.lookAt(0,0,0);sunView.updateMatrixWorld()
   stateData.set(pv.multiplyMatrices(sunView.projectionMatrix,sunView.matrixWorldInverse).elements,32)
   stateData.set([dir.x,dir.y,dir.z,Math.min(1.05,sun.intensity*.35)],48)
   stateData.set([.48,.526,.58,beach?-1:state.weather],56)
   }
   illuminate()
   let output,readback,stride,image,lastLight=0
   let turn=yaw,angle=pitch,span=beach?max(5.5,5.4*innerHeight/innerWidth):camera.top,views=[],post,shade=true,last=0
   const constrained=navigator.deviceMemory<=4||navigator.connection?.saveData
   let scale=1,period=0,samples=0
   function resizeView(){
    const ratio=scale*min(1.5,devicePixelRatio,Math.sqrt((copy?450000:constrained||(beach?graphics.eco:low)?840000:2300000)/(innerWidth*innerHeight)))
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
    post=bind(finish,{0:source[0],4:filter,5:views[0].createView(),6:views[1].createView(),7:views[2].createView(),8:paths.createView()})
   }
   resizeView()
   let [centerU,centerV]=sceneCenter()
   const plane=new T.Plane(new T.Vector3(0,1,0),0)
   function updateView(){
    const aspect=screen.width/screen.height
    Object.assign(view,{left:-span*aspect,right:span*aspect,top:span,bottom:-span})
    view.position.set(centerU+46*sin(turn)*cos(angle),1.2+46*sin(angle),centerV+46*cos(turn)*cos(angle))
    view.lookAt(centerU,1.2,centerV);view.updateProjectionMatrix();view.updateMatrixWorld()
   }
   function pointAt(x,y,flat=false){
    ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),view)
    return flat?ray.ray.intersectPlane(plane,new T.Vector3()):ray.intersectObject(ground)[0]?.point
   }
   function move(dx,dz){
    const limit=beach?8:18
    centerU=clamp(centerU+dx,-limit,limit);centerV=clamp(centerV+dz,-limit,limit)
    updateView()
   }
   function orbit(dx,dy,ratio){
    turn+=dx;angle=clamp(angle+dy,.24,1.35);span=clamp(span*ratio,2,30)
    updateView()
   }
   updateView()
   let rotation=0,chosen=null
   {
    const select=$('#gpuTool'),rotate=$('#gpuRotate')
    const aim=$('#gpuSnap')
    const lineTool=()=>select.value===(beach?'wallLine':'Mur')
    const enabled=()=>aim.getAttribute('aria-pressed')==='true'
    aim.hidden=true
    aim.onclick=()=>{
     aim.setAttribute('aria-pressed',String(!enabled()))
     status.textContent=enabled()?'Aimant actif':'Pose libre'
    }
    const draws=()=> (beach?['dig','add','tamp']:['Chemin','Pavés','Ruisseau']).includes(select.value)
    select.value='Caméra';rotate.hidden=true;rotate.innerHTML=rotate.querySelector('svg').outerHTML+'0°'
    function setRotation(deg){
     rotation=(deg%360+360)%360
     rotate.innerHTML=rotate.querySelector('svg').outerHTML+Math.round(rotation)%360+'°'
    }
    rotate.onclick=()=>setRotation(rotation+30)
    select.onchange=()=>{
     chosen=null
     aim.hidden=!lineTool()&&!['Maison','Tour','wall','tower'].includes(select.value)
     rotate.hidden=lineTool()||draws()||['Caméra','wave','Retirer','Déplacer','Mouton','Arbre'].includes(select.value)
     status.textContent=lineTool()?'Étire le mur':draws()?'Glisse pour tracer':select.value==='Caméra'?'Deux doigts pour déplacer':rotate.hidden?'Touche le sol':'Glisse pour orienter'
    }
    function history(back){
     chosen=null
     const [a,b]=beach?[undo,redo]:[past,future]
     if(back)travel(a,b);else travel(b,a)
     revise=true
    }
    $('#gpuUndo').onclick=()=>history(true)
    $('#gpuRedo').onclick=()=>history(false)
    function stroke(samples){
     const points=[],k=select.value
     for(const e of samples){
      const p=pointAt(e.clientX,e.clientY)
      if(!p||(beach?abs(p.x)>7.8||abs(p.z)>7.8-sea.margin*step:!inside(p.x,p.z))){
       status.textContent='Trace à l’intérieur de la carte';return
      }
      const prev=points.at(-1)
      if(!prev||hypot(p.x-prev.x,p.z-prev.z)>(beach?.12*size:.28))points.push(p)
     }
     if(beach){
      const before=snapshot()
      physics.invalidate()
      if($('#volumeBrush').checked&&k!=='tamp'){
       archSand.strokePath(points,.39*size,Number($('#cutLevel').value)/8,k==='add')
      }else{
       brush(points[0],k)
       for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j],n=Math.ceil(hypot(a.x-b.x,a.z-b.z)/(.19*size))
        for(let i=1;i<=n;i++)brush({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n},k)
       }
      }
      archSand.check();updateGround();follow();remember(before);requestDraw()
     }else{
      if(points.length<2){status.textContent='Glisse pour tracer';return}
      const before=JSON.stringify(state)
      state.items.push({kind:k,w:k==='Ruisseau'?1:1.15,points:points.map(p=>[p.x,p.z])})
      rebuild();record(before)
     }
     revise=true;status.textContent='Tracé terminé'
    }
    function joinedEnds(a,b){
     const raw=[a,b]
     const length=(p,q)=>hypot(q.x-p.x,q.z-p.z)
     if(length(a,b)<.24)return null
     if(!enabled())return raw
     const points=beach?[magnet(a,b,'wall',true),magnet(b,a,'wall',true)]:
      joinWall([[a.x,a.z],[b.x,b.z]],-1,false,true).map(([x,z])=>({x,z}))
     if(length(...points)<.24)return raw
     return points.map((p,i)=>({x:p.x,z:p.z,joined:length(p,raw[i])>.0001}))
    }
    function drawWall(overlay,e){
     const hit=ev=>{
      const p=pointAt(ev.clientX,ev.clientY)
      if(!p)return
      if(beach?abs(p.x)>7.8||abs(p.z)>7.8-sea.margin*step:!inside(p.x,p.z))return
      return p
     }
     const start=hit(e)
     if(!start)return
     return wallGuide(overlay,view,start,e,hit,joinedEnds,beach?1.13*size:1.55,ends=>{
      if(!lineTool())return
      if(!ends){status.textContent='Étire le mur sur le terrain';return}
      if(beach){
       const wall=segment('wall',...ends)
       if(wall.len>44){status.textContent='Mur trop long';return}
       const before=snapshot()
       objects.push(...archSand.convert([wall]))
       rebuild();remember(before);requestDraw()
      }else{
       const before=JSON.stringify(state)
       state.items.push({kind:'Mur',points:ends.map(p=>[p.x,p.z]),h:1.55})
       rebuild();record(before)
      }
      revise=true
      status.textContent=ends.some(p=>p.joined)?'Mur raccordé':'Mur posé'
     })
    }
    function adjust(p,a){
     if(!enabled())return
     const kind=select.value
     let x=p.x,z=p.z,depth
     if(!beach){
      const o={kind,x,z,a:(a+2*Math.PI)%(2*Math.PI),w:3.3,d:2.55}
      snapTo(o,-1,true)
      x=o.x;z=o.z;depth=o.d
     }else if(kind==='wall'){
      // A fixed mould retains its length and orientation. Only translate it.
      const ends=endPoints({x,z,size,angle:a,len:1.8})
      let best=Infinity
      for(const [i,t] of ends.entries()){
       const q=magnet(t,ends[1-i],'wall',true)
       const gap=hypot(q.x-t.x,q.z-t.z)
       if(q===t||gap>=best)continue
       best=gap;x=p.x+q.x-t.x;z=p.z+q.z-t.z
      }
     }else if(kind==='tower'){
      const q=magnet(p,null,'tower',true)
      if(q.kind==='tower')return
      x=q.x;z=q.z
     }
     if(hypot(p.x-x,p.z-z)<.00001&&(!depth||depth===2.55))return
     return {x,z,y:height(x,z),depth}
    }
    function begin(overlay,e){
     if(lineTool())return drawWall(overlay,e)
     const kind=select.value
     if(!['Maison','Tour','tower','wall','gate','stairs'].includes(kind))return
     const origin=pointAt(e.clientX,e.clientY)
     if(!origin)return
     const valid=(x,z)=>beach?abs(x)<=7.95&&abs(z)<=7.95-sea.margin*step:abs(x)<=18&&abs(z)<=18&&inside(x,z)
     return placementGuide(overlay,view,origin,e,kind,beach?size:1,rotation*Math.PI/180,valid,(point,a)=>{
      if(kind!==select.value)return
      if(!point){status.textContent='Trop près du bord';return}
      setRotation(a*180/Math.PI)
      commit(e,null,point)
      status.textContent=point===origin?'Glisse pour orienter':'Pièce raccordée'
     },adjust)
    }
    session.cleanup=mapGestures(screen,(x,y)=>pointAt(x,y,true),move,orbit,draws,commit,()=>{chosen=null},begin)
    function commit(e,samples,anchor){
     if(draws()){stroke(samples||[e]);return}
     if(select.value==='Caméra'||lineTool())return
     const point=anchor||pointAt(e.clientX,e.clientY)
     if(!point)return
     if(beach){
      const {x,z}=point,k=select.value
      if(abs(x)>7.8||abs(z)>7.8-sea.margin*step)return
      const old=snapshot()
      if(k==='wave'){sea.launchWave(Number($('#waveSize').value)||2)}
      else{
       objects.push(...archSand.convert([{kind:k,x,z,size,angle:rotation*Math.PI/180,len:k==='wall'?1.8:0}]))
       rebuild()
      }
      remember(old);requestDraw();revise=true
      return
     }
     if(!inside(point.x,point.z))return
     const before=JSON.stringify(state),kind=select.value
     const x=point.x,z=point.z,a=rotation*Math.PI/180
     if(kind==='Retirer'||kind==='Déplacer'){
      if(kind==='Déplacer'&&chosen){
       chosen.x=x;chosen.z=z;chosen=null;status.textContent='Pièce déplacée'
      }else{
       const i=pick()
       if(i==null||i<0||!state.items[i])return
       if(kind==='Retirer')state.items.splice(i,1)
       else{
        if(state.items[i].points){status.textContent='Déplace les tracés dans Ajuster';return}
        chosen=state.items[i];status.textContent='Touche la destination';return
       }
      }
     }else{
      const dims=kind==='Maison'?{w:3.3,d:point.depth||2.55,h:2.6,roof:0,frame:true}:kind==='Tour'?{w:2.15,h:3.64,roof:1,sides:8}:{w:1}
      state.items.push({kind,x,z,a,...dims})
     }
     rebuild();record(before);revise=true
    }
   }
   $('#closer').onclick=()=>span=max(2,span*.82)
   $('#farther').onclick=()=>span=min(30,span*1.22)
   const draw=now=>renderFrame(now).catch(e=>{
    if(current===session){status.textContent='Vue interrompue';console.warn(e.message)}
   })
   const renderFrame=async (now=performance.now())=>{
    if(current!==session)return
    if(session.failed)return
    const goal=window.engine20?.step()||33
    if(now-last+.65<(window.studioNext?.idle()?65:goal)||document.hidden){session.id=requestAnimationFrame(draw);return}
    if(!copy&&last&&now-last<250&&!window.studioNext?.idle()&&$('#quality').value==='auto'){
     period+=now-last;samples++
     if(samples>=48){
      const next=clamp(scale+(period/samples>goal*1.41?-.1:period/samples<goal*1.13?.05:0),.6,1)
      if(next!==scale){scale=next;resizeView()}
      period=samples=0
     }
    }
    const delta=min(.1,(now-last)/1000)
    last=now
    if(abs(screen.width/screen.height-innerWidth/innerHeight)>.01)resizeView()
    const time=still.matches?0:now*.001
    if(beach){
     if(lastBatch!==beachBatches()[0]||lastVault!==archSand.mesh||lastCount!==archSand.revision)revise=true
     if(!revise&&lastTick!==ticks){
      lightMaps()
      const b=batches[0],a=b.terrain,{position,normal,color}=groundGeom.attributes
      for(let i=0;i<position.count;i++){
       a[11*i+1]=position.getY(i)
       for(let j=0;j<3;j++){a[11*i+j+3]=normal.array[3*i+j];a[11*i+j+6]=color.array[3*i+j]}
      }
      device.queue.writeBuffer(b.vertices,0,a)
      for(const batch of batches)if(batch.mesh){
       const src=batch.mesh.instanceMatrix.array,dst=batch.transforms
       for(let i=0;i<batch.num;i++)for(let j=0;j<16;j++)dst[20*i+j]=src[16*i+j]
       device.queue.writeBuffer(batch.items,0,dst)
      }
      shade=true
     }
    }else{
     if(state.cycle){
      state.time=(state.time+delta*.11)%24
      light();$('#time').value=state.time
      stateData[51]=min(1.05,sun.intensity*.35)
     }
     const currentSeason=state.season
     animate(time)
     if(currentSeason!==state.season)revise=true
    }
    if(now-lastLight>550){
     illuminate();lastLight=now;shade=true
    }
    scene.updateMatrixWorld(true)
    if(revise){
     populate();lightMaps();revise=false;shade=true
    }else if(!beach&&bounce.bakes!==lastBake)lightMaps()
    for(const b of batches)if(b.live){
     const mesh=b.live,dst=b.transforms,src=mesh.instanceMatrix.array
     for(let i=0;i<b.num;i++){
      for(let j=0;j<16;j++)dst[20*i+j]=src[16*i+j]
      for(let j=0;j<3;j++)dst[20*i+j+16]=mesh.instanceColor.array[i*3+j]
      dst[20*i+19]=b.tag
     }
     device.queue.writeBuffer(b.items,0,dst)
    }
    for(const {parts,data,buffer} of moving){
     for(const [i,part] of parts.entries()){
      part.matrixWorld.toArray(data,i*20)
      tint(part.material).toArray(data,i*20+16)
      data[i*20+19]=7
     }
     device.queue.writeBuffer(buffer,0,data)
    }
    updateView()
    stateData.set(pv.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).elements)
    stateData.set(pv.invert().elements,16)
    stateData.set(beach?[time,46,.55,sea.level]:[time,46+Number($('#focus').value),Number($('#blur').value),max(.15,abs(state.time-12)/7)],52)
    if(!beach)stateData.set([valley.snow,state.season,valley.water,0],60)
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
    if(shade){render(shadow,shadowBind,null,shadowDepth);shade=false}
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
    if(!session.ready&&!session.failed){status.textContent='WebGPU · Glisse pour tourner';session.ready=true}
    session.id=requestAnimationFrame(draw)
   }
   session.id=requestAnimationFrame(draw)
  }catch(e){if(current===session){console.warn(e.message);status.textContent='Vue WebGPU indisponible'}}
 }
 panel.onclose=()=>{
  const session=current;current=null
  if(session){
   cancelAnimationFrame(session.id);session.context?.unconfigure();session.device?.destroy()
   session.cleanup?.()
   $('#closer').onclick=$('#farther').onclick=null
   $('#gpuSnap').onclick=$('#gpuRedo').onclick=null
   $('#gpuTool').onchange=$('#gpuRotate').onclick=$('#gpuUndo').onclick=null
   if(beach)requestDraw()
   else dirty=true
  }
 }
 return {get active(){return !!current}}
})()

if(storagePrefix.startsWith('estran')){window.beachBatches=()=>batches;window.beachView=gpuView}
