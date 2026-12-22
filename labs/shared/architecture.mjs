// Adapt Blender Z-up miniatures to Three Y-up instancing. Keep the two
// light states in separate batches so no material is allocated per building.
export async function architecture(T,file){
 const models=await loadKit(T,file)
 if(!models)throw Error('Maquettes indisponibles')
 for(const [key,g] of Object.entries(models)){
  g.rotateX(-Math.PI/2)
  g.setAttribute('color',g.attributes.pigment)
  const dark=models[key+'Dark']=g.clone()
  for(const geo of [g,dark]){
   const {color,finish}=geo.attributes
   for(let i=0;i<finish.count;i++){
    if(finish.getX(i)===2){
     if(geo===g)color.setXYZ(i,3.8,1.22,.19)
     else color.setXYZ(i,.045,.086,.17)
    }
   }
   geo.deleteAttribute('pigment')
   geo.deleteAttribute('finish')
   geo.userData.architecture=true
  }
 }
 return models
}
