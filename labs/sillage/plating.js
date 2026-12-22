import {fittings} from './flottille.js'
const names={bastide:'bastide',mante:'mante',cathedrale:'cathedrale',dard:'dard',orque:'orque',kite:'milan',hangarship:'alveole',halo:'halo',dread:'zenith',cruiser:'rempart',hive:'chrysalide'}
export function atlasSize(kind,quality,mobile){
 if(quality==='film'&&!mobile&&kind!=='hive')return 4096
 return quality==='high'||quality==='film'||(quality==='auto'&&!mobile)?2048:1024
}
// Keep only the active pair resident. Late downloads never overwrite another ship.
export function plating(T,uniform,relief,canvas,request){
 const flat=new T.DataTexture(new Uint8Array([128,0,0,255]),1,1)
 const neutral=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1)
 flat.needsUpdate=neutral.needsUpdate=true
 uniform.value=flat;relief.value=neutral
 let selected,generation=0
 const loader=new T.TextureLoader()
 return (kind,size)=>{
  const name=fittings[kind]?.name||names[kind],key=name&&name+'-'+size
  if(key===selected)return
  selected=key
  const token=++generation
  if(uniform.value!==flat)uniform.value.dispose()
  if(relief.value!==neutral)relief.value.dispose()
  uniform.value=flat;relief.value=neutral
  canvas.dataset.atlas=canvas.dataset.relief=''
  if(!key)return
  function load(stem,target,attribute){
   loader.load(new URL('./'+stem+'-'+size+'.webp',import.meta.url).href,tex=>{
    if(token!==generation){tex.dispose();return}
    tex.flipY=false;tex.anisotropy=4
    target.value=tex;canvas.dataset[attribute]=key
    request()
   })
  }
  load(name,uniform,'atlas')
  if(kind!=='hive')load(name+'-relief',relief,'relief')
 }
}
