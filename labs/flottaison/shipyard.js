import {assets,palette,paintStart} from './assets.js'

// Paint uses a material shared by all clones with the same livery. Neither
// the base vertices nor the windows of other instances are recoloured.
const districts=new WeakMap()
const families=new WeakMap(), fittings=new WeakMap(), sections=new WeakMap(), styles=new WeakMap(), schemes=new WeakMap()
function workshop(T){
 const variants=new Map()
 function materialFor(hex,style=0){
  const key=style*0x1000001+(hex??-1)
  if(variants.has(key))return variants.get(key)
  // Six in-game paints, original colours, plus room for custom schemes.
  if(variants.size===32){
   const oldest=variants.keys().next().value
   variants.get(oldest).dispose()
   variants.delete(oldest)
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.08})
  const coat=hex===null?new T.Color(-1,-1,-1):new T.Color(hex)
  material.onBeforeCompile=shader=>{
   shader.uniforms.coat={value:coat}
   shader.uniforms.design={value:style}
   shader.vertexShader='attribute float role; uniform vec3 coat; varying float lit; varying float steel; varying vec3 panelPosition; varying vec3 panelNormal; varying float enamel;\n'+shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    panelPosition=position;
    panelNormal=abs(normal);
    enamel=step(${paintStart}.0,role);
    lit=step(11.5,role)*(1.-step(14.5,role));
    steel=1.-step(1.5,role)+1.-step(.25,abs(role-16.));
    if(role>=${paintStart}.0 && coat.r>=0.)vColor.rgb=coat;
   `)
   shader.fragmentShader=`
    uniform float design;
    varying float lit,steel,enamel;
    varying vec3 panelPosition,panelNormal;
    float grit(vec2 p){
     vec3 k=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
     k+=dot(k,k.yzx+33.33);
     return fract((k.x+k.y)*k.z);
    }
    `+shader.fragmentShader
    .replace('#include <color_fragment>',`
     #include <color_fragment>
     // Local plate coordinates stay locked to the moving rig. Filter out
     // small corrosion marks at distance to keep the horizon stable.
     vec2 uv=panelNormal.y>.65?panelPosition.xz:
             (panelNormal.x>.65?panelPosition.zy:panelPosition.xy);
     vec2 panel=uv*vec2(2.4,3.8);
     vec2 cell=floor(panel);
     float mask=max(steel,enamel);
     float nearDetail=1.-smoothstep(.04,.21,length(fwidth(panel)));
     float seam=1.-smoothstep(.01,.038,abs(fract(panel.y)-.5));
     float spot=grit(floor(uv*vec2(44.,24.)));
     float decay=grit(cell)*.08+.31*seam;
     float rust=smoothstep(.72,.96,decay+.58*spot+.33*grit(floor(uv*8.)));
     diffuseColor.rgb*=1.-mask*(.112*grit(cell)+nearDetail*decay);
     if(design>1.5){
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.041,.125,.178),steel*.72);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.85,.86),enamel*.72);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.87,.96),lit*.75);
     }else{
      float streak=grit(floor(uv*vec2(69.,4.)));
      float runoff=smoothstep(.71,.96,streak)*nearDetail;
      float weathering=(.73*rust+.13*runoff)*nearDetail+design*(.19+.23*grit(cell));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.076,.027),clamp(weathering,0.,.94)*mask);
     }
    `)
    .replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor-=steel*.26;
    `)
    .replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     metalnessFactor+=steel*.29;
    `)
    .replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     totalEmissiveRadiance+=lit*diffuseColor.rgb;
    `)
  }
  variants.set(key,material)
  schemes.set(material,{hex,style})
  families.set(material,materialFor)
  return material
 }
 return materialFor(null)
}

export function paintBuilding(object,hex){
 const color=Number.isInteger(hex)&&hex>=0&&hex<=0xffffff?hex:null
 object.traverse(part=>{
  const get=part.isMesh&&families.get(part.material)
  if(get)part.material=get(color,schemes.get(part.material).style)
 })
 return object
}

export function geometryFromCatalog(T,points,faces,colors){
 const position=new Float32Array(faces.length/4*9),color=new Float32Array(position.length)
 const role=new Uint8Array(position.length/3)
 let cursor=0
 for(let i=0;i<faces.length;i+=4){
  const slot=faces[i+3]
  for(let j=0;j<3;j++){
   const v=faces[i+j]*3
   for(let k=0;k<3;k++)position[cursor+k]=points[v+k]/1000
   colors[slot].toArray(color,cursor)
   role[cursor/3]=slot
   cursor+=3
  }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.BufferAttribute(position,3))
 shape.setAttribute('color',new T.BufferAttribute(color,3))
 shape.setAttribute('role',new T.BufferAttribute(role,1))
 shape.computeVertexNormals()
 return shape
}

