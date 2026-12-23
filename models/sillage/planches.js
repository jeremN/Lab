// Appended to flotte.js by planches.py. Keep all five elevations at one scale.
window.sheetReady=()=>{
 const board=document.createElement('canvas'), ctx=board.getContext('2d')
 board.width=2160;board.height=1820
 const root=roots[0], L=root.userData.length, wide=root.userData.wide, unit=wide?Math.max(L,...new T.Box3().setFromObject(root).getSize(new T.Vector3()).toArray())/638:Math.max(L/985,new T.Box3().setFromObject(root).getSize(new T.Vector3()).x/375)
 const [,title,role,,metres]=ships[selected]
 ctx.fillStyle='#11161e';ctx.fillRect(0,0,2160,1820)
 function caption(x,y,text,size=22,color='#b5c3d1'){
  ctx.fillStyle=color;ctx.font=size+'px monospace';ctx.fillText(text,x,y)
 }
 caption(48,72,title.toUpperCase(),48,'#ffdea4')
 caption(810,69,role.toUpperCase()+'   /   '+metres+' m',26)
 caption(1630,68,'S I L L A G E    /    3D',24)
 scene.add(root);starField.visible=false
 renderer.setScissorTest(false)
 scene.add(new T.DirectionalLight(0xffedda,1.7))
 scene.children.at(-1).position.set(-3,-2,-6)
 function panel(x,y,w,h,label,axis,up=[0,0,1]){
  const cam=axis?new T.OrthographicCamera(-w*unit/2,w*unit/2,h*unit/2,-h*unit/2,.01,200):camera
  if(axis){
   cam.up.set(...up);cam.position.set(...axis).multiplyScalar(36)
  }else{
   cam.fov=18;cam.aspect=w/h;cam.updateProjectionMatrix()
   cam.position.set(-1,wide?1.55:.61,.41).normalize().multiplyScalar(root.userData.radius*(wide?1.04:1.14)/Math.sin(Math.PI/20))
  }
  cam.lookAt(0,0,0)
  renderer.setSize(w,h,false);renderer.setViewport(0,0,w,h)
  renderer.clear();renderer.render(scene,cam)
  ctx.fillStyle='#202833';ctx.fillRect(x,y,w,h)
  ctx.drawImage(canvas,x,y)
  caption(x+19,y+34,label)
 }
 if(wide){
  panel(16,114,700,822,'01   DESSUS',[0,0,1],[1,0,0])
  panel(730,114,700,822,'02   PROFIL',[-1,0,0])
  panel(1444,114,700,822,'03   DESSOUS',[0,0,-1],[-1,0,0])
  panel(16,952,700,822,'04   TROIS QUARTS')
  panel(730,952,700,822,'05   AVANT',[0,1,0])
  panel(1444,952,700,822,'06   ARRIÈRE',[0,-1,0])
  ctx.fillStyle='#ffdea4';ctx.fillRect(750,891,L/unit*20/metres,4)
  caption(750,878,'20 m',20,'#ffdea4')
  return board.toDataURL('image/webp',.94)
 }
 panel(36,114,1220,446,'01   DESSUS',[0,0,1],[1,0,0])
 panel(36,570,1220,744,'02   PROFIL',[-1,0,0])
 panel(36,1324,1220,446,'03   DESSOUS',[0,0,-1],[-1,0,0])
 panel(1266,114,858,842,'04   TROIS QUARTS')
 panel(1266,966,424,804,'05   AVANT',[0,1,0])
 panel(1700,966,424,804,'06   ARRIÈRE',[0,-1,0])
 ctx.fillStyle='#ffdea4';ctx.fillRect(76,1257,L/unit*50/metres,4)
 caption(76,1244,'50 m',20,'#ffdea4')
 return board.toDataURL('image/webp',.94)
}
