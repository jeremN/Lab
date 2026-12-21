import {patina,wearMaterial} from './light.js'

async function expand(bytes, format) {
 const source = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format))
 return new Response(source).arrayBuffer()
}

// Subset emitted by stream_glb.py: one ZLIB level, VK_FORMAT_R8G8B8A8,
// linear ORM or sRGB albedo. Does not require a transcoder or GPU extension.
async function texture(T, bytes) {
 const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
 const read = offset => v.getUint32(offset,true)
 const w = read(20), h = read(24), format = read(12)
 if (read(0)!==0x58544bab || ![37,43].includes(format) || read(40)!==1 ||
     read(44)!==3 || !w || !h || w*h>1024*1024 || read(96)!==w*h*4)
  throw new Error('Atlas KTX2 incompatible')
 const rgba = await expand(bytes.subarray(read(80),read(80)+read(88)), 'deflate')
 if (rgba.byteLength !== w*h*4) throw new Error('Atlas KTX2 incomplet')
 const map = new T.DataTexture(new Uint8Array(rgba),w,h)
 if (format===43) map.colorSpace = T.SRGBColorSpace
 map.generateMipmaps = true
 map.minFilter = T.LinearMipmapLinearFilter
 map.magFilter = T.LinearFilter
 map.needsUpdate = true
 return map
}

// Deliberately limited to single, rigid Lab parts with tight accessors and
// embedded textures. Ignore the arbitrary placement of the Blender showcase.
export async function decodePart(T, data, variant='copper') {
 const input = ArrayBuffer.isView(data) ? new Uint8Array(data.buffer,data.byteOffset,data.byteLength) : new Uint8Array(data)
 const buffer = input[0]===31 ? await expand(input,'gzip') :
  input.byteLength===input.buffer.byteLength ? input.buffer : input.slice().buffer
 const v = new DataView(buffer)
 const size = v.getUint32(12,true), start = size+28
 if (v.getUint32(0,true)!==0x46546c67 || v.getUint32(4,true)!==2 ||
     v.getUint32(8,true)!==buffer.byteLength || v.getUint32(start-4,true)!==0x004e4942)
  throw new Error('GLB incompatible')
 const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)))
 const shape = doc.meshes[0], primitive = shape.primitives[0]
 const pbr = doc.materials[primitive.material].pbrMetallicRoughness
 const geometry = new T.BufferGeometry()
 let bytes = 0
 function attribute(index) {
  const accessor = doc.accessors[index], view = doc.bufferViews[accessor.bufferView]
  const ArrayType = {5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[accessor.componentType]
  const width = {SCALAR:1,VEC2:2,VEC3:3}[accessor.type]
  if (!ArrayType || !width || view.byteStride || accessor.sparse) throw new Error('Attribut incompatible')
  const offset = start+(view.byteOffset||0)+(accessor.byteOffset||0)
  // Slice so CPU-side geometry never pins the rest of the decompressed GLB.
  const array = new ArrayType(buffer,offset,width*accessor.count).slice()
  bytes += array.byteLength
  return new T.BufferAttribute(array,width)
 }
 for (const [semantic,name] of [['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv']])
  geometry.setAttribute(name,attribute(primitive.attributes[semantic]))
 geometry.setIndex(attribute(primitive.indices))
 geometry.translate(0,shape.extras?.labOffsetY||0,0)
 const [map,orm] = await Promise.all([pbr.baseColorTexture,pbr.metallicRoughnessTexture].map(slot=>{
  const view = doc.bufferViews[doc.textures[slot.index].extras.labKTX2]
  return texture(T,new Uint8Array(buffer,start+view.byteOffset,view.byteLength))
 }))
 const material = patina(T,{variant,map,roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1,side:T.DoubleSide})
 // CPU copy plus GPU buffers and mip chain. Driver-internal overhead is unknown.
 bytes = 2*bytes + Math.ceil((map.image.data.length+orm.image.data.length)*7/3)
 return {geometry,material,bytes,dispose(){
  geometry.dispose();map.dispose();orm.dispose();material.dispose()
 }}
}