// One vertex-coloured mesh per rigid assembly. Lamp glass stays luminous at night
// without spawning a point light for each porthole.
export function buildings(T){
 const colors=palette.map(code=>new T.Color(code))
 const material=workshop(T)
 const result={},kits=[],district={}
 for(const [id,parts] of Object.entries(assets)){
  const group=result[id]=new T.Group()
  group.name=id
  const elements={}
  for(const [key,[parent,pivot,points,faces]] of Object.entries(parts)){
   const shape=geometryFromCatalog(T,points,faces,colors)
   const mesh=elements[key]=new T.Mesh(shape,material)
   mesh.position.fromArray(pivot).multiplyScalar(.001)
   mesh.name=key
   mesh.castShadow=mesh.receiveShadow=true
   if(key==='root')group.add(mesh)
   else elements[parent].add(mesh)
  }
 }
 // The add-on templates stay outside the public model list.
 for(const id of Object.keys(result)){
  if(id.startsWith(':')){
   district[id.slice(1)]=result[id].children[0]
   delete result[id]
   continue
  }
  if(id.startsWith('~')){
   kits[Number(id[1])]=result[id].children[0]
   delete result[id]
   continue
  }
  if(id.startsWith('@')){
   for(const name of id.slice(1).split('_')){
    sections.set(result[name].children[0].geometry,result[id].children[0])
    styles.set(result[name].children[0].geometry,kits)
    districts.set(result[name].children[0].geometry,district)
   }
   delete result[id]
   continue
  }
  if(!id.startsWith('$'))continue
  const extension=result[id].children[0]
  extension.name=id
  for(const name of id.slice(2).split('_')){
   const shape=result[name].children[0].geometry
   if(!fittings.has(shape))fittings.set(shape,[])
   fittings.get(shape)[Number(id[1])-1]=extension
  }
  delete result[id]
 }
 return result
}

// Level changes are reversible. Keep existing transforms and share immutable
// buffers with the other buildings, including when paint was applied first.
export function upgradeBuilding(T,building,level=0){
 const root=building.children[0], options=fittings.get(root?.geometry)
 if(!options)return building
 for(let i=0;i<options.length;i++){
  const template=options[i],mounted=root.getObjectByName(template.name)
  if(level>=i+1){
   if(mounted)continue
   const part=new T.Mesh(template.geometry,root.material)
   part.castShadow=part.receiveShadow=true
   part.name=template.name
   root.add(part)
  }else if(mounted)root.remove(mounted)
 }
 return building
}

// Changes both the plating and the silhouette. Side kits are fitted to the
// existing deck and never replace the mechanics or pending stream handles.
export function setStyle(T,building,id=0){
 const shell=building.children[0], kits=styles.get(shell?.geometry)
 if(!kits)return building
 const style=id===1||id===2?id:0
 const old=shell.getObjectByName('style')
 if(old?.geometry!==kits[style]?.geometry){
  if(old)shell.remove(old)
  if(style){
   const kit=new T.Mesh(kits[style].geometry,shell.material)
   kit.name='style'
   kit.castShadow=kit.receiveShadow=true
   shell.add(kit)
  }
 }
 building.traverse(part=>{
  const get=part.isMesh&&families.get(part.material)
  if(get)part.material=get(schemes.get(part.material).hex,style)
 })
 return building
}

// Hide the intact outer assembly in section view, retaining its transforms,
// stream handles and upgrades. Interiors share immutable geometry by trade.
export function cutBuilding(T,building,enabled=true){
 const shell=building.children[0]
 const layout=sections.get(shell?.geometry)
 if(!layout)return building
 let inside=building.getObjectByName('section')
 if(!inside&&enabled){
  inside=layout.clone()
  inside.name='section'
  building.add(inside)
 }
 if(inside){
  inside.visible=!!enabled
  inside.traverse(part=>{if(part.isMesh)part.material=shell.material})
 }
 shell.visible=!enabled
 const exterior=building.getObjectByName('exterior')
 if(exterior)exterior.visible=shell.visible
 return building
}

// The mooring edge is always local +Z, so all moving fittings follow deck
// orientation. Only the original block is scaled to leave service alleys.
export function evolve(T,building,{stage=0,work=false,defense=0,closed=false,market=false}={}){
 const shell=building.children[0],templates=districts.get(shell?.geometry)
 if(!templates)return building
 stage=Number.isInteger(stage)?Math.max(0,Math.min(4,stage)):0
 defense=Number.isInteger(defense)&&defense>=1&&defense<=6?defense:0
 let exterior=building.getObjectByName('exterior')
 if(!exterior){
  exterior=new T.Group()
  exterior.name='exterior'
  building.add(exterior)
 }
 exterior.visible=shell.visible
 const signature=[stage,!!work,defense,!!market].join('/')
 if(signature!==exterior.userData.layout){
  exterior.clear()
  exterior.userData.layout=signature
  const block=building.name
  const small=block==='beacon'?1:[.703,.773,.878,.884,.796][stage]
  shell.scale.set(small,block==='beacon'?1:[.69,.815,.929,1,1][stage],small)
  shell.position.y=stage===0&&block!=='beacon'?.185:0
  function mount(name){
   const part=templates[name].clone()
   part.name=name
   part.traverse(mesh=>{if(mesh.isMesh)mesh.material=shell.material})
   exterior.add(part)
   return part
  }
  const production=['power','fuel','yard','engine','boiler','water','battery','foundry'].includes(block)
  const port=['dock','harbour','store','crane','salvage','breakwater'].includes(block)
  const district=mount(stage===4&&production?'industry':stage===4&&port?'port':'stage'+stage)
  if(stage===3&&(production||port))district.scale.y=.802
  else if(stage===4&&(block==='farm'||block==='kitchen'))district.scale.y=.848
  if(work)mount('work')
  if(market){
   const shop=mount('market')
   if(work){shop.position.x=-.282;shop.scale.x=.574}
  }
  if(defense)mount('defense'+defense)
 }
 exterior.userData.closed=!!closed
 animateDistrict(exterior,0)
 return building
}

