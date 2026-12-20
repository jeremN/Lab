// JSON snapshots only. Keep the existing save until compression and commit succeed.
export async function pack(json) {
 const source = new Blob([json], {type:'application/json'})
 if (!globalThis.CompressionStream || !globalThis.DecompressionStream || source.size < 256)
  return source
 const stream = source.stream().pipeThrough(new CompressionStream('gzip'))
 const gzip = await new Response(stream).blob()
 return gzip.size < source.size ? gzip.slice(0, gzip.size, 'application/gzip') : source
}

export async function unpack(blob) {
 if (blob === undefined) return undefined
 const text = blob.type === 'application/gzip' ?
  await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text() :
  await blob.text()
 return JSON.parse(text)
}

function openDB() {
 return new Promise((resolve, reject) => {
  const request = indexedDB.open('lab-snapshots', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('states')
  request.onerror = () => reject(request.error)
  request.onsuccess = () => resolve(request.result)
 })
}

async function transaction(mode, action) {
 const db = await openDB()
 try {
  return await new Promise((resolve, reject) => {
   const tx = db.transaction('states', mode)
   tx.onabort = () => reject(tx.error || new Error('Écriture annulée'))
   const request = action(tx.objectStore('states'))
   tx.oncomplete = () => resolve(request.result)
  })
 } finally { db.close() }
}

// Serialise even across two handles to one game. Slow compression of an earlier
// save must not overwrite a newer save or restore an explicitly removed slot.
const queues = new Map()
export function saveStore(game) {
 function enqueue(action) {
  const next = (queues.get(game) || Promise.resolve()).then(action)
  const tail = next.catch(() => {})
  queues.set(game, tail)
  tail.then(() => { if (queues.get(game) === tail) queues.delete(game) })
  return next
 }
 return {
  async put(slot, state) {
   const json = JSON.stringify(state)
   if (json === undefined) throw new TypeError('Sauvegarde non sérialisable')
   return enqueue(async () => {
    const blob = await pack(json)
    await transaction('readwrite', store => store.put(blob, [game,slot]))
    return blob.size
   })
  },
  get(slot) {
   return enqueue(() => transaction('readonly', store => store.get([game,slot])).then(unpack))
  },
  remove(slot) {
   return enqueue(() => transaction('readwrite', store => store.delete([game,slot])))
  }
 }
}
