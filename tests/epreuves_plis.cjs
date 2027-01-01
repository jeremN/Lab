// Test every baked pose without opening a WebGL context.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const dir=path.join(__dirname,'../labs/epreuves')
const read=file=>fs.readFileSync(path.join(dir,file))
const ctx={THREE:require('../labs/clairiere/three.min.js')}
vm.runInNewContext(read('tissus.js')+'\n'+read('plis.js')+'\n'+read('vivant.js'),ctx)
for(const name of ['mica','rune']){
 const p={rune:name==='rune',cuts:{}}
 const raw=require('node:zlib').gunzipSync(read(name+'.patron'))
 let at=0
 for(const key of ['','course','revers','appui','elan']){
  const count=raw.readUInt16LE(at);at+=2
  p.cuts[key]=new Int16Array(raw.buffer,raw.byteOffset+at,count*4)
  at+=count*8
 }
 assert.equal(at,raw.length)
 for(const suffix of ['','-appui','-course','-revers','-elan','-garde','-appel','-envol','-horizon']){
  const buf=read(name+suffix+'.bin'),n=buf.readUInt32LE(0)
  const pos=Float32Array.from({length:3*n},(_,i)=>buf.readInt16LE(24+Math.floor(i/3)*(suffix?9:12)+2*(i%3))/5000)
  const key=suffix.slice(1)
  if(p.cuts[key])for(let i=0;i<p.cuts[key].length;i+=4)assert((p.cuts[key][i]&65535)<n)
  ctx.applyCut(p,key,pos)
  const base=ctx.folds(p,pos).slice()
  const idx=[]
  ctx.couture(p,pos,suffix?null:idx)
  assert(pos.every(Number.isFinite))
  assert.equal(p.field.length,2*n)
  assert(p.field.every(Number.isFinite))
  assert(p.field.some(x=>x>.5))
  assert(idx.every(i=>i>=0&&i<n))
  const distance=pos.reduce((d,x,i)=>Math.max(d,Math.abs(x-base[i])),0)
  assert(distance>.002&&distance<.10, name+suffix+' '+distance)
 }
 console.log(name,'· 9 poses OK')
}
