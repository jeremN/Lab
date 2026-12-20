// Test the segment camera→target against the opaque planetary core.
// The visible surface itself is not counted as an occluder.
export function horizonVisible(position, camera, radius) {
 const x = position.x-camera.x, y = position.y-camera.y, z = position.z-camera.z
 const d = x*x+y*y+z*z
 if (!d) return true
 const t = -(x*camera.x+y*camera.y+z*camera.z)/d
 if (t <= 0 || t >= 1) return true
 return (camera.x+t*x)**2 + (camera.y+t*y)**2 + (camera.z+t*z)**2 >= radius*radius
}

// Linear depth keeps the focus clear under an orthographic camera.
export function atmosphere(T, scene) {
 const original = scene.fog
 const haze = scene.fog = new T.Fog(0xc2dcdf, 50, 130)
 const bounce = new T.HemisphereLight(0xffe6bd, 0x4abfd1, .2)
 const day = new T.Color(0xc2dcdf), cloud = new T.Color(0x788e98), dark = new T.Color(0x0d293e)
 scene.add(bounce)
 function update({night=0, storm=0, fog=0, distance=43}={}) {
  const damp = Math.min(1, .76*fog+.4*storm)
  haze.color.copy(day).lerp(cloud,storm).lerp(dark,night)
  haze.near = distance * (1.14-.27*damp)
  haze.far = distance * (3.4-2.05*damp)
  bounce.intensity = (.21-.11*storm)*(1-.83*night)
 }
 return {update, dispose() {
  scene.remove(bounce)
  if (scene.fog === haze) scene.fog = original
 }}
}

// Local-space tarnish remains attached to rotating metal parts. The ORM map
// or the material metalness limits the effect on painted / non-metal faces.
export function patina(T, {wear=.4, ...properties}={}) {
 const material = new T.MeshStandardMaterial({metalness:.6, roughness:.5, ...properties})
 material.onBeforeCompile = shader => {
  shader.uniforms.labWear = {value:wear}
  shader.vertexShader = 'varying vec3 labLocal;\n' + shader.vertexShader.replace(
   '#include <begin_vertex>', '#include <begin_vertex>\nlabLocal = position;')
  shader.fragmentShader = 'varying vec3 labLocal; uniform float labWear;\n' + shader.fragmentShader.replace(
   '#include <metalnessmap_fragment>', `
    #include <metalnessmap_fragment>
    float tarnish = sin(dot(labLocal,vec3(19.,37.,11.))) + .6*sin(dot(labLocal,vec3(61.,-15.,71.)));
    float oxidation = smoothstep(-.4,1.4,tarnish)*labWear*metalnessFactor;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.039,.23,.197),oxidation);
    metalnessFactor *= 1.-oxidation;
    roughnessFactor = mix(roughnessFactor,.88,oxidation);`)
 }
 return material
}
