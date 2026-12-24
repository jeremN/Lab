import {aero} from './aerogares.js'
import {grands} from './grands.js'
import {publicWorks} from './public-works.js'
import {assemble} from './blueprints.js'
import {urban} from './urban.js'
import {infrastructure} from './infrastructure.js'
import {atelier} from './atelier.js'
import {glazing} from './materials.js'
import {catalog} from './horizons.js'
// Blender material slots. Windows use local model space so the
// pattern stays attached when rotating the globe or moving the camera.
export function metropolis(T,batch,variants){
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.36})
 material.onBeforeCompile=s=>{
  const vars='varying float role; varying vec3 localPos;\n'
  s.vertexShader='attribute float slot;\n'+vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   role=slot;localPos=position;
  `)
  s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 grid=vec2(dot(localPos.xz,vec2(42.,43.)),(localPos.y+.433)/.041);
   // Curtain-wall spandrels are level with the exported floor slabs.
   float roomDepth=smoothstep(.03,.46,abs(fract(grid.y)-.5));
   vec2 edge=abs(fract(grid)-.5);
   vec2 blur=min(vec2(.31),fwidth(grid)*.42);
   vec2 panel=1.-smoothstep(vec2(.42,.34)-blur,vec2(.48,.43)+blur,edge);
   float glassMask=(1.-step(.1,abs(role-2.)))*panel.x*panel.y;
   float apartment=fract(sin(dot(floor(grid),vec2(4.31,7.92)))*5678.);
   if(abs(role-8.)<.1){
    vec2 cell=abs(fract(localPos.xz*58.)-.5);
    diffuseColor.rgb+=vec3(.11,.18,.21)*smoothstep(.41,.5,max(cell.x,cell.y));
   }
   if(abs(role-2.)<.1)diffuseColor.rgb*=.22+glassMask*(.45+apartment*.55)*(1.-.33*roomDepth);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float floorTone=fract(sin(floor(grid.y)*17.11+floor(grid.x/4.))*157.21);
   vec3 tint=mix(vec3(.91,.42,.12),vec3(.26,.65,.95),smoothstep(.46,.79,floorTone));
   totalEmissiveRadiance+=glassMask*step(.91-.29*afterDark,apartment)*tint*(.27+.54*floorTone);
   if(abs(role-3.)<.1)totalEmissiveRadiance+=vec3(.036,.21,.33);
  `)
  glazing(s,'glassMask')
  // Object-space panel joints and stains stay anchored to moving equipment.
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 sheet=vec2(dot(localPos.xz,vec2(12.,17.)),localPos.y*13.);
   vec2 footprint=fwidth(sheet);
   vec2 seam=smoothstep(vec2(.43)-min(footprint*.25,vec2(.3)),vec2(.5),abs(fract(sheet)-.5));
   float opaque=1.-step(.1,min(min(abs(role-2.),abs(role-3.)),min(abs(role-4.),abs(role-10.))));
   float metal=1.-step(.1,min(abs(role-6.),min(abs(role-7.),abs(role))));
   float groove=max(seam.x,seam.y)*opaque*(1.-smoothstep(.42,.95,max(footprint.x,footprint.y)));
   float wear=fract(sin(dot(floor(sheet),vec2(3.71,7.23)))*1578.);
   float stone=1.-step(.1,abs(role-9.));
   vec2 masonry=vec2(dot(localPos.xz,vec2(58.,62.)),localPos.y*137.);
   masonry.x+=.5*mod(floor(masonry.y),2.);
   vec2 joint=smoothstep(vec2(.395,.375),vec2(.5),abs(fract(masonry)-.5));
   float mortar=stone*max(joint.x,joint.y)*(1.-smoothstep(.2,.8,length(fwidth(masonry))));
   groove+=mortar*.47;
   float damp=1.-smoothstep(.005,.072,localPos.y+.5);
   diffuseColor.rgb*=1.-.16*damp-.08*stone*wear;
   diffuseColor.rgb*=1.-.26*groove-.13*opaque*wear;
   float warning=(1.-step(.1,abs(role-5.)))*step(.5,fract(sheet.x*.73+sheet.y))*(1.-smoothstep(.2,.62,footprint.x));
   diffuseColor.rgb*=1.-.75*warning;
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(.64,.27,metal)+.14*groove+.09*wear;
   if(abs(role-2.)<.1)roughnessFactor=.14+.095*roomDepth+.058*wear;
  `).replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   metalnessFactor=.05+.37*metal;
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 tangentX=cross(dFdy(vViewPosition),normal),tangentY=cross(normal,dFdx(vViewPosition));
   float area=abs(dot(dFdx(vViewPosition),tangentX));
   normal=normalize(normal+.000008*(dFdx(groove)*tangentX+dFdy(groove)*tangentY)/max(area,1e-11));
  `)
 }
 const palette=[0x213847,0xe3e6dc,0x32728b,0x83eaff,0x659746,0xf08b32,0x82969c,0xb9673c,0x214c71,0xd7c7aa,0x497638].map(h=>new T.Color(h))
 const models={}
 function geometry([verts,tris]){
  const shape=new T.BufferGeometry(),pos=[],rgb=[],slots=[]
  for(let i=0;i<tris.length;i+=4){
   const slot=tris[i+3]
   for(let j=0;j<3;j++){
    const p=tris[i+j]*3
    pos.push(verts[p]/1000,verts[p+1]/1000-.5,verts[p+2]/1000)
    rgb.push(...palette[slot].toArray());slots.push(slot)
   }
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.setAttribute('slot',new T.Float32BufferAttribute(slots,1))
  shape.computeVertexNormals()
  return shape
 }
 for(const [name,mesh] of Object.entries({...aero,...grands,...catalog,...atelier,...infrastructure,...urban,...publicWorks})){
  models[name]=batch(geometry(mesh),name.startsWith('garden')?24:12,material)
 }
 models.avenue=(family,i)=>{
  const build=detail=>geometry(assemble(family,i,detail))
  return variants?variants(family+'-'+i,build,material):batch(build(2),1,material)
 }
 return models
}
export function region(c){
 if(Math.abs(Math.floor(c.k/96)-23.5)>13)return 0
 if(c.desert||c.water<24)return 1
 if(c.port)return 2
 return 3+(c.nation??c.k)%3
}
