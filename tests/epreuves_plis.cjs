// Test every baked pose without opening a WebGL context.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const dir=path.join(__dirname,'../labs/epreuves')
const read=file=>fs.readFileSync(path.join(dir,file))
const ctx={THREE:require('../labs/clairiere/three.min.js')}
vm.runInNewContext(read('tissus.js')+'\n'+read('plis.js'),ctx)
for(const name of ['mica','rune']){
 const p={rune:name==='rune'}
 for(const suffix of ['','-appui','-course','-revers','-elan','-garde','-appel']){
  const buf=read(name+suffix+'.bin'),n=buf.readUInt32LE(0)
  const pos=Float32Array.from({length:3*n},(_,i)=>buf.readInt16LE(24+Math.floor(i/3)*(suffix?9:12)+2*(i%3))/5000)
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
 console.log(name,'· 7 poses OK')
}
