// Orthographic two-scale shadow maps for scenes with one directional sun.
// The second light only contributes depth. Blend at the boundary of the
// smaller frustum, leaving the renderer's other lights and materials intact.
export function cascades(T,scene,sun){
 const source=T.ShaderChunk.lights_fragment_begin
 const original=source.match(/directLight\.color \*= [^;]*directionalShadowMap\[ i \][^;]*;/)?.[0]
 if(!original)return {update(){},prepare(){}}
 const chunk=source.replace(original,`
 #if NUM_DIR_LIGHT_SHADOWS == 2 && UNROLLED_LOOP_INDEX == 0
 if(directLight.visible && receiveShadow){
  vec4 nearCoord=vDirectionalShadowCoord[0];
  vec2 edge=abs(nearCoord.xy/nearCoord.w-.5)*2.;
  float fade=smoothstep(.74,.99,max(edge.x,edge.y));
  DirectionalLightShadow closeMap=directionalLightShadows[0];
  DirectionalLightShadow farMap=directionalLightShadows[1];
  float inner=getShadow(directionalShadowMap[0],closeMap.shadowMapSize,closeMap.shadowBias,closeMap.shadowRadius,nearCoord);
  float outer=getShadow(directionalShadowMap[1],farMap.shadowMapSize,farMap.shadowBias,farMap.shadowRadius,vDirectionalShadowCoord[1]);
  directLight.color*=mix(inner,outer,fade);
 }
 #else
 ${original}
 #endif`)
 const outer=new T.DirectionalLight(0xffffff,0)
 outer.castShadow=true;outer.shadow.normalBias=.043;outer.shadow.mapSize.setScalar(1024)
 const handled=new WeakSet()
 const direction=sun.position.clone().normalize()
 scene.add(sun.target)
 function prepare(group){
  group.traverse(object=>{
   const m=object.material
   if(!m?.isMeshStandardMaterial||handled.has(m))return
   handled.add(m)
   const setup=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-lab-cascades'
   m.onBeforeCompile=function(shader,renderer){
    setup.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',chunk)
   }
   m.needsUpdate=true
  })
 }
 function aim(light,point,r){
  light.target.position.copy(point)
  light.position.copy(point).addScaledVector(direction,r*2+16)
  const c=light.shadow.camera
  if(c.right!==r||c.far!==4*r+32){
   Object.assign(c,{left:-r,right:r,bottom:-r,top:r,near:.1,far:4*r+32})
   c.updateProjectionMatrix()
  }
 }
 function update(focus,center,extent,enabled){
  if(enabled&&!outer.parent)scene.add(outer,outer.target)
  if(!enabled&&outer.parent)scene.remove(outer,outer.target)
  aim(sun,enabled?focus:center,enabled?8:Math.max(14,extent+3))
  if(enabled)aim(outer,center,Math.max(22,extent+6))
 }
 return {prepare,update}
}
