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

// Pigment, metalness, roughness, weathered colour, surface exposure.
// A hardware instancing batch shares uniforms without creating a material per part.
const finishes = {
 steel:  [0x98a7af,.69,.43,0xa54a25,.73],
 copper: [0xd48b61,.84,.35,0x378577,.82],
 wood:   [0xac8153,.02,.78,0xc0ad93,.59],
 stone:  [0xaaa79c,.01,.89,0x617055,.46],
 paint:  [0xe8e4df,.10,.55,0xd4c5ac,.54]
}
const weather = new WeakMap()
const unit = value => Math.max(0,Math.min(1,Number(value)||0))

export function wearMaterial(material, {age,wet,salt}={}) {
 const state = weather.get(material)
 if (!state) return false
 if (age!==undefined) state.x = unit(age)
 if (wet!==undefined) state.y = unit(wet)
 if (salt!==undefined) state.z = unit(salt)
 return true
}

function exposure(T, material, {wear,variant,age=0,wet=0,salt=0}) {
 const finish = finishes[variant]
 const climate = new T.Vector3(unit(age),unit(wet),unit(salt))
 const tint = new T.Color(finish[3])
 weather.set(material,climate)
 material.onBeforeCompile = shader => {
  shader.uniforms.labWear = {value:wear}
  shader.uniforms.labClimate = {value:climate}
  shader.uniforms.labTint = {value:tint}
  shader.uniforms.labExposure = {value:finish[4]}
  shader.vertexShader = 'varying vec3 labLocal;\n' + shader.vertexShader.replace(
   '#include <begin_vertex>', '#include <begin_vertex>\nlabLocal = position;')
  shader.fragmentShader = `varying vec3 labLocal;
   uniform vec3 labClimate, labTint;
   uniform float labWear, labExposure;
   ` + shader.fragmentShader.replace('#include <metalnessmap_fragment>', `
    #include <metalnessmap_fragment>
    float tarnish = sin(dot(labLocal,vec3(19.,37.,11.))) + .6*sin(dot(labLocal,vec3(61.,-15.,71.)));
    float grain = smoothstep(-.4,1.4,tarnish);
    float oxidation = grain*labWear*metalnessFactor;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.039,.23,.197),oxidation);
    metalnessFactor *= 1.-oxidation;
    roughnessFactor = mix(roughnessFactor,.88,oxidation);
    // Dry salt leaves brighter deposits. Water darkens the substrate and
    // flattens its roughness. The erosion pattern rotates with the mesh.
    float age = labClimate.x*labExposure;
    float damp = labClimate.y*(.65+.35*grain);
    float brine = labClimate.z*age*(1.-damp);
    float decay = clamp(age*(.23+.6*grain)+brine*.3,0.,.86);
    diffuseColor.rgb = mix(diffuseColor.rgb,labTint,decay);
    diffuseColor.rgb += vec3(.16,.15,.13)*brine*smoothstep(.72,1.,grain);
    diffuseColor.rgb *= 1.-damp*.28;
    metalnessFactor *= 1.-decay*.76;
    roughnessFactor = mix(mix(roughnessFactor,.92,decay),.19,damp*.75);`)
 }
 return material
}

export function weathered(T,{variant='steel',age,wet,salt,...properties}={}) {
 const [color,metalness,roughness] = finishes[variant]
 const material = new T.MeshStandardMaterial({color,metalness,roughness,...properties})
 return exposure(T,material,{wear:0,variant,age,wet,salt})
}

export function patina(T,{wear=.4,variant='copper',age,wet,salt,...properties}={}) {
 const material = new T.MeshStandardMaterial({metalness:.6, roughness:.5, ...properties})
 return exposure(T,material,{wear:unit(wear),variant,age,wet,salt})
}
