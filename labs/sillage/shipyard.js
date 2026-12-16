// Dimensions in local hull units. Attachment stations follow the cross sections
// of each ship. X runs from engine to bow, +Z is the inspection deck.
const stations={
 //            collar x, half beam, axis z, radius, ID, dorsal ID plate x/z
 frigate:      [-.68,.584,0,.142,7,-.78,.417],
 corvette:     [-.82,.645,0,.107,14,-.46,.375],
 tanker:       [1.18,.676,0,.194,83,-.17,.405],
 flagship:     [-.37,1.02,0,.162,61,-.87,.436],
 courier:      [-.57,.352,0,.12,32,-.86,.27],
 survey:       [1.18,.338,0,.132,59,-1.06,.265],
 salvager:     [-.68,.786,0,.174,48,-1.06,.361],
 miner:        [-1.09,.86,0,.164,72,-1.07,.467],
 supply:       [-1.09,.86,0,.164,36,-1.07,.467]
}
const graphite=[24,30,36],basalt=[51,62,69],titanium=[118,125,124],chalk=[202,203,191],foil=[174,114,49],amber=[222,92,32]
const digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111']
export function shipyard(kind,detail,cinema,heavy,{face,skin,panel,loft}){
 if(!stations[kind])return
 const [x,width,z,r,no,dx,dz]=stations[kind]
 const beam=width+(heavy?.13:0)
 // A square-section strut between two actual attachment points.
 function strut(a,b,w,c){
  const dir=b.map((v,i)=>v-a[i])
  const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  const unit=v=>{const d=Math.hypot(...v);return v.map(n=>n*w/d)}
  const u=unit(cross(dir,Math.hypot(...dir.slice(0,2))>.001?[0,0,1]:[0,1,0]))
  const v=unit(cross(u,dir))
  const ring=p=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,t])=>p.map((n,i)=>n+s*u[i]+t*v[i]))
  skin(ring(a),ring(b),c)
 }
 // A boxed pressure tunnel mates the hull to a stepped seal and capture ring.
 function collar(side){
  const n=cinema?32:detail?16:10
  const ring=(depth,radius)=>Array.from({length:n},(_,i)=>{
   const a=side*i*2*Math.PI/n
   return [x+r*radius*Math.cos(a),side*(beam+depth*r),z+r*radius*Math.sin(a)]
  })
  let last=ring(-1.32,1.19)
  for(const [d,k,c] of [[.06,1.19,basalt],[.22,1.02,titanium],[.26,.9,chalk],[.18,.84,graphite],[.32,.81,titanium],[.33,.68,chalk],[.12,.65,graphite]]){
   const next=ring(d,k);skin(last,next,c);last=next
  }
  face(last.reverse(),basalt)
  if(!detail)return
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   panel(x+r*Math.cos(a),side*(beam+.2*r),z+r*Math.sin(a),.16*r,.1*r,.067*r,i%3?graphite:amber)
  }
  panel(x,side*(beam+.15*r),z,r*.93,r*.03,r*.034,graphite)
  panel(x,side*(beam+.17*r),z,r*.25,r*.025,r*.085,chalk)
 }
 // Planar stencil geometry stays attached to the service panel under rotation.
 function registry(){
  const u=.022
  panel(dx,0,dz-.034,.391,.121,.046,basalt)
  panel(dx,0,dz+.013,.375,.115,.008,chalk)
  panel(dx-.142,0,dz+.022,.041,.113,.002,amber)
  if(!detail)return
  for(const [i,digit] of [...String(no).padStart(2,'0')].entries())for(let j=0;j<15;j++){
   if(digits[digit][j]==='0')continue
   const a=dx+(.5+i*4+j%3-3)*u,b=(Math.floor(j/3)-2)*u
   face([[a,b,dz+.024],[a+u,b,dz+.024],[a+u,b+u,dz+.024],[a,b+u,dz+.024]],graphite)
  }
  for(let j=0;j<4;j++)panel(dx+.13,(j-1.5)*.032,dz+.022,.042,.006,.001,graphite)
 }
 // Deep shadow gaps separate the ceramic cladding from the pressure body.
 function casing(s,frames){
  for(let i=1;i<frames.length;i++){
   const [a,y,h]=frames[i-1],[b,v,k]=frames[i],gap=.009
   const points=(t,off)=>[
    [a+gap,s*(y*.57+off),h+t],[a+gap,s*(y+off),h*.58+t],
    [b-gap,s*(v+off),k*.58+t],[b-gap,s*(v*.57+off),k+t]]
   const lower=points(-.062,-.058),rim=points(.002,.003),top=points(.014,.012)
   if(s>0)for(const p of [lower,rim,top])p.reverse()
   skin(lower,rim,graphite);skin(rim,top,titanium)
   face(top,i===2?basalt:i%3===0?titanium:chalk)
   if(detail){
    const [A,B,C,D]=top
    const uv=(u,v)=>A.map((n,j)=>((1-u)*((1-v)*n+v*B[j])+u*((1-v)*D[j]+v*C[j]))+(j===2?.003:0))
    for(const [u,v,w,h,c] of [[.07,.08,.056,.84,graphite],[.17,.11,.28,.05,basalt],[.86,.77,.08,.13,amber]]){
     face([uv(u,v),uv(u,v+h),uv(u+w,v+h),uv(u+w,v)],c)
    }
   }
  }
 }
 // Heat rejection panels, two exposed fluid headers and a short support truss.
 function radiator(s,cx,cy,cz,len,span){
  panel(cx,s*cy,cz,len,.5*span,.021,graphite)
  for(const j of [-1,1]){
   const y=s*(cy+j*span*.49)
   panel(cx,y,cz,len+.04,.015,.029,titanium)
   panel(cx+j*len*.37,s*(cy-span*.56),cz-.015,.067,span*.74,.036,basalt)
  }
  const n=detail?13:5
  for(let i=0;i<n;i++){
   const u=cx+len*((i+.5)/n-.5)
   panel(u,s*cy,cz+.023,len*.87/n,span*.45,.006,[52,72,84])
   if(cinema)panel(u,s*cy,cz+.031,.006,span*.444,.002,titanium)
  }
 }
 for(const s of [-1,1]){
  collar(s)
  if(kind==='frigate')casing(s,[[.28,.39,.33],[.56,.36,.33],[.74,.342,.3],[1.14,.287,.263],[1.43,.2,.207],[1.62,.145,.149]])
  if(kind==='corvette')casing(s,[[.15,.326,.276],[.45,.31,.247],[.6,.27,.227],[.95,.232,.186],[1.29,.155,.132],[1.61,.062,.07]])
  if(kind==='flagship')casing(s,[[.11,.47,.424],[.43,.446,.411],[.62,.407,.38],[.94,.37,.31],[1.23,.29,.26],[1.56,.168,.17]])
  if(kind==='courier')casing(s,[[.19,.309,.208],[.56,.26,.189],[.73,.19,.162],[1.09,.154,.146],[1.51,.115,.102],[1.78,.064,.071]])
  if(kind==='tanker'||kind==='survey'||kind==='salvager'){
   const y=kind==='survey'?.57:1.04
   radiator(s,kind==='survey'?-.84:-.43,y,-.13,kind==='survey'?.81:1.13,.37)
  }
  if(kind==='miner'||kind==='supply'){
   radiator(s,-1.076,1.11,-.16,.478,.264)
   if(detail)for(let i=0;i<6;i++)panel(-.57+i*.2,s*.128,.396,.037,.13,.017,basalt)
  }
  if(kind==='survey'){
   // An articulated yoke supports each wing. Each leaf has a separate hinge.
   loft(s*.38,0,[[.128,.074,.074],[.29,.074,.074]],titanium,1)
   for(const j of [-1,1]){
    strut([.21,s*.31,0],[.21+j*.436,s*.57,.024],.018,titanium)
    strut([.21+j*.436,s*.35,.024],[.21+j*.436,s*1.44,.024],.014,graphite)
    strut([-.79,s*.23,-.074],[-.79+j*.32,s*.45,-.13],.017,titanium)
   }
   if(detail)for(let k=0;k<3;k++){
    const y=s*(.52+k*.373)
    for(let i=0;i<18;i++)panel(-.187+i*.045,y,.108,.0016,.151,.001,[114,144,155])
    for(const j of [-1,1])panel(.21+j*.43,y,.061,.012,.16,.038,chalk)
   }
  }
  if(kind==='salvager'||kind==='tanker'){
   for(const j of [-1,1])strut([-.37,s*.61,-.109],[-.43+j*.46,s*.96,-.13],.022,titanium)
  }
  if(!detail)continue
  // Paired recessed position lights on projecting service blocks.
  const lamp=s===1?[87,210,171,1]:[245,78,42,1]
  panel(x-.24,s*(beam-.115),.062,.126,.161,.048,basalt)
  panel(x-.24,s*(beam+.04),.062,.077,.009,.021,lamp)
  for(const j of [-1,1]){
   const y=s*r*.54
   loft(y,dz-.03,[[dx-.28,.021,.021],[dx+.25,.021,.021]],j<0?foil:titanium,1)
  }
 }
 registry()
 if(kind==='survey'||kind==='salvager'||kind==='courier'){
  const pos=kind==='survey'?.68:kind==='courier'?-.04:-.97
  const bottom=kind==='survey'?.16:kind==='courier'?.34:.39
  const top=bottom+.22
  // Gold multilayer insulation wraps the instrument pallet below the dish.
  panel(pos,0,bottom,.36,.15,.062,basalt)
  for(let i=0;i<6;i++)panel(pos-.14+i*.055,0,bottom+.069,.052,.13,.024,i%2?foil:[207,152,71])
  panel(pos,0,bottom+.154,.085,.044,.08,titanium)
  const n=detail?24:12
  const ring=(r,h)=>Array.from({length:n},(_,i)=>{
   const a=i*2*Math.PI/n
   return [pos+r*Math.cos(a),r*Math.sin(a),top+h]
  })
  const edge=ring(.157,.055),inner=ring(.078,.013)
  skin(inner,edge,chalk);face(inner,chalk)
  skin(edge,ring(.153,.042),graphite)
  skin(ring(.153,.042),ring(.031,-.032),titanium)
  for(let i=0;i<3;i++)strut(edge[i*n/3],[pos,0,top+.141],.004,basalt)
  panel(pos,0,top+.14,.042,.019,.018,graphite)
 }
 if(!detail)return
 // Recessed maintenance keel, including the normally unseen underside.
 const h=({miner:.36,supply:.36,corvette:.22,courier:.21,survey:.23,salvager:.32})[kind]||.3
 loft(0,-h,[[-1.27,.116,.07],[-.83,.21,.096],[.08,.14,.08],[.39,.06,.03]],basalt)
 for(let i=0;i<7;i++){
  const u=-1.16+i*.18
  panel(u,0,-h-.084,.169,.105,.017,i%3? titanium:graphite)
  if(cinema)panel(u,.04,-h-.104,.086,.034,.005,i===3?amber:basalt)
 }
}
