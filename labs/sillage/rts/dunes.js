// X forward, Z up. Panel boundaries follow the continuous hull surface.
// One buffer per hull and LOD, shared between the gallery and tactical view.
const T=THREE,{PI,sin,cos,abs}=Math
export const classes=[
 ['Serein','Éclaireur',120,'Une aile en croissant, nervurée de bronze et de céramique.'],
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
 // A cranked crescent. Each rib describes the leading and trailing edges,
 // camber and thickness. All armour, vents and lamps use the same loft.
 if(k===0||k===3){
  const shuttle=k===3
  const ribs=shuttle?[[0,.5,-.5,0,.146],[.13,.37,-.5,0,.127],[.23,-.16,-.45,0,.065]]:
   [[0,.518,-.222,0,.102],[.038,.503,-.224,0,.098],[.075,.466,-.254,0,.079],
   [.092,.446,-.32,0,.066],[.15,.366,-.353,.005,.063],[.19,.309,-.351,.008,.055],
   [.22,.258,-.28,.01,.042],[.32,.081,-.31,.023,.032],[.414,-.115,-.393,.05,.024],
   [.499,-.347,-.491,.095,.013],[.523,-.431,-.498,.114,.006]]
  const ivory=0xc9bda6,iron=0x342c28,voidTint=0x120f0e,bronze=0xb47835
  for(const side of [-1,1])for(let i=1;i<ribs.length;i++){
   const A=ribs[i-1],B=ribs[i]
   // Clockwise around the section, with a set-back sensor band at the nose.
   const profile=[[0,.38],[.025,.69],[.23,1],[.63,.93],[.88,.63],[.99,.29],[1,.12],
    [.986,.092],[.986,-.105],[1,-.13],[.93,-.42],[.46,-.84],[.05,-.65],[0,-.46]]
   const point=(v,u,h)=>{
    const [y,front,back,z,r]=A.map((a,j)=>a+(B[j]-a)*v)
    return [back+(front-back)*u,side*y,z+h*r]
   }
   function skin(j,u,v,end,w,col,light=1,raise=0){
    const [x,z]=profile[j],[X,Z]=profile[(j+1)%profile.length]
    const offset=col===voidTint?0:j===7?.003:j===13?-.003:0
    const p=(a,b)=>point(b,x+(X-x)*a+offset,z+(Z-z)*a+raise)
    quad(p(u,v),p(end,v),p(end,w),p(u,w),col,light)
   }
   const vent=!shuttle&&(i===3||i===6)
   for(let j=0;j<profile.length;j++){
    const slot=j===7||j===13||vent&&j>=1&&j<=3
    const base=slot?voidTint:j===6||j===8||j===0?bronze:j===1||j===12?iron:ivory
    skin(j,0,0,1,1,base,j>9?.57:1)
    if(low||shuttle)continue
    if(slot){
     const count=j===13?5:vent&&j<4?12:6
     for(let q=0;q<count;q++){
      const a=q/count,b=(q+.51)/count
      if(j===13){
       skin(j,.22,a,.76,b,iron,1,.001)
       if(i===4||i===5||i===1)skin(j,.41,a,.56,b,0xff9634,4,.002)
      }else if(j===7){
       if(i<7&&q%3!==2)skin(j,.3,a,.51,b,0xffb64a,3)
      }else skin(j,a,.05,b,.95,iron,1,.032)
     }
    }else if(j===2||j===3||j===4||j===10||j===11){
     const N=j===3?7:4
     for(let q=0;q<N;q++){
      const l=q/N,r=(q+.978)/N
      const lift=j>9?-.011:.011
      skin(j,l,.016,r,.984,i===8&&q===1&&j===3?0x783c27:base,(.78+.22*rand())*(j>9?.56:1),lift)
      if(rand()<.38)skin(j,l,.08,l+.009,.27,iron,1,lift*1.65)
     }
    }
   }
   if(i===ribs.length-1)for(let j=0;j<profile.length;j++)
    quad(point(1,...profile[j]),point(1,...profile[(j+1)%profile.length]),point(1,.48,0),point(1,.48,0),iron)
  }
  if(!shuttle){
   // Flush upper bridge with a smoked viewing strip and stepped fairings.
   const deck=[[-.184,.027,.077,.087],[-.103,.04,.093,.119],[.051,.042,.101,.136],[.146,.031,.101,.13],[.235,.013,.098,.101]]
   for(const s of [-1,1])for(let i=1;i<deck.length;i++){
    const edge=([x,w,h,t])=>[[x,0,h-.03],[x,w,h-.017],[x,w,t-.012],[x,w*.77,t-.006],[x,w*.81,t],[x,0,t+.004]]
    const a=edge(deck[i-1]),b=edge(deck[i])
    for(let j=0;j<5;j++)quad(...[a[j],a[j+1],b[j+1],b[j]].map(([x,y,z])=>[x,y*s,z]),[iron,iron,voidTint,bronze,ivory][j])
   }
   if(!low)for(const s of [-1,1]){
    for(let i=0;i<2;i++){
     // Paired louvres above each thrust duct
     const y=s*(.12+i*.045)
     beam(-.211,y,.061,.118,.035,.01,0x211c19)
     for(let q=0;q<11;q++)beam(-.261+q*.01,y,.067,.004,.031,.004,q%4?0x67513b:bronze)
    }
   }
   if(!low)for(const s of [-1,1])for(let j=0;j<14;j++){
    beam(-.079+j*.012,s*.042,.105,.006,.003,.003,0xa97034)
   }
  }
 }
 if(k===1||k===2)for(const sign of k===2?[-1,1]:[0]){
  function hull(i,j,l=1){
   const u=PI*(i/n-.5),v=2*PI*j/m,span=cos(u),c=cos(v),s=sin(v)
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
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54,metalness:.32})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 rock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrock=position;')
  s.fragmentShader=`varying vec3 rock;
  float saltHash(vec2 c){
   vec3 a=fract(c.xyx*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  // Object-space plating. Filter edges at distance to avoid sparkling in flight.
  vec3 face=abs(cross(dFdx(rock),dFdy(rock)));
  vec2 uv=face.z>=max(face.x,face.y)?rock.xy:(face.y>=face.x?rock.xz:rock.yz);
  vec2 grid=uv*vec2(17.,34.);
  vec2 aa=clamp(fwidth(grid),.0001,1.);
  grid.x+=saltHash(vec2(floor(grid.y),3.))*.86;
  vec2 cell=floor(grid),q=fract(grid);
  float mask=1.-smoothstep(.15,.55,max(aa.x,aa.y));
  float id=saltHash(cell);
  vec2 edge=min(q,1.-q);
  vec2 gap=1.-smoothstep(vec2(.003,.006),vec2(.008,.015)+aa*.7,edge);
  vec2 lip=1.-smoothstep(vec2(.005,.01),vec2(.02,.04)+aa,abs(q-vec2(.018,.04)));
  float pin=1.-smoothstep(.016,.03+aa.y,length((edge-vec2(.054,.108))*vec2(2.,1.)));
  float grain=saltHash(floor(uv*2300.));
  float streak=saltHash(floor(uv*vec2(46.,645.)));
  float plate=.87+.22*id-.63*max(gap.x,gap.y)+.24*max(lip.x,lip.y)-.57*pin;
  if(id>.86&&q.x>.27&&q.x<.67&&q.y>.36&&q.y<.56)plate*=.45;
  diffuseColor.rgb*=mix(.96,plate,mask)*(.84+.19*grain+.11*streak);
  if(vColor.r>1.5)totalEmissiveRadiance+=vec3(1.,.51,.17);`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor+=mask*(.22*(id-.5)+.1*(grain-.5));`)
 }
 return mat
}
