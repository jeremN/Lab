// Pass the game's Three namespace to surface() so both games reuse their own runtime.
const unit = value => Math.max(0, Math.min(1, value))

const presets = {
 auto: ['Auto'],
 eco: ['Éco', 0, .8],
 mobile: ['Mobile', 1, 1.25],
 high: ['Élevé', 2, 1.75],
 ultra: ['Ultra', 3, 2.25]
}
const profileKey = 'lab-quality-v2'
function preference() {
 const forced = new URLSearchParams(globalThis.location?.search).get('quality')
 if (Object.hasOwn(presets, forced)) return forced
 try { return globalThis.localStorage?.getItem(profileKey) } catch { return 'auto' }
}

export function hardwareProfile(renderer, options = {}) {
 const nav = globalThis.navigator || {}
 const gl = renderer.getContext()
 const debug = gl.getExtension('WEBGL_debug_renderer_info')
 const gpu = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
 const software = /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gpu)
 const small = software || !!options.small || globalThis.innerWidth < 720 ||
               nav.hardwareConcurrency <= 4 || nav.deviceMemory <= 2
 const ceiling = Math.min(globalThis.devicePixelRatio || 1,
   options.maxRatio ?? (software ? .66 : small ? 1.32 : 1.75))
 return {software, small, ceiling, maxLevel: software ? 0 : small ? 1 : 2}
}

// Use rendered frames, never a second animation loop. A zero target means
// deliberately idle rendering. Require sustained headroom before recovery.
export function adaptiveQuality(renderer, options = {}) {
 const hardware = hardwareProfile(renderer, options)
 let mode, level, maxLevel, ceiling, controls, pending = false
 let previous, elapsed = 0, count = 0, headroom = 0
 function setMode(name, persist = true) {
  mode = Object.hasOwn(presets, name) ? name : 'auto'
  maxLevel = presets[mode][1] ?? hardware.maxLevel
  ceiling = mode === 'auto' ? hardware.ceiling : Math.min(
   presets[mode][2], mode === 'ultra' ? Math.max(1.25, globalThis.devicePixelRatio || 1) : globalThis.devicePixelRatio || 1)
  level = maxLevel
  reset()
  if (controls) controls.querySelector('select').value = mode
  if (persist) {
   pending = true
   try { globalThis.localStorage?.setItem(profileKey, mode) } catch {}
  }
 }
 setMode(options.mode ?? preference(), false)
 let target = options.targetFPS ?? 24, overlay
 function toggle(enabled = !overlay) {
  if (!enabled) {
   overlay?.remove()
   overlay = undefined
  } else if (!overlay) {
   const node = renderer.domElement
   overlay = document.createElement('span')
   overlay.setAttribute('aria-hidden', 'true')
   overlay.style.cssText = 'position:fixed;top:max(5px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;background:#071821df;color:#dbfafa;border-radius:6px;padding:4px 8px;white-space:nowrap;font:11px monospace'
   const host = node.closest('dialog') || node.parentElement || document.body
   host.append(overlay)
   overlay.textContent = 'Mesure en cours…'
  }
  if (controls) controls.querySelector('input').checked = !!overlay
  return !!overlay
 }
 function mount(host) {
  if (!host) return
  controls?.remove()
  controls = document.createElement('div')
  controls.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;margin:10px 0'
  const label = document.createElement('label')
  label.textContent = 'Qualité '
  const select = document.createElement('select')
  select.setAttribute('aria-label','Qualité graphique')
  select.style.cssText = 'width:auto;min-height:36px;border-radius:10px;background:#17323a;color:#ecfaf9;padding:5px;border:1px solid #6c8985;font:inherit'
  for (const [value,[title]] of Object.entries(presets)) select.add(new Option(title,value))
  select.value = mode
  select.onchange = () => setMode(select.value)
  label.append(select)
  const perf = document.createElement('label')
  perf.style.cssText = 'display:inline-flex;align-items:center;gap:4px;min-height:36px;cursor:pointer'
  const check = document.createElement('input')
  check.type = 'checkbox'
  check.style.cssText = 'width:17px;height:17px'
  check.checked = !!overlay
  check.onchange = () => toggle(check.checked)
  perf.append(check, ' FPS')
  controls.append(label, perf)
  host.append(controls)
 }
 if (new URLSearchParams(globalThis.location?.search).has('perf')) toggle(true)
 function reset() { elapsed = count = headroom = 0 }
 function lower() {
  reset()
  if (!level) return false
  level--
  return true
 }
 function frame(now, fps = options.targetFPS ?? 24) {
  if (pending) {
   pending = false
   previous = now
   return true
  }
  const gap = now - previous
  previous = now
  if (fps !== target || !(gap > 0) || gap > 500 || globalThis.document?.hidden) {
   target = fps
   reset()
   return false
  }
  elapsed += gap
  count++
  if (elapsed < 1000) return false
  const actual = 1000 * count / elapsed
  if (overlay) {
   const {width, height} = renderer.domElement
   const calls = renderer.info?.render?.calls
   overlay.textContent = Math.round(actual) + ' FPS · ' + width + '×' + height +
    ' · L' + level + (calls == null ? '' : ' · ' + calls + ' appels')
  }
  count = elapsed = 0
  if (!fps) return false
  if (actual < fps * .75) return lower()
  headroom = actual >= fps * .94 ? headroom + 1 : 0
  if (headroom < 6 || level >= maxLevel) return false
  headroom = 0
  level++
  return true
 }
 return {software:hardware.software, get mode() {return mode},
  get small() { return maxLevel <= 1 }, get maxLevel() {return maxLevel},
  get ceiling() { return ceiling }, get level() { return level },
  get ratio() { return ceiling * [1, .82, .67, .55][maxLevel - level] },
  frame, lower, toggle, setMode, mount,
  dispose() { toggle(false); controls?.remove(); controls = undefined }}
}

