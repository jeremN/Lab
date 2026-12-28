// X forward, Z up. Panel boundaries follow the continuous hull surface.
// One buffer per hull and LOD, shared between the gallery and tactical view.
const T=THREE,{PI,sin,cos,abs}=Math
export const classes=[
 ['Serein','Éclaireur',120,'Une aile de céramique, deux lèvres et une fente de veille.'],
 ['Méridien','Croiseur',448,'Une citadelle de basalte ceinturée de coursives.'],
 ['Gisant','Transport',1200,'Deux nefs de fret de part et d’autre d’une gorge de service.']
]
export const shape=k=>k==='tanker'?2:['carrier','flagship','cruiser','destroyer'].includes(k)?1:0
const buffers=new Map()
export function stone(k,low=false){
 const key=k*2+Number(low)
 if(buffers.has(key))return buffers.get(key)
 const pts=[],colors=[],tint=new T.Color(),cols=[0xe9cc99,0x645244,0x927057]
 let seed=217
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const power=(a,n)=>Math.sign(a)*abs(a)**n
 function quad(a,b,c,d,col,value=1){
  tint.setHex(col).multiplyScalar(value)
  pts.push(...a,...b,...c,...a,...c,...d)
  for(let i=0;i<6;i++)colors.push(tint.r,tint.g,tint.b)
 }
 const n=low?20:52,m=low?20:48
 for(const sign of k===2?[-1,1]:[0]){
  function hull(i,j,l=1){
   const u=PI*(i/n-.5),v=2*PI*j/m,span=cos(u),c=cos(v),s=sin(v)
   if(!k)return [.5*sin(u)-.126*span*c*c,.42*c*span**1.25*l,.072*s*span**.82*l+.023*span*c*c]
   if(k===1){
    const x=power(sin(u),.82),a=span**.62*(1-.17*x)
    return [.5*x,.304*power(c,.72)*a*l,.218*power(s,.72)*a*l+.032*span]
   }
   const d=span**.31
   return [.49*power(sin(u),.76),sign*(.134+.027*cos(u*3))+.09*power(c,.47)*d*l,(.105-.03*sin(u))*power(s,.55)*d*l-.027*sin(u)]
  }
  function section(i,j,a,b,l,col,val){
   quad(hull(i,j,l),hull(i,b,l),hull(a,b,l),hull(a,j,l),col,val)
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const h=Math.min(j%m,abs(j-m/2),m-j)
   const passage=(k===2&&i>n*.27&&i<n*.61&&abs(j-m*.25)<m*.052)||h<(low?1:1.9)&&i>n*.1&&i<n*.91
   const seam=(k===2?i%9===4:k===1?i===18||i===32:false)
   const value=.73+.23*rand()+.04*sin(i*.5)
   section(i,j,i+1,j+1,.992,0x241d19,.78)
   if(passage||seam){
    if(!low&&rand()<.52)section(i+.25,j+.32,i+.65,j+.41,.995,0xffcf70,3)
    continue
   }
   const l=1+rand()*.009+(k===1&&i%7===4?.013:0)
   section(i+.012,j+.018,i+.988,j+.982,l,cols[k],value)
   if(!low&&k&&i%4===0)section(i+.08,j+.035,i+.21,j+.965,l+.006,cols[k],value*1.25)
   if(!low&&rand()<.13)section(i+.32,j+.35,i+.68,j+.63,l+.003,0x342c28)
  }
 }
 if(k===2){
  for(const x of [-.32,-.27,.13,.18,.31]){
   for(const z of [-.021,.021])quad([x,-.06,z],[x,.06,z],[x+.038,.06,z],[x+.038,-.06,z],0x473630)
   for(const dx of [0,.038])quad([x+dx,-.06,-.021],[x+dx,.06,-.021],[x+dx,.06,.021],[x+dx,-.06,.021],0x996c49)
  }
 }
 // Sunken service spines, recessed docks and the mooring bridges of Gisant.
 function beam(x,y,z,a,b,c,color){
  const p=[]
  for(const w of [-1,1])for(const v of [-1,1])for(const u of [-1,1])p.push([x+u*a*.5,y+v*b*.5,z+w*c*.5])
  for(const [i,j,l,m] of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[0,1,5,4],[2,6,7,3]])quad(p[i],p[j],p[l],p[m],color)
 }
 if(k===2){
  beam(-.08,0,-.013,.65,.063,.071,0x44332b)
  for(const y of [-.048,.048])beam(-.097,y,.012,.67,.011,.015,0x987251)
  for(let j=0;j<14;j++){
   const x=-.36+j*.041
   beam(x,0,.026,.032,.058,.013,0x765844)
   if(j%3===0)beam(x,0,.048,.009,.21,.019,0x382d27)
   if(!low)for(let i=0;i<5;i++)beam(x+.006*i-.014,0,.035,.002,.04,.004,0x34241c)
  }
  for(const s of [-1,1]){
   beam(.153,s*.16,.088,.28,.018,.02,0x83624a)
   beam(-.36,s*.129,.123,.064,.071,.032,0x75604d)
   if(!low)for(let i=0;i<9;i++)beam(-.389+i*.007,s*.128,.14,.002,.059,.009,0x372b24)
   for(let j=0;j<4;j++)beam(.28+j*.025,s*.124,.072,.018,.064,.018,0x463b32)
  }
 }
 if(k===1){
  for(const s of [-1,1])for(let i=0;i<13;i++){
   const x=i*.03-.23
   beam(x,s*.285,.018,.022,.037,.023,0x291e1a)
   if(!low)beam(x,s*.304,.018,.018,.002,.002,0xecac5a)
  }
  beam(-.143,0,.236,.245,.044,.024,0x49382b)
  for(let j=0;j<7;j++)beam(-.201+j*.017,0,.257,.012,.022,.019,0x302722)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(Array.from({length:pts.length/3},(_,i)=>i))
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();buffers.set(key,geo)
 return geo
}
export function finish(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72,metalness:.26})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 rock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrock=position;')
  s.fragmentShader='varying vec3 rock;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 st=floor(rock*1800.);
  float grain=fract(sin(dot(mod(st,77.),vec3(19.2,17.1,2.4)))*754.72);
  float etch=sin(rock.x*580.+.3*sin(rock.z*140.));
  diffuseColor.rgb*=.91+.14*grain+.05*etch;
  if(vColor.r>1.5)totalEmissiveRadiance+=vec3(1.,.51,.17);`)
 }
 return mat
}