function animateDistrict(group,t){
 const closed=group.userData.closed
 for(const fitting of group.children){
  const piece=fitting.children[0]
  if(!piece)continue
  switch(piece.name){
   case 'haulLine':{
    const length=.846+.613*Math.sin(t*.86)
    piece.scale.y=length
    fitting.children[1].position.y=2.324-length
    break
   }
   case 'levee':piece.rotation.x=closed?0:.78+.074*Math.sin(t*1.35);break
   case 'trolley':piece.position.x=.486*Math.sin(t*.789);break
   case 'lamp':piece.rotation.y=1.151*Math.sin(t*.87);break
   case 'gate':piece.scale.y=closed?1:.119;break
   case 'floatGauge':piece.position.y=(closed?.787:.446)+.074*Math.sin(t*1.38);break
   case 'impeller':piece.rotation.z=t*(closed?1.12:4.83);break
   case 'buoy':
    piece.rotation.z=.123*Math.sin(t*1.513)
    piece.rotation.x=.066*Math.cos(t*1.92)
    piece.position.y=.274+.062*Math.sin(t*2.091)
    break
  }
 }
}

// The clone owns all transforms; the shared mesh buffers are immutable.
// Only child pivots change, leaving the pontoon's pitch and roll untouched.
export function animateBuilding(object,time){
 const shell=object.children[0]
 const root=shell?.visible?shell:object.getObjectByName('section')
 for(const part of object.children)if(part.name==='exterior'&&part.visible)animateDistrict(part,time)
 if(!root?.children.length)return
 for(const part of root.children)switch(part.name){
  case 'boom':{
   part.rotation.y=Math.sin(time*.51)*.63-.23
   const drop=.67+.41*Math.cos(time*1.02)
   part.children[0].scale.y=drop
   part.children[1].position.y=-drop
   part.children[1].rotation.y=.19*Math.sin(time*.94)
   part.children[2].rotation.z=drop*6.38
   break
  }
  case 'finPort':part.rotation.z=.35*Math.sin(time*4);break
  case 'finStarboard':part.rotation.z=-.35*Math.sin(time*4);break
  case 'shutter':part.scale.y=.1+.88*Math.max(0,Math.sin(time*.49))**4;break
  case 'tether':part.scale.y=.67+.319*Math.cos(time*.91);break
  case 'bell':part.position.y=2.011-(.67+.319*Math.cos(time*.91));break
  case 'press':part.position.y=1.063-.122*Math.max(0,Math.cos(time*2.7))**8;break
  case 'ingot':{
   const phase=(time*2.7+Math.PI)%(Math.PI*2)/(Math.PI*2)
   part.position.x=phase<.5?-1.039+2.386*phase:.154+1.764*(phase-.5)
   part.scale.setScalar(Math.min(1,phase*9,(1-phase)*9))
   break
  }
  case 'dynamo':part.rotation.z=time*2.71;break
  case 'sweep':part.rotation.y=.96*Math.sin(time*.67);break
  case 'flywheel':part.rotation.z=time*3.94;break
  case 'turret':
   part.rotation.y=Math.sin(time*.49)*1.13-.67
   part.children[0].rotation.z=.11+.092*Math.cos(time*.73)
   break
  case 'rotor':part.rotation.z=time*1.63;break
  case 'intake':part.rotation.z=-time*2.7;break
  case 'turbine':part.rotation.z=time*3;break
  case 'propeller':part.rotation.x=time*8;break
  case 'radar':part.rotation.y=time*.61;break
 }
}

// A rigid gallery and one moving lift share the building's livery and lighting.
export function gallery(building,variant){
 const root=building.children[0]
 const balcony=districts.get(root.geometry)['gallery'+variant].clone()
 balcony.traverse(part=>{if(part.isMesh)part.material=root.material})
 return balcony
}
export function liftHeight(time,id,live){
 if(!live)return .127
 const phase=Math.cos(time*1.05+id*2.39)
 return .127+.427*Math.max(0,Math.min(2,1+phase*1.33))
}
export function services(p,connected,grid,water){
 const intact=connected&&!p.fire&&!p.flood&&p.damage<8
 return {live:intact&&grid.generation>=grid.demand,water:intact&&water>0}
}
