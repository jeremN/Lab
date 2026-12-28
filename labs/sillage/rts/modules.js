// Accessoires partagés entre l'établi et les plans rapprochés.
const T=window.THREE
const shell=new T.BoxGeometry(1,1,1)
const barrel=new T.CylinderGeometry(.5,.5,1,8).rotateZ(Math.PI/2)
const steel=new T.MeshStandardMaterial({color:0x8194a0,metalness:.67,roughness:.36})
const ceramic=new T.MeshStandardMaterial({color:0x363845,metalness:.39})
const arc=new T.MeshBasicMaterial({color:0x64fcff})
// Build a fitted shell from the ship's own surface, keeping the recesses,
// leaving narrow expansion joints and the original dorsal equipment clear.
const plates=new WeakMap()
function plating(geo,l){
 if(plates.has(geo))return plates.get(geo)
 const {position:p,normal:n}=geo.attributes,idx=geo.index
 const out=[],normals=[],tints=[]
 for(let i=0;i<idx.count;i+=3){
  const k=idx.getX(i),x=p.getX(k)/l,y=Math.abs(p.getY(k)/l),z=p.getZ(k)/l
  if(x<-.30||x>.24||y<.036||z<-.09||Math.abs(n.getX(k))>.8)continue
  const gap=(x+.30)*14
  if(gap%1<.065)continue
  const value=.24+.05*(Math.floor(gap)%3)
  for(let j=0;j<3;j++){
   const v=idx.getX(i+j),u=n.getX(v),a=n.getY(v),b=n.getZ(v)
   out.push(p.getX(v)+u*l*.0017,p.getY(v)+a*l*.0017,p.getZ(v)+b*l*.0017)
   normals.push(u,a,b);tints.push(value*.78,value*.9,value)
  }
 }
 const shell=new T.BufferGeometry()
 for(const [name,array] of [['position',out],['normal',normals],['color',tints]])shell.setAttribute(name,new T.Float32BufferAttribute(array,3))
 plates.set(geo,shell)
 return shell
}
const titanium=new T.MeshStandardMaterial({vertexColors:true,metalness:.63,roughness:.48,side:T.DoubleSide})
export function mount(m,kit,close=true){
 const key=kit&&close?[kit.armor,kit.drive,kit.weapon,kit.tank,kit.cooler].join('/'):''
 if((m.userData.parts||'')===key)return
 m.userData.parts=key
 const prev=m.getObjectByName('modules')
 if(prev)m.remove(prev)
 if(!key)return
 const group=new T.Group()
 group.name='modules'
 const l=m.userData.length
 const bounds=m.geometry.boundingBox
 const w=bounds.max.y/l,h=bounds.max.z/l
 group.scale.setScalar(l)
 function part(geo,mat,x,y,z,a,b,c){
  const piece=new T.Mesh(geo,mat)
  piece.position.set(x,y,z);piece.scale.set(a,b,c);group.add(piece)
 }
 if(kit.armor){
  const skin=new T.Mesh(plating(m.geometry,l),titanium)
  skin.scale.setScalar(1/l);group.add(skin)
 }
 for(const s of [-1,1]){
  if(kit.tank){
   const y=s*(w*.72+.045)
   part(barrel,steel,-.135,y,0,.32,.082,.082)
   for(let i=0;i<4;i++)part(barrel,ceramic,-.28+i*.092,y,0,.013,.087,.087)
  }
  if(kit.cooler){
   for(let i=0;i<9;i++)part(shell,i%3?ceramic:steel,.05+i*.02,s*(w*.61+.1),0,.017,.21,.012)
   part(shell,steel,.13,s*(w*.61+.19),0,.2,.012,.017)
  }
  if(kit.drive){
   part(barrel,ceramic,-.42,s*({corvette:.376,cruiser:.69,tanker:.54}[m.userData.kind]||w*l*.33)/l,0,.165,.062,.062)
   part(barrel,steel,-.467,s*({corvette:.376,cruiser:.69,tanker:.54}[m.userData.kind]||w*l*.33)/l,0,.035,.067,.067)
   part(barrel,arc,-.504,s*({corvette:.376,cruiser:.69,tanker:.54}[m.userData.kind]||w*l*.33)/l,0,.009,.047,.047)
  }
 }
 if(kit.weapon){
  part(shell,ceramic,-.025,0,h*.55,.17,.065,h*.72)
  for(const s of [-1,1]){
   if(kit.weapon===1)part(barrel,steel,.092,s*.018,h*.88,.24,.018,.018)
   else for(let j=0;j<4;j++)part(shell,steel,-.083+.04*j,s*.017,h*.92,.03,.033,.015)
  }
 }
 m.add(group)
}
