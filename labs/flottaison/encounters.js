import {attitude} from './sea.js'
const tau=2*Math.PI,{sin,cos}=Math

// Six irregular strata, with a broader submerged foot and a sculpted snow cap.
// The optional seed varies the coastline without perturbing the game RNG.
export function iceberg(T,seed=97){
 const vertices=[],colors=[],tint=new T.Color(),n=13
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const edges=Array.from({length:n},()=>.82+.22*random())
 const strata=[[-.84,1.14,0,0x19526d],[-.12,1,0,0x2d98b6],[.23,.99,.03,0x75c8da],
               [.63,.79,.07,0xa2d7e8],[1.01,.57,.17,0xb6e5f1],[1.49,.22,.33,0xebfcff]]
 function triangle(a,b,c,shade){
  vertices.push(...a,...b,...c)
  tint.setHex(shade).multiplyScalar(.83+.16*random())
  for(let k=0;k<3;k++)colors.push(tint.r,tint.g,tint.b)
 }
 const rings=strata.map(([y,r,x],j)=>edges.map((edge,i)=>{
  const a=i*tau/n+.035*j,radius=edge*r*(.91+.15*random())
  const fracture=y>.3?y*.16*cos(3*a)+.11*random():.055*random()
  return [x+cos(a)*radius,y+fracture,sin(a)*radius*.91]
 }))
 for(let i=0;i<n;i++){
  const k=(i+1)%n
  for(let j=1;j<rings.length;j++){
   const a=rings[j-1],b=rings[j],shade=strata[j-1][3]
   triangle(a[i],b[i],a[k],shade)
   triangle(a[k],b[i],b[k],shade)
  }
  triangle(rings.at(-1)[i],[.36,1.7,-.08],rings.at(-1)[k],0xf3ffff)
  triangle(rings[0][i],rings[0][k],[0,-1.16,0],0x246586)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

// Construction helpers come from the same geometry batcher as the coast.
// Each independently floating boat or trading station costs one draw call.
export function visitors(T,scene,small,{block,beam,post,quad,place,assemble}){
 const dark=0x20303b,carbon=0x353942,ivory=0xffe6be,teal=0x26857e,
       brass=0xe69537,red=0xc64230,oak=0x9e5e37,glass=0x214759,light=0xffdc7b
 const stripes={trade:teal,ally:0x3e77ac,pirate:red,rescue:0xff7b21,city:brass}
 function rail(x1,x2,z,y){
  beam([x1,y+.14,z],[x2,y+.14,z],.019,ivory)
  const n=Math.ceil((x2-x1)/.32)
  for(let i=0;i<=n;i++)block(x1+i*(x2-x1)/n,y+.071,z,.021,.153,.021,dark)
 }
 function hull(accent,pirate=false){
  const stations=[[-1.95,.36,.53],[-1.54,.6,.51],[.72,.6,.52],[1.43,.44,.67],[1.94,.04,.81]]
  for(let j=1;j<stations.length;j++){
   const [x,a,h]=stations[j-1],[u,b,k]=stations[j]
   quad([x,h,-a],[x,h,a],[u,k,b],[u,k,-b],oak)
   for(const s of [-1,1]){
    quad([x,-.4,s*a*.77],[u,-.4,s*b*.77],[u,k-.18,s*b],[x,h-.18,s*a],pirate?0x26202c:dark)
    quad([x,h-.18,s*a],[x,h,s*a],[u,k,s*b],[u,k-.18,s*b],accent)
    beam([x,h,s*a],[u,k,s*b],.042,pirate?brass:ivory)
    if(j>=3)beam([x,h+.13,s*a],[u,k+.13,s*b],.022,dark)
   }
  }
  for(const [x,w,h] of [stations[0],stations[4]])quad([x,-.4,-w*.77],[x,-.4,w*.77],[x,h,w],[x,h,-w],accent)
  for(const s of [-1,1]){
   rail(-1.51,.73,s*.578,.52)
   for(let j=0;j<5;j++){
    const x=-1.24+j*.45
    block(x,.31,s*.606,.13,.087,.033,glass)
    if(j%2===0)block(x,.29,s*.629,.093,.43,.089,carbon)
   }
  }
  for(const x of [-1.72,1.29])post(x,x<0?.59:.70,0,.077,.14,dark)
 }
 function cabin(x,y,w,d,paint,roof){
  block(x,y+.27,0,w,.56,d,paint)
  block(x,y+.435,0,w+.03,.174,d+.045,glass)
  for(const s of [-1,1]){
   for(let i=-1;i<=1;i++)block(x+i*w*.48,y+.44,s*d*.527,.032,.20,.036,paint)
   block(x+w*s*.521,y+.44,0,.034,.22,.036,paint)
   block(x,y+.216,s*d*.51,w*.78,.042,.022,roof)
  }
  block(x,y+.566,0,w+.136,.086,d+.14,roof)
  post(x,y+.665,0,.068,.14,light)
 }
 function mast(x,h,accent){
  post(x,.5+h*.5,0,.039,h,carbon,.6)
  block(x,.50+h,0,.36,.044,.068,ivory)
  block(x-.24,h+.30,0,.48,.225,.025,accent)
  block(x-.11,h+.30,0,.051,.23,.033,ivory)
  if(!small)for(const z of [-.42,.42])beam([x-.25,.53,z],[x,h+.34,0],.014,dark)
 }
 function winch(x,y){
  post(x,y+.27,0,.085,.55,carbon)
  beam([x,y+.47,0],[x-.58,y+1.04,.39],.085,brass)
  beam([x+.12,y+.48,0],[x-.58,y+1.04,.39],.022,dark)
  beam([x-.58,y+1.04,.39],[x-.58,y+.49,.39],.022,dark)
  block(x-.58,y+.42,.39,.151,.117,.13,carbon)
 }
 function cutter(kind){
  const accent=stripes[kind]
  hull(accent,kind==='pirate')
  if(kind==='pirate'){
   cabin(-1.09,.51,.72,.83,carbon,red)
   mast(-.13,2.4,red)
   // A patched lug sail, with a chipped edge and two angled battens.
   beam([-.75,2.37,0],[.82,2.79,0],.056,oak)
   for(let i=0;i<5;i++){
    const a=-.69+i*.288,b=a+.288,h=2.38+i*.078
    quad([a,h,0],[b,h+.078,0],[b+.17,1.04+(i%3)*.033,.12],[a+.15,.98,.12],i===3?red:carbon)
   }
   for(const s of [-1,1]){
    post(.94,.73,.265*s,.172,.24,dark,.72)
    beam([.95,.81,.26*s],[1.57,.96,.29*s],.105,carbon)
    block(-1.48,1.14,s*.18,.123,.87,.135,dark)
   }
   beam([1.54,.63,0],[2.46,.92,0],.078,oak)
  }else if(kind==='trade'){
   cabin(-1.19,.51,.66,1.01,ivory,teal)
   cabin(-1.14,1.1,.57,.8,ivory,brass)
   mast(-1.52,1.76,teal)
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=-.516+i*.619,z=j?.24:-.24,c=[red,brass,teal][(i+j)%3]
    block(x,.731,z,.596,.417,.44,c)
    if(!small)for(let k=-2;k<=2;k++)block(x+k*.099,.731,z+(j?.224:-.224),.021,.39,.028,carbon)
   }
   winch(1.197,.637)
  }else if(kind==='rescue'){
   // An open lifeboat with survivors in high-visibility jackets.
   for(const x of [-.9,-.275,.35,.975]){
    block(x,.579,0,.19,.09,.91,ivory)
    for(const z of [-.27,.27]){
     post(x,.795,z,.113,.29,accent,.76)
     post(x,.991,z,.091,.133,0xd3986c)
     post(x,1.07,z,.099,.063,red)
    }
   }
   mast(-1.44,.95,accent)
   for(const s of [-1,1])beam([.72,.63,0],[-.61,.14,s*1.17],.047,oak)
  }else{
   cabin(-.45,.516,1.13,.97,ivory,accent)
   cabin(-.23,1.116,.74,.72,ivory,dark)
   mast(-.66,1.895,accent)
   for(const s of [-1,1]){
    post(-1.27,1.02,s*.235,.119,1.1,accent,.8)
    post(-1.27,1.54,s*.235,.124,.144,carbon)
    block(.73,.767,s*.233,.75,.256,.256,accent)
   }
   post(1.33,.751,0,.158,.212,brass)
   beam([-.23,1.828,-.277],[-.23,1.828,.277],.052,ivory)
  }
 }
 function market(){
  for(let i=0;i<3;i++){
   const x=(i-1)*1.83,z=i===1?-.61:0
   place(x,0,z,1,0,0,()=>{
    post(0,.01,0,.84,.59,dark,1,12)
    post(0,.245,0,.852,.086,brass,1,12)
    post(0,.341,0,.871,.143,oak,1,12)
    if(i===1){
     post(0,.96,0,.52,1.11,teal,.68,8)
     post(0,1.51,0,.58,.11,dark)
     post(0,1.736,0,.42,.414,light)
     post(0,2.12,0,.54,.42,red,.052)
     mast(0,2.36,teal)
    }else{
     const accent=i===0?red:teal
     block(0,.74,-.18,.99,.66,.69,ivory)
     for(const side of [-1,1]){
      block(side*.259,.816,.174,.314,.28,.053,glass)
      beam([side*.54,.42,.59],[side*.54,1.12,.59],.045,dark)
     }
     for(let j=0;j<6;j++){
      const a=j*.2-.6,b=a+.2,c=j%2?ivory:accent
      quad([a,1.11,.69],[b,1.11,.69],[b,1.47,0],[a,1.47,0],c)
      quad([a,1.47,0],[b,1.47,0],[b,1.09,-.6],[a,1.09,-.6],c)
      block(a+.1,1.043,.686,.198,.14,.032,c)
      block(a+.1,.539,.48,.15,.25,.23,j%3?oak:brass)
     }
     post(0,1.703,0,.032,.53,dark)
     block(.15,1.86,0,.285,.155,.03,accent)
    }
   })
   if(i!==1){
    const s=i===0?-1:1
    beam([s*.491,.326,-.49],[s*1.42,.326,-.18],.29,oak)
    beam([s*.491,.608,-.49],[s*1.42,.608,-.18],.029,ivory)
   }
  }
 }
 const hulls=new Map()
 function get(kind){
  if(!hulls.has(kind)){
   const template=assemble(()=>kind==='city'?market():cutter(kind))
   template.name='visitor-'+kind
   hulls.set(kind,template)
  }
  return hulls.get(kind)
 }
 const convoy=new T.Group()
 scene.add(convoy)
 let current
 function change(kind){
  current=kind
  convoy.clear()
  if(!Object.hasOwn(stripes,kind))return
  const flagship=get(kind).clone()
  convoy.add(flagship)
  if(kind==='ally'||kind==='pirate'||kind==='city'){
   const tender=get(kind==='city'?'trade':kind).clone()
   convoy.add(tender)
  }
 }
 return (kind,progress,time,extent,storm)=>{
  if(kind!==current)change(kind)
  if(!convoy.children.length)return
  const scale=Math.max(1,extent/7),size=Math.sqrt(scale)
  const swell=storm?1.79:1.04
  for(const [i,boat] of convoy.children.entries()){
   const angle=.89+(progress-.5)*.136+i*.444+.018*sin(time*.31+i)
   const radius=extent+2.28*size
   const x=sin(angle)*radius,z=cos(angle)*radius
   const [y,rx,rz]=attitude(x,z,time,swell,.86*size)
   const factor=kind==='city'?.95:1.08
   boat.position.set(x,y+.072,z)
   boat.scale.setScalar(size*(i?.62:factor))
   boat.rotation.set(rx*.48,angle,rz*.57,'YXZ')
  }
 }
}
