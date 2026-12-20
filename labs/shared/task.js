// Module workers with structured cloning. Fallback only for unavailable workers
// or load failures. Exceptions in the calculation propagate to the caller.
export function serveTask(compute) {
 self.onmessage = async ({data:{id, payload}}) => {
  try {
   self.postMessage({id, result:await compute(payload)})
  } catch (error) {
   self.postMessage({id, error:String(error)})
  }
 }
}

export function taskWorker(url, compute) {
 const pending = new Map()
 let sequence = 0, closed = false, worker
 function fallback() {
  worker?.terminate()
  worker = null
  for (const {resolve, reject, payload} of pending.values())
   Promise.resolve().then(() => compute(payload)).then(resolve, reject)
  pending.clear()
 }
 try {
  worker = new Worker(url, {type:'module'})
  worker.onerror = event => { event.preventDefault(); fallback() }
  worker.onmessageerror = fallback
  worker.onmessage = ({data:{id, result, error}}) => {
   const task = pending.get(id)
   if (!task) return
   pending.delete(id)
   if (error !== undefined) task.reject(new Error(error))
   else task.resolve(result)
  }
 } catch { worker = null }
 return {
  get threaded() { return !!worker },
  async run(input) {
   if (closed) throw new DOMException('Worker arrêté', 'AbortError')
   // The fallback must receive the same snapshot as the worker even if the
   // live simulation advances before the worker script has finished loading.
   const payload = structuredClone(input)
   if (!worker) return compute(payload)
   return new Promise((resolve,reject) => {
    const id = ++sequence
    worker.postMessage({id,payload})
    pending.set(id, {resolve,reject,payload})
   })
  },
  dispose() {
   closed = true
   worker?.terminate()
   worker = null
   for (const task of pending.values()) task.reject(new DOMException('Worker arrêté', 'AbortError'))
   pending.clear()
  }
 }
}
