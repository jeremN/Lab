// The packed WebPs contain data, not sRGB colour. Stay neutral until the
// requested ship has loaded, including when switching ships mid-download.
export function plating(T,uniform,canvas,request){
 const flat=new T.DataTexture(new Uint8Array([128,0,0,255]),1,1)
 flat.needsUpdate=true
 uniform.value=flat
 let selected
 const maps=new Map()
 return (kind,size)=>{
  const name=kind==='hive'?'chrysalide':kind==='dread'?'zenith':kind==='cruiser'?'rempart':null
  const key=name&&name+'-'+size
  if(key===selected)return
  selected=key
  function apply(tex){
   if(selected!==key)return
   uniform.value=tex||flat
   canvas.dataset.atlas=tex?key:''
   request()
  }
  apply(maps.get(key))
  if(!key||maps.has(key))return
  maps.set(key,null)
  new T.TextureLoader().load(new URL('./'+key+'.webp',import.meta.url).href,tex=>{
   tex.flipY=false;tex.anisotropy=4
   maps.set(key,tex);apply(tex)
   // Retain at most the two recently used full-size atlases.
   if(maps.size>2)for(const [id,old] of maps)if(old&&id!==selected){
    old.dispose();maps.delete(id);break
   }
  },undefined,()=>maps.delete(key))
 }
}
