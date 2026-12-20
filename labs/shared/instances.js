// One InstancedMesh keeps its matrices, colour buffer and draw count across LOD
// changes. Supply geometries in increasing order of detail with matching pivots.
export function instanceLOD(T, geometries, material, capacity) {
 if (!geometries.length) throw new RangeError('Géométrie manquante')
 const mesh = new T.InstancedMesh(geometries[0], material, capacity)
 function setLevel(level) {
  const geometry = geometries[Math.max(0, Math.min(geometries.length - 1, Math.floor(level)))]
  if (mesh.geometry === geometry) return false
  mesh.geometry = geometry
  mesh.boundingBox = mesh.boundingSphere = null
  return true
 }
 function dispose() {
  mesh.dispose()
  for (const geometry of new Set(geometries)) geometry.dispose()
 }
 return {mesh, setLevel, dispose}
}