// Share decoded meshes by id. Active users pin entries; only idle entries are
// evicted. Near/far hysteresis avoids repeatedly switching around a boundary.
const variants = {
 'engine.turbine':'steel', 'sub.propeller':'copper', 'battery.barrels':'steel',
 'boiler.flywheel':'paint', thermal:'stone', research:'paint', works:'steel',
 fusion:'copper', arcology:'stone'
}
export function modelStream(T, {budgetMB=16,invalidate=()=>{},enabled=true,baseURL,quality}={}) {
 const cache = new Map(), owners = new Map(), failed = new Set(), blocked = new Set()
 const budget = () => Math.round(budgetMB*1048576*(quality?.budgetScale ?? 1))
 let limit = budget()
 const conditions = {age:0,wet:0,salt:0}
 function climate({age=0,wet=0,salt=0}) {
  if (age===conditions.age && wet===conditions.wet && salt===conditions.salt) return
  conditions.age = age
  conditions.wet = wet
  conditions.salt = salt
  for (const entry of cache.values())
   if (entry.part) wearMaterial(entry.part.material,conditions)
 }
 let used = 0, closed = !enabled || !globalThis.DecompressionStream ||
  (!baseURL && globalThis.location?.protocol==='file:')
 const base = baseURL || '../shared/assets/'
 function release(mesh) {
  const binding = owners.get(mesh)
  if (!binding) return
  const {entry,geometry,material} = binding
  if (entry.part && mesh.material===entry.part.material) mesh.material = material
  if (entry.part && mesh.geometry===entry.part.geometry) {
   mesh.geometry = geometry
   if (mesh.isInstancedMesh) mesh.boundingSphere = mesh.boundingBox = null
  }
  entry.users.delete(mesh)
  owners.delete(mesh)
  if (!entry.users.size && entry.part) blocked.clear()
  if (!entry.users.size && !entry.part) {
   entry.controller.abort()
   cache.delete(entry.id)
  }
 }
 function apply(mesh,entry) {
  const original = owners.get(mesh)
  if (mesh.geometry !== entry.part.geometry) {
   original.geometry = mesh.geometry
   mesh.geometry = entry.part.geometry
   if (mesh.isInstancedMesh) mesh.boundingSphere = mesh.boundingBox = null
  }
  if (mesh.material !== entry.part.material) {
   original.material = mesh.material
   mesh.material = entry.part.material
  }
 }
 function evict(entry) {
  used -= entry.part.bytes
  entry.part.dispose()
  cache.delete(entry.id)
 }
 // A profile change can reduce the budget below the size of the active set.
 // Prefer idle entries, then fall back to the original meshes furthest away.
 function syncBudget() {
  const next = budget()
  if (limit===next) return
  limit = next
  blocked.clear()
  if (used<=limit) return
  const nearest = entry => {
   let distance = Infinity
   for (const mesh of entry.users) distance = Math.min(distance,owners.get(mesh).distance)
   return distance
  }
  const candidates = [...cache.values()].filter(e=>e.part).sort((a,b)=>nearest(b)-nearest(a))
  const removed = []
  for (const entry of candidates) {
   if (used<=limit) break
   for (const mesh of entry.users) release(mesh)
   evict(entry)
   removed.push(entry.id)
  }
  for (const id of removed) blocked.add(id)
 }
 async function load(entry) {
  const {id,controller} = entry
  try {
   const url = new URL(id+'.glb.gz',new URL(base,globalThis.document?.baseURI))
   const response = await fetch(url,{signal:controller.signal})
   if (!response.ok) throw new Error('Pièce absente')
   const part = await decodePart(T,await response.arrayBuffer(),variants[id])
   if (controller.signal.aborted || closed) { part.dispose(); return }
   syncBudget()
   for (const other of cache.values()) {
    if (used+part.bytes <= limit) break
    if (!other.users.size && other.part) evict(other)
   }
   if (used+part.bytes > limit) {
    part.dispose()
    blocked.add(id)
    for (const mesh of entry.users) release(mesh)
    return
   }
   used += part.bytes
   wearMaterial(part.material,conditions)
   entry.part = part
   for (const mesh of entry.users) apply(mesh,entry)
  } catch {
   if (controller.signal.aborted) return
   failed.add(id)
   for (const mesh of entry.users) release(mesh)
   return
  }
  invalidate()
 }
 function update(id,mesh,distance,{near=8,far=16,visible=true}={}) {
  if (closed) return false
  syncBudget()
  const scale = quality?.distanceScale ?? 1
  let owner = owners.get(mesh)
  if (owner && owner.entry.id!==id) {release(mesh); owner=null}
  if (!visible || distance>(owner?far:near)*scale || failed.has(id) || blocked.has(id)) {release(mesh); return false}
  let entry = cache.get(id)
  const fresh = !entry
  if (fresh) {
   entry = {id,controller:new AbortController(),users:new Set()}
   cache.set(id,entry)
  } else if (!owner) {
   cache.delete(id);cache.set(id,entry)
  }
  if (!owner) {
   owners.set(mesh,{entry,geometry:mesh.geometry,material:mesh.material})
   entry.users.add(mesh)
  }
  owners.get(mesh).distance = distance
  if (fresh) load(entry)
  if (entry.part) apply(mesh,entry)
  return !!entry.part
 }
 const stream = {update,release,climate,get bytes(){return used},
  get limit() {return limit},
  get resident() {return cache.size-this.pending},
  get pending() {
   let n = 0
   for (const entry of cache.values()) if (!entry.part) n++
   return n
  },
  dispose(){
   closed = true
   untrack?.()
   for (const mesh of owners.keys()) release(mesh)
   for (const entry of cache.values()) if (entry.part) evict(entry)
  }
 }
 const untrack = !closed && quality?.trackStream?.(stream) || undefined
 return stream
}
