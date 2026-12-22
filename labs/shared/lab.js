// Pass the game's Three namespace to surface() so both games reuse their own runtime.
const unit = value => Math.max(0, Math.min(1, value))

const presets = {
 auto: ['Auto'],
 eco: ['Éco', 0, .8],
 mobile: ['Mobile', 1, 1.25],
 balanced: ['Équilibré', 2, 1.5],
 high: ['Élevé', 2, 1.75],
 ultra: ['Ultra', 3, 3.5],
 max: ['Max', 3, 4]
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
 let previous, elapsed = 0, count = 0, headroom = 0, trim = 0
 const streams = new Set(), samples = new Float32Array(512)
 let measured = {fps:0, mean:0, p95:0}
 function trackStream(stream) {
  streams.add(stream)
  return () => streams.delete(stream)
 }
 function detailFactor() {
  if(mode==='max'&&level===3)return 1.48
  return mode === 'balanced' && level === 2 ? .9 : [.58, .78, 1, 1.24][level]
 }
 function stats() {
  const {width,height} = renderer.domElement
  const render = renderer.info?.render
  const result = {...measured, width, height, mode, level, ratio:ratio(), target,
   calls:render?.calls, triangles:render?.triangles, bytes:0, limit:0, pending:0, resident:0}
  for (const stream of streams) {
   result.bytes += stream.bytes
   result.limit += stream.limit
   result.pending += stream.pending
   result.resident += stream.resident
  }
  return result
 }
 function ratio() {
  // Keep the render target bounded on tablets and high-density monitors.
  const pixels=(globalThis.innerWidth||1)*(globalThis.innerHeight||1)
  const size=Math.max(1,globalThis.innerWidth||1,globalThis.innerHeight||1)
  const budget=mode==='max'?8388608:mode==='ultra'?5200000:Infinity
  const base=Math.min(ceiling,Math.sqrt(budget/pixels),8192/size)
  return base * [1, .82, .67, .55][maxLevel-level] * (1-trim*.06)
 }
 function setMode(name, persist = true) {
  mode = Object.hasOwn(presets, name) ? name : 'auto'
  maxLevel = presets[mode][1] ?? hardware.maxLevel
  const floor = mode==='max' ? 1.5 : mode==='ultra' ? 1.25 : 0
  ceiling = mode === 'auto' ? hardware.ceiling : Math.min(
   presets[mode][2], Math.max(floor,globalThis.devicePixelRatio || 1))
  level = maxLevel
  trim = 0
  reset()
  if (controls) controls.querySelector('select').value = mode
  if (persist) {
   pending = true
   try { globalThis.localStorage?.setItem(profileKey, mode) } catch {}
  }
 }
 setMode(options.mode ?? preference(), false)
 let target = options.targetFPS ?? 24, overlay
 function report(sampled) {
  if (!overlay) return
  const s = stats()
  const mb = n => (n/1048576).toFixed(1)
  const cadence = sampled ? Math.round(s.fps) + ' FPS' : (s.target ? 'Mesure…' : 'Sur demande')
  const latency = presets[mode][0] + (sampled ? ' · P95 ' + Math.round(s.p95) + ' ms' : '')
  overlay.textContent = cadence + ' · ' + s.width + '×' + s.height +
    ' · L' + level + (s.calls == null ? '' : ' · ' + s.calls + ' appels') +
    '\n' + latency + (s.triangles == null ? '' : ' · ' + Math.round(s.triangles/1000) + 'k triangles') +
    (s.limit ? '\nGLB ' + mb(s.bytes) + '/' + mb(s.limit) + ' Mio · ' + s.resident + ' prêts · ' + s.pending + ' en cours' : '')
 }
 function toggle(enabled = !overlay) {
  if (!enabled) {
   overlay?.remove()
   overlay = undefined
  } else if (!overlay) {
   const node = renderer.domElement
   overlay = document.createElement('span')
   overlay.setAttribute('aria-hidden', 'true')
   overlay.className='lab-performance'
   overlay.style.cssText = 'position:fixed;top:max(5px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;background:#071821df;color:#dbfafa;border-radius:6px;padding:4px 8px;width:max-content;max-width:95vw;box-sizing:border-box;text-align:center;white-space:pre-line;font:11px/1.35 monospace'
   const host = node.closest('dialog') || node.parentElement || document.body
   host.append(overlay)
   report(measured.fps > 0)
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
  trim = 0
  return true
 }
 function frame(now, fps = options.targetFPS ?? 24) {
  if (pending) {
   pending = false
   previous = now
   target = fps
   report(false)
   return true
  }
  const gap = now - previous
  previous = now
  if (fps !== target || !(gap > 0) || gap > 500 || globalThis.document?.hidden) {
   target = fps
   reset()
   report(false)
   return false
  }
  elapsed += gap
  samples[count++ % samples.length] = gap
  if (elapsed < 1000) return false
  const actual = 1000 * count / elapsed
  const times = samples.slice(0, Math.min(count,samples.length)).sort()
  measured = {fps:actual,mean:elapsed/count,p95:times[Math.ceil(times.length*.95)-1]}
  report(true)
  count = elapsed = 0
  if (!fps) return false
  // A modest slowdown only reduces resolution. A severe one also drops LOD.
  if (actual < fps * .75 && level) return lower()
  if (actual < fps * .9) {
   headroom = 0
   if (trim === 3) return lower()
   if (ratio()*.94 < .55) return false
   trim++
   return true
  }
  headroom = actual >= fps * .94 ? headroom + 1 : 0
  if (headroom < 6) return false
  headroom = 0
  if (trim) trim--
  else if (level < maxLevel) level++
  else return false
  return true
 }
 return {software:hardware.software, get mode() {return mode},
  get small() { return maxLevel <= 1 }, get maxLevel() {return maxLevel},
  get ceiling() { return ceiling }, get level() { return level },
  get ratio() { return ratio() },
  get distanceScale() { return detailFactor() },
  get budgetScale() { return mode==='max'&&level===3 ? 1.5 : mode==='balanced' && level===2 ? .75 : [.35, .55, 1, 1.25][level] },
  stats, trackStream,
  frame, lower, toggle, setMode, mount,
  dispose() { toggle(false); streams.clear(); controls?.remove(); controls = undefined }}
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