export function weatherLight({night = 0, storm = 0, fog = 0} = {}) {
 const n = unit(night), s = unit(storm), f = unit(fog)
 return {
  sun: (1 - .9*n) * (1 - .64*s) * (1 - .45*f),
  ambient: (1 - .65*n) * (1 - .24*s),
  water: (1 - .72*n) * (1 - .36*s),
  fog: 1 - (1 - f) * (1 - .48*s)
 }
}

export const waterGLSL = `
float labFresnel(vec3 n, vec3 view) {
 float q = 1.0 - clamp(dot(n,view),0.0,1.0);
 return 0.02 + 0.98 * q*q*q*q*q;
}
float labFoam(float height, float grain) {
 return smoothstep(0.5,0.8,height+(grain-0.5)*0.4);
}
`

// Linear RGB relief and perceptual roughness, periodic across both UV seams.
// Pack height (R) and roughness (G) in one sampler for MeshStandardMaterial.
const finishes = {
 steel:  [0x93a3b0, .8, .42, .004],
 wood:   [0xac7449, .0, .76, .012],
 stone:  [0xabafa9, .0, .88, .019],
 copper: [0xd68859, .85, .36, .005],
 paint:  [0xe3e6e2, .08, .53, .003]
}

export function surface(T, kind, {seed = 1, ...options} = {}) {
 const [color, metalness, roughness, bumpScale] = finishes[kind]
 const size = 128, bytes = new Uint8Array(size * size * 4)
 function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296 - .5
 }
 for (let y = 0; y < size; y++) {
  const brush = noise() * .28
  for (let x = 0; x < size; x++) {
   const i = 4 * (y*size + x)
   const u = x*Math.PI*2/size, v = y*Math.PI*2/size
   let grain = .25*noise()
   if (kind === 'wood') grain += .18*Math.sin(v*13 + 2*Math.sin(u+v)) + brush*.35
   else if (kind === 'stone') grain += .16*Math.cos(u*6 + v*3) * Math.sin(v*7) + .32*noise()
   else if (kind !== 'paint') grain += brush
   bytes[i] = 255*unit(.5 + grain)
   bytes[i+1] = 255*unit(.87 - .43*grain)
   bytes[i+3] = 255
  }
 }
 const texture = new T.DataTexture(bytes, size, size)
 texture.wrapS = texture.wrapT = T.RepeatWrapping
 texture.generateMipmaps = true
 texture.minFilter = T.LinearMipmapLinearFilter
 texture.magFilter = T.LinearFilter
 texture.needsUpdate = true
 const material = new T.MeshStandardMaterial({color, metalness, roughness, bumpScale,
  bumpMap:texture, roughnessMap:texture, ...options})
 material.addEventListener('dispose', () => texture.dispose())
 return material
}
